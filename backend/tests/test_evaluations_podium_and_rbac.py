"""Tests for 4E: RBAC matrix, atomic batch scoring, weighted podium algorithm, and judges status."""
from datetime import datetime, timedelta, timezone
from uuid import uuid4

from fastapi.testclient import TestClient
import pytest
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from app.main import app
from app.models.evaluation import Score
from app.models.team import Team
from app.models.user import User


def _as_utc(raw) -> datetime:
    if isinstance(raw, str):
        dt = datetime.fromisoformat(raw.replace("Z", "+00:00"))
    else:
        dt = raw
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def _submission_payload(name: str = "Proyecto AWS", status: str = "submitted") -> dict:
    return {
        "project_name": name,
        "summary": "Arquitectura desplegada exclusivamente en AWS con API Gateway, Lambda y Aurora.",
        "repo_url": "https://github.com/aws-ug/hackathon-app",
        "demo_url": "https://youtu.be/demo123",
        "cloud_services": "AWS: AWS Lambda, Amazon API Gateway, Amazon Aurora | Tech: Python, FastAPI",
        "architecture_url": "https://github.com/aws-ug/hackathon-app",
        "status": status,
    }


def _create_team_submission(
    client,
    auth_headers,
    frozen_now,
    at_time: datetime,
    uid: str,
    team_name: str,
    project_name: str,
    status: str = "submitted",
) -> str:
    headers = auth_headers("participant", uid=uid, email=f"{uid}@ug.edu.ec", name=f"Lead {team_name}")
    frozen_now(datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc))
    prof_res = client.patch(
        "/api/v1/auth/me",
        json={
            "participant_type": "student",
            "university": "Universidad de Guayaquil",
            "phone": "+593 99 000 0001",
            "social_url": "https://linkedin.com/in/aws-ug-team",
        },
        headers=headers,
    )
    assert prof_res.status_code == 200
    team_res = client.post("/api/v1/teams", json={"name": team_name}, headers=headers)
    assert team_res.status_code == 201
    frozen_now(at_time)
    sub_res = client.put(
        "/api/v1/submissions/my",
        json=_submission_payload(project_name, status=status),
        headers=headers,
    )
    assert sub_res.status_code == 200
    return sub_res.json()["id"]


def _batch_payload(criteria, score_values: list[int], feedback: str | None = "Buena solución AWS") -> dict:
    return {
        "scores": [
            {
                "criterion_id": str(c.id),
                "score": score_values[idx],
                "feedback": feedback,
            }
            for idx, c in enumerate(criteria)
        ]
    }


@pytest.mark.parametrize(
    "endpoint_key,role,expected_status",
    [
        # GET /evaluations/criteria -> 401 / 403 / 200 / 200 / 200
        ("criteria", "anonymous", 401),
        ("criteria", "participant", 403),
        ("criteria", "judge", 200),
        ("criteria", "organizer", 200),
        ("criteria", "admin", 200),
        # PUT /evaluations/submissions/{id}/scores -> 401 / 403 / 200 / 200 / 200
        ("batch_scores", "anonymous", 401),
        ("batch_scores", "participant", 403),
        ("batch_scores", "judge", 200),
        ("batch_scores", "organizer", 200),
        ("batch_scores", "admin", 200),
        # GET /evaluations/stats -> 401 / 403 / 200 / 200 / 200
        ("stats", "anonymous", 401),
        ("stats", "participant", 403),
        ("stats", "judge", 200),
        ("stats", "organizer", 200),
        ("stats", "admin", 200),
        # GET /evaluations/podium -> 401 / 403 / 200 / 200 / 200
        ("podium", "anonymous", 401),
        ("podium", "participant", 403),
        ("podium", "judge", 200),
        ("podium", "organizer", 200),
        ("podium", "admin", 200),
        # GET /evaluations/judges/status -> 401 / 403 / 403 / 200 / 200
        ("judges_status", "anonymous", 401),
        ("judges_status", "participant", 403),
        ("judges_status", "judge", 403),
        ("judges_status", "organizer", 200),
        ("judges_status", "admin", 200),
        # GET /submissions/all -> 401 / 403 / 200 / 200 / 200
        ("submissions_all", "anonymous", 401),
        ("submissions_all", "participant", 403),
        ("submissions_all", "judge", 200),
        ("submissions_all", "organizer", 200),
        ("submissions_all", "admin", 200),
        # POST /checkin/scan -> 401 / 403 / 403 / 200 / 200
        ("checkin_scan", "anonymous", 401),
        ("checkin_scan", "participant", 403),
        ("checkin_scan", "judge", 403),
        ("checkin_scan", "organizer", 200),
        ("checkin_scan", "admin", 200),
        # GET /checkin/search -> 401 / 403 / 403 / 200 / 200
        ("checkin_search", "anonymous", 401),
        ("checkin_search", "participant", 403),
        ("checkin_search", "judge", 403),
        ("checkin_search", "organizer", 200),
        ("checkin_search", "admin", 200),
    ],
)
def test_rbac_matrix(
    client,
    event_challenge,
    seeded_criteria,
    frozen_now,
    auth_headers,
    complete_profile,
    endpoint_key,
    role,
    expected_status,
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)

    # Create a submitted project and participant QR target for parametrized requests
    part_headers = auth_headers("participant", uid="uid_rbac_owner", email="owner@ug.edu.ec", name="Part Owner")
    frozen_now(datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc))
    me_res = client.get("/api/v1/auth/me", headers=part_headers)
    assert me_res.status_code == 200
    target_qr = me_res.json()["qr_code_hash"]
    complete_profile(part_headers)
    assert client.post("/api/v1/teams", json={"name": "RBAC Team"}, headers=part_headers).status_code == 201
    frozen_now(deadline - timedelta(hours=2))
    sub_res = client.put("/api/v1/submissions/my", json=_submission_payload("RBAC App", "submitted"), headers=part_headers)
    assert sub_res.status_code == 200
    submission_id = sub_res.json()["id"]

    # Check legacy endpoint POST /evaluations/score is removed (404 or 405)
    legacy_res = client.post(
        "/api/v1/evaluations/score",
        json={"submission_id": submission_id, "criterion_id": str(seeded_criteria[0].id), "score": 8},
        headers=auth_headers("judge", uid="uid_rbac_legacy", email="legacyj@ug.edu.ec"),
    )
    assert legacy_res.status_code in (404, 405)

    headers = (
        {}
        if role == "anonymous"
        else auth_headers(role, uid=f"uid_rbac_{role}", email=f"rbac_{role}@ug.edu.ec", name=f"Actor {role}")
    )

    if endpoint_key == "criteria":
        res = client.get("/api/v1/evaluations/criteria", headers=headers)
    elif endpoint_key == "batch_scores":
        res = client.put(
            f"/api/v1/evaluations/submissions/{submission_id}/scores",
            json=_batch_payload(seeded_criteria, [8, 8, 8, 8]),
            headers=headers,
        )
    elif endpoint_key == "stats":
        res = client.get("/api/v1/evaluations/stats", headers=headers)
    elif endpoint_key == "podium":
        res = client.get("/api/v1/evaluations/podium", headers=headers)
    elif endpoint_key == "judges_status":
        res = client.get("/api/v1/evaluations/judges/status", headers=headers)
    elif endpoint_key == "submissions_all":
        res = client.get("/api/v1/submissions/all", headers=headers)
    elif endpoint_key == "checkin_scan":
        res = client.post("/api/v1/checkin/scan", json={"qr_hash": target_qr}, headers=headers)
    elif endpoint_key == "checkin_search":
        res = client.get("/api/v1/checkin/search?q=Part", headers=headers)
    else:
        raise AssertionError(f"Unknown endpoint_key: {endpoint_key}")

    assert res.status_code == expected_status, f"{endpoint_key} [{role}] -> {res.status_code}: {res.text}"


def test_batch_scores_requires_all_criteria(
    client, db_session, event_challenge, seeded_criteria, frozen_now, auth_headers
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)
    sub_id = _create_team_submission(
        client, auth_headers, frozen_now, deadline - timedelta(hours=2), "uid_req_1", "Batch Team 1", "App 1"
    )
    judge_headers = auth_headers("judge", uid="uid_batch_j1", email="bj1@ug.edu.ec")

    # 3 of 4 criteria -> 422
    partial_res = client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json={
            "scores": [
                {"criterion_id": str(c.id), "score": 8}
                for c in seeded_criteria[:3]
            ]
        },
        headers=judge_headers,
    )
    assert partial_res.status_code == 422

    # Duplicate criterion -> 422
    dup_res = client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json={
            "scores": [
                {"criterion_id": str(seeded_criteria[0].id), "score": 8},
                {"criterion_id": str(seeded_criteria[0].id), "score": 9},
                {"criterion_id": str(seeded_criteria[1].id), "score": 8},
                {"criterion_id": str(seeded_criteria[2].id), "score": 8},
            ]
        },
        headers=judge_headers,
    )
    assert dup_res.status_code == 422

    # Unknown criterion UUID -> 422
    unknown_res = client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json={
            "scores": [
                {"criterion_id": str(c.id), "score": 8}
                for c in seeded_criteria[:3]
            ]
            + [{"criterion_id": str(uuid4()), "score": 8}]
        },
        headers=judge_headers,
    )
    assert unknown_res.status_code == 422

    # Out of bounds score (0 or 11) -> 422
    for invalid_score in (0, 11):
        oob_res = client.put(
            f"/api/v1/evaluations/submissions/{sub_id}/scores",
            json=_batch_payload(seeded_criteria, [8, 8, 8, invalid_score]),
            headers=judge_headers,
        )
        assert oob_res.status_code == 422

    assert db_session.query(Score).count() == 0


def test_batch_scores_atomic(
    client, db_session, event_challenge, seeded_criteria, frozen_now, auth_headers, monkeypatch
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)
    sub_id = _create_team_submission(
        client, auth_headers, frozen_now, deadline - timedelta(hours=2), "uid_atom_1", "Atomic Team", "Atomic App"
    )
    judge_headers = auth_headers("judge", uid="uid_atom_j", email="atomj@ug.edu.ec")
    # Ensure judge row exists before arming DB failure on Score commit
    assert client.get("/api/v1/evaluations/criteria", headers=judge_headers).status_code == 200

    # Validation failure inside payload writes 0 rows
    bad_res = client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json=_batch_payload(seeded_criteria, [9, 9, 9, 99]),
        headers=judge_headers,
    )
    assert bad_res.status_code == 422
    assert db_session.query(Score).count() == 0

    # Simulated commit failure during transaction writes 0 rows
    orig_commit = Session.commit

    def _fail_on_score_commit(self):
        if any(isinstance(obj, Score) for obj in list(self.new) + list(self.dirty)):
            raise OperationalError("simulated commit failure", None, None)
        return orig_commit(self)

    monkeypatch.setattr(Session, "commit", _fail_on_score_commit)
    non_raising_client = TestClient(app, raise_server_exceptions=False)
    err_res = non_raising_client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json=_batch_payload(seeded_criteria, [9, 8, 7, 6]),
        headers=judge_headers,
    )
    assert err_res.status_code == 500
    assert db_session.query(Score).count() == 0


def test_batch_scores_upsert_replaces_previous(
    client, db_session, event_challenge, seeded_criteria, frozen_now, auth_headers
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)
    sub_id = _create_team_submission(
        client, auth_headers, frozen_now, deadline - timedelta(hours=2), "uid_ups_1", "Upsert Team", "Upsert App"
    )
    judge_headers = auth_headers("judge", uid="uid_ups_j", email="upsj@ug.edu.ec")

    first = client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json=_batch_payload(seeded_criteria, [6, 6, 6, 6], feedback="Versión inicial"),
        headers=judge_headers,
    )
    assert first.status_code == 200
    assert first.json()["judge_score"] == 6.0
    assert db_session.query(Score).count() == 4

    second = client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json=_batch_payload(seeded_criteria, [10, 8, 8, 6], feedback="Revisión final"),
        headers=judge_headers,
    )
    assert second.status_code == 200
    body = second.json()
    # 10*0.25 + 8*0.35 + 8*0.20 + 6*0.20 = 2.5 + 2.8 + 1.6 + 1.2 = 8.1
    assert body["judge_score"] == 8.1
    assert len(body["scores"]) == 4
    assert all(item["feedback"] == "Revisión final" for item in body["scores"])
    assert db_session.query(Score).count() == 4


def test_batch_scores_rejects_draft(
    client, event_challenge, seeded_criteria, frozen_now, auth_headers
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)
    sub_id = _create_team_submission(
        client,
        auth_headers,
        frozen_now,
        deadline - timedelta(hours=2),
        "uid_draft_eval",
        "Draft Eval Team",
        "Draft App",
        status="draft",
    )
    judge_headers = auth_headers("judge", uid="uid_draft_j", email="draftj@ug.edu.ec")

    res = client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json=_batch_payload(seeded_criteria, [8, 8, 8, 8]),
        headers=judge_headers,
    )
    assert res.status_code == 400

    # After deadline, finalize_expired_drafts promotes it and batch scoring succeeds
    frozen_now(deadline + timedelta(seconds=10))
    after_res = client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json=_batch_payload(seeded_criteria, [8, 8, 8, 8]),
        headers=judge_headers,
    )
    assert after_res.status_code == 200
    assert after_res.json()["judge_score"] == 8.0


def test_podium_weighted_two_judges(
    client, event_challenge, seeded_criteria, frozen_now, auth_headers
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)
    sub_id = _create_team_submission(
        client, auth_headers, frozen_now, deadline - timedelta(hours=1), "uid_pod_2j", "Dual Judges", "Sentinel AWS"
    )

    j1_headers = auth_headers("judge", uid="uid_pod_j1", email="pj1@ug.edu.ec", name="Jurado Uno")
    j2_headers = auth_headers("judge", uid="uid_pod_j2", email="pj2@ug.edu.ec", name="Jurado Dos")

    # Judge A: 10*0.25 + 6*0.35 + 8*0.20 + 4*0.20 = 7.0
    r1 = client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json=_batch_payload(seeded_criteria, [10, 6, 8, 4]),
        headers=j1_headers,
    )
    assert r1.status_code == 200
    assert r1.json()["judge_score"] == 7.0

    # Judge B: 6*0.25 + 10*0.35 + 6*0.20 + 8*0.20 = 7.8
    r2 = client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json=_batch_payload(seeded_criteria, [6, 10, 6, 8]),
        headers=j2_headers,
    )
    assert r2.status_code == 200
    assert r2.json()["judge_score"] == 7.8

    podium_res = client.get("/api/v1/evaluations/podium", headers=j1_headers)
    assert podium_res.status_code == 200
    podium = podium_res.json()
    assert len(podium) == 1
    assert podium[0]["rank"] == 1
    assert podium[0]["team_name"] == "Dual Judges"
    assert podium[0]["final_score"] == 7.4
    assert podium[0]["judges_complete"] == 2
    assert podium[0]["judges_partial"] == 0
    assert podium[0]["auto_submitted"] is False
    assert podium[0]["tied_with_previous"] is False


def test_podium_ignores_partial_judges(
    client, db_session, event_challenge, seeded_criteria, frozen_now, auth_headers
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)
    sub_id = _create_team_submission(
        client, auth_headers, frozen_now, deadline - timedelta(hours=1), "uid_pod_part", "Partial Ignore", "App P"
    )
    j1_headers = auth_headers("judge", uid="uid_pp_j1", email="ppj1@ug.edu.ec", name="Jurado Completo")
    j2_headers = auth_headers("judge", uid="uid_pp_j2", email="ppj2@ug.edu.ec", name="Jurado Parcial")

    assert client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json=_batch_payload(seeded_criteria, [8, 8, 8, 8]),
        headers=j1_headers,
    ).status_code == 200

    # Ensure J2 exists in DB, then insert only 2 partial Score rows directly
    j2_profile = client.get("/api/v1/auth/me", headers=j2_headers).json()
    j2_user = db_session.query(User).filter(User.email == j2_profile["email"]).first()
    for crit in seeded_criteria[:2]:
        db_session.add(
            Score(
                submission_id=sub_id if not isinstance(sub_id, str) else __import__("uuid").UUID(sub_id),
                judge_id=j2_user.id,
                criterion_id=crit.id,
                score=1,
            )
        )
    db_session.commit()

    podium_res = client.get("/api/v1/evaluations/podium", headers=j1_headers)
    assert podium_res.status_code == 200
    podium = podium_res.json()
    assert len(podium) == 1
    assert podium[0]["final_score"] == 8.0
    assert podium[0]["judges_complete"] == 1
    assert podium[0]["judges_partial"] == 1


def test_podium_excludes_submission_without_complete_evaluations(
    client, db_session, event_challenge, seeded_criteria, frozen_now, auth_headers
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)
    sub_id = _create_team_submission(
        client, auth_headers, frozen_now, deadline - timedelta(hours=1), "uid_pod_none", "Only Partial", "App None"
    )
    j_headers = auth_headers("judge", uid="uid_none_j", email="nonej@ug.edu.ec", name="Jurado Incompleto")
    client.get("/api/v1/auth/me", headers=j_headers)
    judge_user = db_session.query(User).filter(User.email == "nonej@ug.edu.ec").first()

    sub_uuid = __import__("uuid").UUID(sub_id)
    for crit in seeded_criteria[:2]:
        db_session.add(
            Score(
                submission_id=sub_uuid,
                judge_id=judge_user.id,
                criterion_id=crit.id,
                score=9,
            )
        )
    db_session.commit()

    podium_res = client.get("/api/v1/evaluations/podium", headers=j_headers)
    assert podium_res.status_code == 200
    assert podium_res.json() == []

    stats_res = client.get("/api/v1/evaluations/stats", headers=j_headers)
    assert stats_res.status_code == 200
    assert stats_res.json()["submitted_projects"] == 1
    assert stats_res.json()["evaluated_projects"] == 0
    assert stats_res.json()["pending_projects"] == 1


def test_podium_tie_break_deterministic(
    client, event_challenge, seeded_criteria, frozen_now, auth_headers
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)
    t_early = deadline - timedelta(hours=3)
    t_mid = deadline - timedelta(hours=2)
    t_late = deadline - timedelta(hours=1)

    sub_zeta = _create_team_submission(client, auth_headers, frozen_now, t_early, "uid_tb_z", "Zeta Tie", "App Z")
    sub_alpha = _create_team_submission(client, auth_headers, frozen_now, t_early, "uid_tb_a", "Alpha Tie", "App A")
    sub_mid = _create_team_submission(client, auth_headers, frozen_now, t_mid, "uid_tb_m", "Mid Team", "App M")
    sub_late_2j = _create_team_submission(client, auth_headers, frozen_now, t_late, "uid_tb_2j", "Two Judges", "App 2J")

    j1_headers = auth_headers("judge", uid="uid_tb_j1", email="tbj1@ug.edu.ec", name="J1")
    j2_headers = auth_headers("judge", uid="uid_tb_j2", email="tbj2@ug.edu.ec", name="J2")

    # All achieve exact 8.0, but Two Judges has 2 complete judges; Alpha Tie & Zeta Tie share earlier submitted_at
    for sid in (sub_zeta, sub_alpha, sub_mid, sub_late_2j):
        assert client.put(
            f"/api/v1/evaluations/submissions/{sid}/scores",
            json=_batch_payload(seeded_criteria, [8, 8, 8, 8]),
            headers=j1_headers,
        ).status_code == 200

    assert client.put(
        f"/api/v1/evaluations/submissions/{sub_late_2j}/scores",
        json=_batch_payload(seeded_criteria, [8, 8, 8, 8]),
        headers=j2_headers,
    ).status_code == 200

    first_call = client.get("/api/v1/evaluations/podium", headers=j1_headers)
    second_call = client.get("/api/v1/evaluations/podium", headers=j2_headers)
    assert first_call.status_code == 200
    assert second_call.json() == first_call.json()

    podium = first_call.json()
    assert [row["team_name"] for row in podium] == [
        "Two Judges",
        "Alpha Tie",
        "Zeta Tie",
        "Mid Team",
    ]
    assert [row["rank"] for row in podium] == [1, 2, 3, 4]
    assert [row["tied_with_previous"] for row in podium] == [False, True, True, True]


def test_judges_status_empty_day_one(
    client, event_challenge, seeded_criteria, frozen_now, auth_headers
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)
    frozen_now(deadline - timedelta(days=5))

    j1_headers = auth_headers("judge", uid="uid_d1_j1", email="d1j1@ug.edu.ec", name="Ana Jurado")
    j2_headers = auth_headers("judge", uid="uid_d1_j2", email="d1j2@ug.edu.ec", name="Beto Jurado")
    org_headers = auth_headers("organizer", uid="uid_d1_org", email="d1org@ug.edu.ec", name="Staff Day1")

    client.get("/api/v1/auth/me", headers=j1_headers)
    client.get("/api/v1/auth/me", headers=j2_headers)

    res = client.get("/api/v1/evaluations/judges/status", headers=org_headers)
    assert res.status_code == 200
    assert res.headers.get("cache-control") == "no-store"

    data = res.json()
    assert data["criteria_count"] == 4
    assert data["submissions_total"] == 0
    assert data["submissions"] == []
    assert _as_utc(data["deadline_at"]) == deadline
    assert len(data["judges"]) == 2
    for j in data["judges"]:
        assert j["completed"] == 0
        assert j["partial"] == 0
        assert j["pending"] == 0


def test_judges_status_counts(
    client, db_session, event_challenge, seeded_criteria, frozen_now, auth_headers
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)
    t_before = deadline - timedelta(hours=2)

    sub1 = _create_team_submission(client, auth_headers, frozen_now, t_before, "uid_js_1", "Team JS 1", "App 1", "submitted")
    sub2 = _create_team_submission(client, auth_headers, frozen_now, t_before, "uid_js_2", "Team JS 2", "App 2", "submitted")
    sub3 = _create_team_submission(client, auth_headers, frozen_now, t_before, "uid_js_3", "Team JS 3", "App 3", "draft")

    j1_headers = auth_headers("judge", uid="uid_js_j1", email="jsj1@ug.edu.ec", name="Jurado Uno")
    j2_headers = auth_headers("judge", uid="uid_js_j2", email="jsj2@ug.edu.ec", name="Jurado Dos")
    org_silent_headers = auth_headers("organizer", uid="uid_js_org1", email="jsorg1@ug.edu.ec", name="Org Sin Notas")
    org_scorer_headers = auth_headers("organizer", uid="uid_js_org2", email="jsorg2@ug.edu.ec", name="Org Con Notas")

    # Register users
    client.get("/api/v1/auth/me", headers=j1_headers)
    client.get("/api/v1/auth/me", headers=j2_headers)
    client.get("/api/v1/auth/me", headers=org_silent_headers)
    client.get("/api/v1/auth/me", headers=org_scorer_headers)

    # Judge 1: complete on sub1
    assert client.put(
        f"/api/v1/evaluations/submissions/{sub1}/scores",
        json=_batch_payload(seeded_criteria, [9, 9, 9, 9]),
        headers=j1_headers,
    ).status_code == 200

    # Organizer-with-scores: complete on sub1
    assert client.put(
        f"/api/v1/evaluations/submissions/{sub1}/scores",
        json=_batch_payload(seeded_criteria, [8, 8, 8, 8]),
        headers=org_scorer_headers,
    ).status_code == 200

    # Judge 1: partial on sub2 (2 rows via DB)
    j1_user = db_session.query(User).filter(User.email == "jsj1@ug.edu.ec").first()
    sub2_uuid = __import__("uuid").UUID(sub2)
    for crit in seeded_criteria[:2]:
        db_session.add(Score(submission_id=sub2_uuid, judge_id=j1_user.id, criterion_id=crit.id, score=7))
    db_session.commit()

    # Move past deadline so sub3 draft is auto-submitted on judges/status call
    frozen_now(deadline + timedelta(minutes=5))
    res = client.get("/api/v1/evaluations/judges/status", headers=org_silent_headers)
    assert res.status_code == 200
    assert res.headers.get("cache-control") == "no-store"

    data = res.json()
    assert data["submissions_total"] == 3
    assert data["criteria_count"] == 4

    by_name = {j["full_name"]: j for j in data["judges"]}
    assert "Org Sin Notas" not in by_name
    assert set(by_name.keys()) == {"Jurado Uno", "Jurado Dos", "Org Con Notas"}

    assert by_name["Jurado Uno"] == {
        **by_name["Jurado Uno"],
        "completed": 1,
        "partial": 1,
        "pending": 1,
    }
    assert by_name["Jurado Dos"] == {
        **by_name["Jurado Dos"],
        "completed": 0,
        "partial": 0,
        "pending": 3,
    }
    assert by_name["Org Con Notas"] == {
        **by_name["Org Con Notas"],
        "completed": 1,
        "partial": 0,
        "pending": 2,
    }

    for j in data["judges"]:
        assert j["completed"] + j["partial"] + j["pending"] == data["submissions_total"]

    subs_by_id = {s["submission_id"]: s for s in data["submissions"]}
    assert subs_by_id[sub1]["judges_complete"] == 2
    assert subs_by_id[sub1]["judges_partial"] == 0
    assert subs_by_id[sub1]["auto_submitted"] is False
    assert subs_by_id[sub2]["judges_complete"] == 0
    assert subs_by_id[sub2]["judges_partial"] == 1
    assert subs_by_id[sub3]["auto_submitted"] is True
    assert subs_by_id[sub3]["judges_complete"] == 0
    assert subs_by_id[sub3]["judges_partial"] == 0


def test_judges_status_requires_organizer(client, auth_headers):
    for denied_role in ("participant", "judge"):
        res = client.get(
            "/api/v1/evaluations/judges/status",
            headers=auth_headers(denied_role, uid=f"uid_deny_{denied_role}", email=f"deny_{denied_role}@ug.edu.ec"),
        )
        assert res.status_code == 403

    for allowed_role in ("organizer", "admin"):
        res = client.get(
            "/api/v1/evaluations/judges/status",
            headers=auth_headers(allowed_role, uid=f"uid_allow_{allowed_role}", email=f"allow_{allowed_role}@ug.edu.ec"),
        )
        assert res.status_code == 200


def test_batch_scores_handles_concurrent_integrity_error(
    client, db_session, event_challenge, seeded_criteria, frozen_now, auth_headers, monkeypatch
):
    """IntegrityError on concurrent first insert must either recover idempotently (200) or return 409, never 500."""
    from sqlalchemy.exc import IntegrityError
    from sqlalchemy.orm import Query

    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)
    sub_id = _create_team_submission(
        client, auth_headers, frozen_now, deadline - timedelta(hours=2), "uid_conc_1", "Conc Team", "Conc App"
    )
    judge_headers = auth_headers("judge", uid="uid_conc_j", email="concj@ug.edu.ec")
    assert client.get("/api/v1/evaluations/criteria", headers=judge_headers).status_code == 200

    orig_commit = Session.commit
    attempts = {"count": 0}

    def _integrity_always_on_score_commit(self):
        if any(isinstance(obj, Score) for obj in list(self.new) + list(self.dirty)):
            attempts["count"] += 1
            raise IntegrityError("INSERT INTO scores", {}, Exception("duplicate key"))
        return orig_commit(self)

    monkeypatch.setattr(Session, "commit", _integrity_always_on_score_commit)
    conflict_client = TestClient(app, raise_server_exceptions=False)
    res_conflict = conflict_client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json=_batch_payload(seeded_criteria, [8, 8, 8, 8]),
        headers=judge_headers,
    )
    assert res_conflict.status_code == 409
    assert attempts["count"] >= 2

    # Single transient IntegrityError (e.g. concurrent insert already won before rollback):
    # retry re-reads existing_scores and succeeds with 200.
    monkeypatch.setattr(Session, "commit", orig_commit)
    # Seed initial scores first so the retry sees existing rows to update cleanly
    seed_res = client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json=_batch_payload(seeded_criteria, [5, 5, 5, 5]),
        headers=judge_headers,
    )
    assert seed_res.status_code == 200

    attempts["count"] = 0

    def _fail_once_then_succeed(self):
        if any(isinstance(obj, Score) for obj in list(self.new) + list(self.dirty)) and attempts["count"] == 0:
            attempts["count"] += 1
            raise IntegrityError("INSERT INTO scores", {}, Exception("duplicate key"))
        return orig_commit(self)

    monkeypatch.setattr(Session, "commit", _fail_once_then_succeed)
    res_retry_ok = conflict_client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json=_batch_payload(seeded_criteria, [9, 9, 9, 9]),
        headers=judge_headers,
    )
    assert res_retry_ok.status_code == 200
    assert res_retry_ok.json()["judge_score"] == 9.0

    # Ensure Submission row lock (.with_for_update) is requested on both evaluation & submission update paths
    for_update_entities = []
    orig_with_for_update = Query.with_for_update

    def _spy_with_for_update(self, *args, **kwargs):
        desc = [str(d.get("entity")) for d in self.column_descriptions]
        for_update_entities.append(desc)
        return orig_with_for_update(self, *args, **kwargs)

    monkeypatch.setattr(Session, "commit", orig_commit)
    monkeypatch.setattr(Query, "with_for_update", _spy_with_for_update)

    sub_headers = auth_headers("participant", uid="uid_conc_1", email="uid_conc_1@ug.edu.ec")
    # Update fails with 409 because scores now exist, but MUST acquire FOR UPDATE on Submission first
    upd_res = client.put("/api/v1/submissions/my", json=_submission_payload("Updated", status="submitted"), headers=sub_headers)
    assert upd_res.status_code == 409
    assert any("Submission" in e for ent in for_update_entities for e in ent)

    for_update_entities.clear()
    eval_res = client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json=_batch_payload(seeded_criteria, [10, 10, 10, 10]),
        headers=judge_headers,
    )
    assert eval_res.status_code == 200
    assert any("Submission" in e for ent in for_update_entities for e in ent)

