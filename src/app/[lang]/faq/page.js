import Breadcrumbs from '@/components/ui/Breadcrumbs';
import EndCta from '@/components/ui/EndCta';
import PageHeading from '@/components/ui/PageHeading';
import QuestionList from '@/components/ui/QuestionList';
import { getDictionary, getLocale } from '@/lib/dictionaries';
import { pageMetadata } from '@/lib/metadata';
import { getFaqs } from '@/server/articles';

export async function generateMetadata() {
  const lang = await getLocale();
  const dict = await getDictionary();
  return pageMetadata({ lang, path: 'faq/', ...dict.meta.faq });
}

export default async function FaqPage() {
  const lang = await getLocale();
  const dict = await getDictionary();

  return (
    <>
      <Breadcrumbs lang={lang} dict={dict} title={dict.nav.faq} />
      <PageHeading eyebrow={dict.faq.eyebrow} title={dict.faq.title} description={dict.faq.description} />
      <section className="container faq-page">
        <QuestionList items={getFaqs(lang)} />
        <EndCta dict={dict} topic={dict.faq.ctaTopic} />
      </section>
    </>
  );
}
