import fs from 'node:fs';
import path from 'node:path';
import { uploadPath } from '@/server/uploads';

export const dynamic = 'force-dynamic';

const TYPES = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif' };

// Serves images uploaded from the dashboard (they live outside /public, in the storage folder).
export async function GET(request, { params }) {
  const { path: parts } = await params;
  const file = uploadPath(`/uploads/${parts.join('/')}`);
  const type = file && TYPES[path.extname(file).toLowerCase()];
  if (!type || !fs.existsSync(file)) return new Response('Not found', { status: 404 });
  return new Response(fs.readFileSync(file), {
    headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
}
