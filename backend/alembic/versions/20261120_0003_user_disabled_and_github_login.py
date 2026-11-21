"""Add disabled flag and optional github_login to users (Plan 004 A4/G4).

Revision ID: 20261120_0003
Revises: 20261120_0002
Create Date: 2026-11-20 22:00:00.000000
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "20261120_0003"
down_revision: Union[str, None] = "20261120_0002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    existing_cols = {c["name"] for c in sa.inspect(bind).get_columns("users")}

    with op.batch_alter_table("users") as batch_op:
        if "disabled" not in existing_cols:
            batch_op.add_column(
                sa.Column("disabled", sa.Boolean(), nullable=False, server_default=sa.false())
            )
        if "github_login" not in existing_cols:
            batch_op.add_column(
                sa.Column("github_login", sa.String(length=64), nullable=True)
            )


def downgrade() -> None:
    bind = op.get_bind()
    existing_cols = {c["name"] for c in sa.inspect(bind).get_columns("users")}

    with op.batch_alter_table("users") as batch_op:
        if "github_login" in existing_cols:
            batch_op.drop_column("github_login")
        if "disabled" in existing_cols:
            batch_op.drop_column("disabled")
