"""NEXUS routing contracts, provider interface, and capability models."""

from abc import ABC, abstractmethod
from enum import StrEnum

from pydantic import BaseModel, Field


class ModelCapability(StrEnum):
    """Capabilities supported by an intelligence provider."""

    TEXT_REASONING = "text_reasoning"
    STRUCTURED_PLANNING = "structured_planning"
    DIAGNOSTIC_SYNTHESIS = "diagnostic_synthesis"


class ProviderType(StrEnum):
    """Category of intelligence backend."""

    LOCAL_DETERMINISTIC = "local_deterministic"
    LOCAL_MODEL = "local_model"
    CLOUD_API = "cloud_api"


class ProviderHealth(BaseModel):
    """Live availability and capability status for a NEXUS provider."""

    provider_id: str
    provider_type: ProviderType
    model_id: str
    status: str
    available: bool
    is_deterministic_dev: bool
    capabilities: list[ModelCapability]
    detail: str


class RoutingPolicy(BaseModel):
    """Configurable NEXUS routing policy."""

    preferred_provider_id: str = "local-deterministic"
    allow_external_cloud: bool = False
    timeout_seconds: float = Field(default=5.0, gt=0.1, le=60.0)
    max_retries: int = Field(default=1, ge=0, le=3)
    total_timeout_seconds: float = Field(default=10.0, gt=0.1, le=60.0)


class NexusRequest(BaseModel):
    """Normalized request passed from ORACLE MODEL stage to NEXUS."""

    request_id: str
    normalized_message: str
    scope: str
    intent: str
    context_turn_count: int
    plan_steps: list[str]
    identified_tools: list[str]
    safety_notes: list[str]
    required_capabilities: list[ModelCapability] = Field(
        default_factory=lambda: [ModelCapability.TEXT_REASONING]
    )


class NexusResponse(BaseModel):
    """Structured response returned by a NEXUS provider."""

    provider_id: str
    provider_type: ProviderType
    model_id: str
    is_deterministic_dev: bool
    response_text: str
    attempts: int = 1


class IntelligenceProvider(ABC):
    """Abstract interface all NEXUS intelligence providers must implement."""

    provider_id: str
    provider_type: ProviderType
    model_id: str
    is_deterministic_dev: bool
    capabilities: list[ModelCapability]

    @abstractmethod
    def health_check(self) -> ProviderHealth:
        """Report current provider health and readiness."""

    @abstractmethod
    async def generate(self, request: NexusRequest) -> NexusResponse:
        """Generate a structured response for the given request."""
