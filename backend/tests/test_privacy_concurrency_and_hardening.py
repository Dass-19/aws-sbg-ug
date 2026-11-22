"""Tests for 4F: team privacy, locking/concurrency, atomic check-in, unverified email 403, and safe logging."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import logging
import os
import threading

from fastapi.testclient import TestClient
import pytest

from app.core import auth
from app.main import app
from app.models.team import Team, TeamMember
from app.models.user import User


def _as_utc(raw) -> datetime:
    if isinstance(raw, str):
        dt = datetime.fromisoformat(raw.replace("Z", "+00:00"))
    else:
        dt = raw
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def test_team_members_do_not_expose_qr_or_email(client, auth_headers, frozen_now, complete_profile):
    frozen_now(datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc))
    leader_headers = auth_headers(
        "participant",
        uid="uid_priv_1",
        email="leader.secret@ug.edu.ec",
        name="Leader Uno",
    )
    member_headers = auth_headers(
        "participant",
        uid="uid_priv_2",
        email="member.secret@ug.edu.ec",
        name="Member Dos",
    )
    complete_profile(leader_headers, phone="+593 99 111 2222")
    complete_profile(member_headers, phone="+593 99 333 4444")

    create_res = client.post("/api/v1/teams", json={"name": "Privacy Team"}, headers=leader_headers)
    assert create_res.status_code == 201
    invite_code = create_res.json()["invite_code"]

    join_res = client.post("/api/v1/teams/join", json={"invite_code": invite_code}, headers=member_headers)
    assert join_res.status_code == 200

    leader_team_res = client.get("/api/v1/teams/my", headers=leader_headers)
    member_team_res = client.get("/api/v1/teams/my", headers=member_headers)
    assert leader_team_res.status_code == 200
    assert member_team_res.status_code == 200

    for payload in (create_res.json(), join_res.json(), leader_team_res.json(), member_team_res.json()):
        for member in payload["members"]:
            user_obj = member["user"]
            assert "email" not in user_obj
            assert "phone" not in user_obj
            assert "qr_code_hash" not in user_obj
            assert {"id", "full_name", "university", "role", "checked_in"} <= set(user_obj.keys())

    # Full payload dump must never leak private emails, phones, or qr_code_hash
    for payload in (leader_team_res.text, member_team_res.text):
        assert "leader.secret@ug.edu.ec" not in payload
        assert "member.secret@ug.edu.ec" not in payload
        assert "111 2222" not in payload
        assert "333 4444" not in payload
        assert "qr_code_hash" not in payload


def test_sixth_member_rejected(client, auth_headers, frozen_now, complete_profile):
    frozen_now(datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc))
    leader_headers = auth_headers("participant", uid="uid_m1", email="m1@ug.edu.ec", name="Member 1")
    complete_profile(leader_headers)
    create_res = client.post("/api/v1/teams", json={"name": "Five Max Team"}, headers=leader_headers)
    assert create_res.status_code == 201
    code = create_res.json()["invite_code"]

    for idx in range(2, 6):
        h = auth_headers("participant", uid=f"uid_m{idx}", email=f"m{idx}@ug.edu.ec", name=f"Member {idx}")
        complete_profile(h)
        res = client.post("/api/v1/teams/join", json={"invite_code": code}, headers=h)
        assert res.status_code == 200
        assert len(res.json()["members"]) == idx

    sixth_headers = auth_headers("participant", uid="uid_m6", email="m6@ug.edu.ec", name="Member 6")
    complete_profile(sixth_headers)
    sixth_res = client.post("/api/v1/teams/join", json={"invite_code": code}, headers=sixth_headers)
    assert sixth_res.status_code == 400

    team_res = client.get("/api/v1/teams/my", headers=leader_headers)
    assert len(team_res.json()["members"]) == 5


@pytest.mark.skipif(
    not os.getenv("TEST_DATABASE_URL", "").strip(),
    reason="Concurrencia real con SELECT ... FOR UPDATE requiere TEST_DATABASE_URL (PostgreSQL)",
)
def test_concurrent_join_never_exceeds_five(client, db_session, auth_headers, frozen_now, complete_profile):
    frozen_now(datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc))
    leader_headers = auth_headers("participant", uid="uid_conc_1", email="c1@ug.edu.ec", name="Conc 1")
    complete_profile(leader_headers)
    create_res = client.post("/api/v1/teams", json={"name": "Concurrent Team"}, headers=leader_headers)
    assert create_res.status_code == 201
    team_id = create_res.json()["id"]
    code = create_res.json()["invite_code"]

    for idx in range(2, 5):
        h = auth_headers("participant", uid=f"uid_conc_{idx}", email=f"c{idx}@ug.edu.ec", name=f"Conc {idx}")
        complete_profile(h)
        assert client.post("/api/v1/teams/join", json={"invite_code": code}, headers=h).status_code == 200

    # Pre-sync candidates 5 & 6 so concurrency strictly exercises team join locking
    h5 = auth_headers("participant", uid="uid_conc_5", email="c5@ug.edu.ec", name="Conc 5")
    h6 = auth_headers("participant", uid="uid_conc_6", email="c6@ug.edu.ec", name="Conc 6")
    complete_profile(h5)
    complete_profile(h6)

    barrier = threading.Barrier(2)

    def _attempt_join(hdrs):
        barrier.wait(timeout=5)
        with TestClient(app) as c:
            return c.post("/api/v1/teams/join", json={"invite_code": code}, headers=hdrs).status_code

    with ThreadPoolExecutor(max_workers=2) as pool:
        f5 = pool.submit(_attempt_join, h5)
        f6 = pool.submit(_attempt_join, h6)
        statuses = sorted([f5.result(), f6.result()])

    assert statuses[0] == 200
    assert statuses[1] in (400, 409)
    db_session.expire_all()
    count = (
        db_session.query(TeamMember)
        .filter(TeamMember.team_id == __import__("uuid").UUID(team_id))
        .count()
    )
    assert count == 5


def test_checkin_second_scan_keeps_first_timestamp(client, frozen_now, auth_headers):
    t1 = datetime(2027, 1, 23, 13, 30, tzinfo=timezone.utc)
    t2 = t1 + timedelta(minutes=25)
    frozen_now(t1)

    part_headers = auth_headers("participant", uid="uid_chk_p", email="chkp@ug.edu.ec", name="Check P")
    org_headers = auth_headers("organizer", uid="uid_chk_o", email="chko@ug.edu.ec", name="Check Org")
    qr_hash = client.get("/api/v1/auth/me", headers=part_headers).json()["qr_code_hash"]

    first_res = client.post("/api/v1/checkin/scan", json={"qr_hash": qr_hash}, headers=org_headers)
    assert first_res.status_code == 200
    first_data = first_res.json()
    assert first_data["already_checked_in"] is False
    assert _as_utc(first_data["timestamp"]) == t1
    assert _as_utc(first_data["user"]["checked_in_at"]) == t1

    frozen_now(t2)
    second_res = client.post("/api/v1/checkin/scan", json={"qr_hash": qr_hash}, headers=org_headers)
    assert second_res.status_code == 200
    second_data = second_res.json()
    assert second_data["already_checked_in"] is True
    assert _as_utc(second_data["timestamp"]) == t1
    assert _as_utc(second_data["user"]["checked_in_at"]) == t1

    missing_res = client.post("/api/v1/checkin/scan", json={"qr_hash": "does_not_exist"}, headers=org_headers)
    assert missing_res.status_code == 404


def test_create_team_duplicate_name_409(client, auth_headers, frozen_now, complete_profile):
    frozen_now(datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc))
    h1 = auth_headers("participant", uid="uid_dup_1", email="dup1@ug.edu.ec", name="Dup 1")
    h2 = auth_headers("participant", uid="uid_dup_2", email="dup2@ug.edu.ec", name="Dup 2")
    complete_profile(h1)
    complete_profile(h2)

    res1 = client.post("/api/v1/teams", json={"name": "AWS Builders UG"}, headers=h1)
    assert res1.status_code == 201

    res2 = client.post("/api/v1/teams", json={"name": "AWS Builders UG"}, headers=h2)
    assert res2.status_code == 409


def test_create_team_retries_invite_code_collision(client, db_session, auth_headers, frozen_now, complete_profile, monkeypatch):
    from app.api.v1 import teams as teams_router

    frozen_now(datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc))
    h1 = auth_headers("participant", uid="uid_col_1", email="col1@ug.edu.ec", name="Col 1")
    complete_profile(h1)
    res1 = client.post("/api/v1/teams", json={"name": "First Code Team"}, headers=h1)
    assert res1.status_code == 201
    existing_code = res1.json()["invite_code"]

    codes = iter([existing_code, "NEWC02"])
    monkeypatch.setattr(teams_router, "generate_invite_code", lambda: next(codes))

    h2 = auth_headers("participant", uid="uid_col_2", email="col2@ug.edu.ec", name="Col 2")
    complete_profile(h2)
    res2 = client.post("/api/v1/teams", json={"name": "Second Retry Team"}, headers=h2)
    assert res2.status_code == 201
    assert res2.json()["invite_code"] == "NEWC02"
    assert db_session.query(Team).count() == 2


def test_unverified_email_does_not_create_user(client, db_session, monkeypatch):
    monkeypatch.setattr(
        auth,
        "verify_firebase_token",
        lambda _token: {
            "uid": "uid_unverified_new",
            "email": "sinverificar@ug.edu.ec",
            "name": "Sin Verificar",
            "email_verified": False,
            "firebase": {"sign_in_provider": "password"},
        },
    )

    res = client.post("/api/v1/auth/sync", headers={"Authorization": "Bearer fake-token"})
    assert res.status_code == 403
    assert "verifica" in res.json()["detail"].lower()
    assert db_session.query(User).filter(User.firebase_uid == "uid_unverified_new").count() == 0
    assert db_session.query(User).count() == 0


def test_auth_error_log_does_not_include_exception_message(monkeypatch, caplog):
    from fastapi import HTTPException
    from google.oauth2 import id_token

    def _boom(_token, _request, audience=None):
        raise ValueError("SECRET_RAW_JWT_TOKEN_LEAK")

    monkeypatch.setattr(auth.settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(auth.settings, "FIREBASE_PROJECT_ID", "sbg-test")
    monkeypatch.setattr(id_token, "verify_firebase_token", _boom)

    with caplog.at_level(logging.WARNING, logger="app.core.auth"):
        with pytest.raises(HTTPException) as exc:
            auth.verify_firebase_token("raw.jwt.token")
        assert exc.value.status_code == 401

    messages = [rec.getMessage() for rec in caplog.records]
    assert any("ValueError" in msg for msg in messages), f"Captured logs: {caplog.text!r}"
    assert all("SECRET_RAW_JWT_TOKEN_LEAK" not in msg for msg in messages)
