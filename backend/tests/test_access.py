"""Exercise the event access API without an external provider."""

import logging
from asyncio import gather
from collections.abc import AsyncIterator
from dataclasses import dataclass, field
from http import HTTPStatus
from pathlib import Path
from secrets import token_urlsafe
from time import time
from unittest import TestCase
from urllib.parse import parse_qs, urlsplit

import httpx
import pytest
import pytest_asyncio
from backend.api.access import (
    SESSION_COOKIE,
    VerifiedStaffIdentity,
    credential_digest,
    establish_staff_session,
)
from backend.api.db import Database
from backend.api.email_adapter import (
    DeliveryMessage,
    EmailDelivery,
    PermanentDeliveryError,
)
from backend.api.main import create_app
from backend.api.settings import BACKEND_ROOT, Settings
from fastapi import Request, Response
from sqlalchemy import text

ORIGIN = "https://fanmate.example"
LINK_API = "/api/v1/auth/attendee/link"
REDEEM_API = "/api/v1/auth/attendee/redeem"
EVENT_API = "/api/v1/event"
VERIFIED_EMAIL = "verified@example.test"
checks = TestCase()


@dataclass
class Mailbox:
    """Capture provider delivery requests in memory."""

    messages: list[DeliveryMessage] = field(default_factory=list, repr=False)
    reject_delivery: bool = False

    async def send(self, message: DeliveryMessage) -> None:
        """Record only what the configured adapter would have sent."""
        self.messages.append(message)
        if self.reject_delivery:
            raise PermanentDeliveryError(
                f"Rejected {message.recipient}: {message.url}"
            )


@dataclass
class IdentityAdapter:
    """Model federation verification without trusting request claims."""

    identity: VerifiedStaffIdentity | None = None

    async def verify(self, request: Request) -> VerifiedStaffIdentity | None:
        """Return the fixture's configured verification result."""
        return self.identity


@dataclass
class AccessFixture:
    """Bundle the API client, synthetic data and overridable adapters."""

    client: httpx.AsyncClient
    database: Database
    mailbox: Mailbox
    adapter: IdentityAdapter
    invite: str = field(repr=False)

    async def initiate(self, route: str) -> httpx.Response:
        """Request a sign-in link for the fixture invitation."""
        return await self.client.post(
            LINK_API,
            json={
                "invite_credential": self.invite,
                "return_to": route,
            },
        )

    async def request_token(self, route: str) -> str:
        """Get a new link token from the test adapter."""
        deliveries = len(self.mailbox.messages)
        response = await self.initiate(route)
        checks.assertEqual(response.status_code, HTTPStatus.ACCEPTED)
        checks.assertEqual(len(self.mailbox.messages), deliveries + 1)
        message = self.mailbox.messages[-1]
        checks.assertEqual(message.recipient, VERIFIED_EMAIL)
        link = urlsplit(message.url)
        checks.assertEqual(
            (link.scheme, link.netloc, link.path, link.query),
            ("https", "fanmate.example", "/invite", ""),
        )
        return parse_qs(link.fragment)["token"][0]


async def _seed(database: Database, invite: str) -> None:
    path = BACKEND_ROOT / "migrations" / "0001_access.sql"
    async with database.transaction() as session:
        for statement in path.read_text(encoding="utf-8").split(";"):
            if statement.strip():
                await session.execute(text(statement))
        await session.execute(text("""
            INSERT INTO access_event (id, name, venue, help, active) VALUES
                ('pilot', 'Configured Game', 'Configured Venue',
                 'Ask the main help desk.', TRUE),
                ('other', 'Other Game', 'Other Venue', 'Other Help', TRUE)
        """))
        await session.execute(
            text("""
                INSERT INTO access_roster_member
                    (event_id, id, verified_email, eligible)
                VALUES ('pilot', 'member', :email, TRUE)
            """),
            {"email": VERIFIED_EMAIL},
        )
        await session.execute(
            text("""
                INSERT INTO access_invite
                    (credential_digest, event_id, roster_member_id, expires_at)
                VALUES (:digest, 'pilot', 'member', :expires)
            """),
            {
                "digest": credential_digest(invite),
                "expires": int(time()) + 600,
            },
        )


@pytest_asyncio.fixture
async def access(tmp_path: Path) -> AsyncIterator[AccessFixture]:
    """Run the API with isolated persistence and test-only adapter wiring."""
    settings = Settings(
        environment="test",
        test_database_url=f"sqlite:///{tmp_path / 'access.sqlite3'}",
        access_public_origin=ORIGIN,
    )
    mailbox = Mailbox()
    adapter = IdentityAdapter()
    app = create_app(settings, email_delivery=EmailDelivery(mailbox))

    @app.post("/_fixture/staff/callback")
    async def staff_callback(request: Request, response: Response) -> None:
        await establish_staff_session(
            request, response, app.state.database, adapter, "pilot"
        )

    invite = token_urlsafe(32)
    async with (
        app.router.lifespan_context(app),
        httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app), base_url=ORIGIN
        ) as client,
    ):
        database = app.state.database
        await _seed(database, invite)
        yield AccessFixture(client, database, mailbox, adapter, invite)


async def _clear_link_cooldown(access: AccessFixture) -> None:
    async with access.database.transaction() as session:
        await session.execute(
            text("""
                UPDATE access_invite SET last_link_at = NULL
                WHERE credential_digest = :digest
            """), {"digest": credential_digest(access.invite)},
        )


@pytest.mark.asyncio
async def test_link_establishes_only_one_event_session(
    access: AccessFixture,
) -> None:
    """Check event access, atomic redemption and current eligibility.

    Run ed688f5048da4ab48e5cad5e16346175, TASK-003, AC-003.
    """
    unauthenticated = await access.client.get(EVENT_API)
    checks.assertEqual(unauthenticated.status_code, HTTPStatus.UNAUTHORIZED)
    invalid = await access.client.post(
        LINK_API, json={"invite_credential": token_urlsafe(32)}
    )
    checks.assertEqual(invalid.status_code, HTTPStatus.ACCEPTED)
    checks.assertFalse(access.mailbox.messages)
    token = await access.request_token("/queue-radar")
    checks.assertEqual(invalid.json(), {
        "status": "accepted",
        "message": "If eligible, check your email for a sign-in link.",
    })

    redemptions = await gather(*(
        access.client.post(REDEEM_API, json={"token": token})
        for _ in range(2)
    ))
    checks.assertEqual(
        sorted(item.status_code for item in redemptions),
        [HTTPStatus.OK, HTTPStatus.GONE],
    )
    signed_in = next(item for item in redemptions if item.is_success)
    checks.assertEqual(signed_in.json(), {
        "status": "signed_in", "return_to": "/queue-radar",
    })
    cookie = signed_in.headers["set-cookie"]
    checks.assertTrue(cookie.startswith(f"{SESSION_COOKIE}="))
    for flag in ("HttpOnly", "Secure", "SameSite=lax"):
        checks.assertTrue(flag in cookie, f"Missing cookie flag: {flag}")
    replay = next(item for item in redemptions if not item.is_success)
    checks.assertNotIn("set-cookie", replay.headers)
    checks.assertEqual(replay.json(), {
        "status": "restart_required", "restart_to": "/invite",
    })
    async with access.database.connection() as connection:
        result = await connection.execute(text("""
            SELECT count(*) FROM access_session
        """))
        checks.assertEqual(result.scalar_one(), 1)

    event = await access.client.get(EVENT_API)
    checks.assertEqual(event.status_code, HTTPStatus.OK)
    checks.assertEqual(event.json(), {
        "id": "pilot", "name": "Configured Game", "venue": "Configured Venue",
        "help": "Ask the main help desk.", "safety_companion_enabled": False,
        "principal_type": "attendee", "roles": [],
        "actions": [
            {"id": "private_meetups", "path": "/meetups"},
            {"id": "seat_swaps", "path": "/seat-swaps"},
            {"id": "lost_and_found", "path": "/lost-and-found"},
            {"id": "queue_radar", "path": "/queue-radar"},
            {"id": "exit_smart", "path": "/exit-smart"},
        ],
    })
    async with access.database.transaction() as session:
        await session.execute(text("""
            UPDATE access_roster_member SET eligible = FALSE
            WHERE id = 'member'
        """))
    event = await access.client.get(EVENT_API)
    checks.assertEqual(event.status_code, HTTPStatus.UNAUTHORIZED)


@pytest.mark.asyncio
async def test_expired_link_can_be_replaced_from_original_invitation(
    access: AccessFixture,
) -> None:
    """Check expiry is recoverable and a fresh link honors live flags.

    Run ed688f5048da4ab48e5cad5e16346175, TASK-003, AC-003.
    """
    token = await access.request_token("/")
    async with access.database.transaction() as session:
        await session.execute(
            text("""
                UPDATE access_sign_in_link SET expires_at = 1
                WHERE credential_digest = :digest
            """), {"digest": credential_digest(token)},
        )
    response = await access.client.post(REDEEM_API, json={"token": token})
    checks.assertEqual(response.status_code, HTTPStatus.GONE)
    checks.assertEqual(response.json(), {
        "status": "restart_required", "restart_to": "/invite",
    })
    checks.assertNotIn("set-cookie", response.headers)
    event = await access.client.get(EVENT_API)
    checks.assertEqual(event.status_code, HTTPStatus.UNAUTHORIZED)


    await _clear_link_cooldown(access)
    replacement = await access.request_token("/safety-companion")
    checks.assertNotEqual(replacement, token)
    async with access.database.transaction() as session:
        await session.execute(text("""
            UPDATE access_event SET safety_companion_enabled = TRUE
            WHERE id = 'pilot'
        """))
    signed_in = await access.client.post(
        REDEEM_API, json={"token": replacement}
    )
    checks.assertEqual(signed_in.status_code, HTTPStatus.OK)
    checks.assertEqual(signed_in.json()["return_to"], "/safety-companion")
    event = await access.client.get(EVENT_API)
    checks.assertEqual(event.status_code, HTTPStatus.OK)
    checks.assertIs(event.json()["safety_companion_enabled"], True)
    checks.assertIn(
        {"id": "safety_companion", "path": "/safety-companion"},
        event.json()["actions"],
    )


@pytest.mark.asyncio
async def test_revoked_invitation_blocks_pending_and_existing_access(
    access: AccessFixture,
) -> None:
    """Check an invitation revocation closes pending and active access.

    Run ed688f5048da4ab48e5cad5e16346175, TASK-003, AC-003.
    """
    token = await access.request_token("/")
    signed_in = await access.client.post(REDEEM_API, json={"token": token})
    checks.assertEqual(signed_in.status_code, HTTPStatus.OK)
    checks.assertEqual(
        (await access.client.get(EVENT_API)).status_code, HTTPStatus.OK
    )
    await _clear_link_cooldown(access)
    pending_token = await access.request_token("/")
    async with access.database.transaction() as session:
        await session.execute(
            text("""
                UPDATE access_invite
                SET revoked_at = :now, last_link_at = NULL
                WHERE credential_digest = :digest
            """),
            {"now": int(time()), "digest": credential_digest(access.invite)},
        )
    denied = await access.client.post(
        REDEEM_API, json={"token": pending_token}
    )
    checks.assertEqual(denied.status_code, HTTPStatus.GONE)
    checks.assertEqual(denied.json()["restart_to"], "/invite")
    checks.assertNotIn("set-cookie", denied.headers)
    checks.assertEqual(
        (await access.client.get(EVENT_API)).status_code,
        HTTPStatus.UNAUTHORIZED,
    )
    revoked = await access.initiate("/")
    unknown = await access.client.post(
        LINK_API, json={"invite_credential": token_urlsafe(32)}
    )
    checks.assertEqual(revoked.status_code, HTTPStatus.ACCEPTED)
    checks.assertEqual(revoked.status_code, unknown.status_code)
    checks.assertEqual(revoked.json(), unknown.json())
    checks.assertEqual(len(access.mailbox.messages), 2)


@pytest.mark.asyncio
@pytest.mark.parametrize("reject_delivery", [False, True])
async def test_link_initiation_and_delivery_telemetry_are_sanitized(
    access: AccessFixture, caplog: pytest.LogCaptureFixture,
    reject_delivery: bool,
) -> None:
    """Check acknowledgments are generic and logs contain no secrets.

    Run ed688f5048da4ab48e5cad5e16346175, TASK-003, AC-003.
    """
    access.mailbox.reject_delivery = reject_delivery
    with caplog.at_level(logging.INFO):
        valid = await access.initiate("/")
        unknown = await access.client.post(
            LINK_API, json={"invite_credential": token_urlsafe(32)}
        )
    checks.assertEqual(valid.status_code, HTTPStatus.ACCEPTED)
    checks.assertEqual(valid.status_code, unknown.status_code)
    checks.assertEqual(valid.json(), unknown.json())
    checks.assertEqual(len(access.mailbox.messages), 1)
    message = access.mailbox.messages[0]
    outcome = "Email not accepted" if reject_delivery else "Email accepted"
    telemetry = [
        record.getMessage() for record in caplog.records
        if record.name == "backend.api.email_adapter"
    ]
    checks.assertEqual(telemetry, [f"{outcome}; id={message.correlation_id}"])
    observed = f"{valid.text}\n{caplog.text}"
    for private_value in (
        access.invite, message.recipient, message.url,
        parse_qs(urlsplit(message.url).fragment)["token"][0],
    ):
        checks.assertFalse(private_value in observed, "Private data leaked")


@pytest.mark.asyncio
@pytest.mark.parametrize("route", ["//elsewhere.test", "/safety-companion"])
async def test_return_requires_local_enabled_action(
    access: AccessFixture, route: str
) -> None:
    """Check redemption sends unsafe or disabled routes to event home.

    Run ed688f5048da4ab48e5cad5e16346175, TASK-003, AC-003.
    """
    token = await access.request_token(route)
    response = await access.client.post(REDEEM_API, json={"token": token})
    checks.assertEqual(response.status_code, HTTPStatus.OK)
    checks.assertEqual(response.json()["return_to"], "/")


@pytest.mark.asyncio
async def test_event_reads_live_verified_staff_roles(
    access: AccessFixture,
) -> None:
    """Check staff sessions fetch only currently assigned event actions.

    Run ed688f5048da4ab48e5cad5e16346175, TASK-003, AC-003.
    """
    callback = "/_fixture/staff/callback"
    denied = await access.client.post(callback, json={"role": "ticketing"})
    checks.assertEqual(denied.status_code, HTTPStatus.UNAUTHORIZED)
    issuer = "https://identity.example.test"
    subject = "approved-staff"
    access.adapter.identity = VerifiedStaffIdentity(issuer, subject)
    async with access.database.transaction() as session:
        await session.execute(
            text("""
                INSERT INTO access_staff_assignment VALUES
                    ('pilot', :issuer, :subject, 'safety_desk'),
                    ('pilot', :issuer, :subject, 'ticketing'),
                    ('other', :issuer, :subject, 'notice_publisher'),
                    ('other', :issuer, 'other-only', 'notice_publisher'),
                    ('pilot', :issuer, 'different-staff', 'lost_and_found')
            """), {"issuer": issuer, "subject": subject},
        )
    access.adapter.identity = VerifiedStaffIdentity(issuer, "other-only")
    denied = await access.client.post(callback)
    checks.assertEqual(denied.status_code, HTTPStatus.FORBIDDEN)
    checks.assertNotIn("set-cookie", denied.headers)
    access.adapter.identity = VerifiedStaffIdentity(issuer, subject)
    checks.assertTrue((await access.client.post(callback)).is_success)
    initial = await access.client.get(EVENT_API)
    checks.assertEqual(initial.json()["roles"], ["ticketing"])
    async with access.database.transaction() as session:
        await session.execute(text("""
            UPDATE access_event SET safety_companion_enabled = TRUE
            WHERE id = 'pilot'
        """))
        await session.execute(text("""
            DELETE FROM access_staff_assignment
            WHERE event_id = 'pilot' AND role = 'ticketing'
        """))
    latest = await access.client.get(EVENT_API)
    checks.assertEqual(latest.json()["roles"], ["safety_desk"])
    checks.assertEqual(latest.json()["actions"], [
        {"id": "safety_desk", "path": "/staff/safety-desk"},
    ])
