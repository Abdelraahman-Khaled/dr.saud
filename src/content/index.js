import proceduresAr from './procedures/ar';
import proceduresEn from './procedures/en';

// URL slugs, in the same order as the entries in each locale's data file.
export const procedureSlugs = [
  'abdominal-wall-reconstruction',
  'hernia-repair',
  'gallbladder-removal',
  'appendectomy',
  'cyst-removal',
];

// Articles are managed from the dashboard and stored in the database (src/server/articles.js).
// articles/{ar,en}.js are only the original content, copied into a new database on first run;
// these are their slugs, still used by procedures that point to an article by its index.
export const legacyArticleSlugs = ['hernia-symptoms', 'hernia-after-c-section', 'gallbladder-recovery'];

const procedures = { ar: proceduresAr, en: proceduresEn };

export function getProcedures(lang) {
  return procedures[lang].map((procedure, index) => ({ ...procedure, index, slug: procedureSlugs[index] }));
}

export function getProcedure(lang, slug) {
  return getProcedures(lang).find((procedure) => procedure.slug === slug);
}
