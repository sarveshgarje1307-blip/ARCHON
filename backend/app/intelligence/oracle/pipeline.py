"""ORACLE modular reasoning pipeline composition."""

from app.intelligence.nexus.router import NexusRouter
from app.intelligence.oracle.model import ModelStage
from app.intelligence.oracle.perception import PerceptionStage
from app.intelligence.oracle.planner import PlannerStage
from app.intelligence.oracle.reason import ReasonStage
from app.intelligence.oracle.reflect import ReflectStage
from app.intelligence.oracle.schemas import OracleResult
from app.intelligence.oracle.toolchain import ToolchainStage
from app.memory.synapse import SynapseContext


class OraclePipeline:
    """Coordinates PERCEPTION -> REASON -> PLANNER -> TOOLCHAIN -> MODEL -> REFLECT."""

    def __init__(self, nexus_router: NexusRouter) -> None:
        self.perception_stage = PerceptionStage()
        self.reason_stage = ReasonStage()
        self.planner_stage = PlannerStage()
        self.toolchain_stage = ToolchainStage()
        self.model_stage = ModelStage(nexus_router)
        self.reflect_stage = ReflectStage()

    async def execute(
        self,
        raw_message: str,
        context: SynapseContext,
        timeout_budget_seconds: float | None = None,
    ) -> OracleResult:
        """Run the six-stage ORACLE reasoning pipeline."""
        perception = self.perception_stage.perceive(raw_message)
        reasoning = self.reason_stage.analyze(perception, context)
        plan = self.planner_stage.build_plan(perception, reasoning)
        toolchain = self.toolchain_stage.assess(perception, plan)
        nexus_response = await self.model_stage.invoke(
            context=context,
            perception=perception,
            reasoning=reasoning,
            plan=plan,
            toolchain=toolchain,
            timeout_budget_seconds=timeout_budget_seconds,
        )
        reflection = self.reflect_stage.evaluate(
            perception=perception,
            toolchain=toolchain,
            nexus_response=nexus_response,
        )

        return OracleResult(
            perception=perception,
            reasoning=reasoning,
            plan=plan,
            toolchain=toolchain,
            reflection=reflection,
            response_text=nexus_response.response_text,
            provider_id=nexus_response.provider_id,
            provider_type=nexus_response.provider_type,
            model_id=nexus_response.model_id,
            is_deterministic_dev=nexus_response.is_deterministic_dev,
            attempts=nexus_response.attempts,
        )
