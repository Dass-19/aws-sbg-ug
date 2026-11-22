"""Add participant profile fields (type, career, job_role, company, phone, social_url) to users.

Revision ID: 20261121_0004
Revises: 20261120_0003
Create Date: 2026-11-21 23:25:00.000000
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "20261121_0004"
down_revision: Union[str, None] = "20261120_0003"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


NEW_COLUMNS = (
    ("participant_type", sa.String(length=24)),
    ("career", sa.String(length=160)),
    ("job_role", sa.String(length=160)),
    ("company", sa.String(length=160)),
    ("phone", sa.String(length=32)),
    ("social_url", sa.String(length=255)),
)


def upgrade() -> None:
    bind = op.get_bind()
    existing_cols = {c["name"] for c in sa.inspect(bind).get_columns("users")}

    with op.batch_alter_table("users") as batch_op:
        for col_name, col_type in NEW_COLUMNS:
            if col_name not in existing_cols:
                batch_op.add_column(sa.Column(col_name, col_type, nullable=True))


def downgrade() -> None:
    bind = op.get_bind()
    existing_cols = {c["name"] for c in sa.inspect(bind).get_columns("users")}

    with op.batch_alter_table("users") as batch_op:
        for col_name, _ in reversed(NEW_COLUMNS):
            if col_name in existing_cols:
                batch_op.drop_column(col_name)
