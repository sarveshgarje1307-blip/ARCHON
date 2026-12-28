"""Add sequence_number column to conversation_messages for deterministic ordering.

Revision ID: 0002_add_message_sequence_number
Revises: 0001_initial_schema
Create Date: 2026-12-28 18:17:00
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0002_add_message_sequence_number"
down_revision: str | Sequence[str] | None = "0001_initial_schema"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    with op.batch_alter_table("conversation_messages") as batch_op:
        batch_op.add_column(
            sa.Column(
                "sequence_number",
                sa.Integer(),
                nullable=False,
                server_default="0",
            )
        )

    # Backfill deterministic sequence_number for any pre-existing rows per conversation.
    bind = op.get_bind()
    rows = bind.execute(
        sa.text(
            "SELECT id, conversation_id FROM conversation_messages "
            "ORDER BY conversation_id ASC, created_at ASC, rowid ASC"
        )
    ).fetchall()

    counters: dict[str, int] = {}
    for msg_id, conv_id in rows:
        seq = counters.get(conv_id, 0) + 1
        counters[conv_id] = seq
        bind.execute(
            sa.text(
                "UPDATE conversation_messages SET sequence_number = :seq WHERE id = :id"
            ),
            {"seq": seq, "id": msg_id},
        )


def downgrade() -> None:
    with op.batch_alter_table("conversation_messages") as batch_op:
        batch_op.drop_column("sequence_number")
