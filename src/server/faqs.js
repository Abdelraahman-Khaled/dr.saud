import 'server-only';
import { ApiError, bool, html, text } from './api';
import { getDb } from './db';

const serializeFaq = (row) => ({
  id: row.id,
  question_ar: row.question_ar,
  question_en: row.question_en,
  answer_ar: row.answer_ar,
  answer_en: row.answer_en,
  is_published: !!row.is_published,
  show_on_faq: !!row.show_on_faq,
  show_on_home: !!row.show_on_home,
  position: row.position,
  created_at: row.created_at,
});

export function listFaqs() {
  return getDb().prepare('SELECT * FROM faqs ORDER BY position ASC, id ASC').all().map(serializeFaq);
}

function findFaq(id) {
  const row = getDb().prepare('SELECT * FROM faqs WHERE id = ?').get(id);
  if (!row) throw new ApiError('Question not found.', 404);
  return row;
}

const isEmptyHtml = (value) => !String(value || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();

function readFaqForm(form, current = {}) {
  const position = text(form, 'faq[position]');
  const data = {
    question_ar: text(form, 'faq[question_ar]') ?? current.question_ar ?? '',
    question_en: text(form, 'faq[question_en]') ?? current.question_en ?? '',
    answer_ar: html(form, 'faq[answer_ar]') ?? current.answer_ar ?? '',
    answer_en: html(form, 'faq[answer_en]') ?? current.answer_en ?? '',
    is_published: (bool(form, 'faq[is_published]') ?? !!(current.is_published ?? 1)) ? 1 : 0,
    show_on_faq: (bool(form, 'faq[show_on_faq]') ?? !!(current.show_on_faq ?? 1)) ? 1 : 0,
    show_on_home: (bool(form, 'faq[show_on_home]') ?? !!current.show_on_home) ? 1 : 0,
    position: position !== undefined && position !== '' ? Number(position) : current.position,
  };
  if (isEmptyHtml(data.answer_ar)) data.answer_ar = '';
  if (isEmptyHtml(data.answer_en)) data.answer_en = '';

  if (!data.question_ar || !data.answer_ar) throw new ApiError('The Arabic question and answer are required.');
  if (data.question_en && !data.answer_en) throw new ApiError('Add the English answer, or clear the English question.');
  if (data.position !== undefined && !Number.isInteger(data.position)) throw new ApiError('Order must be a whole number.');
  return data;
}

export function createFaq(form) {
  const data = readFaqForm(form);
  const db = getDb();
  if (data.position === undefined) {
    data.position = (db.prepare('SELECT MAX(position) AS max FROM faqs').get().max || 0) + 1;
  }
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO faqs (question_ar, question_en, answer_ar, answer_en, is_published, show_on_faq, show_on_home, position)
       VALUES (@question_ar, @question_en, @answer_ar, @answer_en, @is_published, @show_on_faq, @show_on_home, @position)`,
    )
    .run(data);
  return serializeFaq(findFaq(lastInsertRowid));
}

export function updateFaq(id, form) {
  const data = readFaqForm(form, findFaq(id));
  getDb()
    .prepare(
      `UPDATE faqs SET question_ar = @question_ar, question_en = @question_en, answer_ar = @answer_ar,
       answer_en = @answer_en, is_published = @is_published, show_on_faq = @show_on_faq, show_on_home = @show_on_home,
       position = @position,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = @id`,
    )
    .run({ ...data, id });
  return serializeFaq(findFaq(id));
}

export function deleteFaq(id) {
  findFaq(id);
  getDb().prepare('DELETE FROM faqs WHERE id = ?').run(id);
}
