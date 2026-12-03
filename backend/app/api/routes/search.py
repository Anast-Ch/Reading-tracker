from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import StringConstraints

from app.api.deps import get_current_user
from app.core.exceptions import SearchUnavailableError
from app.models.user import User
from app.schemas.search import SearchBooksOut, SearchItem
from app.services import fantlab_client

router = APIRouter(prefix="/search", tags=["search"])

# Пробелы по краям обрезаются до проверки длины.
# Query() должен стоять внутри Annotated, иначе StringConstraints не применяются.
SearchQuery = Annotated[
    str,
    Query(),
    StringConstraints(strip_whitespace=True, min_length=3, max_length=200),
]


@router.get("/books", response_model=SearchBooksOut)
def search_books(
    q: SearchQuery,
    page: int = Query(default=1, ge=1, le=40),  # FantLab отдаёт не больше 40 страниц
    current_user: User = Depends(get_current_user),
):
    try:
        result = fantlab_client.search_works(q, page)
    except SearchUnavailableError as e:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(e))
    return SearchBooksOut(
        items=[SearchItem.model_validate(work) for work in result.items],
        page=page,
        has_more=result.has_more,
    )
