import proceduresAr from './procedures/ar';
import proceduresEn from './procedures/en';
import articlesAr from './articles/ar';
import articlesEn from './articles/en';

// URL slugs, in the same order as the entries in each locale's data file.
export const procedureSlugs = [
  'abdominal-wall-reconstruction',
  'hernia-repair',
  'gallbladder-removal',
  'appendectomy',
  'cyst-removal',
];
export const articleSlugs = ['hernia-symptoms', 'hernia-after-c-section', 'gallbladder-recovery'];

const procedures = { ar: proceduresAr, en: proceduresEn };
const articles = { ar: articlesAr, en: articlesEn };

export function getProcedures(lang) {
  return procedures[lang].map((procedure, index) => ({ ...procedure, index, slug: procedureSlugs[index] }));
}

export function getProcedure(lang, slug) {
  return getProcedures(lang).find((procedure) => procedure.slug === slug);
}

export function getArticles(lang) {
  return articles[lang].map((article, index) => ({ ...article, index, slug: articleSlugs[index] }));
}

export function getArticle(lang, slug) {
  return getArticles(lang).find((article) => article.slug === slug);
}
