"""NEXUS deterministic local development provider (offline, zero API keys)."""

from app.intelligence.nexus.contracts import (
    IntelligenceProvider,
    ModelCapability,
    NexusRequest,
    NexusResponse,
    ProviderHealth,
    ProviderType,
)


class DeterministicLocalDevProvider(IntelligenceProvider):
    """Deterministic local provider for testing and foundation orchestration.

    Never makes external network calls, requires no API keys, and does not
    pretend to be a generative LLM.
    """

    provider_id = "local-deterministic"
    provider_type = ProviderType.LOCAL_DETERMINISTIC
    model_id = "archon-dev-deterministic-v1"
    is_deterministic_dev = True
    capabilities = [
        ModelCapability.TEXT_REASONING,
        ModelCapability.STRUCTURED_PLANNING,
        ModelCapability.DIAGNOSTIC_SYNTHESIS,
    ]

    def health_check(self) -> ProviderHealth:
        return ProviderHealth(
            provider_id=self.provider_id,
            provider_type=self.provider_type,
            model_id=self.model_id,
            status="online",
            available=True,
            is_deterministic_dev=True,
            capabilities=self.capabilities,
            detail="Deterministic local development provider active (no external calls).",
        )

    async def generate(self, request: NexusRequest) -> NexusResponse:
        plan_summary = "; ".join(request.plan_steps) if request.plan_steps else "Direct synthesis"
        tools_line = (
            ", ".join(request.identified_tools)
            if request.identified_tools
            else "None identified"
        )
        safety_line = (
            " ".join(request.safety_notes)
            if request.safety_notes
            else "All SENTINEL/AEGIS local-first boundaries satisfied."
        )

        if request.intent == "system_diagnostics":
            lead = (
                "ARCHON CORE and the intelligence pipeline (ORACLE -> NEXUS -> SYNAPSE) "
                "processed your diagnostics request locally."
            )
        elif request.intent == "architecture_query":
            lead = (
                "ARCHON operates as a local-first modular monolith with separated "
                "CORE orchestration, ORACLE reasoning stages, NEXUS provider routing, "
                "and SYNAPSE context management."
            )
        elif request.intent == "tool_request_blocked":
            lead = (
                "Your request references operational or system actions. Under current "
                "SENTINEL/AEGIS boundaries, ORACLE can identify relevant tool descriptors, "
                "but autonomous tool execution is strictly disabled."
            )
        elif request.intent == "planning":
            lead = (
                "ORACLE structured your request into an ordered execution plan "
                "within the active workspace context."
            )
        else:
            lead = (
                f'Processed message under scope "{request.scope}" using ARCHON\'s '
                "deterministic development provider."
            )

        response_text = (
            f"{lead}\n\n"
            f"- Detected Intent: {request.intent}\n"
            f"- Context Turns Included: {request.context_turn_count}\n"
            f"- Structured Plan: {plan_summary}\n"
            f"- Identified Tools (Execution Disabled): {tools_line}\n"
            f"- Boundary Status: {safety_line}\n\n"
            "[Deterministic Development Provider — No live LLM or external AI API was invoked.]"
        )

        return NexusResponse(
            provider_id=self.provider_id,
            provider_type=self.provider_type,
            model_id=self.model_id,
            is_deterministic_dev=True,
            response_text=response_text,
            attempts=1,
        )
