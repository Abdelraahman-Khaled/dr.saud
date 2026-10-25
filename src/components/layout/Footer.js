import Link from 'next/link';
import { format } from '@/lib/format';
import { routes } from '@/lib/routes';
import Logo from './Logo';

export default function Footer({ lang, dict }) {
  return (
    <footer className="container">
      <div className="footer-top">
        <Link className="logo" href={routes.home(lang)}>
          <Logo common={dict.common} />
        </Link>
        <div>
          <Link href={routes.about(lang)}>{dict.footer.about}</Link>
          <Link href={routes.procedures(lang)}>{dict.footer.procedures}</Link>
          <Link href={routes.faq(lang)}>{dict.footer.faq}</Link>
          <Link href={routes.privacy(lang)}>{dict.footer.privacy}</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>{format(dict.footer.copyright, { year: new Date().getFullYear() })}</span>
        <span>{dict.footer.disclaimer}</span>
      </div>
    </footer>
  );
}
