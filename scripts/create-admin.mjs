// Creates a dashboard account, or resets the password of an existing one.
//   npm run create-admin -- admin@example.com "a-strong-password" "Name"
import path from 'node:path';
import fs from 'node:fs';
import Database from 'better-sqlite3';
import { hashPassword } from '../src/server/passwords.js';

const [email, password, name = ''] = process.argv.slice(2);
if (!email || !password) {
  console.error('Usage: npm run create-admin -- <email> <password> [name]');
  process.exit(1);
}
if (password.length < 8) {
  console.error('The password must be at least 8 characters.');
  process.exit(1);
}

const dataDir = path.resolve(process.env.DATA_DIR || 'storage');
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, 'database.sqlite'));
db.pragma('busy_timeout = 10000');
db.exec(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
)`);

const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
if (existing) {
  db.prepare('UPDATE users SET password_hash = ?, name = COALESCE(NULLIF(?, \'\'), name) WHERE id = ?').run(
    hashPassword(password),
    name,
    existing.id,
  );
  console.log(`Password updated for ${email}.`);
} else {
  db.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)').run(name, email, hashPassword(password));
  console.log(`Account created for ${email}. Sign in at /dashboard/signin`);
}
db.close();
