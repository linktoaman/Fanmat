"""Define privacy-preserving contracts for approved email providers."""

import asyncio
import logging
from dataclasses import dataclass, field
from time import time
from typing import Literal, Protocol
from uuid import UUID

logger = logging.getLogger(__name__)


@dataclass(frozen=True, slots=True)
class DeliveryMessage:
    """Carry an authorized destination and a single purpose-specific URL."""

    correlation_id: UUID
    purpose: Literal["sign_in", "pickup_available"]
    recipient: str = field(repr=False)
    url: str = field(repr=False)
    expires_at: int | None = None

    @classmethod
    def pickup_prompt(
        cls, correlation_id: UUID, recipient: str, app_origin: str
    ) -> "DeliveryMessage":
        """Link to the app without details or credentials for a record."""
        return cls(correlation_id, "pickup_available", recipient, app_origin)

    @property
    def subject(self) -> str:
        """Expose generic subject text with no venue or workflow details."""
        if self.purpose == "sign_in":
            return "Your FanMate sign-in link"
        return "An update is available in FanMate"

    @property
    def body(self) -> str:
        """Expose generic instructions and the appropriate app link."""
        if self.purpose == "sign_in":
            return f"Sign in to FanMate: {self.url}"
        return f"Sign in to FanMate to view an update: {self.url}"


class TransientDeliveryError(Exception):
    """Signal an approved retryable provider failure."""


class PermanentDeliveryError(Exception):
    """Signal a provider failure that must not be retried."""


class EmailTransport(Protocol):
    """Accept messages using the configured provider workload identity."""

    async def send(self, message: DeliveryMessage) -> None:
        """Use the correlation ID for deduplication where supported.

        Map provider failures to the delivery exceptions without logging
        their raw contents. Respect cancellation and message expiry.
        """


@dataclass(frozen=True, slots=True)
class EmailDelivery:
    """Apply bounded retries only when an approved policy enables them."""

    transport: EmailTransport
    retry_transient: bool = False

    async def deliver(self, message: DeliveryMessage) -> bool:
        """Hand off the message without exposing provider or recipient data."""
        attempts = 3 if self.retry_transient else 1
        for attempt in range(attempts):
            budget = 5.0
            if message.purpose == "sign_in":
                budget = min(budget, (message.expires_at or 0) - time())
                if budget <= 0:
                    break
            try:
                async with asyncio.timeout(budget):
                    await self.transport.send(message)
            except (TransientDeliveryError, TimeoutError):
                if attempt + 1 < attempts:
                    await asyncio.sleep(0.25 * (2**attempt))
            except PermanentDeliveryError:
                break
            else:
                logger.info("Email accepted; id=%s", message.correlation_id)
                return True
        logger.warning("Email not accepted; id=%s", message.correlation_id)
        return False
