import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock, FileText } from 'lucide-react';
import ArticleCover from '@/components/articles/ArticleCover';
import ArticleInfographic from '@/components/articles/ArticleInfographic';
import ProcedureIcon from '@/components/procedures/ProcedureIcon';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import EndCta from '@/components/ui/EndCta';
import { articleSlugs, getArticle, getArticles, getProcedures } from '@/content';
import { getDictionary, getLocale } from '@/lib/dictionaries';
import { padNumber } from '@/lib/format';
import { pageMetadata } from '@/lib/metadata';
import { routes } from '@/lib/routes';

export function generateStaticParams() {
  return articleSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const lang = await getLocale();
  const article = getArticle(lang, slug);
  if (!article) return {};
  return pageMetadata({ lang, path: `articles/${slug}/`, title: article.title, description: article.summary });
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const lang = await getLocale();
  const article = getArticle(lang, slug);
  if (!article) notFound();

  const dict = await getDictionary();
  const text = dict.article;
  const procedure = getProcedures(lang)[article.service];
  const procedureHref = routes.procedure(lang, procedure.slug);
  const otherArticles = getArticles(lang).filter((other) => other.slug !== article.slug);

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
        <ArticleCover dict={dict} index={article.index} />
      </div>
      <div className="container article-page-layout">
        <aside className="page-toc">
          <b>{text.inThisArticle}</b>
          {article.sections.map(([heading], index) => (
            <a key={heading} href={`#article-section-${index}`}>
              {padNumber(index + 1)}
              <span>{heading}</span>
            </a>
          ))}
          <Link href={procedureHref}>
            {text.relatedArrow}
            <span>{text.relatedProcedure}</span>
          </Link>
        </aside>
        <article className="article-page-body">
          {article.sections.map(([heading, body], index) => (
            <section className="detail-section" id={`article-section-${index}`} key={heading}>
              <h2>{heading}</h2>
              <p>{body}</p>
            </section>
          ))}
          <ArticleInfographic dict={dict} index={article.index} />
          <section className="detail-section">
            <h2>{text.questionsTitle}</h2>
            <ul>
              {text.questions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </section>
          <div className="sources-block">
            <h3>{text.sourceTitle}</h3>
            <a href={article.source} target="_blank" rel="noopener noreferrer">
              {article.sourceName} ↗
            </a>
            <p>{text.sourceNote}</p>
          </div>
          <Link className="related-article-service" href={procedureHref}>
            <ProcedureIcon type={procedure.index} />
            <span>
              {text.relatedDetails}
              <b>{procedure.title}</b>
            </span>
            <ArrowLeft size={22} />
          </Link>
          <EndCta dict={dict} topic={procedure.title} />
        </article>
      </div>
      <div className="container more-articles">
        <h2>{text.moreArticles}</h2>
        {otherArticles.map((other) => (
          <Link key={other.slug} href={routes.article(lang, other.slug)}>
            {other.title}
            <ArrowLeft size={18} />
          </Link>
        ))}
      </div>
    </>
  );
}
