import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { routes } from '@/lib/routes';
import Reveal from '@/components/ui/Reveal';
import ArticleCover from './ArticleCover';

// Article cards. Used as a section on the home page and as the main content of /articles.
// `articles` come from the database (src/server/articles.js). The cover photos that came with the
// site are generated illustrations, so their cards say so.
export default function ArticlesSection({ lang, dict, articles, asPage = false }) {
  const Heading = asPage ? 'h1' : 'h2';
  const text = dict.articlesSection;

  return (
    <section id="articles" className="section educational">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="kicker">{text.kicker}</span>
            <Heading>{text.title}</Heading>
            <p>{text.intro}</p>
          </div>
          <Link className="text-link all-articles" href={routes.articles(lang)}>
            {text.all} <ArrowLeft size={20} />
          </Link>
        </div>
        <div className="editorial-grid">
          {articles.map((article, index) => (
            <Reveal
              as="article"
              className="editorial-card"
              key={article.slug}
              from={{ opacity: 0, y: 28 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, delay: (index % 3) * 0.1 }}
            >
              <Link href={routes.article(lang, article.slug)} className="editorial-photo-link" aria-label={article.title}>
                <ArticleCover
                  cover={article.cover}
                  illustrativeLabel={article.visualIndex != null ? dict.common.illustrativeImage : null}
                  compact
                  eager={asPage && index === 0}
                />
                <span className="editorial-tag">{article.cat}</span>
              </Link>
              <div className="editorial-body">
                <span className="article-card-meta">{text.meta}</span>
                <h3>{article.title}</h3>
                <p>{article.summary}</p>
                <Link className="text-link" href={routes.article(lang, article.slug)}>
                  {text.read} <ArrowLeft size={20} />
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
