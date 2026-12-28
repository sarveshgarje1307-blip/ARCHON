"""SYNAPSE context foundation for conversation management and MNEMOS readiness."""

from datetime import datetime, timezone

from fastapi import status
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.exceptions import ArchonException
from app.database.models import Conversation, ConversationMessage


class ContextTurn(BaseModel):
    """Normalized historical message turn exposed to ORACLE."""

    role: str
    content: str
    created_at: datetime


class ContextBoundary(BaseModel):
    """Explicit boundaries enforced when preparing conversation context."""

    max_turns: int
    max_characters: int
    turns_included: int
    total_turns_in_conversation: int
    truncated: bool
    mnemos_connected: bool = False


class SynapseContext(BaseModel):
    """Prepared request context produced by SYNAPSE."""

    request_id: str
    conversation_id: str
    scope: str
    recent_turns: list[ContextTurn]
    boundary: ContextBoundary


class SynapseContextManager:
    """Manages short-term conversation context and persistence boundaries."""

    def __init__(self, max_turns: int = 12, max_characters: int = 8000) -> None:
        self.max_turns = max_turns
        self.max_characters = max_characters

    def get_or_create_conversation(
        self,
        db: Session,
        conversation_id: str | None,
        scope: str,
        initial_message: str,
    ) -> Conversation:
        """Fetch an existing conversation or create a new one cleanly."""
        if conversation_id:
            conversation = (
                db.query(Conversation)
                .filter(Conversation.id == conversation_id)
                .first()
            )
            if conversation is None:
                raise ArchonException(
                    message=f"Conversation '{conversation_id}' was not found.",
                    code="CONVERSATION_NOT_FOUND",
                    status_code=status.HTTP_404_NOT_FOUND,
                )
            return conversation

        title = initial_message.strip().splitlines()[0][:80] or "ARCHON Session"
        conversation = Conversation(title=title, scope=scope)
        db.add(conversation)
        db.flush()
        return conversation

    def prepare_context(
        self,
        db: Session,
        request_id: str,
        conversation: Conversation,
        scope: str,
    ) -> SynapseContext:
        """Build bounded conversation context ready for ORACLE and future MNEMOS."""
        all_messages = (
            db.query(ConversationMessage)
            .filter(ConversationMessage.conversation_id == conversation.id)
            .order_by(
                ConversationMessage.created_at.asc(),
                ConversationMessage.sequence_number.asc(),
                ConversationMessage.id.asc(),
            )
            .all()
        )
        total_turns = len(all_messages)

        bounded_messages: list[ConversationMessage] = []
        char_count = 0
        for msg in reversed(all_messages[-self.max_turns :]):
            msg_len = len(msg.content)
            if bounded_messages and char_count + msg_len > self.max_characters:
                break
            bounded_messages.append(msg)
            char_count += msg_len

        bounded_messages.reverse()

        turns = [
            ContextTurn(
                role=msg.role,
                content=msg.content,
                created_at=msg.created_at,
            )
            for msg in bounded_messages
        ]

        return SynapseContext(
            request_id=request_id,
            conversation_id=conversation.id,
            scope=scope,
            recent_turns=turns,
            boundary=ContextBoundary(
                max_turns=self.max_turns,
                max_characters=self.max_characters,
                turns_included=len(turns),
                total_turns_in_conversation=total_turns,
                truncated=len(turns) < total_turns,
                mnemos_connected=False,
            ),
        )

    def record_turn(
        self,
        db: Session,
        conversation: Conversation,
        request_id: str,
        role: str,
        content: str,
        provider_id: str | None = None,
        model_id: str | None = None,
        response_mode: str | None = None,
        metadata_json: str | None = None,
    ) -> ConversationMessage:
        """Persist a message turn with deterministic sequence numbering."""
        current_max = (
            db.query(func.max(ConversationMessage.sequence_number))
            .filter(ConversationMessage.conversation_id == conversation.id)
            .scalar()
        )
        next_seq = (current_max or 0) + 1

        message = ConversationMessage(
            conversation_id=conversation.id,
            request_id=request_id,
            role=role,
            content=content,
            provider_id=provider_id,
            model_id=model_id,
            response_mode=response_mode,
            metadata_json=metadata_json,
            sequence_number=next_seq,
        )
        conversation.updated_at = datetime.now(timezone.utc)
        db.add(message)
        db.flush()
        return message
