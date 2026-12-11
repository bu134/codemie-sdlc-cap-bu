const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

let db = null;

function getDb() {
  if (db) return db;

  const dbPath = process.env.DB_PATH || './db/todo.sqlite';
  const dbDir = path.dirname(dbPath);

  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  db.exec(schema);

  return db;
}

module.exports = { getDb };
