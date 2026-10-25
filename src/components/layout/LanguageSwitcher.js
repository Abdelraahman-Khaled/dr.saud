'use client';

import { Globe } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { getOtherLocale, switchLocalePath } from '@/lib/i18n';

// Links to the same page in the other language and remembers the choice for the root redirect.
export default function LanguageSwitcher({ lang, label }) {
  const pathname = usePathname();
  const other = getOtherLocale(lang);

  function rememberChoice() {
    document.cookie = `NEXT_LOCALE=${other};path=/;max-age=31536000;samesite=lax`;
  }

  // A plain link: switching language changes the root layout, so the browser loads a new document.
  return (
    <a className="lang-switch" href={switchLocalePath(pathname, other)} hrefLang={other} lang={other} onClick={rememberChoice}>
      <Globe size={15} />
      {label}
    </a>
  );
}
