import 'server-only';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { uploadsDir } from './db';

// Images uploaded from the dashboard are saved under <DATA_DIR>/uploads/<year>/<month>/ and served
// at /uploads/... by src/app/uploads/[...path]/route.js.

export const IMAGE_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export class UploadError extends Error {}

// A real image file from a form field, or null for an empty field.
export function isFile(value) {
  return value && typeof value === 'object' && typeof value.arrayBuffer === 'function' && value.size > 0;
}

function checkImage(file) {
  if (!IMAGE_TYPES[file.type]) {
    throw new UploadError(`Unsupported image type: ${file.type || 'unknown'} (use JPG, PNG, WebP, GIF or AVIF).`);
  }
  if (file.size > MAX_IMAGE_BYTES) throw new UploadError(`"${file.name}" is larger than 8 MB.`);
}

// Checks every file in a form before anything is saved, so a bad file never leaves half a change.
export function checkImages(form) {
  for (const value of form.values()) if (isFile(value)) checkImage(value);
}

export async function saveUpload(file) {
  checkImage(file);
  const extension = IMAGE_TYPES[file.type];

  const now = new Date();
  const folder = path.join(String(now.getFullYear()), String(now.getMonth() + 1).padStart(2, '0'));
  const name = `${crypto.randomBytes(12).toString('hex')}.${extension}`;
  fs.mkdirSync(path.join(uploadsDir, folder), { recursive: true });
  fs.writeFileSync(path.join(/*turbopackIgnore: true*/ uploadsDir, folder, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${folder.split(path.sep).join('/')}/${name}`;
}

// Resolves an /uploads/... URL to its file, refusing anything outside the uploads folder.
export function uploadPath(url) {
  if (typeof url !== 'string' || !url.startsWith('/uploads/')) return null;
  const file = path.resolve(uploadsDir, decodeURIComponent(url.slice('/uploads/'.length)));
  return file.startsWith(uploadsDir + path.sep) ? file : null;
}

// Removes an uploaded file. Images that ship with the site (/article-*.webp) are left alone.
export function deleteUpload(url) {
  const file = uploadPath(url);
  if (file) fs.rmSync(file, { force: true });
}
