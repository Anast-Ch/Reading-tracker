from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session
from sqlalchemy.sql import func

from app.models.user_layout import UserLayout


class LayoutRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_positions(self, user_id: int) -> dict:
        layout = self.db.get(UserLayout, user_id)
        return layout.positions if layout is not None else {}

    def save_positions(self, user_id: int, positions: dict) -> dict:
        # INSERT ... ON CONFLICT: два одновременных PUT не упадут на первичном ключе
        stmt = insert(UserLayout).values(user_id=user_id, positions=positions)
        stmt = stmt.on_conflict_do_update(
            index_elements=[UserLayout.user_id],
            set_={"positions": stmt.excluded.positions, "updated_at": func.now()},
        )
        self.db.execute(stmt)
        self.db.commit()
        return positions
