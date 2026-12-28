# ARCHON

**Command Your Digital World.**

ARCHON is an original, independent, local-first personal AI intelligence system built as a modular monolith.

## Architecture & Principles

- **Modular Monolith**: Clean internal module boundaries without unnecessary microservice overhead.
- **Local-First Storage**: SQLite database and private storage reside locally under `storage/`.
- **API-Driven**: FastAPI backend serving versioned JSON APIs to a React + TypeScript frontend.
- **Provider-Independent**: Designed to remain independent of any single AI vendor.

## Technology Stack

- **Backend**: Python 3.14, FastAPI, Uvicorn, Pydantic, SQLAlchemy, Alembic, SQLite, Pytest
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React, Recharts

## Repository Structure

```text
ARCHON/
├── backend/       # FastAPI application, core modules, database, tests
├── frontend/      # React + TypeScript + Vite command-centre UI
├── desktop/       # Future desktop shell
├── mobile/        # Future mobile companion
├── storage/       # Local-first database, sanctum, logs, cache, backups
├── docs/          # Architecture and developer documentation
├── scripts/       # Utility and maintenance scripts
└── tests/         # Cross-system integration tests
```

## Quick Start

### 1. Environment Configuration

Copy `.env.example` to `.env` if you want custom overrides (defaults work out of the box for local development):

```powershell
Copy-Item .env.example .env
```

### 2. Backend (`py -3.14`)

```powershell
cd backend
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8000 --reload
```

Health check: `GET http://127.0.0.1:8000/api/v1/system/health`

### 3. Frontend

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Application URL: `http://127.0.0.1:5173/`

### 4. Verification & Testing

Backend unit tests (`Pytest`):

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

Frontend type-check & production build:

```powershell
cd frontend
npm.cmd run build
```
