# Reading Tracker

Веб-приложение для ведения личного дневника чтения.

## Структура

- `backend/` — серверная часть (Python, FastAPI, PostgreSQL)
- `frontend/` — клиентская часть
- `docs/` — документация (`API.md`, `DB_SCHEMA.md`)

## Запуск

1. Создать файл с настройками (из корня репозитория) и задать в нём
   `SECRET_KEY`. Сгенерировать ключ:

        cp .env.example .env
        python3 -c "import secrets; print(secrets.token_urlsafe(32))"

2. Собрать и запустить:

        docker compose up --build

3. Открыть:
   - сайт: http://localhost:8080
   - API: http://localhost:8080/api
   - Swagger: http://localhost:8080/api/docs

## Данные

База хранится в томе `pgdata`, загруженные обложки — в томе `covers`.

Подключиться к базе с компьютера (DBeaver, pgAdmin): `localhost:5433`,
база `reading_tracker`, пользователь и пароль `reading`. Или из контейнера:

    docker compose exec db psql -U reading reading_tracker

## Миграции базы

Схема базы меняется миграциями Alembic (`backend/migrations/`), они
применяются автоматически при старте backend. Если backend не запускается
на базе, созданной до появления миграций, один раз выполнить:

    docker compose run --rm backend alembic stamp 0001

## Остановка и сброс

- Остановить: `Ctrl+C` или `docker compose down` (данные сохраняются).
- Удалить всё вместе с данными (база и обложки): `docker compose down -v`
