from datetime import datetime, timezone, timedelta
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.core.database import Base, get_db
from app.models.challenge import Challenge
from app.models.evaluation import EvaluationCriteria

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


def test_submissions_flow_and_evaluations():
    # Setup Challenge
    now = datetime.now(timezone.utc)
    with TestingSessionLocal() as session:
        ch = Challenge(
            title="AWS Cloud Architecture Hack",
            slug="aws-cloud-hack",
            description="Build scalable serverless systems",
            release_at=now - timedelta(hours=1),
            deadline_at=now + timedelta(hours=12),
            is_active=True,
        )
        session.add(ch)
        session.commit()

    # User creates team
    hacker_token = "dev:uid_hacker_sub:dev1@test.com:Dev One:participant"
    hacker_headers = {"Authorization": f"Bearer {hacker_token}"}
    team_res = client.post("/api/v1/teams", json={"name": "Cloud Knights"}, headers=hacker_headers)
    assert team_res.status_code == 201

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

    # Judge queries criteria
    crit_res = client.get("/api/v1/evaluations/criteria")
    assert crit_res.status_code == 200
    criteria = crit_res.json()
    assert len(criteria) >= 4

    # Judge scores submission
    judge_token = "dev:uid_judge_1:judge@aws.com:AWS Senior SA:judge"
    judge_headers = {"Authorization": f"Bearer {judge_token}"}

    for c in criteria:
        score_res = client.post(
            "/api/v1/evaluations/score",
            json={
                "submission_id": submission_id,
                "criterion_id": c["id"],
                "score": 9,
                "feedback": "Excelente uso de arquitecturas de referencia AWS.",
            },
            headers=judge_headers,
        )
        assert score_res.status_code == 200

    # Check podium
    podium_res = client.get("/api/v1/evaluations/podium", headers=judge_headers)
    assert podium_res.status_code == 200
    podium = podium_res.json()
    assert len(podium) == 1
    assert podium[0]["team_name"] == "Cloud Knights"
    assert podium[0]["rank"] == 1
    assert podium[0]["final_score"] == 9.0


def test_checkin_qr_flow():
    # 1. Participant registers & gets QR hash
    participant_token = "dev:uid_p_checkin:part@ug.edu.ec:Estudiante UG:participant"
    part_headers = {"Authorization": f"Bearer {participant_token}"}
    me = client.get("/api/v1/auth/me", headers=part_headers).json()
    qr_hash = me["qr_code_hash"]
    assert qr_hash is not None

    # 2. Organizer scans participant's QR
    organizer_token = "dev:uid_staff:staff@ug.edu.ec:Staff UG:organizer"
    org_headers = {"Authorization": f"Bearer {organizer_token}"}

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
