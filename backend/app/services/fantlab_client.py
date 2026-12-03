"""Клиент API FantLab: поиск произведений, данные издания, картинка обложки.

Документация API: https://github.com/FantLab/FantLab-API
Особенности, которые здесь учтены:
- API отвечает только кодами 200 и 404;
- числа иногда приходят строками, а 0 означает «нет данных»;
- в названиях могут встречаться bb-теги вида [b]...[/b].

Нет сети, таймаут, код ответа кроме 200/404 или невалидный JSON —
всё это SearchUnavailableError.
"""
import re
from dataclasses import dataclass

import httpx

from app.core.exceptions import (
    EditionCoverMissingError,
    EditionNotFoundError,
    SearchUnavailableError,
)

API_BASE_URL = "https://api.fantlab.ru"
IMAGES_BASE_URL = "https://fantlab.ru"
TIMEOUT = httpx.Timeout(5.0, connect=3.0)
HEADERS = {"User-Agent": "ReadingTracker/1.0"}

PAGE_SIZE = 25  # столько записей FantLab отдаёт на страницу поиска
MAX_RESULTS = 1000  # дальше FantLab результаты не отдаёт

# Книжные типы произведений (work_type_id из /config.json FantLab):
# роман, сборник, роман-эпопея, антология, пьеса, документальное произведение,
# поэма, стихотворения, комикс, манга, графический роман, повесть,
# научно-популярная книга, биография, мемуары, дневник.
BOOK_WORK_TYPE_IDS = {1, 3, 13, 17, 18, 20, 27, 28, 41, 42, 43, 44, 53, 60, 61, 62}

# Ограничения полей книги в нашей базе
TITLE_MAX_LENGTH = 500
AUTHOR_MAX_LENGTH = 300
PUBLISH_YEAR_MAX = 9999
PAGES_COUNT_MAX = 100000

UNAVAILABLE_MESSAGE = "Сервис поиска недоступен, введите книгу вручную"
EDITION_NOT_FOUND_MESSAGE = "Издание не найдено"
COVER_MISSING_MESSAGE = "У издания на FantLab нет подходящей обложки"

BB_TAG_RE = re.compile(r"\[/?[a-zA-Z][a-zA-Z0-9]*(?:=[^\]]*)?\]")


@dataclass
class FoundWork:
    title: str
    author: str | None
    work_type: str | None
    edition_id: int | None
    cover_url: str | None


@dataclass
class SearchPage:
    items: list[FoundWork]
    has_more: bool


@dataclass
class Edition:
    pages_count: int | None
    publish_year: int | None
    image: str | None  # путь к картинке на fantlab.ru, например /images/editions/big/1?r=2


def search_works(query: str, page: int) -> SearchPage:
    """Одна страница поиска, только книжные типы произведений."""
    response = _get(
        f"{API_BASE_URL}/search-works",
        params={"q": query, "page": page, "onlymatches": 0},
    )
    if response.status_code == 404:  # страница за концом выдачи
        return SearchPage(items=[], has_more=False)

    data = _json(response)
    if isinstance(data, dict):
        matches, total = data.get("matches"), _to_int(data.get("total"))
    else:
        matches, total = data, None
    if not isinstance(matches, list):
        raise SearchUnavailableError(UNAVAILABLE_MESSAGE)

    items = []
    for raw in matches:
        if not isinstance(raw, dict):
            continue
        if _to_int(raw.get("work_type_id")) not in BOOK_WORK_TYPE_IDS:
            continue
        work = _parse_work(raw)
        if work is not None:
            items.append(work)

    if total is not None:
        has_more = page * PAGE_SIZE < min(total, MAX_RESULTS)
    else:
        has_more = len(matches) >= PAGE_SIZE and page * PAGE_SIZE < MAX_RESULTS
    return SearchPage(items=items, has_more=has_more)


def get_edition(edition_id: int) -> Edition:
    response = _get(f"{API_BASE_URL}/edition/{edition_id}")
    if response.status_code == 404:
        raise EditionNotFoundError(EDITION_NOT_FOUND_MESSAGE)

    data = _json(response)
    if not isinstance(data, dict):
        raise SearchUnavailableError(UNAVAILABLE_MESSAGE)

    image = data.get("image")
    return Edition(
        pages_count=_positive_int(data.get("pages"), PAGES_COUNT_MAX),
        publish_year=_positive_int(data.get("year"), PUBLISH_YEAR_MAX),
        image=image.strip() if isinstance(image, str) and image.strip() else None,
    )


def download_image(image_path: str | None, max_bytes: int) -> bytes:
    """Скачивает картинку с fantlab.ru, читает не больше max_bytes + 1 байт.

    Принимает только пути вида /images/..., другие адреса не скачиваются.
    Если файл длиннее max_bytes, вернётся max_bytes + 1 байт: дальше
    проверка размера в save_cover отклонит его.
    """
    if not image_path or not image_path.startswith("/images/"):
        raise EditionCoverMissingError(COVER_MISSING_MESSAGE)

    try:
        with httpx.Client(timeout=TIMEOUT, headers=HEADERS) as client:
            with client.stream("GET", IMAGES_BASE_URL + image_path) as response:
                if response.status_code == 404:
                    raise EditionCoverMissingError(COVER_MISSING_MESSAGE)
                if response.status_code != 200:
                    raise SearchUnavailableError(UNAVAILABLE_MESSAGE)
                content = bytearray()
                for chunk in response.iter_bytes():
                    content.extend(chunk)
                    if len(content) > max_bytes:
                        break
                return bytes(content[: max_bytes + 1])
    except httpx.HTTPError:
        raise SearchUnavailableError(UNAVAILABLE_MESSAGE)


def _get(url: str, params: dict | None = None) -> httpx.Response:
    try:
        with httpx.Client(timeout=TIMEOUT, headers=HEADERS) as client:
            response = client.get(url, params=params)
    except httpx.HTTPError:
        raise SearchUnavailableError(UNAVAILABLE_MESSAGE)
    if response.status_code not in (200, 404):
        raise SearchUnavailableError(UNAVAILABLE_MESSAGE)
    return response


def _json(response: httpx.Response):
    try:
        return response.json()
    except ValueError:
        raise SearchUnavailableError(UNAVAILABLE_MESSAGE)


def _parse_work(raw: dict) -> FoundWork | None:
    title = _first_text(raw, ("rusname", "name", "fullname"), TITLE_MAX_LENGTH)
    if title is None:
        return None

    edition_id = _positive_int(raw.get("pic_edition_id")) or _positive_int(
        raw.get("pic_edition_id_auto")
    )
    return FoundWork(
        title=title,
        author=_first_text(raw, ("all_autor_rusname", "autor1_rusname"), AUTHOR_MAX_LENGTH),
        work_type=_first_text(raw, ("name_show_im",)),
        edition_id=edition_id,
        cover_url=f"{IMAGES_BASE_URL}/images/editions/big/{edition_id}" if edition_id else None,
    )


def _first_text(raw: dict, keys: tuple[str, ...], max_length: int | None = None) -> str | None:
    """Первое непустое текстовое поле без bb-тегов, обрезанное до max_length."""
    for key in keys:
        value = raw.get(key)
        if not isinstance(value, str):
            continue
        text = BB_TAG_RE.sub("", value).strip()
        if text:
            return text[:max_length].rstrip() if max_length else text
    return None


def _to_int(value) -> int | None:
    if isinstance(value, bool):
        return None
    if isinstance(value, int):
        return value
    if isinstance(value, str) and value.strip().isdigit():
        return int(value.strip())
    return None


def _positive_int(value, max_value: int | None = None) -> int | None:
    """Число больше 0 (и не больше max_value), иначе None: у FantLab 0 значит «нет данных»."""
    number = _to_int(value)
    if number is None or number <= 0:
        return None
    if max_value is not None and number > max_value:
        return None
    return number
