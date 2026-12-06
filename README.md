# PaperFlow — Research Publication Tracking App

Full-stack приложение для учёта научных статей, журналов, требований к публикации и истории подач.

## Стек

- **Backend**: Node.js 22, TypeScript, Express 5, Prisma 6, PostgreSQL 16, Zod, JWT (`jsonwebtoken`), `crypto.scrypt`
- **Frontend**: React 19, TypeScript, Vite 6, React Router 7, Feature-Sliced Design (FSD)
- **Инфраструктура**: Docker Compose (`postgres`, `api`, `frontend` на Nginx)

---

## Быстрый старт (Docker Compose)

Нужен запущенный **Docker Desktop**.

1. Создай `.env` из примера:

```bash
cp .env.example .env
```

Убедись, что в `.env` задан `JWT_SECRET` (минимум 16 символов).

2. Подними все 3 сервиса одной командой:

```bash
docker compose up --build
```

Что запускается:
- **postgres** — PostgreSQL 16 (с хоста порт `5433`)
- **api** — Express API на [http://localhost:3000](http://localhost:3000) (при старте автоматически прогоняет миграции и идемпотентный seed: ≥10 записей в каждой таблице)
- **frontend** — React SPA на [http://localhost:5173](http://localhost:5173) (Nginx проксирует `/api/*` на `api:3000`)

Проверка API: [http://localhost:3000/api/health](http://localhost:3000/api/health)

Остановка:

```bash
docker compose down
```

### Демо-аккаунт (из seed)

- **Email**: `alice@paperflow.dev` (также `bob@paperflow.dev` … `julia@paperflow.dev`)
- **Password**: `Password123!`

---

## Локальная разработка без Docker для API/Frontend

Требуется Node.js 22+.

```bash
docker compose up postgres -d
```

Backend:

```bash
cd backend
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

---

## Структура проекта

```text
backend/
  src/
    config/         конфигурация auth/JWT
    routes/         URL endpoints
    controllers/    HTTP req/res
    services/       бизнес-логика + Prisma
    validators/     Zod-схемы
    middlewares/    authenticate, validate, errorHandler
    utils/          jwt, password (scrypt)
    prisma/         Prisma client + seed
  prisma/           schema.prisma + миграции
  Dockerfile
frontend/
  src/
    app/            роутинг, ProtectedRoute, стили
    pages/          journals, login, signup, profile, manuscripts, submissions
    widgets/        header
    features/       формы auth, профиля и CRUD
    entities/       session, journal, manuscript, submission
    shared/         http-клиент, ui, утилиты
  nginx.conf
  Dockerfile
docs/               ERM-диаграммы
postman/            Postman-коллекция
docker-compose.yml
```

---

## Модели и связи

См. также [`docs/ERM.md`](docs/ERM.md).

| Модель | Описание |
|--------|----------|
| `User` | Учётная запись (username, email, passwordHash) |
| `Researcher` | Исследователь |
| `Manuscript` | Научная статья |
| `Journal` | Журнал |
| `JournalRequirement` | Требование журнала |
| `Submission` | Подача статьи в журнал |

Связи:
- `User` **1:1** `Researcher` (`Researcher.userId` unique)
- `Researcher` **1:N** `Manuscript`
- `Journal` **1:N** `JournalRequirement`
- `Manuscript` ↔ `Journal` **M:N** через `Submission`

Статусы `Submission`: `DRAFT`, `SUBMITTED`, `UNDER_REVIEW`, `REVISION_REQUIRED`, `ACCEPTED`, `REJECTED`, `WITHDRAWN`.

---

## API Endpoints

Все `GET`-маршруты ресурсов публичные. Все `POST`, `PUT`, `PATCH`, `DELETE`, а также `/api/auth/me` и `/api/profile/*` требуют заголовок `Authorization: Bearer <token>`.

**Permissions:** mutate manuscripts/submissions может только владелец (researcher, привязанный к текущему User). Чужие записи → `403 Forbidden`.

### Auth & Profile

- `POST /api/auth/signup` — регистрация (`username`, `email`, `password`, `fullName`, `institution`) → `201 { token, user }`
- `POST /api/auth/login` — вход (`email`, `password`) → `200 { token, user }`
- `GET /api/auth/me` — текущий пользователь (JWT) → `200`
- `PATCH /api/profile/username` — смена username (JWT) → `200`
- `PATCH /api/profile/password` — смена пароля (`currentPassword`, `newPassword`, JWT) → `200`

### Health

- `GET /api/health` → `200 { "status": "ok", "service": "PaperFlow" }`

### List queries (search / filter / sort / pagination)

Списки journals / manuscripts / submissions возвращают:

```json
{ "items": [ ... ], "meta": { "total": 42, "page": 1, "limit": 9, "totalPages": 5 } }
```

Общие query-параметры: `q`, `sort`, `order` (`asc`|`desc`), `page`, `limit` (1–50, default 9).

| Endpoint | Дополнительно |
|---|---|
| `GET /api/journals` | `subjectArea`; sort: `id\|name\|publisher\|createdAt` |
| `GET /api/manuscripts` | `language`, `mine=true` (нужен JWT); sort: `id\|title\|language\|createdAt` |
| `GET /api/submissions` | `status`, `journalId`, `manuscriptId`, `mine=true` (JWT); sort: `id\|status\|submittedAt\|createdAt` |

На фронте те же параметры пишутся в URL (`?q=...&page=2`) и переживают reload.

### CRUD-ресурсы

- **Researchers**: `GET /api/researchers`, `GET /api/researchers/:id`, `GET /api/researchers/:id/manuscripts`, `POST /api/researchers`, `PUT /api/researchers/:id`, `DELETE /api/researchers/:id`
- **Manuscripts**: `GET /api/manuscripts`, `GET /api/manuscripts/:id`, `GET /api/manuscripts/:id/submissions`, `POST /api/manuscripts`, `PUT /api/manuscripts/:id`, `PATCH /api/manuscripts/:id`, `DELETE /api/manuscripts/:id`
- **Journals**: `GET /api/journals`, `GET /api/journals/:id`, `GET /api/journals/:id/requirements`, `GET /api/journals/:id/submissions`, `POST /api/journals`, `PUT /api/journals/:id`, `DELETE /api/journals/:id`, `POST /api/journals/:id/requirements`
- **Requirements**: `PUT /api/requirements/:id`, `DELETE /api/requirements/:id`
- **Submissions**: `GET /api/submissions`, `GET /api/submissions/:id`, `POST /api/submissions`, `PUT /api/submissions/:id`, `PATCH /api/submissions/:id`, `DELETE /api/submissions/:id`

---

## Postman

Импортируй `postman/PaperFlow.postman_collection.json`.

1. Выполни `Auth → POST Login` (или `POST Signup`) — скрипт автоматически сохранит JWT в переменную коллекции `{{token}}`.
2. Все защищённые запросы (`Profile`, `POST`/`PUT`/`PATCH`/`DELETE`) уже настроены на `Bearer {{token}}`.
3. Для списков добавь query, например: `GET {{baseUrl}}/journals?q=nature&sort=name&order=asc&page=1&limit=9`.
