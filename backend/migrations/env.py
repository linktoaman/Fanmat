"""Run Alembic with the same database settings as the API."""

import asyncio

from alembic import context
from backend.api.db import Base, Database
from backend.api.settings import Settings
from sqlalchemy.engine import Connection


def _run_migrations(connection: Connection) -> None:
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()


async def _run_online(settings: Settings) -> None:
    database = Database(settings)
    try:
        async with database.connection() as connection:
            await connection.run_sync(_run_migrations)
    finally:
        await database.dispose()


settings = Settings()
if context.is_offline_mode():
    context.configure(
        url=settings.connection_url(),
        target_metadata=Base.metadata,
        literal_binds=True,
    )
    with context.begin_transaction():
        context.run_migrations()
else:
    asyncio.run(_run_online(settings))
