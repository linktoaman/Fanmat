"""Async database connection and transaction boundaries."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from backend.api.settings import Settings
from fastapi import Request
from sqlalchemy import MetaData
from sqlalchemy.ext.asyncio import (
    AsyncConnection,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Share metadata and constraint naming across future models."""

    metadata = MetaData(
        naming_convention={
            "ix": "ix_%(table_name)s_%(column_0_name)s",
            "uq": "uq_%(table_name)s_%(column_0_name)s",
            "ck": "ck_%(table_name)s_%(constraint_name)s",
            "fk": (
                "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s"
            ),
            "pk": "pk_%(table_name)s",
        }
    )


class Database:
    """Own the async engine and a session factory for one database."""

    def __init__(self, settings: Settings) -> None:
        """Configure the engine without connecting to the database."""
        self._engine = create_async_engine(
            settings.connection_url(), pool_pre_ping=True
        )
        self._sessions = async_sessionmaker(
            self._engine, expire_on_commit=False
        )

    @asynccontextmanager
    async def connection(self) -> AsyncIterator[AsyncConnection]:
        """Check out a connection and return it to the pool on exit."""
        async with self._engine.connect() as connection:
            yield connection

    @asynccontextmanager
    async def transaction(self) -> AsyncIterator[AsyncSession]:
        """Commit on success, roll back on error, and close the session."""
        async with self._sessions.begin() as session:
            yield session

    async def dispose(self) -> None:
        """Release pooled connections."""
        await self._engine.dispose()


async def get_database(request: Request) -> Database:
    """Access the app's database as an overridable FastAPI dependency."""
    return request.app.state.database
