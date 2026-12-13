# Todo App — AI-Driven SDLC Capstone (CodeMie + Claude Code)

A full-stack Todo List application enhanced through an AI-Assistant Driven SDLC pipeline built on the CodeMie platform (EPAM AI/Run). This repository is the subject application for the capstone project demonstrating agentic AI orchestration across all SDLC phases.

## Project Overview

The base application is a vanilla HTML/CSS/JS Todo app enhanced with:
- **Backend**: Node.js + Express REST API
- **Database**: SQLite with WAL mode for persistence
- **Authentication**: JWT-based user registration and login (bcryptjs + jsonwebtoken)
- **Frontend**: Original vanilla JS updated to call the backend API

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js v18+ |
| Framework | Express 4.x |
| Database | SQLite (better-sqlite3) |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Testing | Puppeteer (E2E with Page Object Model) |
| CI Tooling | npm scripts |

## Project Structure

```
codemie-sdlc-cap-bu/
├── server.js              # Express app entry point
├── package.json           # Dependencies and npm scripts
├── .env.example           # Required environment variables
├── db/
│   ├── schema.sql         # SQLite schema (users, categories, todos)
│   └── database.js        # Singleton DB connection with WAL mode
├── routes/
│   ├── auth.js            # POST /api/auth/register, /api/auth/login
│   └── todos.js           # CRUD /api/todos + PATCH /:id/position
├── middleware/
│   └── auth.js            # JWT Bearer token verification
├── public/                # Frontend static files (index.html, CSS, JS)
├── scripts/
│   ├── build.sh           # Linux/macOS build script
│   ├── build.bat          # Windows build script
│   └── init-db.js         # Database initialisation script
└── tests/
    ├── runner.js           # Test runner — produces JSON + HTML report
    ├── features/           # Gherkin BDD feature files
    └── puppeteer/          # Puppeteer E2E test specs (Page Object Model)
```

## Setup

### Prerequisites
- Node.js v18 or later
- npm v9 or later

### Installation

```bash
# Clone the repository
git clone https://github.com/bu134/codemie-sdlc-cap-bu.git
cd codemie-sdlc-cap-bu

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env and set JWT_SECRET to a strong random string

# Initialise the database
node scripts/init-db.js
```

### Running the Application

```bash
# Start the server
npm start

# Server starts at http://localhost:3000
```

### Running Tests

```bash
# Run all Puppeteer E2E tests
node tests/runner.js

# Results written to:
#   tests/results/report.json
#   tests/results/report.html  (includes screenshots)
```

## API Reference

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user, returns JWT |
| POST | `/api/auth/login` | Login, returns JWT |

### Todos (requires `Authorization: Bearer <token>`)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/todos` | List todos (supports `?search=`, `?priority=`, `?category=`) |
| POST | `/api/todos` | Create a todo |
| PUT | `/api/todos/:id` | Update a todo |
| DELETE | `/api/todos/:id` | Delete a todo |
| PATCH | `/api/todos/:id/position` | Reorder a todo |

## SDLC Pipeline

This codebase was produced by a 9-phase AI-driven SDLC pipeline on the CodeMie platform:

| Phase | AI Assistant | Output |
|---|---|---|
| 1 — Requirements | Requirement Assistant | JIRA EPIC + 8 user stories |
| 2 — Plan | Plan Assistant | Project plan (Confluence) |
| 3 — Design | Design Assistant | Architecture, HLD, LLD, Wireframes (Confluence) |
| 4 — Code | Claude Code CLI | Feature branches + Pull Requests (GitHub) |
| 5 — Code Review | Code Review Assistant | Review findings on JIRA tickets |
| 6 — Build | Build Assistant | Build scripts + package.json (GitHub) |
| 7 — Testing | Test Assistant | Gherkin features + Puppeteer specs + HTML report |
| 8 — Deployment | Deployment Assistant | Deployment guide (Confluence) |
| 9 — Documentation | Documentation Assistant | FRD + Release Notes (Confluence) |

The pipeline uses a single SDLC Orchestrator with configurable Human-in-the-Loop (HITL) control, MCP integrations for JIRA/GitHub/Confluence, and two reusable Skills (`confluence-content-format`, `sdlc-scope-tracking`).

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `3000` |
| `JWT_SECRET` | Secret key for JWT signing | *(required)* |
| `JWT_EXPIRES` | JWT expiry duration | `24h` |
| `DB_PATH` | SQLite database file path | `./db/todo.db` |

## Implemented Stories (Run 1)

| JIRA Key | Story | PR |
|---|---|---|
| EPMCDMETST-78391 | Backend DB Persistence — Express + SQLite | PR #1 |
| EPMCDMETST-78392 | User Registration and Login with JWT | PR #2 |

## License

Internal EPAM capstone project — not for public distribution.
