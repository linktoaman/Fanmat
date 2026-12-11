"""Verify database URL selection without connecting to external services."""

import pytest
from backend.api.settings import Settings


@pytest.mark.parametrize("environment", ["staging", "production"])
def test_deployed_settings_reject_explicit_sqlite(environment: str) -> None:
    """Reject an explicit SQLite URL in a deployed environment."""
    settings = Settings(
        environment=environment, database_url="sqlite:///:memory:"
    )
    with pytest.raises(ValueError, match="DATABASE_URL must use PostgreSQL"):
        settings.connection_url()


def test_unconfigured_database_uses_environment_specific_sqlite() -> None:
    """Keep local fallback files separate between development and test."""
    development = Settings(environment="development", database_url=None)
    testing = Settings(environment="test", test_database_url=None)
    development_url = development.connection_url()
    test_url = testing.connection_url()

    if development_url.drivername != "sqlite+aiosqlite":
        pytest.fail("Development must fall back to async SQLite")
    if test_url.drivername != "sqlite+aiosqlite":
        pytest.fail("Test mode must fall back to async SQLite")
    if development_url.database == test_url.database:
        pytest.fail("Development and test must use separate SQLite files")


def test_managed_postgresql_url_keeps_connection_options() -> None:
    """Normalize the driver without dropping database connection settings."""
    settings = Settings(
        environment="production",
        database_url="postgresql://db.example.invalid/fanmate?sslmode=require",
    )
    url = settings.connection_url()

    if url.drivername != "postgresql+psycopg":
        pytest.fail("PostgreSQL must use the psycopg driver")
    if url.query.get("sslmode") != "require":
        pytest.fail("PostgreSQL URL options must be preserved")
