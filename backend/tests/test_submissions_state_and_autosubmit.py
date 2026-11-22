"""Tests for 4D: submission state machine, freeze on score, deadline 403, and lazy auto-submit."""
from datetime import datetime, timedelta, timezone


def _as_utc(raw) -> datetime:
    if isinstance(raw, str):
        dt = datetime.fromisoformat(raw.replace("Z", "+00:00"))
    else:
        dt = raw
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def _sub_payload(name: str = "Proyecto AWS", status: str = "draft") -> dict:
    return {
        "project_name": name,
        "summary": "Solución analítica desplegada exclusivamente sobre servicios administrados de AWS.",
        "repo_url": "https://github.com/aws-ug/proyecto-hackathon",
        "demo_url": "https://youtu.be/demo123",
        "cloud_services": "AWS: AWS Lambda, Amazon S3 | Tech: Python, FastAPI",
        "architecture_url": "https://github.com/aws-ug/proyecto-hackathon",
        "status": status,
    }


def _register_team(client, frozen_now, complete_profile, headers, team_name: str, restore_time: datetime):
    frozen_now(datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc))
    complete_profile(headers)
    assert client.post("/api/v1/teams", json={"name": team_name}, headers=headers).status_code == 201
    frozen_now(restore_time)


def test_drafts_auto_submitted_after_deadline(
    client, event_challenge, frozen_now, auth_headers, complete_profile
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)

    part_headers = auth_headers("participant", uid="uid_auto_1", email="auto1@ug.edu.ec")
    _register_team(client, frozen_now, complete_profile, part_headers, "Auto Team 1", deadline - timedelta(hours=2))
    res = client.put("/api/v1/submissions/my", json=_sub_payload("Draft Pendiente", "draft"), headers=part_headers)
    assert res.status_code == 200
    assert res.json()["status"] == "draft"

    frozen_now(deadline + timedelta(seconds=1))
    judge_headers = auth_headers("judge", uid="uid_j_auto", email="jauto@ug.edu.ec")
    all_res = client.get("/api/v1/submissions/all", headers=judge_headers)
    assert all_res.status_code == 200
    items = all_res.json()
    assert len(items) == 1
    assert items[0]["status"] == "submitted"
    assert items[0]["auto_submitted"] is True
    assert _as_utc(items[0]["submitted_at"]) == deadline


def test_auto_submit_idempotent(
    client, event_challenge, frozen_now, auth_headers, complete_profile
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)

    part_headers = auth_headers("participant", uid="uid_auto_2", email="auto2@ug.edu.ec")
    _register_team(client, frozen_now, complete_profile, part_headers, "Auto Team 2", deadline - timedelta(hours=1))
    assert client.put("/api/v1/submissions/my", json=_sub_payload("Draft Idem", "draft"), headers=part_headers).status_code == 200

    frozen_now(deadline + timedelta(seconds=5))
    judge_headers = auth_headers("judge", uid="uid_j_idem", email="jidem@ug.edu.ec")

    res1 = client.get("/api/v1/submissions/all", headers=judge_headers)
    assert res1.status_code == 200
    assert len(res1.json()) == 1

    frozen_now(deadline + timedelta(minutes=5))
    my_res = client.get("/api/v1/submissions/my", headers=part_headers)
    assert my_res.status_code == 200
    assert my_res.json()["status"] == "submitted"
    assert my_res.json()["auto_submitted"] is True
    assert _as_utc(my_res.json()["submitted_at"]) == deadline

    res2 = client.get("/api/v1/submissions/all", headers=judge_headers)
    assert res2.status_code == 200
    assert len(res2.json()) == 1
    assert _as_utc(res2.json()[0]["submitted_at"]) == deadline
    assert res2.json()[0]["auto_submitted"] is True


def test_submitted_before_deadline_untouched_by_auto_submit(
    client, event_challenge, frozen_now, auth_headers, complete_profile
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)
    submit_time = deadline - timedelta(hours=1)

    part_headers = auth_headers("participant", uid="uid_manual_1", email="man1@ug.edu.ec")
    _register_team(client, frozen_now, complete_profile, part_headers, "Manual Team", submit_time)
    res = client.put("/api/v1/submissions/my", json=_sub_payload("Manual OK", "submitted"), headers=part_headers)
    assert res.status_code == 200
    assert res.json()["auto_submitted"] is False

    frozen_now(deadline + timedelta(minutes=10))
    judge_headers = auth_headers("judge", uid="uid_j_man", email="jman@ug.edu.ec")
    all_res = client.get("/api/v1/submissions/all", headers=judge_headers)
    assert all_res.status_code == 200
    items = all_res.json()
    assert len(items) == 1
    assert items[0]["auto_submitted"] is False
    assert _as_utc(items[0]["submitted_at"]) == submit_time


def test_submitted_cannot_return_to_draft(
    client, event_challenge, frozen_now, auth_headers, complete_profile
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)

    org_headers = auth_headers("organizer", uid="uid_org_team", email="orgteam@ug.edu.ec")
    _register_team(client, frozen_now, complete_profile, org_headers, "No Draft Back", deadline - timedelta(hours=3))
    assert client.put("/api/v1/submissions/my", json=_sub_payload("Enviado", "submitted"), headers=org_headers).status_code == 200

    # Intento antes del cierre
    back_res = client.put("/api/v1/submissions/my", json=_sub_payload("Enviado", "draft"), headers=org_headers)
    assert back_res.status_code == 409
    assert "borrador" in back_res.json()["detail"].lower()

    # Incluso un organizador después del cierre no puede regresarlo a draft
    frozen_now(deadline + timedelta(minutes=15))
    org_back = client.put("/api/v1/submissions/my", json=_sub_payload("Enviado", "draft"), headers=org_headers)
    assert org_back.status_code == 409
    assert "borrador" in org_back.json()["detail"].lower()

    my_res = client.get("/api/v1/submissions/my", headers=org_headers)
    assert my_res.status_code == 200
    assert my_res.json()["status"] == "submitted"


def test_submitted_edit_blocked_after_first_score(
    client, event_challenge, seeded_criteria, frozen_now, auth_headers, complete_profile
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)

    part_headers = auth_headers("participant", uid="uid_scored_p", email="scoredp@ug.edu.ec")
    _register_team(client, frozen_now, complete_profile, part_headers, "Scored Team", deadline - timedelta(hours=3))
    sub_res = client.put("/api/v1/submissions/my", json=_sub_payload("Original Scored", "submitted"), headers=part_headers)
    assert sub_res.status_code == 200
    sub_id = sub_res.json()["id"]

    judge_headers = auth_headers("judge", uid="uid_scored_j", email="scoredj@ug.edu.ec")
    score_res = client.put(
        f"/api/v1/evaluations/submissions/{sub_id}/scores",
        json={
            "scores": [
                {
                    "criterion_id": str(c.id),
                    "score": 8,
                    "feedback": "Buena arquitectura AWS",
                }
                for c in seeded_criteria
            ]
        },
        headers=judge_headers,
    )
    assert score_res.status_code == 200

    edit_res = client.put("/api/v1/submissions/my", json=_sub_payload("Mutado", "submitted"), headers=part_headers)
    assert edit_res.status_code == 409
    assert "calificada" in edit_res.json()["detail"].lower()

    my_res = client.get("/api/v1/submissions/my", headers=part_headers)
    assert my_res.json()["project_name"] == "Original Scored"


def test_submitted_edit_allowed_before_scores_keeps_submitted_at(
    client, event_challenge, frozen_now, auth_headers, complete_profile
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)
    first_submit = deadline - timedelta(hours=2)

    part_headers = auth_headers("participant", uid="uid_edit_ok", email="editok@ug.edu.ec")
    _register_team(client, frozen_now, complete_profile, part_headers, "Editable Team", first_submit)
    res1 = client.put("/api/v1/submissions/my", json=_sub_payload("Version 1", "submitted"), headers=part_headers)
    assert res1.status_code == 200
    original_submitted_at = _as_utc(res1.json()["submitted_at"])
    assert original_submitted_at == first_submit

    frozen_now(first_submit + timedelta(minutes=15))
    res2 = client.put("/api/v1/submissions/my", json=_sub_payload("Version 2", "submitted"), headers=part_headers)
    assert res2.status_code == 200
    assert res2.json()["project_name"] == "Version 2"
    assert res2.json()["auto_submitted"] is False
    assert _as_utc(res2.json()["submitted_at"]) == original_submitted_at


def test_participant_put_after_deadline_403(
    client, event_challenge, frozen_now, auth_headers, complete_profile
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)

    part_headers = auth_headers("participant", uid="uid_late_p", email="latep@ug.edu.ec")
    _register_team(client, frozen_now, complete_profile, part_headers, "Late Team", deadline - timedelta(hours=1))
    assert client.put("/api/v1/submissions/my", json=_sub_payload("Draft Tarde", "draft"), headers=part_headers).status_code == 200

    frozen_now(deadline + timedelta(seconds=1))
    late_res = client.put("/api/v1/submissions/my", json=_sub_payload("Cambio Tarde", "submitted"), headers=part_headers)
    assert late_res.status_code == 403

    my_res = client.get("/api/v1/submissions/my", headers=part_headers)
    assert my_res.status_code == 200
    assert my_res.json()["status"] == "submitted"
    assert my_res.json()["auto_submitted"] is True
    assert _as_utc(my_res.json()["submitted_at"]) == deadline


def test_organizer_can_update_after_deadline_if_unscored(
    client, event_challenge, frozen_now, auth_headers, complete_profile
):
    ch = event_challenge()
    deadline = _as_utc(ch.deadline_at)

    org_headers = auth_headers("organizer", uid="uid_org_late", email="orglate@ug.edu.ec")
    _register_team(client, frozen_now, complete_profile, org_headers, "Org Late Team", deadline - timedelta(hours=1))
    assert client.put("/api/v1/submissions/my", json=_sub_payload("Org v1", "submitted"), headers=org_headers).status_code == 200

    frozen_now(deadline + timedelta(minutes=30))
    res = client.put("/api/v1/submissions/my", json=_sub_payload("Org v2", "submitted"), headers=org_headers)
    assert res.status_code == 200
    assert res.json()["project_name"] == "Org v2"


def test_participant_put_before_release_403(
    client, event_challenge, frozen_now, auth_headers, complete_profile
):
    ch = event_challenge()
    release = _as_utc(ch.release_at)

    part_headers = auth_headers("participant", uid="uid_early_sub", email="earlysub@ug.edu.ec")
    _register_team(client, frozen_now, complete_profile, part_headers, "Early Sub Team", release - timedelta(hours=2))

    early_res = client.put("/api/v1/submissions/my", json=_sub_payload("Demasiado Pronto", "draft"), headers=part_headers)
    assert early_res.status_code == 403
    assert "revelarse el reto" in early_res.json()["detail"].lower()
