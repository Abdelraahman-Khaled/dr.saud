// Localized URLs for every page. All URLs end with a slash (trailingSlash is enabled).
export const routes = {
  home: (lang) => `/${lang}/`,
  about: (lang) => `/${lang}/about/`,
  procedures: (lang) => `/${lang}/procedures/`,
  procedure: (lang, slug) => `/${lang}/${slug}/`,
  articles: (lang) => `/${lang}/articles/`,
  article: (lang, slug) => `/${lang}/articles/${slug}/`,
  faq: (lang) => `/${lang}/faq/`,
  contact: (lang) => `/${lang}/contact/`,
  privacy: (lang) => `/${lang}/privacy/`,
};
