# Implementation Plan: Backend REST API + Full CRUD UI

**JIRA Epic:** EPMCDMETST-83875  
**Stories in Scope:** EPMCDMETST-83876 · EPMCDMETST-83882  
**Repository:** bu134/codemie-sdlc-cap-bu  
**Branch:** plan/EPMCDMETST-83876-83882  
**Prepared by:** Plan Assistant (Phase 2 — Technical Lead)  
**Date:** 2025-07-10  

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Scope](#2-scope)
3. [Current State Analysis](#3-current-state-analysis)
4. [Target Architecture](#4-target-architecture)
5. [File Structure](#5-file-structure)
6. [API Endpoint Design](#6-api-endpoint-design)
7. [Sprint Plan](#7-sprint-plan)
8. [Task Breakdown per Story](#8-task-breakdown-per-story)
9. [Frontend Changes](#9-frontend-changes)
10. [Dependencies (npm Packages)](#10-dependencies-npm-packages)
11. [Risk Register](#11-risk-register)
12. [Definition of Done](#12-definition-of-done)

---

## 1. Executive Summary

This plan covers the end-to-end implementation of two tightly coupled user stories that together transform the existing browser-only Todo List application into a full-stack web application with durable server-side persistence.

| Story | Title | Priority |
|-------|-------|----------|
| EPMCDMETST-83876 | Backend REST API with Node.js, Express & SQLite for Todo Persistence | Sprint 1 |
| EPMCDMETST-83882 | Full CRUD Operations for Todo Items via Frontend UI | Sprint 2 |

**Story EPMCDMETST-83876** introduces a Node.js/Express server that exposes a RESTful API (`/api/todos`) backed by a SQLite database. This replaces the fragile `localStorage` approach with reliable, session-independent persistence.

**Story EPMCDMETST-83882** rewires the existing vanilla JS frontend to consume the new REST API for all CRUD operations — create, read, update (title + completion toggle), and delete — and adds inline editing and input validation.

The two stories are sequentially dependent: the backend API (83876) must be fully functional before the frontend integration (83882) can be completed and tested end-to-end.

---

## 2. Scope

### In Scope

| Story | Key Deliverables |
|-------|-----------------|
| EPMCDMETST-83876 | `server.js`, `routes/todos.js`, `db/database.js`, SQLite schema, all 5 REST endpoints, input validation, error handling |
| EPMCDMETST-83882 | Refactored `public/app.js`, updated `public/index.html`, updated `public/style.css`, inline edit UX, completion toggle, delete, validation message |

### Out of Scope

- User authentication / authorisation
- Multi-user support
- Deployment to cloud infrastructure
- Todo categories, tags, or priorities
- Due dates or reminders
- Any JIRA stories not listed above

---

## 3. Current State Analysis

### Repository Structure (bumain branch)

The repository currently contains a **static, client-only** Todo application:

```
/
├── index.html          # Single-page HTML shell
├── style.css           # Application styles
├── app.js              # Vanilla JS — all logic, uses localStorage
└── README.md           # Project readme
```

### Current Behaviour

- **Persistence:** `localStorage` — data is browser-bound and lost on clear/incognito.
- **Backend:** None — no server, no API, no database.
- **CRUD:** Create and delete are present; inline editing and completion toggle may be partial.
- **Validation:** Basic or absent.

### Gaps vs. Target

| Gap | Addressed by |
|-----|-------------|
| No server-side persistence | EPMCDMETST-83876 |
| No REST API | EPMCDMETST-83876 |
| No database | EPMCDMETST-83876 |
| Frontend not API-connected | EPMCDMETST-83882 |
| No inline editing | EPMCDMETST-83882 |
| No completion toggle with visual feedback | EPMCDMETST-83882 |
| No inline validation message | EPMCDMETST-83882 |

---

## 4. Target Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (Client)                     │
│                                                          │
│   index.html  ──►  style.css                            │
│       │                                                  │
│       └──►  public/app.js  (fetch API calls)            │
└──────────────────────┬──────────────────────────────────┘
                       │  HTTP/JSON  (port 3000)
┌──────────────────────▼──────────────────────────────────┐
│                  Node.js / Express Server                 │
│                                                          │
│   server.js                                             │
│       ├── express.static  ──►  /public  (serves UI)     │
│       └── /api/todos  ──►  routes/todos.js              │
│                                   │                      │
│                            db/database.js                │
│                                   │                      │
│                            SQLite  (todos.db)            │
└─────────────────────────────────────────────────────────┘
```

### Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| SQLite over PostgreSQL/MySQL | Zero-install, file-based, perfect for local capstone scope |
| `better-sqlite3` driver | Synchronous API — simpler code, no async/await complexity in DB layer |
| Express serves static files | Single `npm start` command runs everything; no separate dev server needed |
| Vanilla JS `fetch` (no axios) | Keeps frontend dependency-free, consistent with existing stack |
| RESTful resource design | Industry standard; maps cleanly to CRUD operations |

---

## 5. File Structure

The following shows the **complete target file tree** after both stories are implemented:

```
/
├── server.js                  # Express app entry point
├── package.json               # npm manifest with scripts & dependencies
├── package-lock.json          # Lockfile (auto-generated)
├── todos.db                   # SQLite database file (auto-created at runtime)
├── .gitignore                 # Excludes node_modules/, todos.db
│
├── db/
│   └── database.js            # SQLite connection + schema initialisation
│
├── routes/
│   └── todos.js               # Express router — all /api/todos handlers
│
├── public/                    # Static assets served by Express
│   ├── index.html             # Updated HTML (edit input, validation span)
│   ├── style.css              # Updated CSS (completed style, edit mode, validation)
│   └── app.js                 # Fully rewritten — all fetch() calls to REST API
│
├── tests/
│   ├── api.test.js            # Jest unit/integration tests for REST API
│   └── ui.spec.js             # Playwright end-to-end tests for frontend CRUD
│
├── PLAN.md                    # This document
└── README.md                  # Updated with setup & run instructions
```

---

## 6. API Endpoint Design

Base URL: `http://localhost:3000/api`

### Endpoints

#### `GET /api/todos`
Retrieve all todo items.

- **Response 200:**
```json
[
  {
    "id": 1,
    "title": "Buy groceries",
    "completed": false,
    "createdAt": "2025-07-10T09:00:00.000Z"
  }
]
```

---

#### `POST /api/todos`
Create a new todo item.

- **Request Body:**
```json
{ "title": "Buy groceries" }
```
- **Response 201:**
```json
{
  "id": 1,
  "title": "Buy groceries",
  "completed": false,
  "createdAt": "2025-07-10T09:00:00.000Z"
}
```
- **Response 400** (empty/missing title):
```json
{ "error": "Title is required and must not be empty." }
```

---

#### `PUT /api/todos/:id`
Update title and/or completion status of an existing todo.

- **Request Body (partial update supported):**
```json
{ "title": "Updated title", "completed": true }
```
- **Response 200:**
```json
{
  "id": 1,
  "title": "Updated title",
  "completed": true,
  "createdAt": "2025-07-10T09:00:00.000Z"
}
```
- **Response 404** (id not found):
```json
{ "error": "Todo with id 1 not found." }
```

---

#### `DELETE /api/todos/:id`
Delete a todo item by ID.

- **Response 204:** No Content
- **Response 404** (id not found):
```json
{ "error": "Todo with id 1 not found." }
```

---

### SQLite Schema

```sql
CREATE TABLE IF NOT EXISTS todos (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  title     TEXT    NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  createdAt TEXT    NOT NULL
);
```

> `completed` is stored as `0`/`1` (SQLite has no BOOLEAN type) and serialised to `true`/`false` in JSON responses.  
> `createdAt` is stored as an ISO 8601 string set at insert time.

---

## 7. Sprint Plan

### Sprint 1 — Backend API (Week 1)
**Goal:** A fully functional, tested REST API that any HTTP client can consume.

| Day | Activity |
|-----|----------|
| Mon | Project setup: `package.json`, `.gitignore`, `server.js` skeleton, install deps |
| Tue | `db/database.js` — SQLite connection, schema init, CRUD helper functions |
| Wed | `routes/todos.js` — implement all 5 endpoints with validation & error handling |
| Thu | Jest API tests (`tests/api.test.js`) — cover all scenarios from AC |
| Fri | Manual smoke test with curl/Postman, bug fixes, PR review |

**Sprint 1 Acceptance Gate:** All 6 acceptance criteria of EPMCDMETST-83876 pass.

---

### Sprint 2 — Frontend CRUD Integration (Week 2)
**Goal:** The browser UI fully manages todos through the REST API with no localStorage dependency.

| Day | Activity |
|-----|----------|
| Mon | Refactor `public/app.js` — replace localStorage with `fetch()` calls; `GET /api/todos` on load |
| Tue | Implement Add todo (POST), Delete todo (DELETE) in frontend |
| Wed | Implement completion toggle (PUT), inline edit on double-click (PUT) |
| Thu | Input validation message, CSS updates for completed/edit states |
| Fri | Playwright E2E tests (`tests/ui.spec.js`), full regression, PR review |

**Sprint 2 Acceptance Gate:** All 6 acceptance criteria of EPMCDMETST-83882 pass.

---

## 8. Task Breakdown per Story

### EPMCDMETST-83876 — Backend REST API

#### Epic Tasks

| # | Task | Type | Effort (hrs) | Depends On |
|---|------|------|-------------|------------|
| B1 | Initialise `package.json` with `name`, `main`, `scripts` (`start`, `test`) | Backend | 0.5 | — |
| B2 | Install runtime deps: `express`, `better-sqlite3`, `cors` | Backend | 0.5 | B1 |
| B3 | Install dev deps: `jest`, `supertest`, `nodemon` | Backend | 0.5 | B1 |
| B4 | Create `.gitignore` (node_modules, todos.db) | Backend | 0.25 | B1 |
| B5 | Implement `db/database.js` — open/create SQLite file, run `CREATE TABLE IF NOT EXISTS`, export `db` instance | Backend | 2 | B2 |
| B6 | Implement `server.js` — Express init, `express.json()`, `cors()`, static middleware for `/public`, mount `/api/todos` router, `app.listen(3000)` | Backend | 1.5 | B2, B5 |
| B7 | Implement `GET /api/todos` handler — query all rows, return JSON array | Backend | 1 | B5, B6 |
| B8 | Implement `POST /api/todos` handler — validate title, insert row, return 201 + created object | Backend | 1.5 | B5, B6 |
| B9 | Implement `PUT /api/todos/:id` handler — validate id exists, update fields, return 200 + updated object | Backend | 2 | B5, B6 |
| B10 | Implement `DELETE /api/todos/:id` handler — validate id exists, delete row, return 204 | Backend | 1.5 | B5, B6 |
| B11 | Centralised error handling middleware in `server.js` | Backend | 1 | B6–B10 |
| B12 | Write Jest tests: server start, GET, POST (valid + empty title), PUT (valid + 404), DELETE (valid + 404) | Test | 4 | B7–B10 |
| B13 | Manual smoke test with curl; fix any bugs | Backend | 1.5 | B12 |
| B14 | Update `README.md` with install & run instructions | Docs | 0.5 | B6 |

**Sprint 1 Total Estimated Effort: ~18.25 hours**

---

### EPMCDMETST-83882 — Full CRUD Frontend

#### Epic Tasks

| # | Task | Type | Effort (hrs) | Depends On |
|---|------|------|-------------|------------|
| F1 | Move existing `index.html`, `style.css`, `app.js` into `/public/` directory | Frontend | 0.5 | B6 (static serving) |
| F2 | Update `index.html` — add `data-id` attributes to todo items, add edit `<input>` element, add validation `<span>` | Frontend | 1.5 | F1 |
| F3 | Rewrite `app.js` — remove all localStorage code; add `loadTodos()` calling `GET /api/todos` on `DOMContentLoaded` | Frontend | 2 | B7 |
| F4 | Implement `addTodo()` — validate non-empty input, call `POST /api/todos`, prepend new item to list, clear input | Frontend | 2 | B8, F3 |
| F5 | Implement `deleteTodo(id)` — call `DELETE /api/todos/:id`, remove item from DOM | Frontend | 1.5 | B10, F3 |
| F6 | Implement `toggleComplete(id, completed)` — call `PUT /api/todos/:id`, toggle CSS class `completed` on item | Frontend | 2 | B9, F3 |
| F7 | Implement inline edit — `dblclick` on title shows `<input>`, `blur`/`Enter` calls `PUT /api/todos/:id`, updates DOM | Frontend | 3 | B9, F3 |
| F8 | Implement empty-title validation message — show inline `<span>` on failed add attempt, hide on valid input | Frontend | 1 | F4 |
| F9 | Update `style.css` — `.completed` (strikethrough + grey), `.editing` (input visible), `.error-msg` (validation style) | Frontend | 1.5 | F2 |
| F10 | Write Playwright E2E tests: add todo, mark complete, inline edit, delete, page reload persistence, empty validation | Test | 5 | F3–F9 |
| F11 | Cross-browser smoke test (Chrome, Firefox), fix any UI bugs | Test | 2 | F10 |
| F12 | Final README update with usage screenshots / GIF (optional) | Docs | 0.5 | F11 |

**Sprint 2 Total Estimated Effort: ~22.5 hours**

---

### Combined Effort Summary

| Category | Hours |
|----------|-------|
| Backend implementation | 11.75 |
| Frontend implementation | 15 |
| Testing (Jest + Playwright) | 9 |
| Documentation | 1 |
| **Total** | **~40.75 hours** |

---

## 9. Frontend Changes

### `public/index.html` — Key Changes

```html
<!-- Existing input area — add id for JS targeting -->
<input id="todo-input" type="text" placeholder="What needs to be done?" />
<button id="add-btn">Add</button>
<span id="validation-msg" class="error-msg" aria-live="polite"></span>

<!-- Todo list item template (rendered by app.js) -->
<li class="todo-item" data-id="{{id}}">
  <input type="checkbox" class="todo-checkbox" {{checked}} />
  <span class="todo-title">{{title}}</span>
  <input type="text" class="todo-edit-input" value="{{title}}" style="display:none" />
  <button class="delete-btn" aria-label="Delete todo">🗑</button>
</li>
```

### `public/app.js` — Architecture

```
DOMContentLoaded
  └── loadTodos()  →  GET /api/todos  →  renderList()

addBtn.click / input.keydown(Enter)
  └── addTodo()    →  POST /api/todos  →  prependItem()

checkbox.change
  └── toggleComplete(id, !current)  →  PUT /api/todos/:id  →  updateItemClass()

title.dblclick
  └── enterEditMode(item)  →  show edit input, focus

editInput.blur / editInput.keydown(Enter)
  └── saveEdit(id, newTitle)  →  PUT /api/todos/:id  →  updateItemTitle()

deleteBtn.click
  └── deleteTodo(id)  →  DELETE /api/todos/:id  →  removeItem()
```

### `public/style.css` — New Rules

```css
/* Completed todo */
.todo-item.completed .todo-title {
  text-decoration: line-through;
  color: #9ca3af;
}

/* Inline edit mode */
.todo-item.editing .todo-title { display: none; }
.todo-item.editing .todo-edit-input { display: inline-block; }

/* Validation message */
.error-msg {
  color: #ef4444;
  font-size: 0.85rem;
  margin-left: 0.5rem;
}
```

---

## 10. Dependencies (npm Packages)

### Runtime Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `express` | ^4.18.x | HTTP server framework |
| `better-sqlite3` | ^9.x | Synchronous SQLite driver — simpler than `sqlite3` async |
| `cors` | ^2.8.x | CORS headers for local dev (browser → localhost:3000) |

### Dev Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `jest` | ^29.x | Unit & integration test runner |
| `supertest` | ^6.x | HTTP assertions for Express routes in Jest |
| `nodemon` | ^3.x | Auto-restart server on file changes during development |
| `@playwright/test` | ^1.x | End-to-end browser automation tests |

### `package.json` Scripts

```json
{
  "scripts": {
    "start":    "node server.js",
    "dev":      "nodemon server.js",
    "test":     "jest tests/api.test.js",
    "test:e2e": "playwright test tests/ui.spec.js",
    "test:all": "npm test && npm run test:e2e"
  }
}
```

---

## 11. Risk Register

| # | Risk | Likelihood | Impact | Mitigation |
|---|------|-----------|--------|------------|
| R1 | **`better-sqlite3` native build fails** on developer machine (requires Python/node-gyp) | Medium | High | Document prerequisites in README; provide fallback to async `sqlite3` package if build fails; test on CI early |
| R2 | **CORS issues** when frontend fetch calls are blocked by browser security policy | Low | Medium | Add `cors()` middleware in `server.js` from day one; ensure Express serves static files from same origin (port 3000) so CORS is not needed in production |
| R3 | **Inline edit UX conflicts** — `blur` fires before `click` on delete button, causing race condition that saves empty title or prevents delete | Medium | Medium | Use `mousedown` instead of `click` for delete button (fires before `blur`); add 150ms debounce on blur handler; cover with Playwright test |
| R4 | **SQLite file permissions** on Windows paths with spaces | Low | Low | Use `path.join(__dirname, 'todos.db')` for cross-platform path resolution |
| R5 | **Sprint 2 blocked** if Sprint 1 API is not stable | High | High | Sprint 1 must be code-reviewed and merged before Sprint 2 frontend work begins; use mock API (json-server) as fallback if needed |

---

## 12. Definition of Done

A story is considered **Done** when ALL of the following are true:

### Code Quality
- [ ] All acceptance criteria scenarios pass (manual verification)
- [ ] No `console.error` output during normal operation
- [ ] Code reviewed and approved by at least one peer
- [ ] No hardcoded values (port, DB path use environment variables or `path.join`)

### Testing
- [ ] Jest API tests pass with ≥ 80% coverage on `routes/todos.js` and `db/database.js`
- [ ] All Playwright E2E scenarios pass in Chromium
- [ ] No skipped or pending tests without documented reason

### Backend (EPMCDMETST-83876 specific)
- [ ] `npm start` launches server on port 3000 without errors
- [ ] `todos.db` is auto-created on first run
- [ ] All 5 REST endpoints return correct HTTP status codes
- [ ] Empty title returns HTTP 400 with error message
- [ ] Non-existent ID returns HTTP 404 with error message

### Frontend (EPMCDMETST-83882 specific)
- [ ] Page load fetches and renders all todos from API
- [ ] Add todo: POST called, item appears at top, input cleared
- [ ] Complete toggle: PUT called, strikethrough applied
- [ ] Inline edit: double-click activates, Enter/blur saves via PUT
- [ ] Delete: DELETE called, item removed from DOM
- [ ] Empty title: validation message shown, no API call made
- [ ] Page refresh: todos reload from backend (not localStorage)

### Documentation
- [ ] `README.md` updated with: prerequisites, `npm install`, `npm start`, `npm test`
- [ ] `PLAN.md` committed to repository
- [ ] All new files have inline comments for non-obvious logic

---

*End of Implementation Plan*

---

**Document Version:** 1.0  
**Stories:** EPMCDMETST-83876, EPMCDMETST-83882  
**Epic:** EPMCDMETST-83875  
**Next Phase:** Phase 3 — Design (UI mockups, component diagrams)
