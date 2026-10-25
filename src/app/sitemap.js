import { articleSlugs, procedureSlugs } from '@/content';
import { locales } from '@/lib/i18n';
import { siteUrl } from '@/lib/metadata';

// Every page path after the locale prefix.
const paths = [
  '',
  'about/',
  'procedures/',
  'articles/',
  'faq/',
  'contact/',
  'privacy/',
  ...procedureSlugs.map((slug) => `${slug}/`),
  ...articleSlugs.map((slug) => `articles/${slug}/`),
];

export default function sitemap() {
  return paths.flatMap((path) =>
    locales.map((lang) => ({
      url: `${siteUrl}/${lang}/${path}`,
      alternates: {
        languages: Object.fromEntries(locales.map((locale) => [locale, `${siteUrl}/${locale}/${path}`])),
      },
    })),
  );
}
