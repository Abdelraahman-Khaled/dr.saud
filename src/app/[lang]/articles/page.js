import ArticlesSection from '@/components/articles/ArticlesSection';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import { getDictionary, getLocale } from '@/lib/dictionaries';
import { pageMetadata } from '@/lib/metadata';
import { getArticles } from '@/server/articles';

export async function generateMetadata() {
  const lang = await getLocale();
  const dict = await getDictionary();
  return pageMetadata({ lang, path: 'articles/', ...dict.meta.articles });
}

export default async function ArticlesPage() {
  const lang = await getLocale();
  const dict = await getDictionary();

  return (
    <>
      <Breadcrumbs lang={lang} dict={dict} title={dict.nav.articles} />
      <ArticlesSection lang={lang} dict={dict} articles={getArticles(lang)} asPage />
    </>
  );
}
