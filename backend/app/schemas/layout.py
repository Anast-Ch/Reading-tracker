from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints

MAX_LAYOUT_KEYS = 500
MAX_OFFSET = 10_000

# Идентификатор элемента: части из букв, цифр, «-» и «_» через двоеточие,
# например library:add, library:book-15, stats:card-count
LayoutKey = Annotated[
    str,
    StringConstraints(max_length=100, pattern=r"^[A-Za-z0-9_-]+(:[A-Za-z0-9_-]+)*$"),
]
Offset = Annotated[int, Field(strict=True, ge=-MAX_OFFSET, le=MAX_OFFSET)]


class Position(BaseModel):
    x: Offset
    y: Offset


class LayoutIn(BaseModel):
    positions: dict[LayoutKey, Position] = Field(max_length=MAX_LAYOUT_KEYS)


class LayoutOut(BaseModel):
    positions: dict[str, Position]
