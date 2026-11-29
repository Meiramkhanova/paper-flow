# PaperFlow — ERM (модель данных)

Простая схема базы: **6 таблиц** и связи между ними (1:1, 1:N, M:N).

---

## Карта связей

```mermaid
flowchart TB
  U["User<br/>Пользователь"]
  R["Researcher<br/>Исследователь"]
  M["Manuscript<br/>Статья"]
  S["Submission<br/>Подача"]
  J["Journal<br/>Журнал"]
  Q["JournalRequirement<br/>Требование"]

  U ---|"1 ↔ 1<br/>userId (UK)"| R
  R -->|"1 → много<br/>researcherId"| M
  M -->|"1 → много<br/>manuscriptId"| S
  J -->|"1 → много<br/>journalId"| S
  J -->|"1 → много<br/>journalId"| Q
```

Как читать:
- у **одного** User — **один** профиль Researcher (**1:1**)
- у **одного** Researcher — **много** Manuscript (**1:N**)
- у **одной** Manuscript — **много** Submission (история попыток, **1:N**)
- у **одного** Journal — **много** Submission и **много** JournalRequirement (**1:N**)
- Manuscript и Journal связаны **через** Submission (**M:N**)

---

## Пример на данных

```text
Researcher id=1  Адина
   │
   └── Manuscript id=10  "AI in medicine"
         │
         ├── Submission id=100 → Journal id=5 "Nature"  status=REJECTED
         └── Submission id=101 → Journal id=7 "Lancet"  status=UNDER_REVIEW

Journal id=5 Nature
   ├── Requirement id=1  "Max 8000 words"
   └── Requirement id=2  "Anonymous review"
```

---

## ER-диаграмма с полями

```mermaid
erDiagram
  USER |o--o| RESEARCHER : "1:1 аккаунт"
  RESEARCHER ||--o{ MANUSCRIPT : "1:N пишет"
  MANUSCRIPT ||--o{ SUBMISSION : "1:N история"
  JOURNAL ||--o{ SUBMISSION : "1:N принимает"
  JOURNAL ||--o{ JOURNAL_REQUIREMENT : "1:N правила"

  USER {
    int id PK
    string username UK
    string email UK
    string passwordHash
  }

  RESEARCHER {
    int id PK
    string fullName
    string email UK
    string institution
    int userId FK,UK
  }

  MANUSCRIPT {
    int id PK
    string title
    string abstract
    string keywords
    string language
    int researcherId FK
  }

  JOURNAL {
    int id PK
    string name
    string publisher
    string website
    string subjectArea
  }

  JOURNAL_REQUIREMENT {
    int id PK
    int journalId FK
    string title
    string description
    boolean isMandatory
  }

  SUBMISSION {
    int id PK
    int manuscriptId FK
    int journalId FK
    string status
    datetime submittedAt
    string editorComment
  }
```

---

## Таблицы

### 1. User (Пользователь)

| Поле | Тип | Смысл |
|------|-----|--------|
| id | Int, PK | номер |
| username | String, unique | логин |
| email | String, unique | почта |
| passwordHash | String | хеш пароля |

### 2. Researcher (Исследователь)

| Поле | Тип | Смысл |
|------|-----|--------|
| id | Int, PK | номер |
| fullName | String | ФИО |
| email | String, unique | почта |
| institution | String | вуз / организация |
| userId | Int?, FK, unique | аккаунт → User (1:1) |

### 3. Manuscript (Статья)

| Поле | Тип | Смысл |
|------|-----|--------|
| id | Int, PK | номер |
| title | String | название |
| abstract | String | аннотация |
| keywords | String[] | ключевые слова |
| language | String | язык |
| researcherId | Int, FK | чей автор → Researcher |

### 4. Journal (Журнал)

| Поле | Тип | Смысл |
|------|-----|--------|
| id | Int, PK | номер |
| name | String | название |
| publisher | String | издатель |
| website | String | сайт |
| subjectArea | String | предметная область |

### 5. JournalRequirement (Требование журнала)

| Поле | Тип | Смысл |
|------|-----|--------|
| id | Int, PK | номер |
| journalId | Int, FK | к какому журналу → Journal |
| title | String | название правила |
| description | String | описание |
| isMandatory | Boolean | обязательно ли |

### 6. Submission (Подача статьи)

| Поле | Тип | Смысл |
|------|-----|--------|
| id | Int, PK | номер |
| manuscriptId | Int, FK | какая статья → Manuscript |
| journalId | Int, FK | в какой журнал → Journal |
| status | Enum | статус публикации |
| submittedAt | DateTime | когда подали |
| editorComment | String? | комментарий редакции |

---

## Связи кратко

| От | К | Тип | Через поле |
|----|---|-----|------------|
| User | Researcher | 1:1 | researcher.userId (unique) |
| Researcher | Manuscript | 1:N | manuscript.researcherId |
| Manuscript | Submission | 1:N | submission.manuscriptId |
| Journal | Submission | 1:N | submission.journalId |
| Journal | JournalRequirement | 1:N | requirement.journalId |
| Manuscript ↔ Journal | M:N | через Submission | manuscriptId + journalId |

---

## Статусы Submission

| Статус | Значение |
|--------|----------|
| DRAFT | черновик |
| SUBMITTED | подано |
| UNDER_REVIEW | на рецензии |
| REVISION_REQUIRED | нужны правки |
| ACCEPTED | принято |
| REJECTED | отклонено |
| WITHDRAWN | отозвано |

Статус обновляет пользователь вручную.

---

## Словарь

| Сокращение | Значение |
|------------|----------|
| PK | Primary Key — уникальный id строки |
| FK | Foreign Key — ссылка на другую таблицу |
| UK | Unique — значение не повторяется |
| 1:N | один-ко-многим |
| M:N | многие-ко-многим (через промежуточную таблицу) |
