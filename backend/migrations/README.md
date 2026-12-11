# FanMate backend setup

From the repository root, install the backend dependencies in an active Python
virtual environment and start the API:

```sh
python -m alembic -c backend/alembic.ini upgrade head
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.api.main:app
curl -i http://127.0.0.1:8000/api/health
```

`GET /api/health` returns HTTP 200 and `{"status":"ok"}`. It checks API
process liveness, not database connectivity or venue readiness.

## Environment settings

| Variable | Behavior |
| --- | --- |
| `ENVIRONMENT` | Defaults to `development`; also accepts `test`, `staging`, and `production`. |
| `DATABASE_URL` | Set a managed PostgreSQL connection URL (`postgresql://` or `postgresql+psycopg://`) through approved secret configuration. Unset or empty uses `backend/fanmate.sqlite3`. |
| `TEST_DATABASE_URL` | Used only when `ENVIRONMENT=test`. Test mode ignores `DATABASE_URL` and defaults to `backend/fanmate-test.sqlite3`. |
| `ACCESS_PUBLIC_ORIGIN` | Trusted same-origin web URL used for email links and browser origin checks. HTTPS is required for link delivery in staging and production. If unset, link requests still receive a generic acknowledgment but no email is sent. |
| `ACCESS_LINK_TTL_SECONDS` | Local default: 600. A link cannot outlive its invite or the event access window. |
| `ACCESS_SESSION_TTL_SECONDS` | Local default: 3600. A session cannot outlive the event access window. |
| `ACCESS_LINK_COOLDOWN_SECONDS` | Local default: 30 between sign-in link requests for the same invitation. |
| `EXPOSE_API_DOCS` | Defaults to `false`. Set to `true` to enable OpenAPI, Swagger UI, and ReDoc. |

Configure managed PostgreSQL for staging and production deployments. These
environments reject an explicit non-PostgreSQL URL. If `DATABASE_URL` is unset
or empty, the API and Alembic warn and fall back to SQLite for local checks;
this fallback is not suitable for deployment. Do not use live data or
credentials outside production. For
isolated database tests, pass a `sqlite+aiosqlite` URL for a per-test temporary
file via `TEST_DATABASE_URL` in test mode. Relative SQLite file paths resolve
from `backend/`, regardless of the working directory.

## Schema migrations

Run migrations separately from API startup. From the repository root, with the
target environment configured:

```sh
python -m alembic -c backend/alembic.ini upgrade head
```

Revision `0001_access` applies the access schema to managed PostgreSQL or local
SQLite. It does not seed data. Keep later revisions static and reversible.

## Event access

Only authorized operators should provision the configured event, venue help,
eligible roster entries with verified email, high-entropy invitation credentials,
and staff event roles. Store only invitation credential digests (SHA-256 of
the credential), and use Unix seconds for access expiry and revocation fields.
Keep Safety Companion disabled until the separate readiness gate passes.

- `POST /api/v1/auth/attendee/link` accepts `invite_credential` and optional
  `return_to`. It returns HTTP 202 with the same acknowledgment regardless of
  eligibility or delivery. Email points to `/invite#token=...`; the client
  reads and clears the fragment and submits the token in a JSON body.
- `POST /api/v1/auth/attendee/redeem` accepts `token`. It returns an HTTP-only
  session cookie and `return_to`, or HTTP 410 with `status: restart_required`
  and `restart_to: /invite`. The destination is a route slot, not a grant of
  access to a workflow or record.
- `GET /api/v1/event` returns the authenticated event, venue help, permitted
  action slots, and effective staff roles. Workflow APIs should use
  `current_principal` and enforce their own event, role and record checks.

Before pilot use, confirm roster intake and revocation (ARC-OQ-003), federation,
email and expiry/retry settings (ARC-OQ-004), and the wire contract (ARC-OQ-008).
Wire the approved email transport through `create_app(email_delivery=...)`.
The transport should disable click tracking for sign-in links and avoid logging
message contents or recipient data. Link delivery is a bounded, in-process
attempt; if it is interrupted, an attendee can request another link after the
cooldown. Enable retries only with an approved provider policy. The pickup
prompt contract is for use after a committed pickup-available transition.

The approved federation callback should use `establish_staff_session` with a
verified identity adapter and a server-bound event ID. No provider-specific
callback or identity from request headers is enabled by default.
