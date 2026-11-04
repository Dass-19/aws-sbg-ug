"""Initial Hackathon Schema with UUIDv7

Revision ID: 20261102_0001
Revises: 
Create Date: 2026-11-02 17:50:00

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from app.models.guid import GUID

# revision identifiers, used by Alembic.
revision: str = '20261102_0001'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Users table
    op.create_table(
        'users',
        sa.Column('id', GUID(), nullable=False),
        sa.Column('firebase_uid', sa.String(length=128), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('full_name', sa.String(length=255), nullable=False),
        sa.Column('university', sa.String(length=255), nullable=True),
        sa.Column('role', sa.String(length=32), server_default='participant', nullable=False),
        sa.Column('qr_code_hash', sa.String(length=64), nullable=False),
        sa.Column('checked_in', sa.Boolean(), server_default=sa.text('false'), nullable=False),
        sa.Column('checked_in_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_users_email'), 'users', ['email'], unique=True)
    op.create_index(op.f('ix_users_firebase_uid'), 'users', ['firebase_uid'], unique=True)
    op.create_index(op.f('ix_users_qr_code_hash'), 'users', ['qr_code_hash'], unique=True)

    # 2. Teams table
    op.create_table(
        'teams',
        sa.Column('id', GUID(), nullable=False),
        sa.Column('name', sa.String(length=120), nullable=False),
        sa.Column('invite_code', sa.String(length=8), nullable=False),
        sa.Column('leader_id', GUID(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.ForeignKeyConstraint(['leader_id'], ['users.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_teams_invite_code'), 'teams', ['invite_code'], unique=True)
    op.create_index(op.f('ix_teams_name'), 'teams', ['name'], unique=True)

    # 3. Team Members table
    op.create_table(
        'team_members',
        sa.Column('id', GUID(), nullable=False),
        sa.Column('team_id', GUID(), nullable=False),
        sa.Column('user_id', GUID(), nullable=False),
        sa.Column('joined_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.ForeignKeyConstraint(['team_id'], ['teams.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('user_id', name='uq_user_single_team')
    )
    op.create_index(op.f('ix_team_members_team_id'), 'team_members', ['team_id'], unique=False)
    op.create_index(op.f('ix_team_members_user_id'), 'team_members', ['user_id'], unique=True)

    # 4. Challenges table
    op.create_table(
        'challenges',
        sa.Column('id', GUID(), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('slug', sa.String(length=128), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('rules', sa.Text(), nullable=True),
        sa.Column('release_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('deadline_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('is_active', sa.Boolean(), server_default=sa.text('true'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_challenges_slug'), 'challenges', ['slug'], unique=True)

    # 5. Submissions table
    op.create_table(
        'submissions',
        sa.Column('id', GUID(), nullable=False),
        sa.Column('team_id', GUID(), nullable=False),
        sa.Column('project_name', sa.String(length=255), nullable=False),
        sa.Column('summary', sa.Text(), nullable=False),
        sa.Column('repo_url', sa.String(length=512), nullable=False),
        sa.Column('demo_url', sa.String(length=512), nullable=True),
        sa.Column('cloud_services', sa.Text(), nullable=False),
        sa.Column('architecture_url', sa.String(length=512), nullable=False),
        sa.Column('status', sa.String(length=32), server_default='draft', nullable=False),
        sa.Column('submitted_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.ForeignKeyConstraint(['team_id'], ['teams.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_submissions_team_id'), 'submissions', ['team_id'], unique=True)

    # 6. Evaluation Criteria table
    op.create_table(
        'evaluation_criteria',
        sa.Column('id', GUID(), nullable=False),
        sa.Column('name', sa.String(length=120), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('weight', sa.Numeric(precision=3, scale=2), server_default='1.0', nullable=False),
        sa.Column('max_score', sa.Integer(), server_default='10', nullable=False),
        sa.Column('display_order', sa.Integer(), server_default='0', nullable=False),
        sa.PrimaryKeyConstraint('id')
    )

    # 7. Scores table
    op.create_table(
        'scores',
        sa.Column('id', GUID(), nullable=False),
        sa.Column('submission_id', GUID(), nullable=False),
        sa.Column('judge_id', GUID(), nullable=False),
        sa.Column('criterion_id', GUID(), nullable=False),
        sa.Column('score', sa.Integer(), nullable=False),
        sa.Column('feedback', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.CheckConstraint('score >= 1 AND score <= 10', name='chk_score_range_1_to_10'),
        sa.ForeignKeyConstraint(['criterion_id'], ['evaluation_criteria.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['judge_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['submission_id'], ['submissions.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('submission_id', 'judge_id', 'criterion_id', name='uq_submission_judge_criterion')
    )
    op.create_index(op.f('ix_scores_criterion_id'), 'scores', ['criterion_id'], unique=False)
    op.create_index(op.f('ix_scores_judge_id'), 'scores', ['judge_id'], unique=False)
    op.create_index(op.f('ix_scores_submission_id'), 'scores', ['submission_id'], unique=False)


def downgrade() -> None:
    op.drop_table('scores')
    op.drop_table('evaluation_criteria')
    op.drop_table('submissions')
    op.drop_table('challenges')
    op.drop_table('team_members')
    op.drop_table('teams')
    op.drop_table('users')
