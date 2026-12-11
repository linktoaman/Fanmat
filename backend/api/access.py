"""Issue event access links and resolve event-scoped session principals."""

from dataclasses import dataclass, field
from enum import StrEnum
from hashlib import sha256
from hmac import compare_digest
from http import HTTPStatus
from secrets import token_urlsafe
from time import time
from typing import Annotated, Literal, Protocol
from uuid import uuid4

from backend.api.db import Database, get_database
from backend.api.email_adapter import DeliveryMessage, EmailDelivery
from backend.api.settings import Settings
from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    HTTPException,
    Request,
    Response,
)
from pydantic import BaseModel, SecretStr
from sqlalchemy import RowMapping, text
from sqlalchemy.ext.asyncio import AsyncSession

router = APIRouter(prefix="/api/v1", tags=["event access"])
DatabaseDep = Annotated[Database, Depends(get_database)]
SESSION_COOKIE = "fanmate_session"
RESTART_PATH = "/invite"
ATTENDEE_ACTIONS = (
    ("private_meetups", "/meetups"),
    ("seat_swaps", "/seat-swaps"),
    ("lost_and_found", "/lost-and-found"),
    ("queue_radar", "/queue-radar"),
    ("exit_smart", "/exit-smart"),
)
SAFETY_ACTION = ("safety_companion", "/safety-companion")
ATTENDEE_ROUTES = frozenset(
    path for _, path in (*ATTENDEE_ACTIONS, SAFETY_ACTION)
)


class StaffRole(StrEnum):
    """Independent permissions granted by the event operator."""

    TICKETING = "ticketing"
    LOST_AND_FOUND = "lost_and_found"
    SAFETY_DESK = "safety_desk"
    NOTICE_PUBLISHER = "notice_publisher"


STAFF_ROUTES = {
    StaffRole.TICKETING: "/staff/ticketing",
    StaffRole.LOST_AND_FOUND: "/staff/lost-and-found",
    StaffRole.SAFETY_DESK: "/staff/safety-desk",
    StaffRole.NOTICE_PUBLISHER: "/staff/safety-notices",
}
SAFETY_ROLES = {StaffRole.SAFETY_DESK, StaffRole.NOTICE_PUBLISHER}


class LinkRequest(BaseModel):
    """Identify an invitation and an optional local workflow slot."""

    invite_credential: SecretStr = SecretStr("")
    return_to: str = "/"


class LinkAcknowledgment(BaseModel):
    """Acknowledge the request without confirming roster membership."""

    status: Literal["accepted"] = "accepted"
    message: str = "If eligible, check your email for a sign-in link."


class RedeemRequest(BaseModel):
    """Present a single-use sign-in credential from the email link."""

    token: SecretStr = SecretStr("")


class Redeemed(BaseModel):
    """Report successful sign-in and the currently authorized route."""

    status: Literal["signed_in"] = "signed_in"
    return_to: str


class LinkRecovery(BaseModel):
    """Offer the same restart for expired, revoked or invalid links."""

    status: Literal["restart_required"] = "restart_required"
    restart_to: str = RESTART_PATH


class EventAction(BaseModel):
    """Identify an available workflow and its local route slot."""

    id: str
    path: str


class EventHome(BaseModel):
    """Expose configured event information and only authorized actions."""

    id: str
    name: str
    venue: str
    help: str
    safety_companion_enabled: bool
    principal_type: Literal["attendee", "staff"]
    actions: list[EventAction]
    roles: list[StaffRole]


@dataclass(frozen=True, slots=True)
class VerifiedStaffIdentity:
    """Identify a staff account by trusted provider issuer and subject."""

    issuer: str = field(repr=False)
    subject: str = field(repr=False)


class StaffIdentityAdapter(Protocol):
    """Verify a callback through the approved organization federation."""

    async def verify(self, request: Request) -> VerifiedStaffIdentity | None:
        """Validate the provider response, transaction binding and identity."""


@dataclass(frozen=True, slots=True)
class Principal:
    """Represent current access to one event for downstream dependencies."""

    event_id: str
    event_name: str
    venue: str
    help: str
    safety_companion_enabled: bool
    attendee_id: str | None = field(default=None, repr=False)
    staff_identity: VerifiedStaffIdentity | None = field(
        default=None, repr=False
    )
    roles: tuple[StaffRole, ...] = ()

    def actions(self) -> tuple[tuple[str, str], ...]:
        """Resolve available action slots from the current event and roles."""
        if self.attendee_id is not None:
            if self.safety_companion_enabled:
                return (*ATTENDEE_ACTIONS, SAFETY_ACTION)
            return ATTENDEE_ACTIONS
        return tuple((role.value, STAFF_ROUTES[role]) for role in self.roles)


_INVITE_DETAILS = text("""
    SELECT invite.event_id, invite.expires_at AS invite_expires_at,
           member.verified_email, event.access_expires_at,
           event.safety_companion_enabled
    FROM access_invite AS invite
    JOIN access_roster_member AS member
      ON member.event_id = invite.event_id
     AND member.id = invite.roster_member_id
    JOIN access_event AS event ON event.id = invite.event_id
    WHERE invite.credential_digest = :digest AND invite.revoked_at IS NULL
      AND invite.expires_at > :now AND member.eligible
      AND member.verified_email IS NOT NULL AND member.verified_email <> ''
      AND event.active
      AND (event.access_expires_at IS NULL OR event.access_expires_at > :now)
""")


def credential_digest(credential: str) -> str:
    """Hash a high-entropy credential for storage or lookup."""
    return sha256(credential.encode()).hexdigest()


def _usable_credential(credential: str) -> bool:
    return 0 < len(credential) <= 512 and credential.isascii()


def _protect_response(response: Response) -> None:
    response.headers["Cache-Control"] = "no-store"
    response.headers["Referrer-Policy"] = "no-referrer"


def _public_origin(settings: Settings) -> str | None:
    origin = settings.access_public_origin
    if origin is None:
        return None
    if (
        settings.environment in {"staging", "production"}
        and origin.scheme != "https"
    ):
        return None
    return str(origin).rstrip("/")


def _require_same_origin(request: Request) -> None:
    origin = _public_origin(request.app.state.settings)
    if origin is None:
        origin = str(request.base_url).rstrip("/")
    supplied = request.headers.get("origin")
    fetch_site = request.headers.get("sec-fetch-site")
    if (supplied is not None and supplied != origin) or fetch_site in {
        "same-site", "cross-site",
    }:
        raise HTTPException(HTTPStatus.FORBIDDEN, "Same origin required.")


def _set_session_cookie(
    request: Request, response: Response, token: str, expires_at: int
) -> None:
    settings = request.app.state.settings
    response.set_cookie(
        SESSION_COOKIE,
        token,
        max_age=max(0, expires_at - int(time())),
        httponly=True,
        secure=(
            settings.environment in {"staging", "production"}
            or request.url.scheme == "https"
            or str(settings.access_public_origin).startswith("https://")
        ),
        samesite="lax",
    )


def _expiry(now: int, ttl: int, limit: int | None) -> int:
    expires_at = now + ttl
    return expires_at if limit is None else min(expires_at, limit)


async def _issue_link(
    database: Database,
    settings: Settings,
    delivery: EmailDelivery,
    origin: str,
    invite_digest: str,
    return_to: str,
) -> None:
    token = token_urlsafe(32)
    now = int(time())
    async with database.transaction() as session:
        updated = await session.execute(
            text("""
                UPDATE access_invite SET last_link_at = :now
                WHERE credential_digest = :digest AND revoked_at IS NULL
                  AND expires_at > :now
                  AND (last_link_at IS NULL OR last_link_at <= :ready)
                RETURNING credential_digest
            """),
            {
                "digest": invite_digest,
                "now": now,
                "ready": now - settings.access_link_cooldown_seconds,
            },
        )
        if updated.scalar_one_or_none() is None:
            return
        invite = (
            await session.execute(
                _INVITE_DETAILS, {"digest": invite_digest, "now": now}
            )
        ).mappings().one_or_none()
        if invite is None:
            return
        recipient = invite["verified_email"]
        expires_at = min(
            invite["invite_expires_at"],
            _expiry(
                now,
                settings.access_link_ttl_seconds,
                invite["access_expires_at"],
            ),
        )
        await session.execute(
            text("""
                INSERT INTO access_sign_in_link
                    (credential_digest, invite_digest, recipient_digest,
                     return_to, expires_at)
                VALUES (:digest, :invite, :recipient, :route, :expires)
            """),
            {
                "digest": credential_digest(token),
                "invite": invite_digest,
                "recipient": credential_digest(recipient),
                "route": return_to,
                "expires": expires_at,
            },
        )
    await delivery.deliver(
        DeliveryMessage(
            uuid4(), "sign_in", recipient,
            f"{origin}{RESTART_PATH}#token={token}", expires_at,
        )
    )


@router.post(
    "/auth/attendee/link",
    status_code=HTTPStatus.ACCEPTED,
    summary="Request an attendee sign-in link",
)
async def request_link(
    payload: LinkRequest,
    request: Request,
    response: Response,
    background: BackgroundTasks,
    database: DatabaseDep,
) -> LinkAcknowledgment:
    """Return a generic acknowledgment before looking up the invitation."""
    _require_same_origin(request)
    _protect_response(response)
    settings = request.app.state.settings
    delivery = request.app.state.email_delivery
    origin = _public_origin(settings)
    credential = payload.invite_credential.get_secret_value()
    if origin and delivery is not None and _usable_credential(credential):
        return_to = "/"
        if payload.return_to in ATTENDEE_ROUTES:
            return_to = payload.return_to
        background.add_task(
            _issue_link, database, settings, delivery, origin,
            credential_digest(credential), return_to,
        )
    return LinkAcknowledgment()


async def _insert_session(
    session: AsyncSession,
    event_id: str,
    expires_at: int,
    *,
    invite_digest: str | None = None,
    identity: VerifiedStaffIdentity | None = None,
) -> str:
    token = token_urlsafe(32)
    await session.execute(
        text("""
            INSERT INTO access_session
                (credential_digest, event_id, invite_digest, staff_issuer,
                 staff_subject, expires_at)
            VALUES (:digest, :event, :invite, :issuer, :subject, :expires)
        """),
        {
            "digest": credential_digest(token), "event": event_id,
            "invite": invite_digest, "expires": expires_at,
            "issuer": identity.issuer if identity else None,
            "subject": identity.subject if identity else None,
        },
    )
    return token


async def _redeem(
    database: Database, settings: Settings, credential: str
) -> tuple[str, int, str] | None:
    if not _usable_credential(credential):
        return None
    async with database.transaction() as session:
        now = int(time())
        result = await session.execute(
            text("""
                UPDATE access_sign_in_link SET consumed_at = :now
                WHERE credential_digest = :digest AND consumed_at IS NULL
                  AND expires_at > :now
                RETURNING invite_digest, recipient_digest, return_to
            """),
            {"digest": credential_digest(credential), "now": now},
        )
        link = result.mappings().one_or_none()
        if link is None:
            return None
        invite = (
            await session.execute(
                _INVITE_DETAILS, {"digest": link["invite_digest"], "now": now}
            )
        ).mappings().one_or_none()
        if invite is None or not compare_digest(
            link["recipient_digest"],
            credential_digest(invite["verified_email"]),
        ):
            return None
        expires_at = _expiry(
            now, settings.access_session_ttl_seconds,
            invite["access_expires_at"],
        )
        token = await _insert_session(
            session, invite["event_id"], expires_at,
            invite_digest=link["invite_digest"],
        )
        routes = ATTENDEE_ROUTES
        if not invite["safety_companion_enabled"]:
            routes = routes - {SAFETY_ACTION[1]}
        route = link["return_to"] if link["return_to"] in routes else "/"
        return token, expires_at, route


@router.post(
    "/auth/attendee/redeem",
    summary="Redeem an attendee sign-in link",
    responses={HTTPStatus.GONE: {"model": LinkRecovery}},
)
async def redeem_link(
    payload: RedeemRequest,
    request: Request,
    response: Response,
    database: DatabaseDep,
) -> Redeemed | LinkRecovery:
    """Consume the credential and establish its session in one transaction."""
    _require_same_origin(request)
    _protect_response(response)
    redemption = await _redeem(
        database, request.app.state.settings, payload.token.get_secret_value()
    )
    if redemption is None:
        response.status_code = HTTPStatus.GONE
        return LinkRecovery()
    token, expires_at, route = redemption
    _set_session_cookie(request, response, token, expires_at)
    return Redeemed(return_to=route)


async def _staff_roles(
    session: AsyncSession, event: RowMapping, identity: VerifiedStaffIdentity
) -> tuple[StaffRole, ...]:
    roles = await session.scalars(
        text("""
            SELECT role FROM access_staff_assignment WHERE event_id = :event
              AND issuer = :issuer AND subject = :subject ORDER BY role
        """),
        {"event": event["id"], "issuer": identity.issuer,
         "subject": identity.subject},
    )
    return tuple(
        role for role in map(StaffRole, roles)
        if event["safety_companion_enabled"] or role not in SAFETY_ROLES
    )


async def establish_staff_session(
    request: Request,
    response: Response,
    database: Database,
    adapter: StaffIdentityAdapter,
    event_id: str,
) -> None:
    """Exchange a verified federation callback for an assigned event session.

    Call only from the approved integration with a server-bound event ID.
    The adapter validates state and replay before returning an identity.
    """
    _protect_response(response)
    identity = await adapter.verify(request)
    if identity is None:
        raise HTTPException(HTTPStatus.UNAUTHORIZED, "Staff sign-in required.")
    now = int(time())
    settings = request.app.state.settings
    async with database.transaction() as session:
        result = await session.execute(
            text("""
                SELECT id, safety_companion_enabled, access_expires_at
                FROM access_event WHERE id = :event AND active
                  AND (access_expires_at IS NULL OR access_expires_at > :now)
            """),
            {"event": event_id, "now": now},
        )
        event = result.mappings().one_or_none()
        if event is None or not await _staff_roles(session, event, identity):
            raise HTTPException(HTTPStatus.FORBIDDEN, "No event assignment.")
        expires_at = _expiry(
            now, settings.access_session_ttl_seconds,
            event["access_expires_at"],
        )
        token = await _insert_session(
            session, event_id, expires_at, identity=identity,
        )
    _set_session_cookie(request, response, token, expires_at)


async def _resolve_principal(
    database: Database, token: str
) -> Principal | None:
    if not _usable_credential(token):
        return None
    async with database.transaction() as session:
        result = await session.execute(
            text("""
                SELECT event.id, event.name, event.venue, event.help,
                       event.safety_companion_enabled,
                       member.id AS attendee_id,
                       login.staff_issuer, login.staff_subject
                FROM access_session AS login
                JOIN access_event AS event ON event.id = login.event_id
                LEFT JOIN access_invite AS invite
                  ON invite.credential_digest = login.invite_digest
                 AND invite.event_id = event.id AND invite.revoked_at IS NULL
                LEFT JOIN access_roster_member AS member
                  ON member.event_id = event.id
                 AND member.id = invite.roster_member_id AND member.eligible
                 AND member.verified_email IS NOT NULL
                 AND member.verified_email <> ''
                WHERE login.credential_digest = :digest
                  AND login.revoked_at IS NULL AND login.expires_at > :now
                  AND event.active AND (event.access_expires_at IS NULL
                       OR event.access_expires_at > :now)
            """),
            {"digest": credential_digest(token), "now": int(time())},
        )
        event = result.mappings().one_or_none()
        if event is None:
            return None
        identity = None
        roles = ()
        if event["staff_issuer"] is not None:
            identity = VerifiedStaffIdentity(
                event["staff_issuer"], event["staff_subject"]
            )
            roles = await _staff_roles(session, event, identity)
            if not roles:
                return None
        elif event["attendee_id"] is None:
            return None
        return Principal(
            event["id"], event["name"], event["venue"], event["help"],
            bool(event["safety_companion_enabled"]), event["attendee_id"],
            identity, roles,
        )


async def current_principal(
    request: Request, database: DatabaseDep
) -> Principal:
    """Reauthorize the cookie against live eligibility and assignments."""
    principal = await _resolve_principal(
        database, request.cookies.get(SESSION_COOKIE, "")
    )
    if principal is None:
        raise HTTPException(
            HTTPStatus.UNAUTHORIZED, "Event sign-in required.",
            headers={"Cache-Control": "no-store"},
        )
    return principal


@router.get("/event", summary="Get the authorized event home")
async def event_home(
    response: Response,
    principal: Annotated[Principal, Depends(current_principal)],
) -> EventHome:
    """Return the session's event, available actions and staff assignments."""
    _protect_response(response)
    return EventHome(
        id=principal.event_id,
        name=principal.event_name,
        venue=principal.venue,
        help=principal.help,
        safety_companion_enabled=principal.safety_companion_enabled,
        principal_type="staff" if principal.staff_identity else "attendee",
        actions=[
            EventAction(id=action, path=path)
            for action, path in principal.actions()
        ],
        roles=list(principal.roles),
    )
