# BusinessPulse AI - backend (v1.2.0)

FastAPI + Pydantic + PostgreSQL (psycopg 3). Company info and uploaded CSV/SQL
file metadata are stored in PostgreSQL.

## Data model
Each registered company gets its own table `bi_<company_name>`
(e.g. "Acme Textiles" -> `bi_acme_textiles`) with:
`company_name`, `username`, `email`, `password_hash` (bcrypt), `file_name`,
`file_path`, plus `id`, `created_at`. The `file_name` and `file_path` columns
show the latest upload; the per-company `uploads_<slug>` table keeps the full
upload history.
Passwords are never stored in plain text. Each company gets an `uploads_<slug>`
table containing the names and relative paths of its uploaded files. The files
themselves are saved in the repository's `file_sql_csv` folder using the
original filename and company name (for example `retail_demo002.csv`). A
numbered suffix is added when the same filename already exists. Existing
records in the old shared
`file_uploads` table are copied into the company's table when it uploads again.
CSV/SQL uploads are kept as files and SQL files are not executed.

## Setup
    cd backend
    Copy-Item .env.example .env
    # Edit .env and set DB_PASSWORD to your local PostgreSQL password.
    # Replace JWT_SECRET with a long random secret before using the app.
    python -m venv .venv
    .venv\Scripts\activate          # Windows   (Mac/Linux: source .venv/bin/activate)
    pip install -r requirements.txt
    uvicorn app.main:app --reload --port 8000

`.env` is ignored by Git and holds local PostgreSQL settings (default host
`localhost`, port `5432`, user `postgres`). The API creates the `businesspulse`
database automatically on first start; the PostgreSQL user must have permission
to create databases. If `.env` is missing, copy `.env.example` and fill in the
local credentials first.

## Endpoints
| Method | Path | Purpose |
|---|---|---|
| GET  | /api/health   | checks the Postgres connection |
| POST | /api/register | `{company_name, username, email, password}` -> creates table, returns token |
| POST | /api/login    | `{username, password}` -> token + company |
| GET  | /api/me       | company record from Postgres (Bearer token) |
| POST | /api/uploads  | authenticated multipart `file` (.csv/.sql, max 50 MB) -> saved filename and path in the company's uploads table |

Interactive docs: http://localhost:8000/docs
