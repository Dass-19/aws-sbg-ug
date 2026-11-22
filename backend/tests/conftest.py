"""Pytest configuration, isolated database fixtures, and injectable clock."""
from datetime import datetime, timezone
import os
from pathlib import Path
import sys

# Settings falla cerrado (producción por defecto); los tests usan tokens "dev:".
os.environ.setdefault("ENVIRONMENT", "development")
os.environ.setdefault("DATABASE_URL", "sqlite:///:memory:")

backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine, event as sa_event  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402

import app.models  # noqa: F401, E402
from app.core.database import Base, get_db  # noqa: E402
from app.core.event import (  # noqa: E402
    DEFAULT_CRITERIA,
    EVENT_DEADLINE_AT,
    EVENT_RELEASE_AT,
    EVENT_SLUG,
    PUBLIC_TEASER,
    PUBLIC_TITLE,
)
from app.main import app  # noqa: E402
from app.models.challenge import Challenge  # noqa: E402
from app.models.evaluation import EvaluationCriteria  # noqa: E402


def _normalize_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


@pytest.fixture(autouse=True)
def _optional_env_clock(monkeypatch):
    """Freeze app.core.event.utcnow if TEST_FROZEN_NOW is provided."""
    raw = os.getenv("TEST_FROZEN_NOW", "").strip()
    if not raw:
        return
    parsed = datetime.fromisoformat(raw.replace("Z", "+00:00"))
    fixed = _normalize_utc(parsed)
    monkeypatch.setattr("app.core.event.utcnow", lambda: fixed)


@pytest.fixture
def frozen_now(monkeypatch):
    """Return a helper that freezes app.core.event.utcnow to a given UTC datetime."""
    def _freeze(dt: datetime) -> datetime:
        fixed = _normalize_utc(dt)
        monkeypatch.setattr("app.core.event.utcnow", lambda: fixed)
        return fixed

    return _freeze


@pytest.fixture
def db_engine():
    """Provide an isolated SQLAlchemy engine per test (SQLite or TEST_DATABASE_URL)."""
    test_db_url = os.getenv("TEST_DATABASE_URL", "").strip()
    if test_db_url:
        cfg = Config(str(backend_dir / "alembic.ini"))
        cfg.set_main_option("sqlalchemy.url", test_db_url.replace("%", "%%"))
        command.downgrade(cfg, "base")
        command.upgrade(cfg, "head")
        engine = create_engine(test_db_url, pool_pre_ping=True)
        try:
            yield engine
        finally:
            engine.dispose()
            command.downgrade(cfg, "base")
        return

    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    @sa_event.listens_for(engine, "connect")
    def _enable_sqlite_fks(dbapi_connection, _connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    Base.metadata.create_all(engine)
    try:
        yield engine
    finally:
        engine.dispose()


@pytest.fixture
def db_session(db_engine):
    """Provide an isolated database session per test."""
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def client(db_engine, monkeypatch):
    """Provide a FastAPI TestClient wired to the test's db_engine without global overrides."""
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)

    def _override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    monkeypatch.setitem(app.dependency_overrides, get_db, _override_get_db)
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def event_challenge(db_session):
    """Factory fixture to upsert the canonical event challenge row for the test."""
    def _create(
        release_at: datetime | None = None,
        deadline_at: datetime | None = None,
        title: str = PUBLIC_TITLE,
        description: str = PUBLIC_TEASER,
        rules: str | None = None,
        is_active: bool = True,
    ) -> Challenge:
        rel_utc = _normalize_utc(release_at or EVENT_RELEASE_AT)
        dl_utc = _normalize_utc(deadline_at or EVENT_DEADLINE_AT)

        existing = db_session.query(Challenge).filter(Challenge.slug == EVENT_SLUG).first()
        if existing:
            existing.title = title
            existing.description = description
            existing.rules = rules
            existing.release_at = rel_utc
            existing.deadline_at = dl_utc
            existing.is_active = is_active
            ch = existing
        else:
            ch = Challenge(
                title=title,
                slug=EVENT_SLUG,
                description=description,
                rules=rules,
                release_at=rel_utc,
                deadline_at=dl_utc,
                is_active=is_active,
            )
            db_session.add(ch)
        db_session.commit()
        db_session.refresh(ch)
        return ch

    return _create


@pytest.fixture
def seeded_criteria(db_session):
    """Ensure the default evaluation rubric criteria exist and return them ordered."""
    rows = (
        db_session.query(EvaluationCriteria)
        .order_by(EvaluationCriteria.display_order.asc())
        .all()
    )
    if not rows:
        for item in DEFAULT_CRITERIA:
            db_session.add(EvaluationCriteria(**item))
        db_session.commit()
        rows = (
            db_session.query(EvaluationCriteria)
            .order_by(EvaluationCriteria.display_order.asc())
            .all()
        )
    return rows


@pytest.fixture
def auth_headers():
    """Factory fixture returning dev Bearer headers for a given role."""
    def _make(
        role: str = "participant",
        uid: str | None = None,
        email: str | None = None,
        name: str | None = None,
    ) -> dict[str, str]:
        resolved_uid = uid or f"uid_{role}"
        resolved_email = email or f"{role}@ug.edu.ec"
        resolved_name = name or f"Test {role.title()}"
        token = f"dev:{resolved_uid}:{resolved_email}:{resolved_name}:{role}"
        return {"Authorization": f"Bearer {token}"}

    return _make


REGISTRATION_OPEN_UTC = datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc)


@pytest.fixture
def complete_profile(client):
    """Complete a user's registration profile via PATCH /api/v1/auth/me."""
    def _complete(headers: dict[str, str], **overrides):
        payload = {
            "participant_type": "student",
            "university": "Universidad de Guayaquil",
            "career": "Ingeniería en Software",
            "phone": "+593 99 123 4567",
            "social_url": "https://linkedin.com/in/aws-builder-ug",
            **overrides,
        }
        res = client.patch("/api/v1/auth/me", json=payload, headers=headers)
        assert res.status_code == 200, res.text
        return res.json()

    return _complete
