import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { hashPassword } from './passwords';
import { seedDatabase } from './seed';

// Everything the dashboard saves lives in one folder: the SQLite database and the uploaded images.
// Back it up (or move it to a new server) by copying this folder, or with `npm run backup`.
// (turbopackIgnore: the folder is only known at run time and must not be traced into the build.)
export const dataDir = path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR || path.join(process.cwd(), 'storage'));
export const uploadsDir = path.join(dataDir, 'uploads');
export const databaseFile = path.join(dataDir, 'database.sqlite');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS blogs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title_ar TEXT NOT NULL DEFAULT '',
  title_en TEXT NOT NULL DEFAULT '',
  description_ar TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  meta_title_ar TEXT NOT NULL DEFAULT '',
  meta_title_en TEXT NOT NULL DEFAULT '',
  meta_description_ar TEXT NOT NULL DEFAULT '',
  meta_description_en TEXT NOT NULL DEFAULT '',
  category INTEGER NOT NULL DEFAULT 1,
  slug TEXT NOT NULL UNIQUE,
  slug_ar TEXT NOT NULL UNIQUE,
  procedure_slug TEXT,
  source_url TEXT NOT NULL DEFAULT '',
  source_name_ar TEXT NOT NULL DEFAULT '',
  source_name_en TEXT NOT NULL DEFAULT '',
  visual_index INTEGER,
  is_published INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS blog_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  blog_id INTEGER NOT NULL REFERENCES blogs(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt TEXT NOT NULL DEFAULT '',
  is_arabic INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS blog_contents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  blog_id INTEGER NOT NULL REFERENCES blogs(id) ON DELETE CASCADE,
  content_ar TEXT NOT NULL DEFAULT '',
  content_en TEXT NOT NULL DEFAULT '',
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS content_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  content_id INTEGER NOT NULL REFERENCES blog_contents(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt_ar TEXT NOT NULL DEFAULT '',
  alt_en TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS faqs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_ar TEXT NOT NULL DEFAULT '',
  question_en TEXT NOT NULL DEFAULT '',
  answer_ar TEXT NOT NULL DEFAULT '',
  answer_en TEXT NOT NULL DEFAULT '',
  is_published INTEGER NOT NULL DEFAULT 1,
  show_on_faq INTEGER NOT NULL DEFAULT 1,
  show_on_home INTEGER NOT NULL DEFAULT 0,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;

function open() {
  fs.mkdirSync(uploadsDir, { recursive: true });
  const db = new Database(databaseFile);
  db.pragma('journal_mode = WAL');
  db.pragma('busy_timeout = 10000');
  db.pragma('foreign_keys = ON');
  return db;
}

// Creates or upgrades the tables, seeds a new database and checks the admin account. Safe to run
// again: it runs once per load of this module, so a dev hot reload picks up changes made here.
function setUp(db) {
  db.exec(SCHEMA);

  // `next build` renders pages in several processes at once: the IMMEDIATE transactions make
  // sure only one of them upgrades or seeds the database.
  db.transaction(() => {
    // Databases created before roles existed: every earlier account becomes a regular admin.
    if (!db.prepare('SELECT 1 FROM pragma_table_info(?) WHERE name = ?').get('users', 'role')) {
      db.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'admin'");
    }
  }).immediate();

  db.transaction(() => {
    if (!db.prepare("SELECT 1 FROM meta WHERE key = 'seeded'").get()) {
      seedDatabase(db);
      db.prepare("INSERT INTO meta (key, value) VALUES ('seeded', ?)").run(new Date().toISOString());
    }
  }).immediate();

  ensureAdminFromEnv(db);
}

// Makes sure the ADMIN_EMAIL account exists and is a super admin (the only role that can manage
// accounts). An existing account keeps its password, so a password changed in the dashboard stays.
// More accounts can then be added from the dashboard (Users) or with `npm run create-admin`.
function ensureAdminFromEnv(db) {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;
  const email = ADMIN_EMAIL.trim();
  db.transaction(() => {
    const existing = db.prepare('SELECT id, role FROM users WHERE email = ?').get(email);
    if (existing) {
      if (existing.role !== 'super_admin') {
        db.prepare("UPDATE users SET role = 'super_admin' WHERE id = ?").run(existing.id);
      }
      return;
    }
    db.prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'super_admin')").run(
      ADMIN_NAME || 'Admin',
      email,
      hashPassword(ADMIN_PASSWORD),
    );
  }).immediate();
}

// One connection per server process (kept on globalThis so dev hot reloads reuse it).
let ready = false;
export function getDb() {
  if (!globalThis.__drSaudDb) globalThis.__drSaudDb = open();
  if (!ready) {
    setUp(globalThis.__drSaudDb);
    ready = true;
  }
  return globalThis.__drSaudDb;
}
