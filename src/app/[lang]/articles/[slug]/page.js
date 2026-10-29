import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock, FileText } from 'lucide-react';
import ArticleCover from '@/components/articles/ArticleCover';
import ArticleInfographic from '@/components/articles/ArticleInfographic';
import ProcedureIcon from '@/components/procedures/ProcedureIcon';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import EndCta from '@/components/ui/EndCta';
import { getProcedure } from '@/content';
import { getDictionary, getLocale } from '@/lib/dictionaries';
import { padNumber } from '@/lib/format';
import { locales } from '@/lib/i18n';
import { pageMetadata } from '@/lib/metadata';
import { routes } from '@/lib/routes';
import { getArticle, getArticleSlugs, getArticles } from '@/server/articles';

// Articles are edited in the dashboard; saving there refreshes these pages (revalidatePath).
export function generateStaticParams({ params }) {
  const lang = params?.lang;
  return getArticleSlugs().flatMap((slugs) =>
    (lang ? [lang] : locales).map((locale) => ({ slug: slugs[locale] })),
  );
}

const decodeSlug = (slug) => {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const lang = await getLocale();
  const article = getArticle(lang, decodeSlug(slug));
  if (!article) return {};
  const metadata = pageMetadata({
    lang,
    path: `articles/${article.slug}/`,
    title: article.metaTitle || article.title,
    description: article.metaDescription || article.summary,
  });
  // Each language has its own slug, so the alternate links are built from both.
  metadata.alternates.languages = {
    ...Object.fromEntries(locales.map((locale) => [locale, `/${locale}/articles/${article.slugs[locale]}/`])),
    'x-default': `/ar/articles/${article.slugs.ar}/`,
  };
  return metadata;
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const lang = await getLocale();
  const article = getArticle(lang, decodeSlug(slug));
  if (!article) notFound();

  const dict = await getDictionary();
  const text = dict.article;
  const procedure = article.procedureSlug ? getProcedure(lang, article.procedureSlug) : null;
  const procedureHref = procedure ? routes.procedure(lang, procedure.slug) : null;
  const otherArticles = getArticles(lang).filter((other) => other.id !== article.id);
  const visual = article.visualIndex != null ? dict.articleVisuals.items[article.visualIndex] : null;
  const tocSections = article.sections.map((section, index) => ({ ...section, index })).filter((section) => section.heading);

  return (
    <>
      <Breadcrumbs
        lang={lang}
        dict={dict}
        title={article.title}
        parent={{ label: dict.nav.articles, href: routes.articles(lang) }}
      />
      <section className="article-page-hero container">
        <span className="kicker">{article.cat}</span>
        <h1>{article.title}</h1>
        <p>{article.summary}</p>
        <div className="article-meta">
          <FileText size={16} /> {text.generalContent} <span>•</span>
          <Clock size={16} /> {text.shortRead}
        </div>
      </section>
      <div className="container">
        <ArticleCover
          cover={article.cover}
          caption={visual?.caption}
          note={visual ? dict.articleVisuals.coverNote : null}
        />
      </div>
      <div className="container article-page-layout">
        <aside className="page-toc">
          <b>{text.inThisArticle}</b>
          {tocSections.map((section, position) => (
            <a key={section.id} href={`#article-section-${section.index}`}>
              {padNumber(position + 1)}
              <span>{section.heading}</span>
            </a>
          ))}
          {procedureHref && (
            <Link href={procedureHref}>
              {text.relatedArrow}
              <span>{text.relatedProcedure}</span>
            </Link>
          )}
        </aside>
        <article className="article-page-body">
          {article.sections.map((section, index) => (
            <section className="detail-section" id={`article-section-${index}`} key={section.id}>
              <div className="rich-content" dangerouslySetInnerHTML={{ __html: section.html }} />
              {section.photos.length > 0 && (
                <div className="section-photos">
                  {section.photos.map((photo) => (
                    <Image
                      key={photo.src}
                      src={photo.src}
                      alt={photo.alt || ''}
                      width={1200}
                      height={800}
                      sizes="(max-width: 800px) 100vw, 560px"
                      unoptimized={photo.src.startsWith('/uploads/')}
                    />
                  ))}
                </div>
              )}
            </section>
          ))}
          {visual && <ArticleInfographic dict={dict} index={article.visualIndex} />}
          <section className="detail-section">
            <h2>{text.questionsTitle}</h2>
            <ul>
              {text.questions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </section>
          {article.source && (
            <div className="sources-block">
              <h3>{text.sourceTitle}</h3>
              <a href={article.source} target="_blank" rel="noopener noreferrer">
                {article.sourceName} ↗
              </a>
              <p>{text.sourceNote}</p>
            </div>
          )}
          {procedure && (
            <Link className="related-article-service" href={procedureHref}>
              <ProcedureIcon type={procedure.index} />
              <span>
                {text.relatedDetails}
                <b>{procedure.title}</b>
              </span>
              <ArrowLeft size={22} />
            </Link>
          )}
          <EndCta dict={dict} topic={procedure ? procedure.title : article.title} />
        </article>
      </div>
      {otherArticles.length > 0 && (
        <div className="container more-articles">
          <h2>{text.moreArticles}</h2>
          {otherArticles.map((other) => (
            <Link key={other.id} href={routes.article(lang, other.slug)}>
              {other.title}
              <ArrowLeft size={18} />
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
