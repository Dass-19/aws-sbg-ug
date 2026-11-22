"""Tests for the event calendar, single clock, and fail-closed challenge config."""
from datetime import datetime, timedelta, timezone


def test_event_calendar_constants():
    from app.core.event import EVENT_TZ, EVENT_RELEASE_AT, EVENT_DEADLINE_AT

    assert EVENT_TZ.utcoffset(None) == timedelta(hours=-5)
    assert EVENT_RELEASE_AT == datetime(2027, 1, 23, 14, 0, tzinfo=timezone.utc)
    assert EVENT_DEADLINE_AT == datetime(2027, 1, 23, 23, 0, tzinfo=timezone.utc)


def test_challenge_locked_before_release_and_unlocked_after(
    client, event_challenge, frozen_now, auth_headers
):
    event_challenge()
    headers = auth_headers("participant")

    frozen_now(datetime(2027, 1, 23, 13, 59, 59, tzinfo=timezone.utc))
    res_before = client.get("/api/v1/challenge", headers=headers)
    assert res_before.status_code == 200
    assert res_before.json()["is_unlocked"] is False

    frozen_now(datetime(2027, 1, 23, 14, 0, 0, tzinfo=timezone.utc))
    res_after = client.get("/api/v1/challenge", headers=headers)
    assert res_after.status_code == 200
    assert res_after.json()["is_unlocked"] is True


def test_put_submission_without_event_challenge_returns_409(
    client, db_session, frozen_now, auth_headers, complete_profile
):
    from app.models.challenge import Challenge

    # En Postgres TEST_DATABASE_URL la migración 0002 siembra el reto; lo limpiamos aquí.
    db_session.query(Challenge).delete()
    db_session.commit()

    headers = auth_headers("participant", uid="uid_no_ch", email="noch@ug.edu.ec")
    frozen_now(datetime(2026, 12, 20, 15, 0, 0, tzinfo=timezone.utc))
    complete_profile(headers)
    team_res = client.post("/api/v1/teams", json={"name": "Equipo Sin Reto"}, headers=headers)
    assert team_res.status_code == 201

    frozen_now(datetime(2027, 1, 23, 15, 0, 0, tzinfo=timezone.utc))

    sub_res = client.put(
        "/api/v1/submissions/my",
        json={
            "project_name": "Proyecto Test",
            "summary": "Resumen de prueba",
            "repo_url": "https://github.com/test/repo",
            "cloud_services": "Lambda, S3",
            "architecture_url": "https://figma.com/file/arch",
            "status": "draft",
        },
        headers=headers,
    )
    assert sub_res.status_code == 409
    assert "no está configurado" in sub_res.json()["detail"].lower()
