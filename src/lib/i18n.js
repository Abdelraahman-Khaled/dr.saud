// Locale settings shared by the proxy, Server Components and Client Components.
export const locales = ['ar', 'en'];
export const defaultLocale = 'ar';

export function hasLocale(locale) {
  return locales.includes(locale);
}

export function getDirection(locale) {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

export function getOtherLocale(locale) {
  return locale === 'ar' ? 'en' : 'ar';
}

// Swaps the locale prefix of a pathname, e.g. /ar/faq/ -> /en/faq/.
export function switchLocalePath(pathname, locale) {
  const [, , ...rest] = pathname.split('/');
  const path = `/${[locale, ...rest].join('/')}`;
  return path.endsWith('/') ? path : `${path}/`;
}
