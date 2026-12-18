# FinTrack — AI Financial Health & Cash-Flow Copilot

FinTrack helps users understand their financial health, anticipate cash-flow risks, simulate hypothetical decisions, and explore personalized recovery plans. It also supports expense logging, budgeting, income tracking, and recurring obligations.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Recharts, React Router v6, Zustand, React Hook Form + Zod, Axios.
- **Backend:** FastAPI (Python 3.11+ / 3.13), Uvicorn, SQLAlchemy 2.0 (Async), Alembic, Pydantic v2 schemas.
- **Database:** PostgreSQL (local PostgreSQL during development or hosted in production).
- **Deployment:** Render (Backend Web Service), Vercel (Frontend SPA), PostgreSQL Database.

## Architecture & Conventions

- **Zero Mock / Dummy Data:** All screens render from actual database queries. No demo expenses or fake charts.
- **Strict Separation of Concerns:** React communicates exclusively with FastAPI via `/api/v1`. React never directly connects to PostgreSQL.
- **Styling:** Utility-first Tailwind CSS without inline styles.
- **Security:** `.env` files are strictly excluded from version control. Configuration is loaded via environment variables (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`), with the backend dynamically assembling the async database connection string.

## Project Structure

```text
FinTrack/
├── backend/                  # FastAPI backend service
│   ├── app/                  # Application code (api, core, db, models, schemas, services)
│   ├── tests/                # Pytest test suite
│   ├── Dockerfile            # Container definition
│   ├── requirements.txt      # Python dependencies
│   ├── alembic.ini           # Migration configuration
│   └── .env.example          # Environment template
├── frontend/                 # React 18 + Vite frontend
│   ├── src/                  # Application source (components, pages, store, api, schemas)
│   ├── Dockerfile            # Multi-stage container definition with Nginx SPA routing
│   ├── package.json          # Node dependencies
│   ├── vite.config.js        # Vite build configuration
│   ├── tailwind.config.js    # Tailwind configuration
│   └── .env.example          # Frontend environment template
├── DOCS/                     # PRD and SRS specifications
├── docker-compose.yml        # Local container orchestration
├── AGENTS.md                 # Agent guidelines & golden rules
└── PROGRESS.md               # Phase milestone tracking
```

## Quick Start (Development)

### Advisor RAG memory

The advisor uses a hybrid SQL + RAG pipeline. It first recalls relevant private
conversation statements and recent dialogue using PostgreSQL full-text RAG.
It then loads authoritative structured user state from fresh SQL queries. SQL
balances, budgets and totals take precedence over remembered financial claims.
The advisor retrieves relevant live expenses, income, monthly totals, budgets,
cash balance and recurring rules using PostgreSQL full-text search. It also
retrieves earlier user statements from saved conversations. Gemini receives a
bounded set of account-specific sources and is instructed to cite them. Exact
monthly totals come from SQL aggregates. Historical assistant replies are
conversation context, while current records supply financial facts.

Run `alembic upgrade head` before starting the updated backend. No additional
packages or database extensions are required. Retrieval uses lexical ranking,
not embedding similarity. It searches existing records directly, so edits and
deletions are reflected on the next question without a separate indexing job.

`GET /api/v1/ai/chat/history` restores the latest 20 turns for the authenticated
user. `DELETE /api/v1/ai/chat/history` clears that user's saved conversations.
The chat's **Clear saved conversation** button calls this endpoint. Closing the
window retains history. Each account retains up to 200 turns for 90 days by
default; expired turns are excluded from retrieval and purged on the next chat
write. Context and retention limits are configurable in `backend/.env.example`.

The chat shows retrieved sources and whether a response was AI-generated,
calculated by the existing financial tools, or returned as a fallback. Relevant
account context is sent to the configured AI provider. Provider outages return
retrieved evidence with an explicit unavailable message. Financial health,
income resilience and decision simulations continue to use their deterministic
calculation services, and their conversation turns are also saved.

Legacy clients can continue sending `message` and `history` to `POST /api/v1/ai/chat`.
Saved server history takes precedence after the first turn. Responses add
`sources`, `generation_mode` and `retrieval_method` without removing existing fields.

### Backend
```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
