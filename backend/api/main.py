"""Expose the FanMate ASGI app and register its API routes."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from http import HTTPStatus
from typing import Literal

from backend.api.access import router as access_router
from backend.api.db import Database
from backend.api.email_adapter import EmailDelivery
from backend.api.settings import Settings
from fastapi import APIRouter, FastAPI
from pydantic import BaseModel

api_router = APIRouter(prefix="/api")


class HealthResponse(BaseModel):
    """Describe the API process liveness response."""

    status: Literal["ok"]


@api_router.get(
    "/health",
    response_model=HealthResponse,
    status_code=HTTPStatus.OK,
    summary="Check API liveness",
    description="Report liveness without checking database readiness.",
    tags=["health"],
)
async def health() -> HealthResponse:
    """Return the liveness status without accessing external services."""
    return HealthResponse(status="ok")


def create_app(
    settings: Settings | None = None,
    *,
    email_delivery: EmailDelivery | None = None,
) -> FastAPI:
    """Construct the app with environment settings or a test override."""
    config = settings if settings is not None else Settings()

    @asynccontextmanager
    async def lifespan(application: FastAPI) -> AsyncIterator[None]:
        database = Database(config)
        application.state.database = database
        try:
            yield
        finally:
            await database.dispose()

    application = FastAPI(
        title="FanMate API",
        docs_url="/docs" if config.expose_api_docs else None,
        redoc_url="/redoc" if config.expose_api_docs else None,
        openapi_url="/openapi.json" if config.expose_api_docs else None,
        lifespan=lifespan,
    )
    application.state.settings = config
    application.state.email_delivery = email_delivery
    application.include_router(api_router)
    application.include_router(access_router)
    return application


app = create_app()
