"""ORACLE PLANNER stage — structures multi-step execution plans safely."""

from app.intelligence.oracle.schemas import (
    PerceptionResult,
    PlanStep,
    ReasoningAnalysis,
    StructuredPlan,
)


class PlannerStage:
    """Produces structured multi-step plans without executing side effects."""

    def build_plan(
        self, perception: PerceptionResult, reasoning: ReasoningAnalysis
    ) -> StructuredPlan:
        intent = reasoning.primary_intent

        if intent == "tool_request_blocked":
            steps = [
                PlanStep(
                    step_number=1,
                    stage="PERCEPTION",
                    description="Identify requested system/tool action and flag boundary constraints.",
                ),
                PlanStep(
                    step_number=2,
                    stage="TOOLCHAIN",
                    description="Describe candidate tools while keeping execution strictly disabled.",
                ),
                PlanStep(
                    step_number=3,
                    stage="REFLECT",
                    description="Return safe non-executing guidance to the operator.",
                ),
            ]
            requires_tools = True
        elif intent == "system_diagnostics":
            steps = [
                PlanStep(
                    step_number=1,
                    stage="SYNAPSE",
                    description="Gather bounded conversation context and request identifier.",
                ),
                PlanStep(
                    step_number=2,
                    stage="NEXUS",
                    description="Verify active local provider route and synthesize system status.",
                ),
                PlanStep(
                    step_number=3,
                    stage="REFLECT",
                    description="Validate diagnostic completeness and boundary compliance.",
                ),
            ]
            requires_tools = True
        elif intent == "planning":
            steps = [
                PlanStep(
                    step_number=1,
                    stage="REASON",
                    description="Decompose objectives and scope constraints.",
                ),
                PlanStep(
                    step_number=2,
                    stage="PLANNER",
                    description="Order actionable milestones for operator review.",
                ),
                PlanStep(
                    step_number=3,
                    stage="MODEL",
                    description="Synthesize structured recommendations via NEXUS.",
                ),
            ]
            requires_tools = False
        else:
            steps = [
                PlanStep(
                    step_number=1,
                    stage="SYNAPSE",
                    description="Load bounded conversation context.",
                ),
                PlanStep(
                    step_number=2,
                    stage="MODEL",
                    description="Route normalized request through NEXUS.",
                ),
                PlanStep(
                    step_number=3,
                    stage="REFLECT",
                    description="Verify response reliability and provider transparency.",
                ),
            ]
            requires_tools = bool(perception.tool_action_requested)

        return StructuredPlan(
            steps=steps,
            requires_tools=requires_tools,
            execution_authorized=False,
        )
