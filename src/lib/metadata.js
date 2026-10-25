import { locales } from './i18n';

export const siteUrl = 'https://dr-saud-surgery-riyadh.mohamed-refa-8835.chatgpt.site';

// Builds title, description, canonical/hreflang links and Open Graph tags for a page.
// `path` is the part of the URL after the locale, e.g. '' for home or 'about/'.
export function pageMetadata({ lang, path = '', title, description }) {
  const url = `/${lang}/${path}`;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(locales.map((locale) => [locale, `/${locale}/${path}`])),
        'x-default': `/ar/${path}`,
      },
    },
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      locale: lang === 'ar' ? 'ar_SA' : 'en_US',
    },
  };
}
