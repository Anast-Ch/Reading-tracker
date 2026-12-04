from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, Query, status
from pydantic import StringConstraints

from app.api.deps import get_current_user
from app.core.exceptions import EditionNotFoundError, SearchUnavailableError
from app.models.user import User
from app.schemas.search import EditionOut, SearchBooksOut, SearchItem
from app.services import fantlab_client

router = APIRouter(prefix="/search", tags=["search"])


SearchQuery = Annotated[
    str,
    Query(),
    StringConstraints(strip_whitespace=True, min_length=3, max_length=200),
]


@router.get("/books", response_model=SearchBooksOut)
def search_books(
    q: SearchQuery,
    page: int = Query(default=1, ge=1, le=40),  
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


@router.get("/editions/{edition_id}", response_model=EditionOut)
def get_edition(
    edition_id: int = Path(gt=0),
    current_user: User = Depends(get_current_user),
):
    try:
        edition = fantlab_client.get_edition(edition_id)
    except EditionNotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except SearchUnavailableError as e:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(e))
    return EditionOut.model_validate(edition)
