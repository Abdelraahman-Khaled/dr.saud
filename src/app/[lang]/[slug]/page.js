import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, FileText, MessageCircle } from 'lucide-react';
import { Fragment } from 'react';
import ProcedureIcon from '@/components/procedures/ProcedureIcon';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import ContactButton from '@/components/ui/ContactButton';
import EndCta from '@/components/ui/EndCta';
import QuestionList from '@/components/ui/QuestionList';
import { getProcedure, getProcedures, legacyArticleSlugs, procedureSlugs } from '@/content';
import { getDictionary, getLocale } from '@/lib/dictionaries';
import { format, padNumber } from '@/lib/format';
import { getOtherLocale } from '@/lib/i18n';
import { pageMetadata } from '@/lib/metadata';
import { routes } from '@/lib/routes';
import { getArticle, getArticles } from '@/server/articles';

// Procedure pages live directly under the locale, e.g. /ar/hernia-repair/.
// Unknown slugs fall through to notFound() so the localized 404 page is shown.
export function generateStaticParams() {
  return procedureSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const lang = await getLocale();
  const procedure = getProcedure(lang, slug);
  if (!procedure) return {};
  const dict = await getDictionary();
  return pageMetadata({
    lang,
    path: `${slug}/`,
    title: format(dict.meta.procedureTitle, { title: procedure.title }),
    description: procedure.summary,
  });
}

export default async function ProcedurePage({ params }) {
  const { slug } = await params;
  const lang = await getLocale();
  const procedure = getProcedure(lang, slug);
  if (!procedure) notFound();

  const dict = await getDictionary();
  const text = dict.procedure;
  const procedures = getProcedures(lang);
  // The article this procedure always pointed to, else the newest article linked to it in the dashboard.
  const relatedArticle =
    getArticle(lang, legacyArticleSlugs[procedure.article]) ||
    getArticles(lang).find((article) => article.procedureSlug === procedure.slug);
  const altLang = getOtherLocale(lang);

  return (
    <>
      <Breadcrumbs
        lang={lang}
        dict={dict}
        title={procedure.title}
        parent={{ label: dict.nav.procedures, href: routes.procedures(lang) }}
      />
      <section className="procedure-hero">
        <div className="container procedure-hero-inner">
          <div>
            <span className="kicker">{procedure.accent}</span>
            <h1>{procedure.title}</h1>
            <p>{procedure.lead}</p>
            <ContactButton whatsapp={dict.whatsapp} topic={procedure.title} />
            <small>{dict.common.hospitalLocation}</small>
          </div>
          <div className="procedure-cover">
            <div className="cover-orbit" />
            <ProcedureIcon type={procedure.index} />
            <span lang={altLang} dir={altLang === 'ar' ? 'rtl' : 'ltr'}>
              {procedure.altName}
            </span>
            <b>{text.patientGuide}</b>
          </div>
        </div>
      </section>
      <div className="container page-content-layout">
        <aside className="page-toc">
          <b>{text.onThisPage}</b>
          {procedure.sections.map(([heading], index) => (
            <a key={heading} href={`#section-${index}`}>
              {padNumber(index + 1)}
              <span>{heading}</span>
            </a>
          ))}
          <a href="#procedure-faq">
            {padNumber(procedure.sections.length + 1)}
            <span>{text.faq}</span>
          </a>
          <a href="#sources">
            {padNumber(procedure.sections.length + 2)}
            <span>{text.sources}</span>
          </a>
          <div className="contents-help">
            <MessageCircle size={23} />
            <p>{text.prepareQuestions}</p>
            <Link href={routes.contact(lang)}>{text.contactLink}</Link>
          </div>
        </aside>
        <article className="procedure-article">
          {procedure.urgent && (
            <div className="urgent-note">
              <b>{text.urgentTitle}</b>
              <p>{procedure.urgent}</p>
            </div>
          )}
          <div className="reading-note">
            <FileText size={18} />
            <span>{text.readingNote}</span>
          </div>
          {procedure.sections.map(([heading, body, ...points], index) => (
            <Fragment key={heading}>
              <section id={`section-${index}`} className="detail-section">
                <span className="detail-number">{padNumber(index + 1)}</span>
                <h2>{heading}</h2>
                <p>{body}</p>
                {points.length > 0 && (
                  <ul>
                    {points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
              </section>
              {index === 3 && (
                <div className="inline-consult">
                  <b>{text.inlineTitle}</b>
                  <p>{text.inlineText}</p>
                  <ContactButton whatsapp={dict.whatsapp} topic={procedure.title} />
                </div>
              )}
            </Fragment>
          ))}
          <section id="procedure-faq" className="detail-section">
            <span className="kicker">{text.faqKicker}</span>
            <h2>{format(text.faqTitle, { title: procedure.title })}</h2>
            <QuestionList items={procedure.faqs} />
          </section>
          <section id="sources" className="sources-block">
            <h3>{text.sources}</h3>
            <p>{text.sourcesNote}</p>
            {procedure.sources.map(([name, url]) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                {name} ↗
              </a>
            ))}
          </section>
          {relatedArticle && (
            <div className="related-reading">
              <span className="kicker">{text.readAlso}</span>
              <Link href={routes.article(lang, relatedArticle.slug)}>
                {relatedArticle.title}
                <ArrowLeft size={20} />
              </Link>
            </div>
          )}
        </article>
      </div>
      <section className="container related-services">
        <h2>{text.related}</h2>
        <div>
          {procedure.related.map((index) => {
            const related = procedures[index];
            return (
              <Link href={routes.procedure(lang, related.slug)} key={related.slug}>
                <ProcedureIcon type={related.index} />
                <span>
                  <b>{related.title}</b>
                  <small>{related.summary}</small>
                </span>
                <ArrowLeft size={20} />
              </Link>
            );
          })}
        </div>
        <EndCta dict={dict} topic={procedure.title} />
      </section>
    </>
  );
}
