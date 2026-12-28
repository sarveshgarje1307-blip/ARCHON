"""ORACLE PERCEPTION stage — input normalization and signal classification."""

import re

from app.intelligence.oracle.schemas import PerceptionResult

_TOOL_ACTION_PATTERN = re.compile(
    r"\b(run|execute|shell|powershell|cmd|bash|delete|rm|write file|edit file|mkdir|curl|download|open app)\b",
    re.IGNORECASE,
)
_DIAGNOSTIC_PATTERN = re.compile(
    r"\b(health|status|backend|sqlite|database|latency|diagnostic|telemetry|nexus|oracle|synapse)\b",
    re.IGNORECASE,
)
_ARCHITECTURE_PATTERN = re.compile(
    r"\b(architecture|milestone|sentinel|aegis|mnemos|frontier|modular|security|local-first)\b",
    re.IGNORECASE,
)
_PLANNING_PATTERN = re.compile(
    r"\b(plan|steps|schedule|roadmap|study|organize|prioritize|workflow)\b",
    re.IGNORECASE,
)


class PerceptionStage:
    """Normalizes incoming requests and extracts intent/safety signals."""

    def perceive(self, raw_message: str) -> PerceptionResult:
        normalized = " ".join(raw_message.strip().split())
        signals: list[str] = []
        safety_flags: list[str] = []

        tool_requested = bool(_TOOL_ACTION_PATTERN.search(normalized))
        if tool_requested:
            signals.append("operational_action_reference")
            safety_flags.append(
                "Tool or command action referenced; execution remains disabled under SENTINEL/AEGIS."
            )

        if _DIAGNOSTIC_PATTERN.search(normalized):
            signals.append("system_diagnostics")
        if _ARCHITECTURE_PATTERN.search(normalized):
            signals.append("architecture_query")
        if _PLANNING_PATTERN.search(normalized):
            signals.append("planning")

        if tool_requested:
            intent = "tool_request_blocked"
        elif "system_diagnostics" in signals:
            intent = "system_diagnostics"
        elif "architecture_query" in signals:
            intent = "architecture_query"
        elif "planning" in signals:
            intent = "planning"
        else:
            intent = "general_query"

        return PerceptionResult(
            normalized_message=normalized,
            character_count=len(normalized),
            detected_intent=intent,
            signals=signals,
            tool_action_requested=tool_requested,
            safety_flags=safety_flags,
        )
