import { procedureSlugs } from '@/content';
import { locales } from '@/lib/i18n';
import { siteUrl } from '@/lib/metadata';
import { getArticleSlugs } from '@/server/articles';

// Every page path after the locale prefix, the same in both languages.
const paths = [
  '',
  'about/',
  'procedures/',
  'articles/',
  'faq/',
  'contact/',
  'privacy/',
  ...procedureSlugs.map((slug) => `${slug}/`),
];

export default function sitemap() {
  const pages = paths.map((path) => Object.fromEntries(locales.map((lang) => [lang, path])));
  // Articles have a slug per language (from the dashboard).
  const articles = getArticleSlugs().map((slugs) =>
    Object.fromEntries(locales.map((lang) => [lang, `articles/${encodeURI(slugs[lang])}/`])),
  );

  return [...pages, ...articles].flatMap((byLang) =>
    locales.map((lang) => ({
      url: `${siteUrl}/${lang}/${byLang[lang]}`,
      alternates: {
        languages: Object.fromEntries(locales.map((locale) => [locale, `${siteUrl}/${locale}/${byLang[locale]}`])),
      },
    })),
  );
}
