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


def test_team_creation_and_join(client, auth_headers, frozen_now, complete_profile):
    frozen_now(datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc))
    leader_headers = auth_headers(
        "participant",
        uid="uid_leader_1",
        email="alan@turing.org",
        name="Alan Turing",
    )
    complete_profile(leader_headers, participant_type="student", university="Universidad de Guayaquil")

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

    # 3. Second user joins using code (professional profile)
    member_headers = auth_headers(
        "participant",
        uid="uid_member_1",
        email="margaret@hamilton.org",
        name="Margaret Hamilton",
    )
    complete_profile(
        member_headers,
        participant_type="professional",
        university="",
        job_role="Cloud Architect",
        company="AWS Partner EC",
        phone="+593 98 765 4321",
        social_url="https://linkedin.com/in/mhamilton",
    )
    join_res = client.post(
        "/api/v1/teams/join", json={"invite_code": invite_code}, headers=member_headers
    )
    assert join_res.status_code == 200
    assert len(join_res.json()["members"]) == 2


def test_registration_status_windows(client, frozen_now):
    # Before Dec 18, 2026 10:00 GMT-5 (15:00 UTC)
    frozen_now(datetime(2026, 12, 18, 14, 59, 59, tzinfo=timezone.utc))
    res_upcoming = client.get("/api/v1/teams/registration-status")
    assert res_upcoming.status_code == 200
    assert res_upcoming.json()["status"] == "upcoming"
    assert res_upcoming.json()["is_open"] is False

    # Exactly at Dec 18, 2026 10:00 GMT-5 (15:00 UTC)
    frozen_now(datetime(2026, 12, 18, 15, 0, 0, tzinfo=timezone.utc))
    res_open = client.get("/api/v1/teams/registration-status")
    assert res_open.status_code == 200
    assert res_open.json()["status"] == "open"
    assert res_open.json()["is_open"] is True

    # At Jan 17, 2027 10:00 GMT-5 (15:00 UTC) -> closed
    frozen_now(datetime(2027, 1, 17, 15, 0, 0, tzinfo=timezone.utc))
    res_closed = client.get("/api/v1/teams/registration-status")
    assert res_closed.status_code == 200
    assert res_closed.json()["status"] == "closed"
    assert res_closed.json()["is_open"] is False


def test_registration_blocked_for_participants_outside_window_and_staff_bypass(
    client, auth_headers, frozen_now, complete_profile
):
    # Before opening
    frozen_now(datetime(2026, 11, 21, 15, 0, tzinfo=timezone.utc))
    part_headers = auth_headers("participant", uid="uid_early", email="early@ug.edu.ec", name="Early Bird")
    complete_profile(part_headers)

    early_res = client.post("/api/v1/teams", json={"name": "Too Early"}, headers=part_headers)
    assert early_res.status_code == 403
    assert "18 de diciembre" in early_res.json()["detail"]

    # Organizer bypasses window once profile is complete
    org_headers = auth_headers("organizer", uid="uid_org_bypass", email="org@ug.edu.ec", name="Org Tester")
    incomplete_org = client.post("/api/v1/teams", json={"name": "Org Team"}, headers=org_headers)
    assert incomplete_org.status_code == 400
    assert "perfil" in incomplete_org.json()["detail"].lower()

    complete_profile(org_headers, participant_type="both", job_role="Tech Lead", company="UG")
    org_res = client.post("/api/v1/teams", json={"name": "Org Team"}, headers=org_headers)
    assert org_res.status_code == 201
    org_code = org_res.json()["invite_code"]

    # Participant still cannot join before opening
    early_join = client.post("/api/v1/teams/join", json={"invite_code": org_code}, headers=part_headers)
    assert early_join.status_code == 403

    # After closing (Jan 17, 2027 10:00 GMT-5)
    frozen_now(datetime(2027, 1, 17, 15, 0, 1, tzinfo=timezone.utc))
    late_res = client.post("/api/v1/teams", json={"name": "Too Late"}, headers=part_headers)
    assert late_res.status_code == 403
    assert "17 de enero" in late_res.json()["detail"]


def test_profile_completion_required_before_creating_team(client, auth_headers, frozen_now):
    frozen_now(datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc))
    headers = auth_headers("participant", uid="uid_prof_req", email="prof@ug.edu.ec", name="Builder UG")

    # No profile yet -> 400
    res = client.post("/api/v1/teams", json={"name": "Sin Perfil"}, headers=headers)
    assert res.status_code == 400
    assert "perfil" in res.json()["detail"].lower()

    # Invalid phone -> 400
    bad_phone = client.patch(
        "/api/v1/auth/me",
        json={
            "participant_type": "student",
            "university": "UG",
            "phone": "123",
            "social_url": "@builderug",
        },
        headers=headers,
    )
    assert bad_phone.status_code == 400

    # Complete profile -> profile_completed=True -> team creation succeeds
    ok_prof = client.patch(
        "/api/v1/auth/me",
        json={
            "participant_type": "both",
            "university": "Universidad de Guayaquil",
            "career": "Ciencia de Datos",
            "job_role": "Data Analyst",
            "company": "FinTech EC",
            "phone": "+593 99 555 1234",
            "social_url": "https://linkedin.com/in/builder-ug",
        },
        headers=headers,
    )
    assert ok_prof.status_code == 200
    assert ok_prof.json()["profile_completed"] is True

    ok_team = client.post("/api/v1/teams", json={"name": "Con Perfil"}, headers=headers)
    assert ok_team.status_code == 201
