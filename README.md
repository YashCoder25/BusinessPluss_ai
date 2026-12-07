# BusinessPulse AI (frontend)

React + Vite + Tailwind CSS v4 + Lucide icons. Frontend only, no backend yet.

## Design
Warm paper / ink look with orange-to-pink gradient accents, mono uppercase labels, bordered headline boxes and grid rules on the landing page. Light by default with a dark theme toggle in the Navbar. Tokens live in `src/index.css`. Fonts: Schibsted Grotesk and IBM Plex Mono (Google Fonts).

## Run
    npm install
    npm run dev

## Current state
- Home: hero, 3 tool cards, "Ask, don't query" section, how it works, footer
- App shell (Demo, Ask, Upload): dark sidebar, top bar with breadcrumb + question search, demo-mode badge, theme toggle, auth controls
- Dashboard (public demo, Analytics layout): date-range tabs, sample-company selector (software, restaurant, retail, textile manufacturer, clinic), 6 KPI cards, ask strip, revenue line chart, distribution bars, invoice grouped bars, donut mix, tabbed orders table, business brief
- Ask BusinessPulse: chat assistant on NovaCore sample data
- Auth (temporary): admin / admin123, or Sign Up (simulated). State is not persisted.
- Upload Data (protected): .csv / .sql drop zone, 3.5 s analysis animation, toast, reset
- Copy rule: no ML / LLM / generative / prompt wording in the UI

## Structure
    src/App.jsx              page state + auth state
    src/pages/               Home, Demo (dashboard), Ask, Upload
    src/components/          Navbar (landing), AppShell (sidebar + top bar), AuthModal, DemoChat, Logo, Footer
    src/data/demo.js         Sample companies (DEFS) + derived metrics + chat answer engine. Add a company by adding one entry to DEFS.

## Known limits / next steps
- Chat answers are keyword-matched from static demo data (no real query engine)
- Uploaded files are not actually parsed or stored
- No real authentication or persistence
