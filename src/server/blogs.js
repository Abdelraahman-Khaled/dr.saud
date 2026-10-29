import 'server-only';
import { CATEGORIES, PROCEDURE_OPTIONS, SLUG_PATTERN } from '@/lib/blog-options';
import { ApiError, bool, html, nested, text } from './api';
import { getDb } from './db';
import { checkImages, deleteUpload, isFile, saveUpload } from './uploads';

// Admin-side data access for articles ("blogs"). The JSON shapes match the API the
// Dr. AlMunifi dashboard talks to, so the dashboard's mappers work unchanged.

export function serializeBlog(row) {
  const db = getDb();
  return {
    id: row.id,
    title_ar: row.title_ar,
    title_en: row.title_en,
    description_ar: row.description_ar,
    description_en: row.description_en,
    meta_title_ar: row.meta_title_ar,
    meta_title_en: row.meta_title_en,
    meta_description_ar: row.meta_description_ar,
    meta_description_en: row.meta_description_en,
    category: row.category,
    slug: row.slug,
    slug_ar: row.slug_ar,
    procedure_slug: row.procedure_slug,
    source_url: row.source_url,
    source_name_ar: row.source_name_ar,
    source_name_en: row.source_name_en,
    is_published: !!row.is_published,
    created_at: row.created_at,
    updated_at: row.updated_at,
    photos: db
      .prepare('SELECT id, url, alt, is_arabic FROM blog_photos WHERE blog_id = ? ORDER BY is_arabic DESC, id')
      .all(row.id)
      .map((photo) => ({ ...photo, is_arabic: !!photo.is_arabic })),
  };
}

export function findBlog(id) {
  const row = getDb().prepare('SELECT * FROM blogs WHERE id = ?').get(id);
  if (!row) throw new ApiError('Article not found.', 404);
  return row;
}

export function listBlogs() {
  return getDb().prepare('SELECT * FROM blogs ORDER BY created_at DESC, id DESC').all().map(serializeBlog);
}

const BLOG_TEXT_FIELDS = [
  'title_ar',
  'title_en',
  'description_ar',
  'description_en',
  'meta_title_ar',
  'meta_title_en',
  'meta_description_ar',
  'meta_description_en',
  'source_url',
  'source_name_ar',
  'source_name_en',
];

// Reads blog[...] fields. Fields that were not sent are left out (so an update keeps them).
function readBlogForm(form) {
  const data = {};
  for (const field of BLOG_TEXT_FIELDS) {
    const value = text(form, `blog[${field}]`);
    if (value !== undefined) data[field] = value;
  }
  for (const field of ['slug', 'slug_ar']) {
    const value = text(form, `blog[${field}]`);
    if (value !== undefined) data[field] = value.toLowerCase();
  }
  const category = text(form, 'blog[category]');
  if (category !== undefined) data.category = Number(category);
  const procedure = text(form, 'blog[procedure_slug]');
  if (procedure !== undefined) data.procedure_slug = procedure || null;
  const published = bool(form, 'blog[is_published]');
  if (published !== undefined) data.is_published = published ? 1 : 0;
  return data;
}

function validateBlog(data) {
  for (const [field, label] of [
    ['title_ar', 'Arabic title'],
    ['title_en', 'English title'],
    ['description_ar', 'Arabic description'],
    ['description_en', 'English description'],
    ['slug', 'Slug'],
    ['slug_ar', 'Arabic slug'],
  ]) {
    if (!data[field]) throw new ApiError(`${label} is required.`);
  }
  for (const field of ['slug', 'slug_ar']) {
    if (!SLUG_PATTERN.test(data[field])) {
      throw new ApiError(`"${data[field]}" is not a valid slug: use letters, numbers and dashes only.`);
    }
  }
  if (!CATEGORIES.some((category) => category.id === data.category)) throw new ApiError('Unknown category.');
  if (data.procedure_slug && !PROCEDURE_OPTIONS.some((option) => option.slug === data.procedure_slug)) {
    throw new ApiError('Unknown procedure.');
  }
  if (data.source_url && !/^https?:\/\//i.test(data.source_url)) {
    throw new ApiError('The source link must start with http:// or https://');
  }

  // A slug may be shared by the two languages of one article, but not with another article.
  const taken = getDb()
    .prepare('SELECT id FROM blogs WHERE id != ? AND (slug IN (?, ?) OR slug_ar IN (?, ?)) LIMIT 1')
    .get(data.id || 0, data.slug, data.slug_ar, data.slug, data.slug_ar);
  if (taken) throw new ApiError('This slug is already used by another article.');
}

// Cover photos: blog[blog_photos_attributes][0] = Arabic, [1] = English (as in the reference).
async function saveCoverPhotos(blogId, form) {
  const db = getDb();
  for (const attrs of nested(form, 'blog[blog_photos_attributes]')) {
    const isArabic = attrs.is_arabic === '1' || attrs.is_arabic === 'true';
    const alt = String((isArabic ? attrs.alt_ar : attrs.alt_en) ?? attrs.alt ?? '').trim();
    const existing = attrs.id
      ? db.prepare('SELECT * FROM blog_photos WHERE id = ? AND blog_id = ?').get(Number(attrs.id), blogId)
      : db.prepare('SELECT * FROM blog_photos WHERE blog_id = ? AND is_arabic = ?').get(blogId, isArabic ? 1 : 0);

    if (isFile(attrs.photo)) {
      const url = await saveUpload(attrs.photo);
      if (existing) {
        if (existing.url !== url) deleteUploadIfUnused(existing.url, { photoId: existing.id });
        db.prepare('UPDATE blog_photos SET url = ?, alt = ? WHERE id = ?').run(url, alt, existing.id);
      } else {
        db.prepare('INSERT INTO blog_photos (blog_id, url, alt, is_arabic) VALUES (?, ?, ?, ?)').run(
          blogId,
          url,
          alt,
          isArabic ? 1 : 0,
        );
      }
    } else if (existing) {
      db.prepare('UPDATE blog_photos SET alt = ? WHERE id = ?').run(alt, existing.id);
    }
  }
}

// A cover can be shared by both languages; only delete the file once nothing uses it.
function deleteUploadIfUnused(url, { photoId = 0, contentPhotoId = 0 } = {}) {
  const db = getDb();
  const used =
    db.prepare('SELECT 1 FROM blog_photos WHERE url = ? AND id != ?').get(url, photoId) ||
    db.prepare('SELECT 1 FROM content_photos WHERE url = ? AND id != ?').get(url, contentPhotoId);
  if (!used) deleteUpload(url);
}

export async function createBlog(form) {
  const data = { is_published: 0, category: CATEGORIES[0].id, procedure_slug: null, ...readBlogForm(form) };
  validateBlog(data);
  checkImages(form);
  const db = getDb();
  const columns = Object.keys(data);
  const { lastInsertRowid } = db
    .prepare(`INSERT INTO blogs (${columns.join(', ')}) VALUES (${columns.map((c) => `@${c}`).join(', ')})`)
    .run(data);
  await saveCoverPhotos(Number(lastInsertRowid), form);
  return serializeBlog(findBlog(lastInsertRowid));
}

export async function updateBlog(id, form) {
  const current = findBlog(id);
  const changes = readBlogForm(form);
  const data = { ...current, ...changes, id };
  validateBlog(data);
  checkImages(form);
  const columns = Object.keys(changes);
  if (columns.length) {
    getDb()
      .prepare(
        `UPDATE blogs SET ${columns.map((c) => `${c} = @${c}`).join(', ')},
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = @id`,
      )
      .run({ ...changes, id });
  }
  await saveCoverPhotos(id, form);
  touchBlog(id);
  return serializeBlog(findBlog(id));
}

export function deleteBlog(id) {
  findBlog(id);
  const db = getDb();
  const urls = [
    ...db.prepare('SELECT url FROM blog_photos WHERE blog_id = ?').all(id),
    ...db
      .prepare('SELECT p.url FROM content_photos p JOIN blog_contents c ON c.id = p.content_id WHERE c.blog_id = ?')
      .all(id),
  ].map((row) => row.url);
  db.prepare('DELETE FROM blogs WHERE id = ?').run(id);
  for (const url of new Set(urls)) deleteUploadIfUnused(url);
}

function touchBlog(id) {
  getDb().prepare("UPDATE blogs SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?").run(id);
}

// --- Sections ("contents") ---

export function listContents(blogId) {
  findBlog(blogId);
  const db = getDb();
  const photos = db.prepare('SELECT id AS cp_id, url, alt_ar, alt_en FROM content_photos WHERE content_id = ? ORDER BY id');
  return db
    .prepare('SELECT * FROM blog_contents WHERE blog_id = ? ORDER BY id')
    .all(blogId)
    .map((row) => ({
      id: row.id,
      content_ar: row.content_ar,
      content_en: row.content_en,
      is_published: !!row.is_published,
      created_at: row.created_at,
      photos: photos.all(row.id),
    }));
}

function findContent(blogId, contentId) {
  const row = getDb().prepare('SELECT * FROM blog_contents WHERE id = ? AND blog_id = ?').get(contentId, blogId);
  if (!row) throw new ApiError('Section not found.', 404);
  return row;
}

// content[content_photos_attributes][i]: { id?, photo?, alt_en, alt_ar, _destroy? }
async function saveContentPhotos(contentId, form) {
  const db = getDb();
  for (const attrs of nested(form, 'content[content_photos_attributes]')) {
    const altEn = String(attrs.alt_en ?? '').trim();
    const altAr = String(attrs.alt_ar ?? '').trim();
    const existing = attrs.id
      ? db.prepare('SELECT * FROM content_photos WHERE id = ? AND content_id = ?').get(Number(attrs.id), contentId)
      : null;

    if (existing && (attrs._destroy === '1' || attrs._destroy === 'true')) {
      db.prepare('DELETE FROM content_photos WHERE id = ?').run(existing.id);
      deleteUploadIfUnused(existing.url, { contentPhotoId: existing.id });
    } else if (isFile(attrs.photo)) {
      const url = await saveUpload(attrs.photo);
      if (existing) {
        db.prepare('UPDATE content_photos SET url = ?, alt_ar = ?, alt_en = ? WHERE id = ?').run(url, altAr, altEn, existing.id);
        deleteUploadIfUnused(existing.url, { contentPhotoId: existing.id });
      } else {
        db.prepare('INSERT INTO content_photos (content_id, url, alt_ar, alt_en) VALUES (?, ?, ?, ?)').run(
          contentId,
          url,
          altAr,
          altEn,
        );
      }
    } else if (existing) {
      db.prepare('UPDATE content_photos SET alt_ar = ?, alt_en = ? WHERE id = ?').run(altAr, altEn, existing.id);
    }
  }
}

export async function createContent(blogId, form) {
  findBlog(blogId);
  checkImages(form);
  const { lastInsertRowid } = getDb()
    .prepare('INSERT INTO blog_contents (blog_id, content_ar, content_en, is_published) VALUES (?, ?, ?, ?)')
    .run(
      blogId,
      html(form, 'content[content_ar]') ?? '',
      html(form, 'content[content_en]') ?? '',
      bool(form, 'content[is_published]') === false ? 0 : 1,
    );
  await saveContentPhotos(Number(lastInsertRowid), form);
  touchBlog(blogId);
  return listContents(blogId).find((content) => content.id === Number(lastInsertRowid));
}

export async function updateContent(blogId, contentId, form) {
  const current = findContent(blogId, contentId);
  checkImages(form);
  const published = bool(form, 'content[is_published]');
  getDb()
    .prepare('UPDATE blog_contents SET content_ar = ?, content_en = ?, is_published = ? WHERE id = ?')
    .run(
      html(form, 'content[content_ar]') ?? current.content_ar,
      html(form, 'content[content_en]') ?? current.content_en,
      published === undefined ? current.is_published : published ? 1 : 0,
      contentId,
    );
  await saveContentPhotos(contentId, form);
  touchBlog(blogId);
  return listContents(blogId).find((content) => content.id === contentId);
}

export function deleteContent(blogId, contentId) {
  findContent(blogId, contentId);
  const db = getDb();
  const urls = db.prepare('SELECT url FROM content_photos WHERE content_id = ?').all(contentId);
  db.prepare('DELETE FROM blog_contents WHERE id = ?').run(contentId);
  for (const { url } of urls) deleteUploadIfUnused(url);
  touchBlog(blogId);
}
