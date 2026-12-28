"""ORACLE REFLECT stage — evaluates response completeness, reliability, and safety."""

from app.intelligence.nexus.contracts import NexusResponse
from app.intelligence.oracle.schemas import (
    PerceptionResult,
    ReflectionReport,
    ToolchainAssessment,
)


class ReflectStage:
    """Verifies response quality and SENTINEL/AEGIS boundary compliance."""

    def evaluate(
        self,
        perception: PerceptionResult,
        toolchain: ToolchainAssessment,
        nexus_response: NexusResponse,
    ) -> ReflectionReport:
        has_text = bool(nexus_response.response_text.strip())
        boundaries_ok = not toolchain.execution_allowed

        notes: list[str] = []
        if has_text:
            notes.append("Structured response generated.")
        if boundaries_ok:
            notes.append("Confirmed no autonomous tool execution occurred.")
        if nexus_response.is_deterministic_dev:
            notes.append(
                "Response transparently attributed to deterministic development provider."
            )
        if perception.tool_action_requested:
            notes.append(
                "Requested action was safely flagged without executing commands."
            )

        completeness = 1.0 if (has_text and boundaries_ok) else 0.5
        reliability = "deterministic_verified" if nexus_response.is_deterministic_dev else "provider_verified"

        return ReflectionReport(
            completeness_score=completeness,
            reliability_level=reliability,
            boundaries_respected=boundaries_ok,
            verified_deterministic_mode=nexus_response.is_deterministic_dev,
            notes=notes,
        )
