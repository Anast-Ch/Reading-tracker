import { Link } from "react-router-dom";
import "./HomePage.css";
import ScreenshotGallery from "../components/ScreenshotGallery";

const features = [
  { title: "Три списка", text: "Хочу прочитать, читаю и прочитано. Каждая книга лежит на своей полке.", color: "var(--pink)" },
  { title: "Свои книги и обложки", text: "Введите название и автора, а обложку загрузите из файла.", color: "var(--lime)" },
  { title: "Кастомизация", text: "Изменяйте расположение элементов на свой вкус.", color: "var(--blue)" },
  { title: "Статистика", text: "Сколько книг прочитано и какая средняя оценка за месяц, сезон или год.", color: "var(--yellow)" },
];

const steps = [
  { title: "Зарегистрируйтесь", text: "Достаточно email и пароля." },
  { title: "Добавьте книгу", text: "Впишите название и автора, выберите список." },
  { title: "Следите за чтением", text: "Меняйте статус, ставьте оценки и смотрите итоги." },
];

export default function HomePage() {
  const target = localStorage.getItem("auth_token") ? "/library" : "/auth";
  return (
    <main>
      <section className="container hero">
        <div className="hero__text">
          <h1>Все ваши книги в одном месте</h1>
          <p>
            Ведите списки, отмечайте, что читаете сейчас, и смотрите статистику по месяцам, сезонам и годам.
          </p>
          <div className="hero__actions">
            <Link to={target} className="btn btn--yellow btn--big">
              Открыть библиотеку
            </Link>
            <a href="#how" className="btn btn--ghost btn--big">
              Как это работает
            </a>
          </div>
        </div>
        <div className="hero__image-wrap">
          <img className="hero__image" src="/hero.jpg" alt="Читатель с книгой" />
        </div>
      </section>

      <section className="container section" id="features">
        <h2>Возможности</h2>
        <div className="features">
          {features.map((f) => (
            <article key={f.title} className="feature" style={{ background: f.color }}>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container section" id="shots">
        <h2>Как это выглядит</h2>
        <ScreenshotGallery />
      </section>

      <section className="container section" id="how">
        <h2>Как это работает</h2>
        <ol className="steps">
          {steps.map((s) => (
            <li key={s.title} className="step">
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container section">
        <div className="cta">
          <h2>Начните вести свой список сегодня</h2>
          <Link to={target} className="btn btn--ink btn--big">
            Открыть библиотеку
          </Link>
        </div>
      </section>
    </main>
  );
}