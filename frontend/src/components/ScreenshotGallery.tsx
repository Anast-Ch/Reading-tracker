import { useState } from "react";
import "./ScreenshotGallery.css";

interface Shot {
  src: string;
  title: string;
}

const shots: Shot[] = [
  { src: "/screenshots/library.png", title: "Библиотека"},
  { src: "/screenshots/search-book.png", title: "Добавление книги"},
  { src: "/screenshots/new-book.png", title: "Карточка книги"},
  { src: "/screenshots/stats.png", title: "Статистика"},
  { src: "/screenshots/custom.png", title: "Настройки"},
];

export default function ScreenshotGallery() {
  const [active, setActive] = useState<Shot | null>(null);

  return (
    <>
      <div className="shots">
        {shots.map((s) => (
          <figure key={s.src} className="shot" onClick={() => setActive(s)}>
            <div className="shot__frame">
              <img src={s.src} alt={s.title} loading="lazy" />
            </div>
            <figcaption className="shot__caption">
              <strong>{s.title}</strong>
            </figcaption>
          </figure>
        ))}
      </div>

      {active && (
        <div className="shots__overlay" onClick={() => setActive(null)} role="dialog" aria-modal="true">
          <div className="shots__modal" onClick={(e) => e.stopPropagation()}>
            <img src={active.src} alt={active.title} />
            <div className="shots__modal-head">
              <h3>{active.title}</h3>
              <button type="button" className="shots__close" onClick={() => setActive(null)} aria-label="Закрыть">✕</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}