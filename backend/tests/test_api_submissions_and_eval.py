"""API tests for project submissions, judge scoring, podium, and QR check-in."""
from datetime import datetime, timedelta, timezone


def test_submissions_flow_and_evaluations(
    client, event_challenge, seeded_criteria, frozen_now, auth_headers, complete_profile
):
    now = datetime(2027, 1, 23, 15, 0, tzinfo=timezone.utc)
    event_challenge(
        release_at=now - timedelta(hours=1),
        deadline_at=now + timedelta(hours=8),
    )
    assert len(seeded_criteria) == 4

    # User registers team during open registration window
    hacker_headers = auth_headers(
        "participant",
        uid="uid_hacker_sub",
        email="dev1@test.com",
        name="Dev One",
    )
    frozen_now(datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc))
    complete_profile(hacker_headers)
    team_res = client.post(
        "/api/v1/teams", json={"name": "Cloud Knights"}, headers=hacker_headers
    )
    assert team_res.status_code == 201

    frozen_now(now)

    # Save Draft Submission
    sub_payload = {
        "project_name": "Serverless Security Sentinel",
        "summary": "Real-time threat monitoring on AWS",
        "repo_url": "https://github.com/cloudknights/sentinel",
        "demo_url": "https://youtube.com/watch?v=123",
        "cloud_services": "AWS Lambda, EventBridge, DynamoDB, Bedrock",
        "architecture_url": "https://figma.com/file/architecture-diagram",
        "status": "draft",
    }
    draft_res = client.put("/api/v1/submissions/my", json=sub_payload, headers=hacker_headers)
    assert draft_res.status_code == 200
    assert draft_res.json()["status"] == "draft"

    # Final Submit
    sub_payload["status"] = "submitted"
    final_res = client.put("/api/v1/submissions/my", json=sub_payload, headers=hacker_headers)
    assert final_res.status_code == 200
    assert final_res.json()["status"] == "submitted"
    submission_id = final_res.json()["id"]

    # Judge queries criteria and scores submission in one atomic batch
    judge_headers = auth_headers(
        "judge",
        uid="uid_judge_1",
        email="judge@aws.com",
        name="AWS Senior SA",
    )

    crit_res = client.get("/api/v1/evaluations/criteria", headers=judge_headers)
    assert crit_res.status_code == 200
    criteria = crit_res.json()
    assert len(criteria) >= 4

    score_res = client.put(
        f"/api/v1/evaluations/submissions/{submission_id}/scores",
        json={
            "scores": [
                {
                    "criterion_id": c["id"],
                    "score": 9,
                    "feedback": "Excelente uso de arquitecturas de referencia AWS.",
                }
                for c in criteria
            ]
        },
        headers=judge_headers,
    )
    assert score_res.status_code == 200
    assert score_res.json()["judge_score"] == 9.0

    # Check podium
    podium_res = client.get("/api/v1/evaluations/podium", headers=judge_headers)
    assert podium_res.status_code == 200
    podium = podium_res.json()
    assert len(podium) == 1
    assert podium[0]["team_name"] == "Cloud Knights"
    assert podium[0]["rank"] == 1
    assert podium[0]["final_score"] == 9.0
    assert podium[0]["judges_complete"] == 1
    assert podium[0]["judges_partial"] == 0
    assert podium[0]["auto_submitted"] is False
    assert podium[0]["tied_with_previous"] is False


def test_checkin_qr_flow(client, auth_headers):
    # 1. Participant registers & gets QR hash
    part_headers = auth_headers(
        "participant",
        uid="uid_p_checkin",
        email="part@ug.edu.ec",
        name="Estudiante UG",
    )
    me = client.get("/api/v1/auth/me", headers=part_headers).json()
    qr_hash = me["qr_code_hash"]
    assert qr_hash is not None

    # 2. Organizer scans participant's QR
    org_headers = auth_headers(
        "organizer",
        uid="uid_staff",
        email="staff@ug.edu.ec",
        name="Staff UG",
    )

    scan_res = client.post("/api/v1/checkin/scan", json={"qr_hash": qr_hash}, headers=org_headers)
    assert scan_res.status_code == 200
    data = scan_res.json()
    assert data["success"] is True
    assert data["already_checked_in"] is False
    assert data["user"]["checked_in"] is True

    # 3. Repeat scan detects duplicate
    dup_scan = client.post("/api/v1/checkin/scan", json={"qr_hash": qr_hash}, headers=org_headers)
    assert dup_scan.status_code == 200
    assert dup_scan.json()["already_checked_in"] is True
