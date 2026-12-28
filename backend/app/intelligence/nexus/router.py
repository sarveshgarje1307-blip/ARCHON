"""NEXUS intelligence routing engine with timeouts, retries, and policy enforcement."""

import asyncio
import time
from fastapi import status

from app.core.exceptions import ArchonException
from app.intelligence.nexus.contracts import (
    IntelligenceProvider,
    NexusRequest,
    NexusResponse,
    ProviderHealth,
    ProviderType,
    RoutingPolicy,
)
from app.intelligence.nexus.local_dev_provider import DeterministicLocalDevProvider


class NexusRoutingError(ArchonException):
    """Raised when NEXUS cannot route or complete an intelligence request."""

    def __init__(
        self,
        message: str,
        code: str = "NEXUS_ROUTING_ERROR",
        status_code: int = status.HTTP_503_SERVICE_UNAVAILABLE,
    ) -> None:
        super().__init__(message=message, code=code, status_code=status_code)


class NexusRouter:
    """Provider-independent intelligence router."""

    def __init__(self, policy: RoutingPolicy | None = None) -> None:
        self.policy = policy or RoutingPolicy()
        self._providers: dict[str, IntelligenceProvider] = {}
        self.register_provider(DeterministicLocalDevProvider())

    def register_provider(self, provider: IntelligenceProvider) -> None:
        """Register an intelligence provider by its unique identifier."""
        self._providers[provider.provider_id] = provider

    def get_provider_statuses(self) -> list[ProviderHealth]:
        """Return live health status for all registered providers."""
        return [provider.health_check() for provider in self._providers.values()]

    def select_provider(self, request: NexusRequest) -> IntelligenceProvider:
        """Select an eligible provider matching policy and required capabilities."""
        preferred = self._providers.get(self.policy.preferred_provider_id)
        candidates: list[IntelligenceProvider] = []
        if preferred is not None:
            candidates.append(preferred)
        for pid, provider in self._providers.items():
            if pid != self.policy.preferred_provider_id:
                candidates.append(provider)

        for provider in candidates:
            if (
                provider.provider_type == ProviderType.CLOUD_API
                and not self.policy.allow_external_cloud
            ):
                continue

            health = provider.health_check()
            if not health.available:
                continue

            if all(cap in provider.capabilities for cap in request.required_capabilities):
                return provider

        raise NexusRoutingError(
            "No eligible intelligence provider is available under active routing policy.",
            code="NEXUS_NO_PROVIDER",
        )

    async def route(
        self,
        request: NexusRequest,
        overall_timeout_seconds: float | None = None,
    ) -> NexusResponse:
        """Route a request with per-attempt timeout, retries, and overall deadline."""
        provider = self.select_provider(request)
        max_attempts = self.policy.max_retries + 1
        last_error: Exception | None = None

        total_budget = self.policy.total_timeout_seconds
        if overall_timeout_seconds is not None:
            total_budget = min(total_budget, overall_timeout_seconds)
        deadline = time.monotonic() + total_budget

        for attempt in range(1, max_attempts + 1):
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                last_error = TimeoutError("Overall NEXUS retry deadline exceeded.")
                break

            attempt_timeout = min(self.policy.timeout_seconds, remaining)
            try:
                response = await asyncio.wait_for(
                    provider.generate(request),
                    timeout=attempt_timeout,
                )
                return response.model_copy(update={"attempts": attempt})
            except TimeoutError as exc:
                last_error = exc
            except NexusRoutingError:
                raise
            except Exception as exc:
                last_error = exc

        if isinstance(last_error, TimeoutError):
            raise NexusRoutingError(
                f"Provider '{provider.provider_id}' exceeded deadline ({total_budget:.2f}s).",
                code="NEXUS_TIMEOUT",
                status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            )

        raise NexusRoutingError(
            f"Provider '{provider.provider_id}' failed after {max_attempts} attempt(s).",
            code="NEXUS_PROVIDER_FAILURE",
        )
