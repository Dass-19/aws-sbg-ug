"""Tests for Plan 004: provider allowlist (S4), role claim isolation (S5/A3), disabled users (A4), CLI set-role, and GitHub policy (G3/G4)."""
from google.oauth2 import id_token

from app import cli
from app.core import config
from app.models.user import User


def _mock_firebase(monkeypatch, claims: dict):
    monkeypatch.setattr(config.settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(config.settings, "FIREBASE_PROJECT_ID", "clubug")
    monkeypatch.setattr(
        id_token,
        "verify_firebase_token",
        lambda token, req, audience=None: claims,
    )


def test_anonymous_provider_rejected(client, monkeypatch):
    _mock_firebase(
        monkeypatch,
        {
            "sub": "uid_anon_1",
            "email": "anon@ug.edu.ec",
            "email_verified": True,
            "firebase": {"sign_in_provider": "anonymous"},
        },
    )
    res = client.post("/api/v1/auth/sync", headers={"Authorization": "Bearer fake-jwt"})
    assert res.status_code == 403


def test_unknown_provider_rejected(client, monkeypatch):
    _mock_firebase(
        monkeypatch,
        {
            "sub": "uid_fb_1",
            "email": "fb@ug.edu.ec",
            "email_verified": True,
            "firebase": {"sign_in_provider": "facebook.com"},
        },
    )
    res = client.post("/api/v1/auth/sync", headers={"Authorization": "Bearer fake-jwt"})
    assert res.status_code == 403


def test_google_and_password_accepted(client, monkeypatch):
    for provider, uid, email in (
        ("google.com", "uid_goog_ok", "goog@ug.edu.ec"),
        ("password", "uid_pass_ok", "pass@ug.edu.ec"),
    ):
        _mock_firebase(
            monkeypatch,
            {
                "sub": uid,
                "email": email,
                "email_verified": True,
                "name": "Usuario Valido",
                "firebase": {"sign_in_provider": provider},
            },
        )
        res = client.post("/api/v1/auth/sync", headers={"Authorization": "Bearer fake-jwt"})
        assert res.status_code == 200
        assert res.json()["email"] == email


def test_role_claim_ignored_on_create_and_link(client, db_session, monkeypatch):
    # 1. Creating a user with role="organizer" in Firebase token must still create "participant"
    _mock_firebase(
        monkeypatch,
        {
            "sub": "uid_claim_new",
            "email": "newclaim@ug.edu.ec",
            "email_verified": True,
            "name": "Hacker Aspirante",
            "role": "organizer",
            "firebase": {"sign_in_provider": "google.com"},
        },
    )
    res_new = client.post("/api/v1/auth/sync", headers={"Authorization": "Bearer fake-jwt"})
    assert res_new.status_code == 200
    assert res_new.json()["role"] == "participant"

    # 2. Linking an existing participant with a token claiming role="admin" must NOT escalate role
    existing = User(
        firebase_uid="old_uid_link",
        email="linkclaim@ug.edu.ec",
        full_name="Original",
        role="participant",
    )
    db_session.add(existing)
    db_session.commit()

    _mock_firebase(
        monkeypatch,
        {
            "sub": "new_uid_link",
            "email": "linkclaim@ug.edu.ec",
            "email_verified": True,
            "name": "Updated Name",
            "role": "admin",
            "firebase": {"sign_in_provider": "google.com"},
        },
    )
    res_link = client.post("/api/v1/auth/sync", headers={"Authorization": "Bearer fake-jwt"})
    assert res_link.status_code == 200
    assert res_link.json()["role"] == "participant"


def test_cli_set_role_and_disabled_user_rejected(client, db_session, auth_headers):
    headers = auth_headers("participant", uid="uid_cli_target", email="target@ug.edu.ec")
    sync_res = client.post("/api/v1/auth/sync", headers=headers)
    assert sync_res.status_code == 200
    assert sync_res.json()["role"] == "participant"

    # Promote via CLI
    rc = cli.main(
        ["set-role", "--email", "target@ug.edu.ec", "--role", "judge"],
        session_factory=lambda: db_session,
    )
    assert rc == 0
    db_session.expire_all()
    me = client.get("/api/v1/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["role"] == "judge"

    # Invalid role rejected
    rc_bad = cli.main(
        ["set-role", "--email", "target@ug.edu.ec", "--role", "superroot"],
        session_factory=lambda: db_session,
    )
    assert rc_bad != 0

    # Disable user via CLI -> immediate 403
    rc_dis = cli.main(
        ["set-disabled", "--email", "target@ug.edu.ec", "--disabled", "true"],
        session_factory=lambda: db_session,
    )
    assert rc_dis == 0
    db_session.expire_all()
    blocked = client.get("/api/v1/auth/me", headers=headers)
    assert blocked.status_code == 403

    # Re-enable user via CLI -> 200 again
    rc_en = cli.main(
        ["set-disabled", "--email", "target@ug.edu.ec", "--disabled", "false"],
        session_factory=lambda: db_session,
    )
    assert rc_en == 0
    db_session.expire_all()
    unblocked = client.get("/api/v1/auth/me", headers=headers)
    assert unblocked.status_code == 200


def test_github_unverified_new_user_rejected_g3c(client, monkeypatch):
    _mock_firebase(
        monkeypatch,
        {
            "sub": "uid_gh_new",
            "email": "ghuser@users.noreply.github.com",
            "email_verified": False,
            "name": "GH New",
            "firebase": {"sign_in_provider": "github.com"},
        },
    )
    res = client.post("/api/v1/auth/sync", headers={"Authorization": "Bearer fake-jwt"})
    assert res.status_code == 403
    assert "vincula" in res.json()["detail"].lower()


def test_github_linked_user_accepted_and_updates_github_login(client, db_session, monkeypatch):
    # User previously registered via Google (same firebase_uid once linked via linkWithPopup/linkWithCredential)
    existing = User(
        firebase_uid="uid_gh_linked",
        email="builder@ug.edu.ec",
        full_name="Builder UG",
        role="participant",
    )
    db_session.add(existing)
    db_session.commit()

    _mock_firebase(
        monkeypatch,
        {
            "sub": "uid_gh_linked",
            "email": "builder@ug.edu.ec",
            "email_verified": False,
            "name": "Builder UG",
            "firebase": {"sign_in_provider": "github.com"},
        },
    )
    res = client.post("/api/v1/auth/sync", headers={"Authorization": "Bearer fake-jwt"})
    assert res.status_code == 200

    patch_res = client.patch(
        "/api/v1/auth/me",
        json={"github_login": "builder-ug"},
        headers={"Authorization": "Bearer fake-jwt"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["github_login"] == "builder-ug"


def test_missing_sign_in_provider_rejected_fail_closed(client, monkeypatch):
    """F2 (S4 fail-closed): tokens Firebase sin claim firebase.sign_in_provider deben rechazarse con 403."""
    _mock_firebase(
        monkeypatch,
        {
            "sub": "uid_no_provider",
            "email": "noprovider@ug.edu.ec",
            "email_verified": True,
            "name": "No Provider",
        },
    )
    res = client.post("/api/v1/auth/sync", headers={"Authorization": "Bearer fake-jwt"})
    assert res.status_code == 403
    assert "proveedor" in res.json()["detail"].lower()


def test_disabled_user_not_mutated_on_verified_email_link(client, db_session, monkeypatch):
    """F1 (A4): una cuenta disabled=True no debe mutar firebase_uid ni full_name antes del 403."""
    blocked = User(
        firebase_uid="uid_blocked_original",
        email="blocked@ug.edu.ec",
        full_name="Nombre Original",
        role="participant",
        disabled=True,
    )
    db_session.add(blocked)
    db_session.commit()

    _mock_firebase(
        monkeypatch,
        {
            "sub": "uid_blocked_new_attempt",
            "email": "blocked@ug.edu.ec",
            "email_verified": True,
            "name": "Nombre Sobrescrito",
            "firebase": {"sign_in_provider": "google.com"},
        },
    )
    res = client.post("/api/v1/auth/sync", headers={"Authorization": "Bearer fake-jwt"})
    assert res.status_code == 403
    assert "deshabilitada" in res.json()["detail"].lower()

    db_session.refresh(blocked)
    assert blocked.firebase_uid == "uid_blocked_original"
    assert blocked.full_name == "Nombre Original"
