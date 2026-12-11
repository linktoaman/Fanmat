"""Contract tests for API liveness."""

from http import HTTPStatus

import httpx
import pytest
from backend.api.main import create_app
from backend.api.settings import Settings


@pytest.mark.asyncio
async def test_health_returns_ok() -> None:
    """Verify the health response code and JSON status.

    Run 09b2be145b48475b9825f30a1e29ab15, TASK-001, AC-001.
    """
    settings = Settings(
        environment="test",
        test_database_url="sqlite+aiosqlite:///:memory:",
    )
    application = create_app(settings)
    transport = httpx.ASGITransport(app=application)
    async with (
        application.router.lifespan_context(application),
        httpx.AsyncClient(
            transport=transport, base_url="http://testserver"
        ) as client,
    ):
        response = await client.get("/api/health")

    if response.status_code != HTTPStatus.OK:
        pytest.fail(f"Expected HTTP 200, got {response.status_code}")
    payload = response.json()
    if payload != {"status": "ok"}:
        pytest.fail(f"Unexpected health payload: {payload!r}")
