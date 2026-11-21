"""Tests for 4C: challenge masking, CLI content loader, dev date override, and Lambda migrate loader."""
from datetime import datetime, timezone
import json
from pathlib import Path
import sys
from types import SimpleNamespace

from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.event import (
    EVENT_DEADLINE_AT,
    EVENT_RELEASE_AT,
    EVENT_SLUG,
    PUBLIC_TEASER,
    PUBLIC_TITLE,
)
from app.models.challenge import Challenge


def _as_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


# --- 4C.1 Masking ------------------------------------------------------------


def test_challenge_masked_for_anonymous_participant_and_judge_before_release(
    client, event_challenge, frozen_now, auth_headers
):
    event_challenge(
        title="Título Confidencial",
        description="Descripción Confidencial",
        rules="Reglas Confidenciales",
        is_active=True,
    )
    frozen_now(datetime(2027, 1, 23, 13, 59, 0, tzinfo=timezone.utc))

    for headers in (None, auth_headers("participant"), auth_headers("judge")):
        res = client.get("/api/v1/challenge", headers=headers)
        assert res.status_code == 200
        data = res.json()
        assert data["title"] == PUBLIC_TITLE
        assert data["description"] == PUBLIC_TEASER
        assert data["rules"] is None
        assert data["is_unlocked"] is False
        assert "Confidencial" not in res.text

    # Con is_active=False sigue enmascarado aunque ya haya pasado release_at
    event_challenge(
        title="Título Confidencial",
        description="Descripción Confidencial",
        rules="Reglas Confidenciales",
        is_active=False,
    )
    frozen_now(datetime(2027, 1, 23, 15, 0, 0, tzinfo=timezone.utc))

    for headers in (None, auth_headers("participant"), auth_headers("judge")):
        res = client.get("/api/v1/challenge", headers=headers)
        assert res.status_code == 200
        data = res.json()
        assert data["title"] == PUBLIC_TITLE
        assert data["description"] == PUBLIC_TEASER
        assert data["rules"] is None
        assert data["is_unlocked"] is False
        assert "Confidencial" not in res.text


def test_challenge_full_for_organizer_before_release(
    client, event_challenge, frozen_now, auth_headers
):
    event_challenge(
        title="Título Confidencial",
        description="Descripción Confidencial",
        rules="Reglas Confidenciales",
        is_active=True,
    )
    frozen_now(datetime(2027, 1, 23, 13, 59, 0, tzinfo=timezone.utc))

    for role in ("organizer", "admin"):
        res = client.get("/api/v1/challenge", headers=auth_headers(role))
        assert res.status_code == 200
        data = res.json()
        assert data["title"] == "Título Confidencial"
        assert data["description"] == "Descripción Confidencial"
        assert data["rules"] == "Reglas Confidenciales"
        assert data["is_unlocked"] is False


def test_challenge_full_for_anonymous_after_release(
    client, event_challenge, frozen_now
):
    event_challenge(
        title="Título Confidencial",
        description="Descripción Confidencial",
        rules="Reglas Confidenciales",
        is_active=True,
    )
    frozen_now(datetime(2027, 1, 23, 14, 0, 0, tzinfo=timezone.utc))

    res = client.get("/api/v1/challenge")
    assert res.status_code == 200
    data = res.json()
    assert data["title"] == "Título Confidencial"
    assert data["description"] == "Descripción Confidencial"
    assert data["rules"] == "Reglas Confidenciales"
    assert data["is_unlocked"] is True


# --- 4C.2 CLI loader ---------------------------------------------------------


def test_cli_load_challenge_upserts_only_content(
    db_engine, db_session, event_challenge, tmp_path
):
    from app.cli import main as cli_main

    event_challenge()
    payload = {
        "title": "Reto Oficial Actualizado",
        "description": "Enunciado oficial del reto.",
        "rules": "1. Regla A\n2. Regla B",
    }
    json_path = tmp_path / "challenge.json"
    json_path.write_text(json.dumps(payload), encoding="utf-8")

    SessionFactory = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)
    assert cli_main(["load-challenge", "--file", str(json_path)], session_factory=SessionFactory) == 0
    assert cli_main(["load-challenge", "--file", str(json_path)], session_factory=SessionFactory) == 0

    db_session.expire_all()
    ch = db_session.query(Challenge).filter(Challenge.slug == EVENT_SLUG).one()
    assert ch.title == "Reto Oficial Actualizado"
    assert ch.description == "Enunciado oficial del reto."
    assert ch.rules == "1. Regla A\n2. Regla B"
    assert _as_utc(ch.release_at) == EVENT_RELEASE_AT.astimezone(timezone.utc)
    assert _as_utc(ch.deadline_at) == EVENT_DEADLINE_AT.astimezone(timezone.utc)
    assert ch.is_active is True


def test_cli_load_challenge_rejects_invalid_json(
    db_engine, db_session, event_challenge, tmp_path
):
    from app.cli import main as cli_main

    event_challenge()
    SessionFactory = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)

    bad_cases = [
        "{json malformado",
        json.dumps({"description": "Sin titulo", "rules": None}),
        json.dumps({"title": "   ", "description": "Titulo blanco", "rules": None}),
        json.dumps({"title": "Ok", "description": "Ok", "rules": None, "extra": "prohibido"}),
    ]
    for idx, content in enumerate(bad_cases):
        bad_file = tmp_path / f"bad_{idx}.json"
        bad_file.write_text(content, encoding="utf-8")
        exit_code = cli_main(
            ["load-challenge", "--file", str(bad_file)],
            session_factory=SessionFactory,
        )
        assert exit_code != 0

    db_session.expire_all()
    ch = db_session.query(Challenge).filter(Challenge.slug == EVENT_SLUG).one()
    assert ch.title == PUBLIC_TITLE
    assert ch.description == PUBLIC_TEASER
    assert ch.rules is None


def test_cli_dry_run_writes_nothing(db_engine, db_session, event_challenge, tmp_path):
    from app.cli import main as cli_main

    event_challenge()
    json_path = tmp_path / "dry.json"
    json_path.write_text(
        json.dumps({"title": "Nuevo", "description": "Desc nueva", "rules": "Regla"}),
        encoding="utf-8",
    )
    SessionFactory = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)
    code = cli_main(
        ["load-challenge", "--file", str(json_path), "--dry-run"],
        session_factory=SessionFactory,
    )
    assert code == 0

    db_session.expire_all()
    ch = db_session.query(Challenge).filter(Challenge.slug == EVENT_SLUG).one()
    assert ch.title == PUBLIC_TITLE
    assert ch.description == PUBLIC_TEASER
    assert ch.rules is None


def test_cli_never_prints_content(
    db_engine, db_session, event_challenge, tmp_path, capsys
):
    from app.cli import main as cli_main

    event_challenge()
    SessionFactory = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)

    valid_file = tmp_path / "secret.json"
    valid_file.write_text(
        json.dumps(
            {
                "title": "SECRETO_TITULO_XYZ",
                "description": "SECRETO_DESC_XYZ",
                "rules": "SECRETO_REGLAS_XYZ",
            }
        ),
        encoding="utf-8",
    )
    assert cli_main(["load-challenge", "--file", str(valid_file)], session_factory=SessionFactory) == 0
    captured = capsys.readouterr()
    combined = captured.out + captured.err
    assert "SECRETO_TITULO_XYZ" not in combined
    assert "SECRETO_DESC_XYZ" not in combined
    assert "SECRETO_REGLAS_XYZ" not in combined
    assert "sha256" in captured.out
    assert "lengths" in captured.out

    invalid_file = tmp_path / "secret_invalid.json"
    invalid_file.write_text(
        json.dumps(
            {
                "title": "",
                "description": "SECRETO_INVALID_VAL_XYZ",
                "extra": "SECRETO_EXTRA_XYZ",
            }
        ),
        encoding="utf-8",
    )
    assert cli_main(["load-challenge", "--file", str(invalid_file)], session_factory=SessionFactory) != 0
    captured_err = capsys.readouterr()
    combined_err = captured_err.out + captured_err.err
    assert "SECRETO_INVALID_VAL_XYZ" not in combined_err
    assert "SECRETO_EXTRA_XYZ" not in combined_err


def test_cli_set_event_dates_refuses_outside_development(
    db_engine, db_session, event_challenge, monkeypatch
):
    from app.cli import main as cli_main
    from app.core import config

    event_challenge()
    SessionFactory = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)

    monkeypatch.setattr(config.settings, "ENVIRONMENT", "production")
    code_prod = cli_main(
        [
            "set-event-dates",
            "--release",
            "2027-02-01T10:00:00Z",
            "--deadline",
            "2027-02-01T19:00:00Z",
        ],
        session_factory=SessionFactory,
    )
    assert code_prod != 0

    db_session.expire_all()
    ch = db_session.query(Challenge).filter(Challenge.slug == EVENT_SLUG).one()
    assert _as_utc(ch.release_at) == EVENT_RELEASE_AT.astimezone(timezone.utc)

    monkeypatch.setattr(config.settings, "ENVIRONMENT", "development")
    code_dev = cli_main(
        [
            "set-event-dates",
            "--release",
            "2027-02-01T10:00:00Z",
            "--deadline",
            "2027-02-01T19:00:00Z",
        ],
        session_factory=SessionFactory,
    )
    assert code_dev == 0

    db_session.expire_all()
    ch = db_session.query(Challenge).filter(Challenge.slug == EVENT_SLUG).one()
    assert _as_utc(ch.release_at) == datetime(2027, 2, 1, 10, 0, tzinfo=timezone.utc)
    assert _as_utc(ch.deadline_at) == datetime(2027, 2, 1, 19, 0, tzinfo=timezone.utc)


# --- 4C.3 Lambda migrate load_challenge -------------------------------------


def test_lambda_migrate_load_challenge_reads_secret(tmp_path, monkeypatch):
    db_file = tmp_path / "lambda_migrate.db"
    db_url = f"sqlite:///{db_file}"

    ini_path = Path(__file__).resolve().parents[1] / "alembic.ini"
    cfg = Config(str(ini_path))
    cfg.set_main_option("sqlalchemy.url", db_url.replace("%", "%%"))
    command.upgrade(cfg, "head")

    monkeypatch.setenv("DATABASE_URL", db_url)
    monkeypatch.setenv("CHALLENGE_SECRET_NAME", "sbg-ug/challenge-content")

    seen = {}

    class FakeSecretsClient:
        def get_secret_value(self, SecretId):
            seen["secret_id"] = SecretId
            return {
                "SecretString": json.dumps(
                    {
                        "title": "Reto Lambda Secreto",
                        "description": "Descripción Lambda Secreta",
                        "rules": "Reglas Lambda Secretas",
                    }
                )
            }

    fake_boto3 = SimpleNamespace(client=lambda service: FakeSecretsClient())
    monkeypatch.setitem(sys.modules, "boto3", fake_boto3)

    from app import lambda_migrate

    result = lambda_migrate.handler({"action": "load_challenge"}, None)
    assert seen["secret_id"] == "sbg-ug/challenge-content"
    assert result["status"] == "ok"
    assert result["action"] == "load_challenge"
    assert "sha256" in result
    assert "lengths" in result
    serialized = json.dumps(result)
    assert "Reto Lambda Secreto" not in serialized
    assert "Descripción Lambda Secreta" not in serialized
    assert "Reglas Lambda Secretas" not in serialized

    engine = create_engine(db_url)
    Session = sessionmaker(bind=engine)
    try:
        with Session() as db:
            ch = db.query(Challenge).filter(Challenge.slug == EVENT_SLUG).one()
            assert ch.title == "Reto Lambda Secreto"
            assert ch.description == "Descripción Lambda Secreta"
            assert ch.rules == "Reglas Lambda Secretas"
            assert _as_utc(ch.release_at) == EVENT_RELEASE_AT.astimezone(timezone.utc)
            assert _as_utc(ch.deadline_at) == EVENT_DEADLINE_AT.astimezone(timezone.utc)
    finally:
        engine.dispose()


def test_lambda_migrate_invalid_secret_does_not_leak_content(tmp_path, monkeypatch):
    """Pydantic/JSON errors in Secrets Manager must never expose secret text via lambda_migrate."""
    import pytest

    db_file = tmp_path / "lambda_migrate_invalid.db"
    db_url = f"sqlite:///{db_file}"

    ini_path = Path(__file__).resolve().parents[1] / "alembic.ini"
    cfg = Config(str(ini_path))
    cfg.set_main_option("sqlalchemy.url", db_url.replace("%", "%%"))
    command.upgrade(cfg, "head")

    monkeypatch.setenv("DATABASE_URL", db_url)
    monkeypatch.setenv("CHALLENGE_SECRET_NAME", "sbg-ug/challenge-content")

    canary = "CANARY_SECRET_TITANIC_NO_LEAK_2027"

    class InvalidSecretsClient:
        def get_secret_value(self, SecretId):
            return {
                "SecretString": json.dumps(
                    {
                        "title": "Reto",
                        "description": "Desc",
                        "unexpected_secret_key": canary,
                    }
                )
            }

    fake_boto3 = SimpleNamespace(client=lambda service: InvalidSecretsClient())
    monkeypatch.setitem(sys.modules, "boto3", fake_boto3)

    from app import lambda_migrate

    with pytest.raises(ValueError) as exc_info:
        lambda_migrate.handler({"action": "load_challenge"}, None)

    msg = str(exc_info.value)
    assert canary not in msg
    assert "input_value" not in msg
    assert "unexpected_secret_key" in msg

