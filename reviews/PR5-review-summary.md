# 🔍 PR #5 — Code Review Summary
## `feat: Backend REST API with Node.js Express and SQLite (EPMCDMETST-83876)`
**Reviewer:** CodeMie AI Code Review (Phase 5)
**Date:** 2025
**Verdict:** ⛔ **CHANGES REQUESTED**

---

## 📊 Findings by Severity

| Severity | Count |
|----------|-------|
| 🔴 BLOCKER | 2 |
| 🟠 MAJOR   | 6 |
| 🟡 MINOR   | 4 |
| **Total**  | **12** |

---

## ✅ Key Strengths

1. **Router Separation** — `routes/todos.js` is correctly separated from `server.js`. Express best practice followed.
2. **Parameterized SQL Queries** — `better-sqlite3` prepared statements (`db.prepare('...').run(?)`) are used consistently, preventing SQL injection. ✅
3. **201 Status on POST** — The POST route correctly returns `res.status(201).json(todo)`. ✅
4. **404 on Missing Resource** — PUT and DELETE routes check for existence and return 404. ✅
5. **try/catch on All Routes** — All route handlers wrap DB calls in try/catch blocks. ✅
6. **Clean Project Structure** — `db/`, `routes/`, `server.js` separation is clean and maintainable.

---

## 🔴 BLOCKERS (Must Fix Before Merge)

### BLOCKER-1 — CORS Wildcard (`server.js`)
`cors()` is called with no configuration, allowing **all origins** (`*`).  
Any website can make credentialed requests to this API.

```js
// ❌ Current
app.use(cors());

// ✅ Fix
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));
```

### BLOCKER-2 — No Server-Side Input Validation (`routes/todos.js` — POST & PUT)
`req.body.title` is used directly without type, presence, or length checks.  
An empty string, `null`, or a 100 KB payload can be written to the database.

```js
// ✅ Fix – add at top of POST handler
const { title } = req.body;
if (!title || typeof title !== 'string' || title.trim().length === 0) {
  return res.status(400).json({ error: 'Title is required and must be a non-empty string.' });
}
if (title.trim().length > 255) {
  return res.status(400).json({ error: 'Title must not exceed 255 characters.' });
}

// ✅ Fix – add at top of PUT handler
if (title !== undefined && (typeof title !== 'string' || title.trim().length === 0)) {
  return res.status(400).json({ error: 'Title must be a non-empty string.' });
}
if (completed !== undefined && typeof completed !== 'boolean') {
  return res.status(400).json({ error: 'completed must be a boolean.' });
}
```

---

## 🟠 MAJOR Issues

### MAJOR-1 — No Request Body Size Limit (`server.js`)
```js
// ❌ Current
app.use(express.json());

// ✅ Fix
app.use(express.json({ limit: '10kb' }));
```

### MAJOR-2 — Hardcoded Database File Path (`db/database.js`)
```js
// ✅ Fix
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'todos.db');
const db = new Database(DB_PATH);
```

### MAJOR-3 — DELETE Route Returns 200 Instead of 204 (`routes/todos.js`)
```js
// ✅ Fix
return res.status(204).send();
```

### MAJOR-4 — POST Missing `Location` Header (`routes/todos.js`)
```js
// ✅ Fix
res.status(201).location(`/api/todos/${todo.id}`).json(todo);
```

### MAJOR-5 — No Global Error-Handler Middleware (`server.js`)
```js
// ✅ Fix – add after all route registrations
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});
```

### MAJOR-6 — Hardcoded Port Without Env Fallback Documentation (`server.js`)
Port uses `process.env.PORT || 3000` (good) but is not documented in README or `.env.example`.  
Add a `.env.example` file with `PORT=3000`, `ALLOWED_ORIGIN=http://localhost:3000`, `DB_PATH=./db/todos.db`.

---

## 🟡 MINOR Issues

### MINOR-1 — No WAL Mode for SQLite (`db/database.js`)
```js
db.pragma('journal_mode = WAL');
```

### MINOR-2 — Missing Index on `completed` Column (`db/database.js`)
```sql
CREATE INDEX IF NOT EXISTS idx_todos_completed ON todos(completed);
```

### MINOR-3 — No `.env.example` File
Document all required environment variables.

### MINOR-4 — No `engines` Field in `package.json`
Specify the required Node.js version:
```json
"engines": { "node": ">=18.0.0" }
```

---

## 📋 Action Items Checklist

- [ ] Restrict CORS to known origins via `ALLOWED_ORIGIN` env var
- [ ] Add server-side validation (type + length) on POST and PUT title fields
- [ ] Add `express.json({ limit: '10kb' })` body size limit
- [ ] Make DB path configurable via `DB_PATH` env var
- [ ] Return `204 No Content` from DELETE route
- [ ] Add `Location` header to POST 201 response
- [ ] Register global Express error-handler middleware
- [ ] Enable SQLite WAL mode
- [ ] Create `.env.example` with all env vars documented
- [ ] Add `engines` field to `package.json`
