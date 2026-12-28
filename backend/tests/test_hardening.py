"""Hardening tests for Alembic migrations, SQLite concurrency, timeouts, validation, and ordering."""

import sqlite3
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker

from app.core.orchestrator import ArchonCoreOrchestrator
from app.database.migrations import run_migrations
from app.database.models import Conversation, ConversationMessage
from app.database.session import create_db_engine, get_db
from app.intelligence.nexus.contracts import (
    IntelligenceProvider,
    ModelCapability,
    NexusRequest,
    NexusResponse,
    ProviderHealth,
    ProviderType,
    RoutingPolicy,
)
from app.intelligence.nexus.router import NexusRouter, NexusRoutingError
from app.main import create_app


def test_fresh_database_initialization_via_alembic(tmp_path: Path) -> None:
    db_file = tmp_path / "fresh.db"
    db_url = f"sqlite:///{db_file.as_posix()}"

    run_migrations(db_url)

    engine = create_engine(db_url)
    try:
        inspector = inspect(engine)
        tables = set(inspector.get_table_names())
        assert {
            "alembic_version",
            "conversations",
            "conversation_messages",
            "operational_events",
        }.issubset(tables)

        cols = {c["name"] for c in inspector.get_columns("conversation_messages")}
        assert "sequence_number" in cols

        with engine.connect() as conn:
            rev = conn.execute(text("SELECT version_num FROM alembic_version")).scalar()
            assert rev == "0002_add_message_sequence_number"
    finally:
        engine.dispose()


def test_existing_database_migration_preserves_data(tmp_path: Path) -> None:
    db_file = tmp_path / "legacy_m3.db"
    conn = sqlite3.connect(db_file)
    try:
        conn.executescript(
            """
            CREATE TABLE conversations (
                id VARCHAR(36) PRIMARY KEY NOT NULL,
                title VARCHAR(160) NOT NULL,
                scope VARCHAR(64) NOT NULL,
                created_at DATETIME NOT NULL,
                updated_at DATETIME NOT NULL
            );
            CREATE TABLE conversation_messages (
                id VARCHAR(36) PRIMARY KEY NOT NULL,
                conversation_id VARCHAR(36) NOT NULL,
                request_id VARCHAR(36) NOT NULL,
                role VARCHAR(32) NOT NULL,
                content TEXT NOT NULL,
                provider_id VARCHAR(64),
                model_id VARCHAR(64),
                response_mode VARCHAR(64),
                metadata_json TEXT,
                created_at DATETIME NOT NULL,
                FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
            );
            CREATE TABLE operational_events (
                id VARCHAR(36) PRIMARY KEY NOT NULL,
                request_id VARCHAR(36) NOT NULL,
                subsystem VARCHAR(32) NOT NULL,
                event_type VARCHAR(64) NOT NULL,
                status VARCHAR(32) NOT NULL,
                detail TEXT NOT NULL,
                created_at DATETIME NOT NULL
            );
            INSERT INTO conversations VALUES (
                'conv-legacy-1', 'Legacy Conversation', 'System & Workspace',
                '2026-12-28 10:00:00', '2026-12-28 10:00:02'
            );
            INSERT INTO conversation_messages VALUES (
                'msg-1', 'conv-legacy-1', 'req-1', 'user', 'Hello',
                NULL, NULL, NULL, NULL, '2026-12-28 10:00:01'
            );
            INSERT INTO conversation_messages VALUES (
                'msg-2', 'conv-legacy-1', 'req-1', 'assistant', 'Hi there',
                'local-deterministic', 'archon-dev-deterministic-v1',
                'deterministic_development', NULL, '2026-12-28 10:00:02'
            );
            """
        )
        conn.commit()
    finally:
        conn.close()

    db_url = f"sqlite:///{db_file.as_posix()}"
    run_migrations(db_url)

    verify_conn = sqlite3.connect(db_file)
    try:
        rev = verify_conn.execute("SELECT version_num FROM alembic_version").fetchone()
        assert rev == ("0002_add_message_sequence_number",)

        convs = verify_conn.execute("SELECT id, title FROM conversations").fetchall()
        assert convs == [("conv-legacy-1", "Legacy Conversation")]

        msgs = verify_conn.execute(
            "SELECT id, content, sequence_number FROM conversation_messages ORDER BY sequence_number ASC"
        ).fetchall()
        assert msgs == [
            ("msg-1", "Hello", 1),
            ("msg-2", "Hi there", 2),
        ]
    finally:
        verify_conn.close()


def test_concurrent_sqlite_writes_succeed(tmp_path: Path) -> None:
    db_file = tmp_path / "concurrent.db"
    db_url = f"sqlite:///{db_file.as_posix()}"
    run_migrations(db_url)

    engine = create_db_engine(db_url)
    session_factory = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    app = create_app()

    def _override_db():
        db = session_factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = _override_db

    try:
        with TestClient(app) as client:
            def _send(idx: int):
                return client.post(
                    "/api/v1/intelligence/messages",
                    json={
                        "message": f"Concurrent write check {idx}",
                        "scope": "System & Workspace",
                    },
                )

            with ThreadPoolExecutor(max_workers=6) as pool:
                responses = list(pool.map(_send, range(10)))

            assert all(r.status_code == 200 for r in responses)
            conv_ids = {r.json()["conversation_id"] for r in responses}
            assert len(conv_ids) == 10

            list_res = client.get("/api/v1/intelligence/conversations")
            assert list_res.status_code == 200
            assert len(list_res.json()["conversations"]) == 10
            assert all(
                c["message_count"] == 2 for c in list_res.json()["conversations"]
            )
    finally:
        engine.dispose()


class _SlowRetryProvider(IntelligenceProvider):
    provider_id = "slow-retry"
    provider_type = ProviderType.LOCAL_MODEL
    model_id = "slow-retry-v1"
    is_deterministic_dev = True
    capabilities = [ModelCapability.TEXT_REASONING]

    def health_check(self) -> ProviderHealth:
        return ProviderHealth(
            provider_id=self.provider_id,
            provider_type=self.provider_type,
            model_id=self.model_id,
            status="online",
            available=True,
            is_deterministic_dev=True,
            capabilities=self.capabilities,
            detail="Slow retry provider",
        )

    async def generate(self, request: NexusRequest) -> NexusResponse:
        import asyncio

        await asyncio.sleep(0.3)
        return NexusResponse(
            provider_id=self.provider_id,
            provider_type=self.provider_type,
            model_id=self.model_id,
            is_deterministic_dev=True,
            response_text="Should not complete",
        )


@pytest.mark.anyio
async def test_overall_timeout_caps_total_retry_duration() -> None:
    router = NexusRouter(
        policy=RoutingPolicy(
            preferred_provider_id="slow-retry",
            allow_external_cloud=False,
            timeout_seconds=0.2,
            max_retries=3,
            total_timeout_seconds=0.35,
        )
    )
    router.register_provider(_SlowRetryProvider())
    req = NexusRequest(
        request_id="req-budget",
        normalized_message="hello",
        scope="System & Workspace",
        intent="general_query",
        context_turn_count=0,
        plan_steps=[],
        identified_tools=[],
        safety_notes=[],
    )

    started = time.monotonic()
    with pytest.raises(NexusRoutingError) as exc_info:
        await router.route(req, overall_timeout_seconds=0.25)
    elapsed = time.monotonic() - started

    assert exc_info.value.code == "NEXUS_TIMEOUT"
    assert exc_info.value.status_code == 504
    assert elapsed < 0.5


def test_empty_conversation_id_and_invalid_scope_rejected(tmp_path: Path) -> None:
    db_file = tmp_path / "validation.db"
    db_url = f"sqlite:///{db_file.as_posix()}"
    run_migrations(db_url)
    engine = create_db_engine(db_url)
    session_factory = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    app = create_app()

    def _override_db():
        db = session_factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = _override_db

    try:
        with TestClient(app) as client:
            empty_id = client.post(
                "/api/v1/intelligence/messages",
                json={"message": "Hello", "conversation_id": ""},
            )
            assert empty_id.status_code == 422
            assert empty_id.json()["error"]["code"] == "VALIDATION_ERROR"

            blank_id = client.post(
                "/api/v1/intelligence/messages",
                json={"message": "Hello", "conversation_id": "   "},
            )
            assert blank_id.status_code == 422

            bad_scope = client.post(
                "/api/v1/intelligence/messages",
                json={"message": "Hello", "scope": "Untrusted Arbitrary Scope"},
            )
            assert bad_scope.status_code == 422
            assert bad_scope.json()["error"]["code"] == "VALIDATION_ERROR"
    finally:
        engine.dispose()


def test_stable_message_ordering_on_identical_timestamps(tmp_path: Path) -> None:
    db_file = tmp_path / "ordering.db"
    db_url = f"sqlite:///{db_file.as_posix()}"
    run_migrations(db_url)
    engine = create_db_engine(db_url)
    session_factory = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    orchestrator = ArchonCoreOrchestrator()

    try:
        same_ts = datetime(2026, 12, 28, 12, 0, 0, tzinfo=timezone.utc)
        with session_factory() as db:
            conv = Conversation(
                id="conv-order-test",
                title="Order Test",
                scope="System & Workspace",
                created_at=same_ts,
                updated_at=same_ts,
            )
            db.add(conv)
            # Insert out of alphabetical ID order with identical created_at
            for seq, msg_id in [(1, "z-first"), (2, "a-second"), (3, "m-third")]:
                db.add(
                    ConversationMessage(
                        id=msg_id,
                        conversation_id="conv-order-test",
                        request_id="req-ord",
                        role="user",
                        content=f"Turn {seq}",
                        sequence_number=seq,
                        created_at=same_ts,
                    )
                )
            db.commit()

            detail = orchestrator.get_conversation_detail(
                db=db, conversation_id="conv-order-test"
            )
            assert [m.sequence_number for m in detail.messages] == [1, 2, 3]
            assert [m.content for m in detail.messages] == [
                "Turn 1",
                "Turn 2",
                "Turn 3",
            ]
    finally:
        engine.dispose()
