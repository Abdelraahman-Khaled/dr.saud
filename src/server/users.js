import 'server-only';
import { ApiError } from './api';
import { getDb } from './db';
import { hashPassword, verifyPassword } from './passwords';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 8;
export const ROLES = ['admin', 'super_admin'];

export function listUsers() {
  return getDb().prepare('SELECT id, name, email, role, created_at FROM users ORDER BY id').all();
}

function checkPassword(password) {
  if (String(password || '').length < MIN_PASSWORD_LENGTH) {
    throw new ApiError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
}

export function createUser({ name, email, password, role = 'admin' }) {
  email = String(email || '').trim();
  if (!EMAIL_PATTERN.test(email)) throw new ApiError('Enter a valid email address.');
  if (!ROLES.includes(role)) throw new ApiError('Choose a valid role.');
  checkPassword(password);
  const db = getDb();
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) throw new ApiError('This email already has an account.');
  const { lastInsertRowid } = db
    .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(String(name || '').trim(), email, hashPassword(password), role);
  return db.prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?').get(lastInsertRowid);
}

export function deleteUser(id, currentUser) {
  if (id === currentUser.id) throw new ApiError('You cannot delete your own account.');
  const db = getDb();
  if (!db.prepare('SELECT 1 FROM users WHERE id = ?').get(id)) throw new ApiError('User not found.', 404);
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
}

export function changePassword(userId, currentPassword, newPassword) {
  const db = getDb();
  const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId);
  if (!user || !verifyPassword(String(currentPassword || ''), user.password_hash)) {
    throw new ApiError('Your current password is not correct.');
  }
  checkPassword(newPassword);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), userId);
}

// --- Sign in ---

// A few wrong passwords from one address lock it out for 15 minutes (kept in memory).
const attempts = new Map();
const MAX_ATTEMPTS = 8;
const LOCK_MS = 15 * 60 * 1000;

export function authenticate(email, password, address) {
  const record = attempts.get(address);
  if (record && record.count >= MAX_ATTEMPTS && Date.now() - record.last < LOCK_MS) {
    throw new ApiError('Too many attempts. Try again in 15 minutes.', 429);
  }

  const user = getDb()
    .prepare('SELECT * FROM users WHERE email = ?')
    .get(String(email || '').trim());
  if (!user || !verifyPassword(String(password || ''), user.password_hash)) {
    const count = record && Date.now() - record.last < LOCK_MS ? record.count + 1 : 1;
    attempts.set(address, { count, last: Date.now() });
    throw new ApiError('Wrong email or password.', 401);
  }

  attempts.delete(address);
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}
