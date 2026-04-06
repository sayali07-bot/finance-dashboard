const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "../finance.db"));

// Enable foreign keys
db.pragma("foreign_keys = ON");

function initDB() {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      name      TEXT    NOT NULL,
      email     TEXT    NOT NULL UNIQUE,
      password  TEXT    NOT NULL,
      role      TEXT    NOT NULL DEFAULT 'viewer',
      status    TEXT    NOT NULL DEFAULT 'active',
      created_at TEXT   DEFAULT (datetime('now'))
    )
  `);

  // Financial records table
  db.exec(`
    CREATE TABLE IF NOT EXISTS records (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      amount      REAL    NOT NULL,
      type        TEXT    NOT NULL,
      category    TEXT    NOT NULL,
      date        TEXT    NOT NULL,
      notes       TEXT,
      created_by  INTEGER NOT NULL,
      is_deleted  INTEGER NOT NULL DEFAULT 0,
      created_at  TEXT    DEFAULT (datetime('now')),
      FOREIGN KEY (created_by) REFERENCES users(id)
    )
  `);

  console.log("Database initialized successfully.");
}

module.exports = { db, initDB };
