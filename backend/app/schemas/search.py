from pydantic import BaseModel, ConfigDict, Field


class SearchItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    title: str
    author: str | None
    work_type: str | None
    edition_id: int | None
    cover_url: str | None


class SearchBooksOut(BaseModel):
    items: list[SearchItem]
    page: int
    has_more: bool


class EditionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    pages_count: int | None
    publish_year: int | None


class FantlabCoverIn(BaseModel):
    edition_id: int = Field(gt=0)
