import { isDemo, request } from "./client";
import * as mock from "./searchMock";
import type { Book } from "../types";

export interface SearchItem {
  title: string;
  author: string | null;
  work_type: string | null;
  edition_id: number | null;
  cover_url: string | null;
}

export interface SearchResponse {
  items: SearchItem[];
  page: number;
  has_more: boolean;
}

export interface EditionInfo {
  pages_count: number | null;
  publish_year: number | null;
}

export const searchBooks = (q: string, page = 1): Promise<SearchResponse> =>
  isDemo()
    ? mock.searchBooks(q, page)
    : request<SearchResponse>(`/search/books?q=${encodeURIComponent(q)}&page=${page}`);

export const getEdition = (editionId: number): Promise<EditionInfo> =>
  isDemo() ? mock.getEdition(editionId) : request<EditionInfo>(`/search/editions/${editionId}`);

export const setCoverFromFantlab = (bookId: number, editionId: number): Promise<void> =>
  isDemo()
    ? Promise.resolve()
    : request<Book>(`/books/${bookId}/cover/from-fantlab`, {
        method: "POST",
        body: { edition_id: editionId },
      }).then(() => undefined);
