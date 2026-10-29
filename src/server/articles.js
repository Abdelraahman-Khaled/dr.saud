import 'server-only';
import { getCategoryName } from '@/lib/blog-options';
import { getDb } from './db';

// Read-only queries for the public site. Only published articles and questions are returned.

const decodeEntities = (text) =>
  text
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');

// The first heading of a section, used for the "In this article" list.
function sectionHeading(html) {
  const match = html.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i);
  return match ? decodeEntities(match[1].replace(/<[^>]+>/g, '')).trim() : '';
}

function toArticle(row, lang) {
  const db = getDb();
  const ar = lang === 'ar';
  const photo =
    db.prepare('SELECT url, alt FROM blog_photos WHERE blog_id = ? AND is_arabic = ?').get(row.id, ar ? 1 : 0) ||
    db.prepare('SELECT url, alt FROM blog_photos WHERE blog_id = ? ORDER BY is_arabic DESC LIMIT 1').get(row.id);

  return {
    id: row.id,
    slug: ar ? row.slug_ar : row.slug,
    slugs: { ar: row.slug_ar, en: row.slug },
    title: ar ? row.title_ar : row.title_en,
    summary: ar ? row.description_ar : row.description_en,
    metaTitle: (ar ? row.meta_title_ar : row.meta_title_en) || '',
    metaDescription: (ar ? row.meta_description_ar : row.meta_description_en) || '',
    cat: getCategoryName(row.category, lang),
    cover: photo ? { src: photo.url, alt: photo.alt } : null,
    visualIndex: row.visual_index,
    procedureSlug: row.procedure_slug,
    source: row.source_url,
    sourceName: (ar ? row.source_name_ar : row.source_name_en) || row.source_url,
    updatedAt: row.updated_at,
  };
}

// Articles that have a title in this language, newest first.
export function getArticles(lang, { limit } = {}) {
  const titleColumn = lang === 'ar' ? 'title_ar' : 'title_en';
  const rows = getDb()
    .prepare(
      `SELECT * FROM blogs WHERE is_published = 1 AND ${titleColumn} != ''
       ORDER BY created_at DESC, id DESC ${limit ? 'LIMIT ?' : ''}`,
    )
    .all(...(limit ? [limit] : []));
  return rows.map((row) => toArticle(row, lang));
}

// One article with its sections. Either slug works in either language, so switching the
// language prefix of an article URL always lands on the same article.
export function getArticle(lang, slug) {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM blogs WHERE is_published = 1 AND (slug = ? OR slug_ar = ?) LIMIT 1')
    .get(slug, slug);
  if (!row) return null;

  const article = toArticle(row, lang);
  if (!article.title) return null;

  const allPhotos = db
    .prepare(
      `SELECT p.content_id, p.url, p.alt_ar, p.alt_en FROM content_photos p
       JOIN blog_contents c ON c.id = p.content_id WHERE c.blog_id = ? ORDER BY p.id`,
    )
    .all(row.id);
  article.sections = db
    .prepare('SELECT * FROM blog_contents WHERE blog_id = ? AND is_published = 1 ORDER BY id')
    .all(row.id)
    .map((content) => {
      const html = lang === 'ar' ? content.content_ar : content.content_en;
      return {
        id: content.id,
        html,
        heading: sectionHeading(html),
        photos: allPhotos
          .filter((photo) => photo.content_id === content.id)
          .map((photo) => ({ src: photo.url, alt: lang === 'ar' ? photo.alt_ar : photo.alt_en })),
      };
    })
    .filter((section) => section.html.replace(/<[^>]+>/g, '').trim() || section.photos.length);

  return article;
}

// Every published article with its slug in each language (for the sitemap).
export function getArticleSlugs() {
  return getDb()
    .prepare('SELECT slug, slug_ar, updated_at FROM blogs WHERE is_published = 1 ORDER BY created_at DESC')
    .all()
    .map((row) => ({ en: row.slug, ar: row.slug_ar, updatedAt: row.updated_at }));
}

// Published questions for the FAQ page, or (homeOnly) the ones shown on the home page.
export function getFaqs(lang, { homeOnly = false } = {}) {
  const ar = lang === 'ar';
  return getDb()
    .prepare(
      `SELECT * FROM faqs WHERE is_published = 1 AND ${homeOnly ? 'show_on_home' : 'show_on_faq'} = 1
       ORDER BY position ASC, id ASC`,
    )
    .all()
    .map((row) => ({
      id: row.id,
      question: ar ? row.question_ar : row.question_en,
      answer: ar ? row.answer_ar : row.answer_en,
    }))
    .filter((faq) => faq.question.trim());
}
