import { Tajawal } from 'next/font/google';
import SiteChrome from '@/components/layout/SiteChrome';
import { getProcedures } from '@/content';
import { getDictionary, getLocale } from '@/lib/dictionaries';
import { getDirection, locales } from '@/lib/i18n';
import { siteUrl } from '@/lib/metadata';
import '../globals.css';

const tajawal = Tajawal({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '700', '800'],
  display: 'swap',
  variable: '--font-tajawal',
});

export const metadata = {
  metadataBase: new URL(siteUrl),
  icons: { icon: '/symbol.png' },
};

export const viewport = {
  themeColor: '#104e64',
};

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function RootLayout({ children }) {
  const lang = await getLocale();
  const dict = await getDictionary();

  return (
    <html lang={lang} dir={getDirection(lang)} className={tajawal.variable}>
      <body>
        <SiteChrome lang={lang} dict={dict} procedures={getProcedures(lang)}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
