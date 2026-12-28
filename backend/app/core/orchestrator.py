"""ARCHON CORE — central request orchestration layer."""

import asyncio
import json
import logging
from functools import lru_cache
from uuid import uuid4

from fastapi import status
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.exceptions import ArchonException
from app.database.models import Conversation, ConversationMessage, OperationalEvent
from app.intelligence.nexus.contracts import ProviderHealth, ProviderType, RoutingPolicy
from app.intelligence.nexus.router import NexusRouter
from app.intelligence.oracle.pipeline import OraclePipeline
from app.intelligence.oracle.schemas import PlanStep, ReflectionReport
from app.memory.synapse import ContextBoundary, SynapseContextManager

logger = logging.getLogger("archon.core")

ALLOWED_SCOPES: frozenset[str] = frozenset(
    {
        "System & Workspace",
        "Academic & Study",
        "Tasks & Planning",
        "Local Architecture",
        "COMMAND Quick Prompt",
    }
)


class IntelligenceMessageRequest(BaseModel):
    """Validated user request submitted to ARCHON CORE."""

    message: str = Field(..., min_length=1, max_length=4000)
    conversation_id: str | None = Field(default=None, max_length=36)
    scope: str = Field(default="System & Workspace", min_length=1, max_length=64)

    @field_validator("message")
    @classmethod
    def _validate_non_blank_message(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Message cannot be empty or whitespace only.")
        return cleaned

    @field_validator("conversation_id")
    @classmethod
    def _validate_conversation_id(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("conversation_id cannot be empty.")
        return cleaned

    @field_validator("scope")
    @classmethod
    def _validate_scope(cls, value: str) -> str:
        cleaned = value.strip()
        if cleaned not in ALLOWED_SCOPES:
            allowed = ", ".join(sorted(ALLOWED_SCOPES))
            raise ValueError(f"Unsupported scope '{cleaned}'. Allowed scopes: {allowed}.")
        return cleaned


class MessageRecord(BaseModel):
    """Serialized conversation turn."""

    id: str
    request_id: str
    role: str
    content: str
    provider_id: str | None = None
    model_id: str | None = None
    response_mode: str | None = None
    sequence_number: int = 0
    oracle: "OracleTraceSummary | None" = None
    created_at: str


class ProviderExecutionSummary(BaseModel):
    """Provider attribution returned with an orchestrated response."""

    provider_id: str
    provider_type: ProviderType
    model_id: str
    is_deterministic_dev: bool
    response_mode: str
    attempts: int


class OracleTraceSummary(BaseModel):
    """Structured summary of ORACLE reasoning stages."""

    intent: str
    signals: list[str]
    plan_steps: list[PlanStep]
    identified_tools: list[str]
    execution_allowed: bool
    boundary_note: str
    reflection: ReflectionReport


class IntelligenceMessageResponse(BaseModel):
    """Structured response envelope from ARCHON CORE."""

    status: str = "ok"
    system: str = "ARCHON"
    request_id: str
    conversation_id: str
    scope: str
    user_message: MessageRecord
    assistant_message: MessageRecord
    provider: ProviderExecutionSummary
    context_boundary: ContextBoundary
    oracle: OracleTraceSummary


class ConversationSummary(BaseModel):
    """Summary metadata for a stored conversation."""

    id: str
    title: str
    scope: str
    message_count: int
    created_at: str
    updated_at: str


class ConversationListResponse(BaseModel):
    """List of recent conversations."""

    status: str = "ok"
    system: str = "ARCHON"
    conversations: list[ConversationSummary]


class ConversationDetailResponse(BaseModel):
    """Detailed conversation with ordered message turns."""

    status: str = "ok"
    system: str = "ARCHON"
    conversation: ConversationSummary
    messages: list[MessageRecord]


class IntelligenceStatusResponse(BaseModel):
    """Live operational status of ARCHON's intelligence subsystems."""

    status: str = "operational"
    system: str = "ARCHON"
    subsystems: dict[str, str]
    tool_execution_policy: str
    external_cloud_allowed: bool
    routing_policy: RoutingPolicy
    providers: list[ProviderHealth]


class ArchonCoreOrchestrator:
    """Central request orchestrator coordinating SYNAPSE, ORACLE, and NEXUS."""

    def __init__(
        self,
        nexus_router: NexusRouter | None = None,
        synapse: SynapseContextManager | None = None,
        request_timeout_seconds: float = 15.0,
    ) -> None:
        self.nexus = nexus_router or NexusRouter()
        self.synapse = synapse or SynapseContextManager()
        self.oracle = OraclePipeline(self.nexus)
        self.request_timeout_seconds = request_timeout_seconds

    def _record_event(
        self,
        db: Session,
        request_id: str,
        subsystem: str,
        event_type: str,
        event_status: str,
        detail: str,
    ) -> None:
        event = OperationalEvent(
            request_id=request_id,
            subsystem=subsystem,
            event_type=event_type,
            status=event_status,
            detail=detail,
        )
        db.add(event)

    @staticmethod
    def _to_message_record(msg: ConversationMessage) -> MessageRecord:
        oracle_trace: OracleTraceSummary | None = None
        if msg.metadata_json:
            try:
                oracle_trace = OracleTraceSummary.model_validate_json(
                    msg.metadata_json
                )
            except Exception:
                oracle_trace = None

        return MessageRecord(
            id=msg.id,
            request_id=msg.request_id,
            role=msg.role,
            content=msg.content,
            provider_id=msg.provider_id,
            model_id=msg.model_id,
            response_mode=msg.response_mode,
            sequence_number=msg.sequence_number,
            oracle=oracle_trace,
            created_at=msg.created_at.isoformat(),
        )

    def process_message_sync(
        self,
        db: Session,
        payload: IntelligenceMessageRequest,
    ) -> IntelligenceMessageResponse:
        """Synchronous entry point for FastAPI worker-thread route execution."""
        return asyncio.run(self.process_message(db=db, payload=payload))

    async def process_message(
        self,
        db: Session,
        payload: IntelligenceMessageRequest,
    ) -> IntelligenceMessageResponse:
        """Orchestrate an incoming user request end to end."""
        request_id = str(uuid4())
        normalized_input = " ".join(payload.message.strip().split())

        # Persist request_received in its own committed audit transaction so it
        # survives even if the subsequent conversation transaction rolls back.
        self._record_event(
            db=db,
            request_id=request_id,
            subsystem="CORE",
            event_type="request_received",
            event_status="ok",
            detail=(
                f"Accepted message (scope={payload.scope}, "
                f"conversation_id={payload.conversation_id or 'new'})."
            ),
        )
        db.commit()

        try:
            conversation = self.synapse.get_or_create_conversation(
                db=db,
                conversation_id=payload.conversation_id,
                scope=payload.scope,
                initial_message=normalized_input,
            )

            context = self.synapse.prepare_context(
                db=db,
                request_id=request_id,
                conversation=conversation,
                scope=payload.scope,
            )

            user_msg = self.synapse.record_turn(
                db=db,
                conversation=conversation,
                request_id=request_id,
                role="user",
                content=normalized_input,
            )

            oracle_result = await asyncio.wait_for(
                self.oracle.execute(
                    raw_message=normalized_input,
                    context=context,
                    timeout_budget_seconds=self.request_timeout_seconds,
                ),
                timeout=self.request_timeout_seconds,
            )
        except TimeoutError as exc:
            db.rollback()
            self._record_event(
                db=db,
                request_id=request_id,
                subsystem="CORE",
                event_type="request_failed",
                event_status="error",
                detail="Orchestration request timed out.",
            )
            db.commit()
            logger.warning("CORE request %s timed out", request_id)
            raise ArchonException(
                message="Intelligence orchestration timed out.",
                code="CORE_TIMEOUT",
                status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            ) from exc
        except ArchonException as exc:
            db.rollback()
            self._record_event(
                db=db,
                request_id=request_id,
                subsystem="CORE",
                event_type="request_failed",
                event_status="error",
                detail=f"{exc.code}: {exc.message}",
            )
            db.commit()
            raise
        except Exception as exc:
            db.rollback()
            self._record_event(
                db=db,
                request_id=request_id,
                subsystem="CORE",
                event_type="request_failed",
                event_status="error",
                detail="Unexpected intelligence orchestration error.",
            )
            db.commit()
            logger.exception("CORE request %s failed unexpectedly: %s", request_id, exc)
            raise ArchonException(
                message="Intelligence orchestration failed unexpectedly.",
                code="CORE_ORCHESTRATION_ERROR",
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            ) from exc

        response_mode = (
            "deterministic_development"
            if oracle_result.is_deterministic_dev
            else "live_ai_provider"
        )

        oracle_summary = OracleTraceSummary(
            intent=oracle_result.reasoning.primary_intent,
            signals=oracle_result.perception.signals,
            plan_steps=oracle_result.plan.steps,
            identified_tools=oracle_result.toolchain.identified_tools,
            execution_allowed=oracle_result.toolchain.execution_allowed,
            boundary_note=oracle_result.toolchain.boundary_note,
            reflection=oracle_result.reflection,
        )

        assistant_msg = self.synapse.record_turn(
            db=db,
            conversation=conversation,
            request_id=request_id,
            role="assistant",
            content=oracle_result.response_text,
            provider_id=oracle_result.provider_id,
            model_id=oracle_result.model_id,
            response_mode=response_mode,
            metadata_json=json.dumps(oracle_summary.model_dump()),
        )

        self._record_event(
            db=db,
            request_id=request_id,
            subsystem="CORE",
            event_type="request_completed",
            event_status="ok",
            detail=(
                f"Completed via provider={oracle_result.provider_id} "
                f"intent={oracle_result.reasoning.primary_intent}."
            ),
        )

        db.commit()
        db.refresh(user_msg)
        db.refresh(assistant_msg)

        return IntelligenceMessageResponse(
            request_id=request_id,
            conversation_id=conversation.id,
            scope=payload.scope,
            user_message=self._to_message_record(user_msg),
            assistant_message=self._to_message_record(assistant_msg),
            provider=ProviderExecutionSummary(
                provider_id=oracle_result.provider_id,
                provider_type=oracle_result.provider_type,
                model_id=oracle_result.model_id,
                is_deterministic_dev=oracle_result.is_deterministic_dev,
                response_mode=response_mode,
                attempts=oracle_result.attempts,
            ),
            context_boundary=context.boundary,
            oracle=oracle_summary,
        )

    def list_conversations(self, db: Session, limit: int = 20) -> list[ConversationSummary]:
        """Return recent conversations ordered by most recently updated without N+1 queries."""
        rows = (
            db.query(
                Conversation,
                func.count(ConversationMessage.id).label("message_count"),
            )
            .outerjoin(
                ConversationMessage,
                ConversationMessage.conversation_id == Conversation.id,
            )
            .group_by(Conversation.id)
            .order_by(Conversation.updated_at.desc())
            .limit(limit)
            .all()
        )
        return [
            ConversationSummary(
                id=conv.id,
                title=conv.title,
                scope=conv.scope,
                message_count=int(msg_count),
                created_at=conv.created_at.isoformat(),
                updated_at=conv.updated_at.isoformat(),
            )
            for conv, msg_count in rows
        ]

    def get_conversation_detail(
        self, db: Session, conversation_id: str
    ) -> ConversationDetailResponse:
        """Retrieve conversation summary and deterministically ordered message history."""
        row = db.query(Conversation).filter(Conversation.id == conversation_id).first()
        if row is None:
            raise ArchonException(
                message=f"Conversation '{conversation_id}' was not found.",
                code="CONVERSATION_NOT_FOUND",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        ordered_messages = (
            db.query(ConversationMessage)
            .filter(ConversationMessage.conversation_id == row.id)
            .order_by(
                ConversationMessage.created_at.asc(),
                ConversationMessage.sequence_number.asc(),
                ConversationMessage.id.asc(),
            )
            .all()
        )

        summary = ConversationSummary(
            id=row.id,
            title=row.title,
            scope=row.scope,
            message_count=len(ordered_messages),
            created_at=row.created_at.isoformat(),
            updated_at=row.updated_at.isoformat(),
        )
        messages = [self._to_message_record(msg) for msg in ordered_messages]
        return ConversationDetailResponse(conversation=summary, messages=messages)

    def get_status(self) -> IntelligenceStatusResponse:
        """Return current subsystem readiness and routing configuration."""
        providers = self.nexus.get_provider_statuses()
        any_available = any(p.available for p in providers)
        return IntelligenceStatusResponse(
            status="operational" if any_available else "degraded",
            subsystems={
                "core": "online",
                "oracle": "online",
                "nexus": "online" if any_available else "degraded",
                "synapse": "online",
                "mnemos": "pending",
            },
            tool_execution_policy="disabled",
            external_cloud_allowed=self.nexus.policy.allow_external_cloud,
            routing_policy=self.nexus.policy,
            providers=providers,
        )


@lru_cache
def get_core_orchestrator() -> ArchonCoreOrchestrator:
    """Return shared ARCHON CORE orchestrator instance."""
    return ArchonCoreOrchestrator()
