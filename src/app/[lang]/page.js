import ArticlesSection from '@/components/articles/ArticlesSection';
import AboutSection from '@/components/home/AboutSection';
import AnatomySection from '@/components/home/AnatomySection';
import ContactSection from '@/components/home/ContactSection';
import FaqSection from '@/components/home/FaqSection';
import Hero from '@/components/home/Hero';
import JourneySection from '@/components/home/JourneySection';
import PrepareSection from '@/components/home/PrepareSection';
import ServicesSection from '@/components/home/ServicesSection';
import TrustStrip from '@/components/home/TrustStrip';
import { getProcedures } from '@/content';
import { getDictionary, getLocale } from '@/lib/dictionaries';
import { pageMetadata } from '@/lib/metadata';
import { routes } from '@/lib/routes';
import { getArticles, getFaqs } from '@/server/articles';

export async function generateMetadata() {
  const lang = await getLocale();
  const dict = await getDictionary();
  return pageMetadata({ lang, ...dict.meta.home });
}

export default async function HomePage() {
  const lang = await getLocale();
  const dict = await getDictionary();

  return (
    <>
      <Hero lang={lang} dict={dict} />
      <TrustStrip items={dict.home.trust} />
      <AboutSection lang={lang} dict={dict} />
      <AnatomySection
        text={dict.home.anatomy}
        reconstructionHref={routes.procedure(lang, 'abdominal-wall-reconstruction')}
        csectionHref={routes.article(lang, 'hernia-after-c-section')}
      />
      <ServicesSection lang={lang} dict={dict} procedures={getProcedures(lang)} />
      <JourneySection text={dict.home.journey} illustrativeImage={dict.common.illustrativeImage} />
      <PrepareSection lang={lang} dict={dict} />
      <ArticlesSection lang={lang} dict={dict} articles={getArticles(lang, { limit: 3 })} />
      <FaqSection dict={dict} items={getFaqs(lang, { homeOnly: true })} />
      <ContactSection dict={dict} />
    </>
  );
}
