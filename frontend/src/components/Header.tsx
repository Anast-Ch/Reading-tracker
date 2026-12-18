import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { TOKEN_KEY } from "../api/client";
import "./Header.css";

export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const isLoggedIn = Boolean(localStorage.getItem(TOKEN_KEY));

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setOpen(false);
    navigate("/");
  }

  return (
    <header className="site-header">
      <Link to="/" className="site-logo">
        <img src="/assets/book-shelf-fill.svg" alt="" className="site-logo__icon" />
        <span className="site-logo__text">Book Tracker</span>
      </Link>

      <button
        type="button"
        className="site-burger"
        aria-expanded={open}
        aria-controls="site-nav"
        aria-label={open ? "Закрыть меню" : "Открыть меню"}
        onClick={() => setOpen((v) => !v)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav id="site-nav" className={`site-nav${open ? " site-nav--open" : ""}`} aria-label="Основная навигация">
        <NavLink to="/" end>
          Главная
        </NavLink>
        {isLoggedIn && <NavLink to="/library">Моя библиотека</NavLink>}
        {isLoggedIn && <NavLink to="/stats">Статистика</NavLink>}
        {isLoggedIn && <NavLink to="/profile">Профиль</NavLink>}
        {isLoggedIn ? (
          <button type="button" className="site-nav__btn" onClick={logout}>
            Выйти
          </button>
        ) : (
          <NavLink to="/auth">Войти</NavLink>
        )}
      </nav>
    </header>
  );
}
