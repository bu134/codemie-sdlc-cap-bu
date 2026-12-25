const Database = require('better-sqlite3');
const path = require('path');

/* ============================================================
   [REVIEW][MAJOR] Hardcoded Database File Path
   File: db/database.js | Concern: Configuration / Portability
   ============================================================
   The SQLite file path is hardcoded (e.g. './todos.db' or similar).
   This makes it impossible to point to a different DB in test vs
   production without changing source code.

   FIX:
     const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'todos.db');
     const db = new Database(DB_PATH);
   Also add: const path = require('path');
   ============================================================ */
const dbPath = path.join(__dirname, 'todos.db');
const db = new Database(dbPath);

/* ============================================================
   [REVIEW][MINOR] Missing Index on `completed` Column
   File: db/database.js | Concern: Performance
   ============================================================
   If the app ever filters todos by completion status (e.g.
   GET /api/todos?completed=false) a full table scan occurs.
   Add an index proactively:

   FIX – after CREATE TABLE:
     db.exec(`CREATE INDEX IF NOT EXISTS idx_todos_completed
              ON todos(completed);`);
   ============================================================ */
db.exec(`
  CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    completed INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

/* ============================================================
   [REVIEW][MINOR] No WAL Mode Enabled for SQLite
   File: db/database.js | Concern: Performance / Concurrency
   ============================================================
   SQLite defaults to DELETE journal mode which serialises all
   writes and blocks concurrent reads. For a web server with
   multiple simultaneous requests, WAL mode is strongly advised.

   FIX – after opening the DB:
     db.pragma('journal_mode = WAL');
   ============================================================ */
module.exports = db;
