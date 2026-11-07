import uuid
from datetime import datetime, timezone, timedelta
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import Base
from app.models.user import User
from app.models.team import Team, TeamMember
from app.models.challenge import Challenge
from app.models.submission import Submission
from app.models.evaluation import EvaluationCriteria, Score


@pytest.fixture
def db_session():
    """In-memory SQLite database session fixture."""
    test_engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(test_engine)
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


def test_user_creation_with_uuid7(db_session):
    user = User(
        firebase_uid="firebase_test_123",
        email="hacker@test.com",
        full_name="Ada Lovelace",
        university="Universidad de Guayaquil",
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    assert user.id is not None
    assert isinstance(user.id, uuid.UUID)
    assert user.qr_code_hash is not None
    assert len(user.qr_code_hash) == 32
    assert user.checked_in is False
    assert user.role == "participant"


def test_team_and_member_relationship(db_session):
    leader = User(
        firebase_uid="uid_leader",
        email="leader@test.com",
        full_name="Team Leader",
    )
    db_session.add(leader)
    db_session.commit()

    team = Team(
        name="Cloud Builders UG",
        leader_id=leader.id,
    )
    db_session.add(team)
    db_session.commit()
    db_session.refresh(team)

    assert len(team.invite_code) == 6
    assert team.invite_code.isupper()

    member = TeamMember(
        team_id=team.id,
        user_id=leader.id,
    )
    db_session.add(member)
    db_session.commit()

    db_session.refresh(team)
    assert len(team.members) == 1
    assert team.members[0].user_id == leader.id


def test_challenge_unlock_logic(db_session):
    now = datetime.now(timezone.utc)
    future_challenge = Challenge(
        title="AWS Serverless Challenge",
        slug="aws-serverless-challenge",
        description="Build a serverless application on AWS",
        release_at=now + timedelta(hours=2),
        deadline_at=now + timedelta(hours=24),
    )
    past_challenge = Challenge(
        title="AWS GenAI Challenge",
        slug="aws-genai-challenge",
        description="Build a GenAI agent with Bedrock",
        release_at=now - timedelta(hours=1),
        deadline_at=now + timedelta(hours=20),
    )
    db_session.add_all([future_challenge, past_challenge])
    db_session.commit()

    assert future_challenge.is_unlocked is False
    assert past_challenge.is_unlocked is True


def test_submission_and_evaluation_scores(db_session):
    leader = User(firebase_uid="sub_leader", email="l@test.com", full_name="L")
    judge = User(firebase_uid="judge_1", email="j@test.com", full_name="J", role="judge")
    db_session.add_all([leader, judge])
    db_session.commit()

    team = Team(name="Alpha Team", leader_id=leader.id)
    db_session.add(team)
    db_session.commit()

    submission = Submission(
        team_id=team.id,
        project_name="Cloud Guard",
        summary="Automated security for AWS",
        repo_url="https://github.com/test/cloud-guard",
        cloud_services="AWS Lambda, DynamoDB, Bedrock",
        architecture_url="https://figma.com/file/xyz",
        status="draft",
    )
    db_session.add(submission)

    crit_innov = EvaluationCriteria(name="Innovación", weight=0.30, max_score=10, display_order=1)
    crit_arch = EvaluationCriteria(name="Arquitectura AWS", weight=0.40, max_score=10, display_order=2)
    db_session.add_all([crit_innov, crit_arch])
    db_session.commit()

    score1 = Score(
        submission_id=submission.id,
        judge_id=judge.id,
        criterion_id=crit_innov.id,
        score=9,
        feedback="Gran enfoque innovador",
    )
    score2 = Score(
        submission_id=submission.id,
        judge_id=judge.id,
        criterion_id=crit_arch.id,
        score=10,
        feedback="Excelente uso de Serverless y Bedrock",
    )
    db_session.add_all([score1, score2])
    db_session.commit()

    db_session.refresh(submission)
    assert len(submission.scores) == 2
    assert submission.status == "draft"
