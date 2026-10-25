import { Tajawal } from 'next/font/google';
import Link from 'next/link';
import SiteChrome from '@/components/layout/SiteChrome';
import { getProcedures } from '@/content';
import dict from '@/dictionaries/ar.json';
import { defaultLocale, getDirection } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import './globals.css';

const tajawal = Tajawal({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '700', '800'],
  display: 'swap',
  variable: '--font-tajawal',
});

export const metadata = {
  title: dict.meta.notFoundTitle,
  robots: { index: false },
};

// Rendered for URLs that match no route at all. It bypasses the [lang] layout, so it renders the
// full document itself, in the default language.
export default function GlobalNotFound() {
  const lang = defaultLocale;

  return (
    <html lang={lang} dir={getDirection(lang)} className={tajawal.variable}>
      <body>
        <SiteChrome lang={lang} dict={dict} procedures={getProcedures(lang)}>
          <section className="container not-found">
            <span className="kicker">404</span>
            <h1>{dict.notFound.title}</h1>
            <p>{dict.notFound.text}</p>
            <Link className="btn" href={routes.home(lang)}>
              {dict.notFound.back}
            </Link>
          </section>
        </SiteChrome>
      </body>
    </html>
  );
}
