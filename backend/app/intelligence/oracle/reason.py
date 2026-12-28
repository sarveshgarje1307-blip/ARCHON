"""ORACLE REASON stage — intent, requirements, and constraint analysis."""

from app.intelligence.nexus.contracts import ModelCapability
from app.intelligence.oracle.schemas import PerceptionResult, ReasoningAnalysis
from app.memory.synapse import SynapseContext


class ReasonStage:
    """Analyzes intent, requirements, and security/context constraints."""

    def analyze(
        self, perception: PerceptionResult, context: SynapseContext
    ) -> ReasoningAnalysis:
        requirements = [
            f"Respond within workspace scope '{context.scope}'.",
            "Maintain transparency regarding deterministic vs. live AI provider mode.",
        ]
        constraints = [
            "No unrestricted filesystem or shell execution (SENTINEL/AEGIS).",
            "No external cloud transmission.",
            f"Context window bounded to {context.boundary.max_turns} turns / {context.boundary.max_characters} chars.",
        ]

        capabilities = [ModelCapability.TEXT_REASONING]
        if perception.detected_intent in ("planning", "tool_request_blocked"):
            capabilities.append(ModelCapability.STRUCTURED_PLANNING)
            requirements.append("Provide an ordered, non-executing step plan.")
        if perception.detected_intent == "system_diagnostics":
            capabilities.append(ModelCapability.DIAGNOSTIC_SYNTHESIS)
            requirements.append("Synthesize local intelligence and system boundary state.")

        return ReasoningAnalysis(
            primary_intent=perception.detected_intent,
            requirements=requirements,
            constraints=constraints,
            required_capabilities=capabilities,
        )
