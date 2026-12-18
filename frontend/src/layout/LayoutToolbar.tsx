import { useLocation } from "react-router-dom";
import { TOKEN_KEY } from "../api/client";
import { useLayout } from "./LayoutContext";
import "./layout.css";

const PAGES = ["library", "stats", "profile"];

export default function LayoutToolbar() {
  const { pathname } = useLocation();
  const { editing, positions, toggleEditing, resetPage } = useLayout();

  const page = PAGES.find((p) => pathname.startsWith(`/${p}`));
  if (!page || !localStorage.getItem(TOKEN_KEY)) return null;

  const prefix = `${page}:`;
  const hasMoved = Object.entries(positions).some(([id, p]) => id.startsWith(prefix) && (p.x !== 0 || p.y !== 0));

  return (
    <div className="layout-bar" role="region" aria-label="Настройка расположения">
      {editing && <span className="layout-bar__hint">Перетащите кнопки и карточки, куда удобно</span>}
      {editing && (
        <button type="button" className="btn btn--ghost btn--small" disabled={!hasMoved} onClick={() => resetPage(prefix)}>
          Сбросить
        </button>
      )}
      <button type="button" className="btn btn--yellow btn--small" aria-pressed={editing} onClick={toggleEditing}>
        {editing ? "Готово" : "Настроить расположение"}
      </button>
    </div>
  );
}
