"""Verificación de tokens: modo desarrollo vs. producción (Firebase)."""
import pytest
from fastapi import HTTPException

from app.core import auth
from app.core.config import Settings

DEV_TOKEN = "dev:uid_x:x@ug.edu.ec:X:organizer"


def test_settings_default_is_production(monkeypatch):
    monkeypatch.delenv("ENVIRONMENT", raising=False)
    assert Settings(_env_file=None).ENVIRONMENT == "production"


def test_dev_token_rejected_in_production(monkeypatch):
    monkeypatch.setattr(auth.settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(auth.settings, "FIREBASE_PROJECT_ID", "sbg-test")
    with pytest.raises(HTTPException) as exc:
        auth.verify_firebase_token(DEV_TOKEN)
    assert exc.value.status_code == 401


def test_dev_token_accepted_in_development(monkeypatch):
    monkeypatch.setattr(auth.settings, "ENVIRONMENT", "development")
    claims = auth.verify_firebase_token(DEV_TOKEN)
    assert claims["uid"] == "uid_x"
    assert claims["role"] == "organizer"


def test_production_without_project_id_fails_closed(monkeypatch):
    monkeypatch.setattr(auth.settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(auth.settings, "FIREBASE_PROJECT_ID", "")
    with pytest.raises(HTTPException) as exc:
        auth.verify_firebase_token("a.b.c")
    assert exc.value.status_code == 401


def test_production_verifies_audience_and_maps_uid(monkeypatch):
    from google.oauth2 import id_token

    seen = {}

    def fake_verify(token, request, audience=None):
        seen["audience"] = audience
        return {"sub": "firebase_uid_1", "email": "a@ug.edu.ec"}

    monkeypatch.setattr(auth.settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(auth.settings, "FIREBASE_PROJECT_ID", "sbg-test")
    monkeypatch.setattr(id_token, "verify_firebase_token", fake_verify)
    claims = auth.verify_firebase_token("a.b.c")
    assert seen["audience"] == "sbg-test"
    assert claims["uid"] == "firebase_uid_1"


def test_production_error_does_not_leak_details(monkeypatch):
    from google.oauth2 import id_token

    def boom(token, request, audience=None):
        raise ValueError("detalle interno secreto")

    monkeypatch.setattr(auth.settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(auth.settings, "FIREBASE_PROJECT_ID", "sbg-test")
    monkeypatch.setattr(id_token, "verify_firebase_token", boom)
    with pytest.raises(HTTPException) as exc:
        auth.verify_firebase_token("a.b.c")
    assert "secreto" not in exc.value.detail


# --- Vinculación por email: solo con email_verified ---------------------------

def _client_with_payload(monkeypatch, payload):
    from fastapi.testclient import TestClient
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker
    from sqlalchemy.pool import StaticPool
    from app.main import app
    from app.core.database import Base, get_db
    from app.models.user import User

    engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False},
                           poolclass=StaticPool)
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    db = Session()
    db.add(User(firebase_uid="uid_org", email="org@ug.edu.ec",
                full_name="Organizadora", role="organizer"))
    db.commit()

    def _get_db():
        s = Session()
        try:
            yield s
        finally:
            s.close()

    monkeypatch.setitem(app.dependency_overrides, get_db, _get_db)
    monkeypatch.setattr(auth, "verify_firebase_token", lambda token: dict(payload))
    return TestClient(app), Session


def test_unverified_email_cannot_take_over_existing_account(monkeypatch):
    client, _ = _client_with_payload(monkeypatch, {
        "uid": "uid_attacker",
        "email": "org@ug.edu.ec",
        "email_verified": False,
        "firebase": {"sign_in_provider": "password"},
    })
    res = client.get("/api/v1/auth/me", headers={"Authorization": "Bearer x"})
    assert res.status_code == 409
    assert "organizer" not in res.text


def test_verified_email_links_existing_account(monkeypatch):
    client, Session = _client_with_payload(monkeypatch, {
        "uid": "uid_google",
        "email": "org@ug.edu.ec",
        "email_verified": True,
        "firebase": {"sign_in_provider": "google.com"},
    })
    res = client.get("/api/v1/auth/me", headers={"Authorization": "Bearer x"})
    assert res.status_code == 200
    assert res.json()["role"] == "organizer"
