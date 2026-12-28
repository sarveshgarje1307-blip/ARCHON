"""ORACLE TOOLCHAIN stage — describes and validates tools with execution disabled."""

from app.intelligence.oracle.schemas import (
    PerceptionResult,
    StructuredPlan,
    ToolchainAssessment,
    ToolDescriptor,
)

_REGISTERED_TOOLS: list[ToolDescriptor] = [
    ToolDescriptor(
        name="system_health_probe",
        category="diagnostics",
        description="Read-only inspection of backend and SQLite health status.",
        execution_enabled=False,
        authorization_required=True,
    ),
    ToolDescriptor(
        name="workspace_task_planner",
        category="productivity",
        description="Structured breakdown of tasks and study milestones.",
        execution_enabled=False,
        authorization_required=True,
    ),
    ToolDescriptor(
        name="filesystem_inspector",
        category="system",
        description="Scoped read-only workspace inspection (SENTINEL-gated).",
        execution_enabled=False,
        authorization_required=True,
    ),
    ToolDescriptor(
        name="shell_executor",
        category="automation",
        description="Controlled command execution (disabled under SENTINEL/AEGIS).",
        execution_enabled=False,
        authorization_required=True,
    ),
]


class ToolchainStage:
    """Evaluates tool requirements without permitting execution in Milestone 3."""

    def assess(
        self, perception: PerceptionResult, plan: StructuredPlan
    ) -> ToolchainAssessment:
        identified: list[str] = []

        if perception.detected_intent == "system_diagnostics":
            identified.append("system_health_probe")
        if perception.detected_intent == "planning":
            identified.append("workspace_task_planner")
        if perception.tool_action_requested:
            lowered = perception.normalized_message.lower()
            if any(k in lowered for k in ("file", "mkdir", "edit", "write")):
                identified.append("filesystem_inspector")
            if any(k in lowered for k in ("shell", "cmd", "powershell", "bash", "execute", "run")):
                identified.append("shell_executor")
            if not identified:
                identified.append("shell_executor")

        if plan.requires_tools or identified:
            note = (
                "Potential tool requirements identified for future authorized execution; "
                "all tool execution is disabled in Milestone 3."
            )
        else:
            note = "No tool invocation required; all tool execution remains disabled."

        return ToolchainAssessment(
            available_tools=_REGISTERED_TOOLS,
            identified_tools=identified,
            execution_allowed=False,
            boundary_note=note,
        )
