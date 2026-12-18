import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { TOKEN_KEY, isDemo, messageOf } from "../api/client";
import { changePassword, deleteMe, getMe, updateMe } from "../api/userApi";
import type { User, UserPatch } from "../api/userApi";
import Movable from "../layout/Movable";
import "./ProfilePage.css";

interface Message {
  ok: boolean;
  text: string;
}

const PASSWORD_MIN = 8;
const PASSWORD_MAX_BYTES = 72;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function PasswordInput({
  value,
  onChange,
  autoComplete,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
  placeholder?: string;
}) {
  const [shown, setShown] = useState(false);

  return (
    <div className="password-field">
      <input
        type={shown ? "text" : "password"}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      <button
        type="button"
        className="password-field__eye"
        onClick={() => setShown((s) => !s)}
        aria-label={shown ? "Скрыть пароль" : "Показать пароль"}
        tabIndex={-1}
      >
        {shown ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
            <line x1="1" y1="1" x2="23" y2="23" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loadError, setLoadError] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profileMsg, setProfileMsg] = useState<Message | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [repeatPw, setRepeatPw] = useState("");
  const [pwMsg, setPwMsg] = useState<Message | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    getMe()
      .then((u) => {
        setUser(u);
        setName(u.name ?? "");
        setEmail(u.email);
      })
      .catch((e) => setLoadError(messageOf(e)));
  }, []);

  async function handleProfileSubmit(e: { preventDefault: () => void }) {
    e.preventDefault();
    if (!user) return;
    setProfileMsg(null);

    const newName = name.trim() === "" ? null : name.trim();
    const newEmail = email.trim();
    if (newName && newName.length > 150) return setProfileMsg({ ok: false, text: "Имя: не длиннее 150 символов" });
    if (!EMAIL_RE.test(newEmail)) return setProfileMsg({ ok: false, text: "Некорректный email" });

    const patch: UserPatch = {};
    if (newName !== user.name) patch.name = newName;
    if (newEmail !== user.email) patch.email = newEmail;
    if (Object.keys(patch).length === 0) return setProfileMsg({ ok: true, text: "Изменений нет" });

    setSavingProfile(true);
    try {
      const updated = await updateMe(patch);
      setUser(updated);
      setName(updated.name ?? "");
      setEmail(updated.email);
      setProfileMsg({ ok: true, text: "Изменения сохранены" });
    } catch (err) {
      setProfileMsg({ ok: false, text: messageOf(err) });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e: { preventDefault: () => void }) {
    e.preventDefault();
    setPwMsg(null);

    if (!currentPw) return setPwMsg({ ok: false, text: "Введите текущий пароль" });
    if (newPw.length < PASSWORD_MIN || new TextEncoder().encode(newPw).length > PASSWORD_MAX_BYTES) {
      return setPwMsg({
        ok: false,
        text: `Новый пароль: от ${PASSWORD_MIN} символов, не более ${PASSWORD_MAX_BYTES} байт (кириллица занимает 2 байта на символ)`,
      });
    }
    if (newPw !== repeatPw) return setPwMsg({ ok: false, text: "Пароли не совпадают" });

    setSavingPw(true);
    try {
      await changePassword(currentPw, newPw);
      setCurrentPw("");
      setNewPw("");
      setRepeatPw("");
      setPwMsg({ ok: true, text: "Пароль изменён" });
    } catch (err) {
      setPwMsg({ ok: false, text: messageOf(err) });
    } finally {
      setSavingPw(false);
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    navigate("/");
  }

  async function handleDelete() {
    setDeleteError("");
    try {
      await deleteMe();
      localStorage.removeItem(TOKEN_KEY);
      navigate("/", { replace: true });
    } catch (err) {
      setDeleteError(messageOf(err));
    }
  }

  if (loadError) {
    return (
      <main className="container page">
        <h1>Профиль</h1>
        <p className="form-msg form-msg--err" role="alert">
          {loadError}
        </p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="container page">
        <h1>Профиль</h1>
        <p className="mut">Загрузка...</p>
      </main>
    );
  }

  const initial = (user.name ?? user.email).charAt(0).toUpperCase();

  return (
    <main className="container page">
      <h1>Профиль</h1>

      {isDemo() && <p className="mut">Демо-режим: данные профиля хранятся только в этом браузере.</p>}

      <Movable id="profile:summary">
        <section className="profile-summary">
          <div className="avatar" aria-hidden="true">
            {initial}
          </div>
          <div>
            <p className="profile-summary__name">{user.name ?? "Имя не задано"}</p>
            <p className="mut">{user.email}</p>
          </div>
          <button type="button" className="btn btn--ghost profile-summary__logout" onClick={logout}>
            Выйти
          </button>
        </section>
      </Movable>

      <div className="profile-grid">
        <Movable id="profile:data">
          <form className="profile-card" onSubmit={handleProfileSubmit} noValidate>
            <h2>Данные</h2>
            <label className="field">
              Имя
              <input value={name} maxLength={150} onChange={(e) => setName(e.target.value)} placeholder="Как к вам обращаться" />
            </label>
            <label className="field">
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            {profileMsg && (
              <p role="status" className={`form-msg ${profileMsg.ok ? "form-msg--ok" : "form-msg--err"}`}>
                {profileMsg.text}
              </p>
            )}
            <button type="submit" className="btn btn--yellow profile-card__btn" disabled={savingProfile}>
              {savingProfile ? "Сохранение..." : "Сохранить"}
            </button>
          </form>
        </Movable>

        <Movable id="profile:password">
          <form className="profile-card" onSubmit={handlePasswordSubmit} noValidate>
            <h2>Смена пароля</h2>
            <label className="field">
              Текущий пароль
              <PasswordInput
                value={currentPw}
                onChange={setCurrentPw}
                autoComplete="current-password"
              />
            </label>
            <label className="field">
              Новый пароль
              <PasswordInput
                value={newPw}
                onChange={setNewPw}
                autoComplete="new-password"
              />
            </label>
            <label className="field">
              Повторите новый пароль
              <PasswordInput
                value={repeatPw}
                onChange={setRepeatPw}
                autoComplete="new-password"
              />
            </label>
            {pwMsg && (
              <p role="status" className={`form-msg ${pwMsg.ok ? "form-msg--ok" : "form-msg--err"}`}>
                {pwMsg.text}
              </p>
            )}
            <button type="submit" className="btn btn--blue profile-card__btn" disabled={savingPw}>
              {savingPw ? "Сохранение..." : "Изменить пароль"}
            </button>
          </form>
        </Movable>
      </div>

      <Movable id="profile:danger">
        <section className="profile-card profile-card--danger">
          <h2>Удаление аккаунта</h2>
          <p>Аккаунт будет удалён вместе со всеми книгами и обложками. Это необратимо.</p>
          {confirmDelete ? (
            <div className="profile-actions">
              <button type="button" className="btn btn--danger" onClick={handleDelete}>
                Да, удалить навсегда
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => setConfirmDelete(false)}>
                Отмена
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn--ghost profile-card__btn" onClick={() => setConfirmDelete(true)}>
              Удалить аккаунт
            </button>
          )}
          {deleteError && (
            <p role="alert" className="form-msg form-msg--err">
              {deleteError}
            </p>
          )}
        </section>
      </Movable>
    </main>
  );
}