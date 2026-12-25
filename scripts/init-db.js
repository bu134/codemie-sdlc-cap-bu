#!/usr/bin/env node

// =============================================================================
// scripts/init-db.js — Database Initialisation Script
// JIRA: EPMCDMETST-83876, EPMCDMETST-83882
//
// Usage:
//   node scripts/init-db.js
//   npm run init-db
//
// Creates the SQLite database at db/todos.db if it doesn't exist,
// creates the todos table, and inserts 3 sample seed records.
// Safe to re-run — uses CREATE TABLE IF NOT EXISTS.
// =============================================================================

'use strict';

const path = require('path');
const fs   = require('fs');

// ---------------------------------------------------------------------------
// Resolve database path
// ---------------------------------------------------------------------------
const DB_DIR  = path.resolve(__dirname, '..', 'db');
const DB_PATH = path.join(DB_DIR, 'todos.db');

console.log('==============================================');
console.log('  Todo App — Database Initialisation Script');
console.log('==============================================');
console.log('');
console.log(`  DB target: ${DB_PATH}`);
console.log('');

// ---------------------------------------------------------------------------
// Ensure the db/ directory exists
// ---------------------------------------------------------------------------
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
  console.log(`  Created directory: ${DB_DIR}`);
}

// ---------------------------------------------------------------------------
// Load better-sqlite3
// ---------------------------------------------------------------------------
let Database;
try {
  Database = require('better-sqlite3');
} catch (err) {
  console.error('ERROR: better-sqlite3 is not installed.');
  console.error('       Run `npm install` first, then retry.');
  console.error('       Details:', err.message);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Open / create the database
// ---------------------------------------------------------------------------
let db;
try {
  db = new Database(DB_PATH, { verbose: null });
  console.log('  Database opened (or created) successfully.');
} catch (err) {
  console.error('ERROR: Failed to open database:', err.message);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Enable WAL mode for better concurrent read performance
// ---------------------------------------------------------------------------
try {
  db.pragma('journal_mode = WAL');
} catch (err) {
  // Non-fatal — continue without WAL
  console.warn('WARN: Could not set WAL mode:', err.message);
}

// ---------------------------------------------------------------------------
// Create todos table (idempotent)
// ---------------------------------------------------------------------------
const CREATE_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS todos (
    id          INTEGER  PRIMARY KEY AUTOINCREMENT,
    title       TEXT     NOT NULL,
    completed   INTEGER  DEFAULT 0,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`;

try {
  db.exec(CREATE_TABLE_SQL);
  console.log('  Table `todos` ensured (CREATE TABLE IF NOT EXISTS).');
} catch (err) {
  console.error('ERROR: Failed to create todos table:', err.message);
  db.close();
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Seed data — only insert if the table is empty
// ---------------------------------------------------------------------------
const SEED_TODOS = [
  { title: 'Buy groceries',          completed: 0 },
  { title: 'Read a book',            completed: 1 },
  { title: 'Walk the dog',           completed: 0 },
];

try {
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM todos').get();

  if (countRow.cnt === 0) {
    const insert = db.prepare(
      'INSERT INTO todos (title, completed) VALUES (@title, @completed)'
    );

    const insertMany = db.transaction((todos) => {
      for (const todo of todos) {
        insert.run(todo);
      }
    });

    insertMany(SEED_TODOS);
    console.log(`  Inserted ${SEED_TODOS.length} seed todos:`);
    SEED_TODOS.forEach((t, i) => {
      const status = t.completed ? '✓ completed' : '○ pending';
      console.log(`    ${i + 1}. "${t.title}" [${status}]`);
    });
  } else {
    console.log(`  Seed skipped — table already contains ${countRow.cnt} row(s).`);
  }
} catch (err) {
  console.error('ERROR: Failed to seed todos table:', err.message);
  db.close();
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Close and report
// ---------------------------------------------------------------------------
db.close();

console.log('');
console.log('==============================================');
console.log('  DATABASE INITIALISED SUCCESSFULLY');
console.log(`  Path: ${DB_PATH}`);
console.log('==============================================');
console.log('');
