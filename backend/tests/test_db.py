"""Exercise SQLite connections and transaction boundaries without secrets."""

import pytest
from backend.api.db import Database
from backend.api.settings import Settings
from sqlalchemy import text


@pytest.mark.asyncio
async def test_transaction_commits_success_and_rolls_back_failure() -> None:
    """Persist successful writes and discard writes from failed operations."""
    database = Database(
        Settings(environment="test", test_database_url="sqlite:///:memory:")
    )
    try:
        async with database.transaction() as session:
            await session.execute(text("CREATE TABLE sample (id INTEGER)"))
            await session.execute(text("INSERT INTO sample VALUES (1)"))

        with pytest.raises(RuntimeError, match="operation failed"):
            async with database.transaction() as session:
                await session.execute(text("INSERT INTO sample VALUES (2)"))
                raise RuntimeError("operation failed")

        async with database.connection() as connection:
            result = await connection.execute(text("SELECT id FROM sample"))
            if result.scalars().all() != [1]:
                pytest.fail("Only the committed row should persist")
    finally:
        await database.dispose()
