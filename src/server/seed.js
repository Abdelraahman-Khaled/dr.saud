import articlesAr from '@/content/articles/ar';
import articlesEn from '@/content/articles/en';
import { legacyArticleSlugs, procedureSlugs } from '@/content';
import dictAr from '@/dictionaries/ar.json';
import dictEn from '@/dictionaries/en.json';
import { CATEGORIES } from '@/lib/blog-options';

// The cover photos that shipped with the site (served from /public).
const legacyCovers = ['/article-consultation.webp', '/article-postpartum.webp', '/article-recovery.webp'];

const escapeHtml = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const paragraph = (text) => `<p>${escapeHtml(text)}</p>`;

// Copies the articles and FAQ that were hard-coded in the site into a new, empty database.
export function seedDatabase(db) {
  const insertBlog = db.prepare(`
    INSERT INTO blogs (title_ar, title_en, description_ar, description_en, category, slug, slug_ar,
      procedure_slug, source_url, source_name_ar, source_name_en, visual_index, is_published, created_at, updated_at)
    VALUES (@title_ar, @title_en, @description_ar, @description_en, @category, @slug, @slug_ar,
      @procedure_slug, @source_url, @source_name_ar, @source_name_en, @visual_index, 1, @created_at, @created_at)
  `);
  const insertPhoto = db.prepare('INSERT INTO blog_photos (blog_id, url, alt, is_arabic) VALUES (?, ?, ?, ?)');
  const insertContent = db.prepare(
    'INSERT INTO blog_contents (blog_id, content_ar, content_en, created_at) VALUES (?, ?, ?, ?)',
  );

  const now = Date.now();
  articlesAr.forEach((ar, index) => {
    const en = articlesEn[index];
    // The first article is the newest, so the list keeps its original order.
    const createdAt = new Date(now - index * 60_000).toISOString();
    const category = CATEGORIES.find((item) => item.nameAr === ar.cat)?.id || CATEGORIES[0].id;

    const { lastInsertRowid: blogId } = insertBlog.run({
      title_ar: ar.title,
      title_en: en.title,
      description_ar: ar.summary,
      description_en: en.summary,
      category,
      slug: legacyArticleSlugs[index],
      slug_ar: legacyArticleSlugs[index],
      procedure_slug: procedureSlugs[ar.service] || null,
      source_url: ar.source || '',
      source_name_ar: ar.sourceName || '',
      source_name_en: en.sourceName || '',
      visual_index: index,
      created_at: createdAt,
    });

    insertPhoto.run(blogId, legacyCovers[index], dictAr.articleVisuals.items[index].alt, 1);
    insertPhoto.run(blogId, legacyCovers[index], dictEn.articleVisuals.items[index].alt, 0);

    ar.sections.forEach(([headingAr, bodyAr], section) => {
      const [headingEn, bodyEn] = en.sections[section];
      insertContent.run(
        blogId,
        `<h2>${escapeHtml(headingAr)}</h2>${paragraph(bodyAr)}`,
        `<h2>${escapeHtml(headingEn)}</h2>${paragraph(bodyEn)}`,
        createdAt,
      );
    });
  });

  // The FAQ page's questions, then the home page's (worded for the home page, so kept as they are).
  const insertFaq = db.prepare(`
    INSERT INTO faqs (question_ar, question_en, answer_ar, answer_en, is_published, show_on_faq, show_on_home, position)
    VALUES (?, ?, ?, ?, 1, ?, ?, ?)
  `);
  let position = 0;
  for (const [itemsAr, itemsEn, onFaqPage, onHome] of [
    [dictAr.faq.items, dictEn.faq.items, 1, 0],
    [dictAr.home.faq.items, dictEn.home.faq.items, 0, 1],
  ]) {
    itemsAr.forEach(([questionAr, answerAr], index) => {
      const [questionEn, answerEn] = itemsEn[index];
      position += 1;
      insertFaq.run(questionAr, questionEn, paragraph(answerAr), paragraph(answerEn), onFaqPage, onHome, position);
    });
  }
}
