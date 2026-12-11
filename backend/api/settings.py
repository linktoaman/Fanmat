"""Environment settings for the FanMate API and schema migrations."""

import logging
from pathlib import Path
from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import URL, make_url

BACKEND_ROOT = Path(__file__).resolve().parents[1]
logger = logging.getLogger(__name__)


class Settings(BaseSettings):
    """Configure the runtime environment, documentation, and database."""

    model_config = SettingsConfigDict(env_ignore_empty=True)

    environment: Literal["development", "test", "staging", "production"] = (
        "development"
    )
    expose_api_docs: bool = False
    database_url: SecretStr | None = None
    test_database_url: SecretStr | None = None

    def connection_url(self) -> URL:
        """Resolve an async database URL without sharing the test target."""
        testing = self.environment == "test"
        deployed = self.environment in {"staging", "production"}
        configured = self.test_database_url if testing else self.database_url
        if not configured:
            if deployed:
                logger.warning(
                    "DATABASE_URL is unset in %s; using local SQLite. "
                    "Configure managed PostgreSQL before deployment.",
                    self.environment,
                )
            filename = "fanmate-test.sqlite3" if testing else "fanmate.sqlite3"
            return URL.create(
                "sqlite+aiosqlite", database=str(BACKEND_ROOT / filename)
            )

        url = make_url(configured.get_secret_value())
        if url.drivername in {"postgres", "postgresql", "postgresql+psycopg"}:
            return url.set(drivername="postgresql+psycopg")
        if deployed:
            raise ValueError(
                f"DATABASE_URL must use PostgreSQL in {self.environment}."
            )
        if url.drivername in {"sqlite", "sqlite+aiosqlite"}:
            if url.database and url.database != ":memory:":
                database = BACKEND_ROOT / url.database
                url = url.set(database=str(database))
            return url.set(drivername="sqlite+aiosqlite")
        raise ValueError("Use a PostgreSQL or SQLite database URL.")
