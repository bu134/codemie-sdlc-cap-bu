const express = require('express');
const router = express.Router();
const db = require('../db/database');

// GET /api/todos
router.get('/', (req, res) => {
  /* ============================================================
     [REVIEW][MAJOR] Inconsistent / Missing try-catch Error Handling
     File: routes/todos.js | Concern: Code Quality / Robustness
     ============================================================
     Not all route handlers wrap DB operations in try/catch.
     An unhandled DB error will crash the request and may expose
     a raw stack trace to the client.

     FIX – wrap every DB call:
       try {
         const result = db.prepare('...').run(...);
         res.status(200).json(result);
       } catch (err) {
         console.error('[todos] DB error:', err.message);
         res.status(500).json({ error: 'Internal server error' });
       }
     ============================================================ */
  try {
    /* ============================================================
       [REVIEW][MINOR] Confirm Parameterized Queries Throughout
       File: routes/todos.js | Concern: Security / SQL Injection
       ============================================================
       All DB calls appear to use better-sqlite3 prepared statements
       which is correct. Verify that NO route ever builds a SQL
       string via template literals or string concatenation with
       user-supplied values — that would be a critical SQL injection
       vulnerability.

       GOOD  ✅: db.prepare('SELECT * FROM todos WHERE id = ?').get(id)
       BAD   ❌: db.prepare(`SELECT * FROM todos WHERE id = ${id}`)
       ============================================================ */
    const todos = db.prepare('SELECT * FROM todos ORDER BY created_at DESC').all();
    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/todos
router.post('/', (req, res) => {
  try {
    /* ============================================================
       [REVIEW][BLOCKER] Missing Server-Side Input Validation
       File: routes/todos.js | Concern: Security / Robustness
       ============================================================
       `req.body.title` is used directly without any validation.
       An empty string, null, or a 10 MB string can be inserted
       into the database unchecked.

       FIX – add at the top of the POST handler:
         const { title } = req.body;
         if (!title || typeof title !== 'string' || title.trim().length === 0) {
           return res.status(400).json({ error: 'Title is required and must be a non-empty string.' });
         }
         if (title.trim().length > 255) {
           return res.status(400).json({ error: 'Title must not exceed 255 characters.' });
         }
       ============================================================ */
    const { title } = req.body;
    if (!title || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required' });
    }
    const result = db.prepare('INSERT INTO todos (title) VALUES (?)').run(title.trim());
    const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(result.lastInsertRowid);
    /* ============================================================
       [REVIEW][MAJOR] POST Should Return 201 Created
       File: routes/todos.js | Concern: API Design / HTTP Status Codes
       ============================================================
       Creating a resource must respond with HTTP 201, not 200.
       Also include a Location header pointing to the new resource.

       FIX:
         res.status(201)
            .location(`/api/todos/${newTodo.id}`)
            .json(newTodo);
       ============================================================ */
    res.status(201).json(todo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/todos/:id
router.put('/:id', (req, res) => {
  try {
    /* ============================================================
       [REVIEW][MAJOR] No 404 Guard on Single-Resource Routes
       File: routes/todos.js | Concern: API Design / HTTP Status Codes
       ============================================================
       If the requested todo ID does not exist, the DB returns
       undefined/null but the route may still respond 200 with an
       empty body or crash. A 404 must be returned explicitly.

       FIX – after the DB lookup:
         if (!todo) {
           return res.status(404).json({ error: 'Todo not found.' });
         }
       Apply this pattern to GET /:id, PUT /:id, and DELETE /:id.
       ============================================================ */
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM todos WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    /* ============================================================
       [REVIEW][BLOCKER] Missing Input Validation on PUT /api/todos/:id
       File: routes/todos.js | Concern: Security / Robustness
       ============================================================
       The PUT handler accepts `title` and `completed` from the body
       without validating types or presence. `completed` must be a
       boolean; `title` must be a non-empty string if provided.

       FIX:
         const { title, completed } = req.body;
         if (title !== undefined && (typeof title !== 'string' || title.trim().length === 0)) {
           return res.status(400).json({ error: 'Title must be a non-empty string.' });
         }
         if (completed !== undefined && typeof completed !== 'boolean') {
           return res.status(400).json({ error: 'completed must be a boolean.' });
         }
       ============================================================ */
    const title = req.body.title !== undefined ? req.body.title.trim() : existing.title;
    const completed = req.body.completed !== undefined ? (req.body.completed ? 1 : 0) : existing.completed;
    db.prepare('UPDATE todos SET title = ?, completed = ? WHERE id = ?').run(title, completed, id);
    const updated = db.prepare('SELECT * FROM todos WHERE id = ?').get(id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ============================================================
   [REVIEW][MAJOR] DELETE Should Return 204 No Content
   File: routes/todos.js | Concern: API Design / REST Standards
   ============================================================
   REST convention: a successful DELETE returns HTTP 204 with
   no response body, not 200 with a JSON payload.

   FIX:
     return res.status(204).send();
   ============================================================ */
// DELETE /api/todos/:id
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM todos WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    db.prepare('DELETE FROM todos WHERE id = ?').run(id);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
