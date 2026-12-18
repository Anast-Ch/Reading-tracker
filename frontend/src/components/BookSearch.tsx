import { useEffect, useRef, useState } from "react";
import { messageOf } from "../api/client";
import { searchBooks } from "../api/searchApi";
import type { EditionInfo, SearchItem } from "../api/searchApi";
import "./BookSearch.css";
import "./BookSearchExtra.css";

interface Props {
  selected: SearchItem | null;
  edition: EditionInfo | null;
  editionLoading: boolean;
  note: string;
  onSelect: (item: SearchItem) => void;
  onClear: () => void;
}

const MIN_QUERY = 3;

function Thumb({ url, title }: { url: string | null; title: string }) {
  const [failed, setFailed] = useState(false);
  if (!url || failed) {
    return (
      <span className="book-search__placeholder" aria-hidden="true">
        {title.trim().charAt(0).toUpperCase()}
      </span>
    );
  }
  return <img src={url} alt="" loading="lazy" onError={() => setFailed(true)} />;
}

export default function BookSearch({ selected, edition, editionLoading, note, onSelect, onClear }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const lastRequest = useRef(0);
  const activeQuery = useRef("");

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  const canSearch = query.trim().length >= MIN_QUERY;
  const nothingFound = searched && !loading && !error && results.length === 0 && !hasMore;

  async function load(nextPage: number) {
    const id = ++lastRequest.current;
    setLoading(true);
    setError("");
    setOpen(true);
    try {
      const res = await searchBooks(activeQuery.current, nextPage);
      if (id !== lastRequest.current) return;
      setResults((prev) => (nextPage === 1 ? res.items : [...prev, ...res.items]));
      setPage(res.page);
      setHasMore(res.has_more);
      setSearched(true);
    } catch (e) {
      if (id !== lastRequest.current) return;
      if (nextPage === 1) {
        setResults([]);
        setHasMore(false);
        setSearched(false);
      }
      setError(messageOf(e));
    } finally {
      if (id === lastRequest.current) setLoading(false);
    }
  }

  function handleSearch() {
    if (!canSearch) return;
    activeQuery.current = query.trim();
    load(1);
  }

  function resetInput() {
    lastRequest.current++;
    setQuery("");
    setResults([]);
    setPage(1);
    setHasMore(false);
    setSearched(false);
    setLoading(false);
    setError("");
    setOpen(false);
  }

  function handleSelect(item: SearchItem) {
    onSelect(item);
    setOpen(false);
  }

  function handleClearSelected() {
    onClear();
    setOpen(results.length > 0);
  }

  if (selected) {
    return (
      <div className="search-selected">
        <div className="search-selected__card">
          <div className="search-selected__cover">
            <Thumb url={selected.cover_url} title={selected.title} />
          </div>
          <div className="search-selected__info">
            <h4>{selected.title}</h4>
            <p>{selected.author ?? "Автор не указан"}</p>
            {selected.work_type && <p>{selected.work_type}</p>}
            {editionLoading && <p>Загрузка данных издания...</p>}
            {edition?.publish_year && <p>{edition.publish_year} г.</p>}
            {edition?.pages_count && <p>{edition.pages_count} стр.</p>}
            {note && <p className="field__error">{note}</p>}
          </div>
          <button
            type="button"
            className="search-selected__clear"
            onClick={handleClearSelected}
            aria-label="Снять выбор"
            title="Снять выбор"
          >
            ✕
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="book-search" ref={wrapRef}>
      <div className="field">
        <label htmlFor="book-search-input">Поиск книги (необязательно)</label>
        <div className="book-search__row">
          <div className="book-search__input-wrap">
            <input
              id="book-search-input"
              type="text"
              maxLength={200}
              autoFocus
              placeholder="Название или автор, от 3 символов"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => results.length > 0 && setOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  e.stopPropagation();
                  handleSearch();
                }
              }}
            />
            {query && (
              <button
                type="button"
                className="book-search__clear-input"
                onClick={resetInput}
                aria-label="Очистить"
                title="Очистить"
              >
                ✕
              </button>
            )}
          </div>
          <button
            type="button"
            className="btn btn--blue btn--small"
            onClick={handleSearch}
            disabled={loading || !canSearch}
          >
            {loading ? "..." : "Найти"}
          </button>
        </div>
        {error && (
          <span className="field__error" role="alert">
            {error}
          </span>
        )}
        {nothingFound && <span className="mut">Ничего не найдено, заполните форму ниже</span>}
      </div>

      {open && (results.length > 0 || hasMore) && (
        <ul className="book-search__results">
          {results.map((item, index) => (
            <li key={`${item.edition_id ?? "none"}-${index}`}>
              <button type="button" className="book-search__result-item" onClick={() => handleSelect(item)}>
                <div className="book-search__result-cover">
                  <Thumb url={item.cover_url} title={item.title} />
                </div>
                <div className="book-search__result-info">
                  <strong>{item.title}</strong>
                  <span>
                    {item.author ?? "Автор не указан"}
                    {item.work_type ? ` · ${item.work_type}` : ""}
                  </span>
                </div>
              </button>
            </li>
          ))}
          {hasMore && (
            <li>
              <button type="button" className="book-search__more" disabled={loading} onClick={() => load(page + 1)}>
                {loading ? "Загрузка..." : "Показать ещё"}
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
