# BusinessPulse AI (frontend)

React + Vite + Tailwind CSS v4 + Lucide icons. Backend: FastAPI + PostgreSQL in `backend/` (see backend/README.md).

## Design
Warm paper / ink look with orange-to-pink gradient accents, mono uppercase labels, bordered headline boxes and grid rules on the landing page. Light by default with a dark theme toggle in the Navbar. Tokens live in `src/index.css`. Fonts: Schibsted Grotesk and IBM Plex Mono (Google Fonts).

## Run
First prepare the frontend and backend dependencies. In PowerShell from the
repository root:

    npm install
    cd backend
    python -m venv .venv
    .\.venv\Scripts\python.exe -m pip install -r requirements.txt
    Copy-Item .env.example .env
    cd ..

Set the PostgreSQL credentials in `backend\.env` and make sure PostgreSQL is
running. Then, from the repository root, start both servers with:

    npm run dev

This starts the Vite frontend and FastAPI backend together (using
`backend\.venv` automatically when present). Stop both with Ctrl+C.

## Current state
- Home: hero, 3 tool cards, "Ask, don't query" section, how it works, footer
- App shell (Demo, Ask, Upload): dark sidebar, top bar with breadcrumb + question search, demo-mode badge, theme toggle, auth controls
- Dashboard (public demo, Analytics layout): date-range tabs, sample-company selector (software, restaurant, retail, textile manufacturer, clinic), 6 KPI cards, ask strip, revenue line chart, distribution bars, invoice grouped bars, donut mix, tabbed orders table, business brief
- Ask BusinessPulse: chat assistant on NovaCore sample data
- Auth: real sign-up / login against PostgreSQL (company table `bi_<company_name>`: company, username, email, hashed password). Company Profile page reads the record back from Postgres. Session token kept in sessionStorage.
- Upload Data (protected): saves .csv / .sql files (up to 50 MB) in `file_sql_csv` as `<original-name>_<company>.csv`, records upload history in a per-company `uploads_<company>` table, and keeps the latest `file_name` and `file_path` on the company row
- Copy rule: no ML / LLM / generative / prompt wording in the UI

## Structure
    src/App.jsx              page state + auth state
    src/pages/               Home, Demo (dashboard), Ask, Upload
    src/components/          Navbar (landing), AppShell (sidebar + top bar), AuthModal, DemoChat, Logo, Footer
    src/data/demo.js         Sample companies (DEFS) + derived metrics + chat answer engine. Add a company by adding one entry to DEFS.

## Known limits / next steps
- Chat answers are keyword-matched from static demo data (no real query engine)
- Uploaded files are stored but not parsed or executed
- Company info and upload metadata are persisted in PostgreSQL
