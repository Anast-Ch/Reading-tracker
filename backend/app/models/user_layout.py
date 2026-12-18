from sqlalchemy import JSON, Column, DateTime, ForeignKey, Integer
from sqlalchemy.sql import func

from app.db.base import Base


class UserLayout(Base):
    """Расположение элементов интерфейса: одна запись на пользователя."""

    __tablename__ = "user_layouts"

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True,
        autoincrement=False,
    )
    positions = Column(JSON, nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
