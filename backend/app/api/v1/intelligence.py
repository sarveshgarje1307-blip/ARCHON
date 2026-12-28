"""Intelligence API v1 endpoints powered by ARCHON CORE."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.orchestrator import (
    ArchonCoreOrchestrator,
    ConversationDetailResponse,
    ConversationListResponse,
    IntelligenceMessageRequest,
    IntelligenceMessageResponse,
    IntelligenceStatusResponse,
    get_core_orchestrator,
)
from app.database.session import get_db

router = APIRouter(prefix="/intelligence", tags=["intelligence"])


@router.post(
    "/messages",
    response_model=IntelligenceMessageResponse,
    summary="Submit a message to ARCHON CORE",
)
def send_intelligence_message(
    payload: IntelligenceMessageRequest,
    db: Session = Depends(get_db),
    orchestrator: ArchonCoreOrchestrator = Depends(get_core_orchestrator),
) -> IntelligenceMessageResponse:
    """Validate, contextualize, reason, route, and persist a message turn."""
    return orchestrator.process_message_sync(db=db, payload=payload)


@router.get(
    "/conversations",
    response_model=ConversationListResponse,
    summary="List stored intelligence conversations",
)
def list_conversations(
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    orchestrator: ArchonCoreOrchestrator = Depends(get_core_orchestrator),
) -> ConversationListResponse:
    """Return recent conversations tracked by SYNAPSE."""
    return ConversationListResponse(
        conversations=orchestrator.list_conversations(db=db, limit=limit)
    )


@router.get(
    "/conversations/{conversation_id}",
    response_model=ConversationDetailResponse,
    summary="Retrieve a conversation and its message turns",
)
def get_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
    orchestrator: ArchonCoreOrchestrator = Depends(get_core_orchestrator),
) -> ConversationDetailResponse:
    """Retrieve a single conversation and all recorded turns."""
    return orchestrator.get_conversation_detail(
        db=db, conversation_id=conversation_id
    )


@router.get(
    "/status",
    response_model=IntelligenceStatusResponse,
    summary="Inspect ARCHON CORE, ORACLE, NEXUS, and SYNAPSE status",
)
def get_intelligence_status(
    orchestrator: ArchonCoreOrchestrator = Depends(get_core_orchestrator),
) -> IntelligenceStatusResponse:
    """Return live intelligence subsystem status and NEXUS provider health."""
    return orchestrator.get_status()
