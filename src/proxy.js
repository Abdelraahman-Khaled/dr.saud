import { NextResponse } from 'next/server';
import { defaultLocale, hasLocale, locales } from '@/lib/i18n';

// Files in /public (plus the generated sitemap and robots.txt), listed at build time by next.config.mjs.
const publicFiles = new Set(JSON.parse(process.env.PUBLIC_FILES || '[]'));

// The saved language choice first, then the browser's Accept-Language (by q-value).
function preferredLocale(request) {
  const saved = request.cookies.get('NEXT_LOCALE')?.value;
  if (hasLocale(saved)) return saved;

  const accepted = (request.headers.get('accept-language') || '')
    .split(',')
    .map((part) => {
      const [tag, quality] = part.trim().split(';q=');
      return { locale: tag.toLowerCase().split('-')[0], quality: quality ? parseFloat(quality) : 1 };
    })
    .filter(({ locale }) => hasLocale(locale))
    .sort((a, b) => b.quality - a.quality);

  return accepted[0]?.locale || defaultLocale;
}

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const hasLocalePrefix = locales.some((locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`));
  if (hasLocalePrefix || pathname.startsWith('/_next/') || publicFiles.has(pathname)) return;

  // The dashboard, its API and uploaded images are not localized pages.
  if (/^\/(dashboard|api|uploads)(\/|$)/.test(pathname)) return;

  const url = request.nextUrl.clone();

  // Unknown files (e.g. /favicon.ico) get the localized 404 page instead of a redirect.
  if (/\.[^/]+$/.test(pathname)) {
    url.pathname = `/${defaultLocale}${pathname}`;
    return NextResponse.rewrite(url);
  }

  url.pathname = `/${preferredLocale(request)}${pathname}`;
  return NextResponse.redirect(url, 307);
}
