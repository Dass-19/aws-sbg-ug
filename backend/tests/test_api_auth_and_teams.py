"""API tests for auth synchronization, challenge retrieval, and teams."""
from datetime import datetime, timezone


def test_auth_sync_and_me(client, auth_headers):
    headers = auth_headers(
        "participant",
        uid="uid_grace",
        email="grace@hopper.org",
        name="Grace Hopper",
    )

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


def test_auth_reconcile_existing_email_with_new_uid(client, auth_headers):
    """Verify that logging in with the same email but a new UID reconciles without IntegrityError."""
    headers_1 = auth_headers(
        "participant",
        uid="uid_old_123",
        email="hacker@ug.edu.ec",
        name="Hacker Uno",
    )
    res1 = client.post("/api/v1/auth/sync", headers=headers_1)
    assert res1.status_code == 200
    user_id_1 = res1.json()["id"]

    # Now simulate a re-login with the same email but a newly generated UID
    headers_2 = auth_headers(
        "participant",
        uid="uid_new_999",
        email="hacker@ug.edu.ec",
        name="Hacker Uno Renombrado",
    )
    res2 = client.post("/api/v1/auth/sync", headers=headers_2)
    assert res2.status_code == 200
    assert res2.json()["id"] == user_id_1
    assert res2.json()["full_name"] == "Hacker Uno Renombrado"


def test_challenge_endpoint_returns_event_challenge(
    client, event_challenge, frozen_now, auth_headers
):
    """Verify GET /api/v1/challenge returns the configured challenge locked before release."""
    frozen_now(datetime(2026, 11, 20, 12, 0, tzinfo=timezone.utc))
    event_challenge()
    headers = auth_headers("participant", uid="uid_tester", email="tester@ug.edu.ec", name="Tester")

    res = client.get("/api/v1/challenge", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "title" in data
    assert data["slug"] == "hackathon-aws-ug-2027"
    assert data["is_unlocked"] is False


def test_team_creation_and_join(client, auth_headers):
    leader_headers = auth_headers(
        "participant",
        uid="uid_leader_1",
        email="alan@turing.org",
        name="Alan Turing",
    )

    # 1. Create team
    create_res = client.post(
        "/api/v1/teams", json={"name": "Enigma Breakers"}, headers=leader_headers
    )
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
    member_headers = auth_headers(
        "participant",
        uid="uid_member_1",
        email="margaret@hamilton.org",
        name="Margaret Hamilton",
    )
    join_res = client.post(
        "/api/v1/teams/join", json={"invite_code": invite_code}, headers=member_headers
    )
    assert join_res.status_code == 200
    assert len(join_res.json()["members"]) == 2
