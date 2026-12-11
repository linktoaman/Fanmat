# FanMate backend setup

From the repository root, install the backend dependencies in an active Python
virtual environment and start the API:

```sh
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

This bootstrap has no domain schema or revisions. When adding schema, generate
a revision with `python -m alembic -c backend/alembic.ini revision -m "message"`.
Keep the revision static and implement both its upgrade and downgrade. Database
models should inherit from `backend.api.db.Base`. Before using autogenerate,
import the model modules in the Alembic environment so their tables are
registered in the shared metadata. Review the generated migration before
applying it.
