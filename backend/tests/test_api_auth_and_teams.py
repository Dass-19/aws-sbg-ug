import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.core.database import Base, get_db

# In-memory test DB shared across requests via StaticPool
test_engine = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
Base.metadata.create_all(test_engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def test_auth_sync_and_me():
    token = "dev:uid_grace:grace@hopper.org:Grace Hopper:participant"
    headers = {"Authorization": f"Bearer {token}"}

    # Sync
    res = client.post("/api/v1/auth/sync", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert data["email"] == "grace@hopper.org"
    assert data["full_name"] == "Grace Hopper"
    assert data["role"] == "participant"
    assert data["qr_code_hash"] is not None

    # Get /me
    res_me = client.get("/api/v1/auth/me", headers=headers)
    assert res_me.status_code == 200
    assert res_me.json()["id"] == data["id"]


def test_auth_reconcile_existing_email_with_new_uid():
    """Verify that logging in with the same email but a new UID reconciles without IntegrityError."""
    token_1 = "dev:uid_old_123:hacker@ug.edu.ec:Hacker Uno:participant"
    res1 = client.post("/api/v1/auth/sync", headers={"Authorization": f"Bearer {token_1}"})
    assert res1.status_code == 200
    user_id_1 = res1.json()["id"]

    # Now simulate a re-login with the same email but a newly generated UID
    token_2 = "dev:uid_new_999:hacker@ug.edu.ec:Hacker Uno Renombrado:participant"
    res2 = client.post("/api/v1/auth/sync", headers={"Authorization": f"Bearer {token_2}"})
    assert res2.status_code == 200
    assert res2.json()["id"] == user_id_1
    assert res2.json()["full_name"] == "Hacker Uno Renombrado"


def test_challenge_endpoint_auto_seeds():
    """Verify GET /api/v1/challenge returns the challenge without 500 or 404."""
    token = "dev:uid_tester:tester@ug.edu.ec:Tester:participant"
    headers = {"Authorization": f"Bearer {token}"}

    res = client.get("/api/v1/challenge", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "title" in data
    assert data["slug"] == "hackathon-aws-ug-2027"
    assert data["is_unlocked"] is False


def test_team_creation_and_join():
    leader_token = "dev:uid_leader_1:alan@turing.org:Alan Turing:participant"
    leader_headers = {"Authorization": f"Bearer {leader_token}"}

    # 1. Create team
    create_res = client.post("/api/v1/teams", json={"name": "Enigma Breakers"}, headers=leader_headers)
    assert create_res.status_code == 201
    team = create_res.json()
    assert team["name"] == "Enigma Breakers"
    invite_code = team["invite_code"]
    assert len(invite_code) == 6

    # 2. Check /teams/my
    my_team = client.get("/api/v1/teams/my", headers=leader_headers)
    assert my_team.status_code == 200
    assert my_team.json()["id"] == team["id"]
    assert len(my_team.json()["members"]) == 1

    # 3. Second user joins using code
    member_token = "dev:uid_member_1:margaret@hamilton.org:Margaret Hamilton:participant"
    member_headers = {"Authorization": f"Bearer {member_token}"}
    join_res = client.post("/api/v1/teams/join", json={"invite_code": invite_code}, headers=member_headers)
    assert join_res.status_code == 200
    assert len(join_res.json()["members"]) == 2
