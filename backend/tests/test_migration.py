"""Test Alembic migration execution and schema constraints."""
from contextlib import contextmanager
from datetime import datetime, timezone
from decimal import Decimal
import os
from pathlib import Path
import tempfile

from alembic import command
from alembic.config import Config
import pytest
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import sessionmaker

from app.models.challenge import Challenge
from app.models.evaluation import EvaluationCriteria
from app.models.submission import Submission
from app.models.team import Team
from app.models.user import User


def _alembic_cfg(db_url: str) -> Config:
    ini_path = Path(__file__).resolve().parent.parent / "alembic.ini"
    cfg = Config(str(ini_path))
    cfg.set_main_option("sqlalchemy.url", db_url.replace("%", "%%"))
    return cfg


@contextmanager
def _temp_sqlite_db():
    with tempfile.NamedTemporaryFile(suffix=".db", delete=False) as tmp_db:
        tmp_db_path = tmp_db.name
    url = f"sqlite:///{tmp_db_path}"
    try:
        yield url, _alembic_cfg(url)
    finally:
        if os.path.exists(tmp_db_path):
            os.remove(tmp_db_path)


def _as_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def test_alembic_upgrade_and_downgrade():
    """Verify that Alembic migrations run cleanly up and down including 0002."""
    with _temp_sqlite_db() as (sqlite_url, cfg):
        command.upgrade(cfg, "head")

        engine = create_engine(sqlite_url)
        try:
            sub_cols = {c["name"] for c in inspect(engine).get_columns("submissions")}
            user_cols = {c["name"] for c in inspect(engine).get_columns("users")}
            assert "auto_submitted" in sub_cols
            assert {"disabled", "github_login", "participant_type", "career", "job_role", "company", "phone", "social_url"} <= user_cols
            with engine.connect() as conn:
                rev = conn.execute(text("SELECT version_num FROM alembic_version")).scalar_one()
                assert rev == "20261121_0004"
        finally:
            engine.dispose()

        command.downgrade(cfg, "20261102_0001")
        engine = create_engine(sqlite_url)
        try:
            sub_cols = {c["name"] for c in inspect(engine).get_columns("submissions")}
            user_cols = {c["name"] for c in inspect(engine).get_columns("users")}
            assert "auto_submitted" not in sub_cols
            assert "disabled" not in user_cols
            assert "github_login" not in user_cols
            assert "participant_type" not in user_cols
            assert "phone" not in user_cols
            assert "social_url" not in user_cols
        finally:
            engine.dispose()

        command.upgrade(cfg, "head")
        command.downgrade(cfg, "base")
        command.upgrade(cfg, "head")


@pytest.mark.skipif(
    not os.getenv("TEST_DATABASE_URL"),
    reason="Requiere TEST_DATABASE_URL apuntando a PostgreSQL",
)
def test_alembic_upgrade_and_downgrade_postgres():
    """Verify Alembic 0002 upgrade/downgrade cycle on real PostgreSQL."""
    db_url = os.environ["TEST_DATABASE_URL"]
    cfg = _alembic_cfg(db_url)
    command.downgrade(cfg, "base")
    try:
        command.upgrade(cfg, "head")
        engine = create_engine(db_url)
        try:
            sub_cols = {c["name"] for c in inspect(engine).get_columns("submissions")}
            user_cols = {c["name"] for c in inspect(engine).get_columns("users")}
            assert "auto_submitted" in sub_cols
            assert {"disabled", "github_login", "participant_type", "phone", "social_url"} <= user_cols
            with engine.connect() as conn:
                rev = conn.execute(text("SELECT version_num FROM alembic_version")).scalar_one()
                assert rev == "20261121_0004"
                crit_count = conn.execute(text("SELECT COUNT(*) FROM evaluation_criteria")).scalar_one()
                assert crit_count == 4
        finally:
            engine.dispose()

        command.downgrade(cfg, "20261102_0001")
        engine = create_engine(db_url)
        try:
            sub_cols = {c["name"] for c in inspect(engine).get_columns("submissions")}
            user_cols = {c["name"] for c in inspect(engine).get_columns("users")}
            assert "auto_submitted" not in sub_cols
            assert "disabled" not in user_cols
            assert "github_login" not in user_cols
        finally:
            engine.dispose()

        command.upgrade(cfg, "head")
        command.downgrade(cfg, "base")
        command.upgrade(cfg, "head")
    finally:
        command.downgrade(cfg, "base")


def test_criteria_seeded_once_and_weights_sum_to_one():
    with _temp_sqlite_db() as (sqlite_url, cfg):
        command.upgrade(cfg, "head")
        engine = create_engine(sqlite_url)
        Session = sessionmaker(bind=engine)
        try:
            with Session() as db:
                rows = db.query(EvaluationCriteria).order_by(EvaluationCriteria.display_order).all()
                assert len(rows) == 4
                total_weight = sum(Decimal(str(r.weight)) for r in rows)
                assert total_weight == Decimal("1.00")
        finally:
            engine.dispose()


def test_criteria_name_unique():
    with _temp_sqlite_db() as (sqlite_url, cfg):
        command.upgrade(cfg, "head")
        engine = create_engine(sqlite_url)
        Session = sessionmaker(bind=engine)
        try:
            with Session() as db:
                db.add(
                    EvaluationCriteria(
                        name="Innovación y Originalidad",
                        description="Duplicado",
                        weight=Decimal("0.10"),
                        max_score=10,
                        display_order=9,
                    )
                )
                with pytest.raises(IntegrityError):
                    db.commit()
                db.rollback()
        finally:
            engine.dispose()


def test_submission_status_check_constraint():
    with _temp_sqlite_db() as (sqlite_url, cfg):
        command.upgrade(cfg, "head")
        engine = create_engine(sqlite_url)
        Session = sessionmaker(bind=engine)
        try:
            with Session() as db:
                leader = User(
                    firebase_uid="uid_chk_test",
                    email="chk@test.com",
                    full_name="Check User",
                )
                db.add(leader)
                db.flush()
                team = Team(name="Check Team", leader_id=leader.id)
                db.add(team)
                db.flush()
                db.add(
                    Submission(
                        team_id=team.id,
                        project_name="Bad Status",
                        summary="Summary",
                        repo_url="https://github.com/a/b",
                        cloud_services="S3",
                        architecture_url="https://github.com/a/b",
                        status="invalid",
                    )
                )
                with pytest.raises(IntegrityError):
                    db.commit()
                db.rollback()
        finally:
            engine.dispose()


def test_migration_0002_updates_legacy_seeded_challenge():
    from app.core.event import EVENT_SLUG, PUBLIC_TEASER, PUBLIC_TITLE

    with _temp_sqlite_db() as (sqlite_url, cfg):
        command.upgrade(cfg, "20261102_0001")
        engine = create_engine(sqlite_url)
        Session = sessionmaker(bind=engine)
        try:
            with Session() as db:
                db.add(
                    Challenge(
                        title="Legacy Challenge",
                        slug=EVENT_SLUG,
                        description="Legacy secret description",
                        rules="Legacy rules",
                        release_at=datetime(2027, 1, 23, 9, 0, tzinfo=timezone.utc),
                        deadline_at=datetime(2027, 1, 23, 18, 0, tzinfo=timezone.utc),
                        is_active=True,
                    )
                )
                db.commit()
        finally:
            engine.dispose()

        command.upgrade(cfg, "head")
        engine = create_engine(sqlite_url)
        Session = sessionmaker(bind=engine)
        try:
            with Session() as db:
                ch = db.query(Challenge).filter(Challenge.slug == EVENT_SLUG).one()
                assert ch.title == PUBLIC_TITLE
                assert ch.description == PUBLIC_TEASER
                assert ch.rules is None
                assert _as_utc(ch.release_at) == datetime(2027, 1, 23, 14, 0, tzinfo=timezone.utc)
                assert _as_utc(ch.deadline_at) == datetime(2027, 1, 23, 23, 0, tzinfo=timezone.utc)
        finally:
            engine.dispose()


def test_migration_0002_downgrade_preserves_custom_challenge_content():
    from app.core.event import EVENT_SLUG

    with _temp_sqlite_db() as (sqlite_url, cfg):
        command.upgrade(cfg, "head")
        engine = create_engine(sqlite_url)
        Session = sessionmaker(bind=engine)
        try:
            with Session() as db:
                ch = db.query(Challenge).filter(Challenge.slug == EVENT_SLUG).one()
                ch.title = "Reto Real"
                ch.description = "Descripción real"
                ch.rules = "Reglas reales"
                db.commit()
        finally:
            engine.dispose()

        command.downgrade(cfg, "20261102_0001")
        engine = create_engine(sqlite_url)
        Session = sessionmaker(bind=engine)
        try:
            with Session() as db:
                ch = db.query(Challenge).filter(Challenge.slug == EVENT_SLUG).first()
                assert ch is not None
                assert ch.title == "Reto Real"
        finally:
            engine.dispose()

    with _temp_sqlite_db() as (sqlite_url, cfg):
        command.upgrade(cfg, "head")
        command.downgrade(cfg, "20261102_0001")
        engine = create_engine(sqlite_url)
        Session = sessionmaker(bind=engine)
        try:
            with Session() as db:
                ch = db.query(Challenge).filter(Challenge.slug == EVENT_SLUG).first()
                assert ch is None
        finally:
            engine.dispose()


def test_alembic_cli_uses_database_url_env_over_ini(tmp_path):
    """CLI `alembic upgrade head` must honor DATABASE_URL instead of falling back to localhost ini URL."""
    import subprocess
    import sys

    backend_dir = Path(__file__).resolve().parent.parent
    db_file = tmp_path / "cli_env_override.db"
    db_url = f"sqlite:///{db_file.as_posix()}"

    env = os.environ.copy()
    env["DATABASE_URL"] = db_url

    proc = subprocess.run(
        [sys.executable, "-m", "alembic", "upgrade", "head"],
        cwd=str(backend_dir),
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    assert proc.returncode == 0, f"stdout={proc.stdout}\nstderr={proc.stderr}"

    engine = create_engine(db_url)
    try:
        with engine.connect() as conn:
            rev = conn.execute(text("SELECT version_num FROM alembic_version")).scalar_one()
            assert rev == "20261121_0004"
    finally:
        engine.dispose()

