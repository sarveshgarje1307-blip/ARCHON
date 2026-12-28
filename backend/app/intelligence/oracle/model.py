"""ORACLE MODEL stage — bridges ORACLE reasoning to NEXUS routing."""

from app.intelligence.nexus.contracts import NexusRequest, NexusResponse
from app.intelligence.nexus.router import NexusRouter
from app.intelligence.oracle.schemas import (
    PerceptionResult,
    ReasoningAnalysis,
    StructuredPlan,
    ToolchainAssessment,
)
from app.memory.synapse import SynapseContext


class ModelStage:
    """Invokes NEXUS with normalized context, plan, and capability constraints."""

    def __init__(self, nexus_router: NexusRouter) -> None:
        self._nexus = nexus_router

    async def invoke(
        self,
        context: SynapseContext,
        perception: PerceptionResult,
        reasoning: ReasoningAnalysis,
        plan: StructuredPlan,
        toolchain: ToolchainAssessment,
        timeout_budget_seconds: float | None = None,
    ) -> NexusResponse:
        nexus_request = NexusRequest(
            request_id=context.request_id,
            normalized_message=perception.normalized_message,
            scope=context.scope,
            intent=reasoning.primary_intent,
            context_turn_count=context.boundary.turns_included,
            plan_steps=[f"{s.stage}: {s.description}" for s in plan.steps],
            identified_tools=toolchain.identified_tools,
            safety_notes=perception.safety_flags or [toolchain.boundary_note],
            required_capabilities=reasoning.required_capabilities,
        )
        return await self._nexus.route(
            nexus_request,
            overall_timeout_seconds=timeout_budget_seconds,
        )
