# Todo List App

A full-stack Todo List web application built with Node.js, Express, and SQLite.

## Features

- ✅ REST API backend (Node.js + Express)
- ✅ SQLite database persistence via better-sqlite3
- ✅ Full CRUD operations (Create, Read, Update, Delete)
- ✅ Inline editing (double-click to edit)
- ✅ Completion toggle
- ✅ Input validation and error handling
- ✅ Responsive UI (vanilla HTML/CSS/JS)

## Prerequisites

- Node.js >= 16
- npm >= 8

## Quick Start

### Option 1 — Automated deployment script

```bash
bash deploy/deploy-local.sh
```

### Option 2 — Manual steps

```bash
# 1. Install dependencies
npm install

# 2. Initialise the database
node scripts/init-db.js

# 3. Start the server
npm start
```

### Option 3 — Using Make

```bash
make install
make init-db
make start
```

## Access the App

Open your browser and navigate to: **http://localhost:3000**

## API Endpoints

| Method | Endpoint       | Description        | Status |
|--------|----------------|--------------------|--------|
| GET    | /api/todos     | Get all todos      | 200    |
| POST   | /api/todos     | Create a new todo  | 201    |
| PUT    | /api/todos/:id | Update a todo      | 200    |
| DELETE | /api/todos/:id | Delete a todo      | 204    |

## Project Structure

```
todo-app/
├── server.js              # Express app entry point
├── package.json           # Dependencies and scripts
├── Makefile               # Make targets
├── README.md              # This file
├── db/
│   └── database.js        # SQLite connection and schema
├── routes/
│   └── todos.js           # REST API route handlers
├── public/
│   ├── index.html         # Frontend HTML
│   ├── style.css          # Frontend styles
│   └── app.js             # Frontend fetch() CRUD logic
├── scripts/
│   ├── build.sh           # Build and package script
│   ├── init-db.js         # Database initialisation
│   └── validate.js        # Dependency validation
└── deploy/
    ├── deploy-local.sh    # Local deployment script
    ├── healthcheck.js     # Server health check
    └── .env.example       # Environment variable template
```

## Running Tests

```bash
npm test
```

## Health Check

After starting the server, verify it is running:

```bash
node deploy/healthcheck.js
```

## JIRA Stories

- [EPMCDMETST-83876](https://jiraeu.epam.com/browse/EPMCDMETST-83876) — Backend REST API
- [EPMCDMETST-83882](https://jiraeu.epam.com/browse/EPMCDMETST-83882) — Full CRUD Frontend UI

## EPIC

- [EPMCDMETST-83875](https://jiraeu.epam.com/browse/EPMCDMETST-83875) — Todo List Web App Full-Stack Enhancement