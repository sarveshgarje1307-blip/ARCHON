"""Structured schemas for ORACLE's modular reasoning pipeline."""

from pydantic import BaseModel, Field

from app.intelligence.nexus.contracts import ModelCapability, ProviderType


class PerceptionResult(BaseModel):
    """Output of ORACLE PERCEPTION stage."""

    normalized_message: str
    character_count: int
    detected_intent: str
    signals: list[str] = Field(default_factory=list)
    tool_action_requested: bool = False
    safety_flags: list[str] = Field(default_factory=list)


class ReasoningAnalysis(BaseModel):
    """Output of ORACLE REASON stage."""

    primary_intent: str
    requirements: list[str]
    constraints: list[str]
    required_capabilities: list[ModelCapability]


class PlanStep(BaseModel):
    """Single step in a structured ORACLE plan."""

    step_number: int
    stage: str
    description: str


class StructuredPlan(BaseModel):
    """Output of ORACLE PLANNER stage."""

    steps: list[PlanStep]
    requires_tools: bool = False
    execution_authorized: bool = False


class ToolDescriptor(BaseModel):
    """Descriptive specification of an ARCHON tool (execution disabled in Milestone 3)."""

    name: str
    category: str
    description: str
    execution_enabled: bool = False
    authorization_required: bool = True


class ToolchainAssessment(BaseModel):
    """Output of ORACLE TOOLCHAIN stage."""

    available_tools: list[ToolDescriptor]
    identified_tools: list[str] = Field(default_factory=list)
    execution_allowed: bool = False
    boundary_note: str


class ReflectionReport(BaseModel):
    """Output of ORACLE REFLECT stage."""

    completeness_score: float
    reliability_level: str
    boundaries_respected: bool
    verified_deterministic_mode: bool
    notes: list[str]


class OracleResult(BaseModel):
    """Complete output from the ORACLE reasoning pipeline."""

    perception: PerceptionResult
    reasoning: ReasoningAnalysis
    plan: StructuredPlan
    toolchain: ToolchainAssessment
    reflection: ReflectionReport
    response_text: str
    provider_id: str
    provider_type: ProviderType
    model_id: str
    is_deterministic_dev: bool
    attempts: int
