import FloatingWhatsApp from './FloatingWhatsApp';
import Footer from './Footer';
import Header from './Header';
import { MenuProvider } from './MenuContext';
import ScrollProgress from './ScrollProgress';
import TopBar from './TopBar';

// Everything around the page content: top bar, header, footer and the floating WhatsApp button.
export default function SiteChrome({ lang, dict, procedures, children }) {
  // The header is a Client Component, so it only receives the text it actually renders.
  const headerDict = { header: dict.header, nav: dict.nav, whatsapp: dict.whatsapp, common: dict.common };
  const headerProcedures = procedures.map(({ slug, title }) => ({ slug, title }));

  return (
    <MenuProvider>
      <ScrollProgress />
      <a href="#main" className="skip">
        {dict.header.skipToContent}
      </a>
      <TopBar location={dict.common.hospitalLocation} tagline={dict.header.tagline} />
      <Header lang={lang} dict={headerDict} procedures={headerProcedures} />
      <main id="main">{children}</main>
      <Footer lang={lang} dict={dict} />
      <FloatingWhatsApp whatsapp={dict.whatsapp} />
    </MenuProvider>
  );
}
