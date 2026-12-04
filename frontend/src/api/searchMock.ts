import { ApiError } from "./client";
import type { EditionInfo, SearchResponse } from "./searchApi";

const PAGE_SIZE = 5;

const BOOKS = [
  { title: "Война и мир", author: "Лев Толстой", work_type: "роман", edition_id: 101, pages_count: 1300, publish_year: 2019 },
  { title: "Преступление и наказание", author: "Фёдор Достоевский", work_type: "роман", edition_id: 102, pages_count: 671, publish_year: 2018 },
  { title: "Мастер и Маргарита", author: "Михаил Булгаков", work_type: "роман", edition_id: 103, pages_count: 480, publish_year: 2020 },
  { title: "1984", author: "Джордж Оруэлл", work_type: "роман", edition_id: 104, pages_count: 328, publish_year: 2021 },
  { title: "Сто лет одиночества", author: "Габриэль Гарсиа Маркес", work_type: "роман", edition_id: 105, pages_count: 417, publish_year: 2017 },
  { title: "Великий Гэтсби", author: "Фрэнсис Скотт Фицджеральд", work_type: "роман", edition_id: 106, pages_count: 180, publish_year: 2016 },
  { title: "Над пропастью во ржи", author: "Джером Сэлинджер", work_type: "роман", edition_id: 107, pages_count: 214, publish_year: 2015 },
  { title: "Игра в бисер", author: "Герман Гессе", work_type: "роман", edition_id: 108, pages_count: 558, publish_year: 2014 },
  { title: "Лавр", author: "Евгений Водолазкин", work_type: "роман", edition_id: 109, pages_count: 384, publish_year: 2013 },
  { title: "Маленький принц", author: "Антуан де Сент-Экзюпери", work_type: "повесть", edition_id: 110, pages_count: 96, publish_year: 2012 },
  { title: "Имя розы", author: "Умберто Эко", work_type: "роман", edition_id: 111, pages_count: 536, publish_year: 2011 },
  { title: "Сборник без автора", author: null, work_type: "антология", edition_id: null, pages_count: null, publish_year: null },
];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function searchBooks(q: string, page: number): Promise<SearchResponse> {
  await delay(300);
  const needle = q.toLowerCase();
  const found = BOOKS.filter(
    (b) => b.title.toLowerCase().includes(needle) || (b.author ?? "").toLowerCase().includes(needle)
  );
  const start = (page - 1) * PAGE_SIZE;
  return {
    items: found.slice(start, start + PAGE_SIZE).map((b) => ({
      title: b.title,
      author: b.author,
      work_type: b.work_type,
      edition_id: b.edition_id,
      cover_url: null,
    })),
    page,
    has_more: start + PAGE_SIZE < found.length,
  };
}

export async function getEdition(editionId: number): Promise<EditionInfo> {
  await delay(200);
  const book = BOOKS.find((b) => b.edition_id === editionId);
  if (!book) throw new ApiError(404, "Издание не найдено");
  return { pages_count: book.pages_count, publish_year: book.publish_year };
}
