import 'server-only';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getCurrentUser } from './auth';
import { UploadError } from './uploads';

export const json = (data, status = 200) => NextResponse.json(data, { status });
export const fail = (message, status = 422) => NextResponse.json({ message }, { status });

export class ApiError extends Error {
  constructor(message, status = 422) {
    super(message);
    this.status = status;
  }
}

// Requests that change data must come from this site (the session cookie is SameSite=Lax too).
function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// Wraps a Route Handler: checks the session (and the origin for changes) and turns errors into
// JSON responses the dashboard shows in a toast ({ message }). `superAdmin` limits a route to
// super admins (managing accounts).
export function handler(fn, { auth = true, superAdmin = false } = {}) {
  return async (request, context) => {
    try {
      if (request.method !== 'GET' && !sameOrigin(request)) return fail('Invalid request origin.', 403);
      let user = null;
      if (auth || superAdmin) {
        user = await getCurrentUser();
        if (!user) return fail('Please sign in again.', 401);
        if (superAdmin && user.role !== 'super_admin') return fail('Only a super admin can manage accounts.', 403);
      }
      const params = context?.params ? await context.params : {};
      return await fn({ request, params, user });
    } catch (error) {
      if (error instanceof ApiError) return fail(error.message, error.status);
      if (error instanceof UploadError) return fail(error.message, 422);
      if (String(error?.code || '').startsWith('SQLITE_CONSTRAINT')) return fail('This slug is already used by another article.', 422);
      console.error(error);
      return fail('Something went wrong on the server.', 500);
    }
  };
}

// --- multipart/form-data in the Rails style the dashboard sends: blog[title_en], ... ---

export function text(form, key) {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : undefined;
}

export function html(form, key) {
  const value = form.get(key);
  return typeof value === 'string' ? value : undefined;
}

export function bool(form, key) {
  const value = text(form, key);
  if (value === undefined) return undefined;
  return value === '1' || value === 'true';
}

// Collects prefix[0][field], prefix[1][field], ... into [{ field: value }, ...] by index.
export function nested(form, prefix) {
  const groups = new Map();
  const pattern = new RegExp(`^${prefix.replace(/[[\]]/g, '\\$&')}\\[(\\d+)\\]\\[([a-z_]+)\\]$`);
  for (const [key, value] of form.entries()) {
    const match = key.match(pattern);
    if (!match) continue;
    const index = Number(match[1]);
    if (!groups.has(index)) groups.set(index, {});
    groups.get(index)[match[2]] = value;
  }
  return [...groups.entries()].sort(([a], [b]) => a - b).map(([, group]) => group);
}

export function toId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new ApiError('Not found.', 404);
  return id;
}

// Rebuilds the public pages after the content changes.
export function revalidateSite() {
  revalidatePath('/', 'layout');
}
