"""Начальная схема: users и user_books

Повторяет таблицы, которые раньше создавал Base.metadata.create_all().

Revision ID: 0001
Revises:
Create Date: 2026-12-17
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0001"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

OLD_DATABASE_MESSAGE = (
    "Таблица users уже есть: база создана до появления миграций. "
    "Один раз отметьте её как уже содержащую начальную схему: "
    "docker compose run --rm backend alembic stamp 0001"
)


def upgrade() -> None:
    if sa.inspect(op.get_bind()).has_table("users"):
        raise RuntimeError(OLD_DATABASE_MESSAGE)

    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("name", sa.String(length=150), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id", name="users_pkey"),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    op.create_table(
        "user_books",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(length=500), nullable=False),
        sa.Column("author", sa.String(length=300), nullable=False),
        sa.Column("publish_year", sa.Integer(), nullable=True),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.Column("start_date", sa.Date(), nullable=True),
        sa.Column("finish_date", sa.Date(), nullable=True),
        sa.Column("rating", sa.Integer(), nullable=True),
        sa.Column("pages_count", sa.Integer(), nullable=True),
        sa.Column("cover_path", sa.String(length=500), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "status IN ('want_to_read', 'reading', 'read')",
            name="ck_user_books_status",
        ),
        sa.CheckConstraint(
            "rating IS NULL OR (rating >= 1 AND rating <= 5)",
            name="ck_user_books_rating",
        ),
        sa.CheckConstraint(
            "pages_count IS NULL OR pages_count > 0",
            name="ck_user_books_pages",
        ),
        sa.CheckConstraint(
            "publish_year IS NULL OR publish_year > 0",
            name="ck_user_books_year",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name="user_books_user_id_fkey",
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name="user_books_pkey"),
    )
    op.create_index("ix_user_books_user_id", "user_books", ["user_id"])


def downgrade() -> None:
    op.drop_index("ix_user_books_user_id", table_name="user_books")
    op.drop_table("user_books")
    op.drop_index("ix_users_email", table_name="users")
    op.drop_table("users")
