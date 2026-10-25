import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import ContactButton from '@/components/ui/ContactButton';
import EndCta from '@/components/ui/EndCta';
import Photo from '@/components/ui/Photo';
import { getProcedures } from '@/content';
import { getDictionary, getLocale } from '@/lib/dictionaries';
import { pageMetadata } from '@/lib/metadata';
import { routes } from '@/lib/routes';

export async function generateMetadata() {
  const lang = await getLocale();
  const dict = await getDictionary();
  return pageMetadata({ lang, path: 'about/', ...dict.meta.about });
}

export default async function AboutPage() {
  const lang = await getLocale();
  const dict = await getDictionary();
  const about = dict.about;

  return (
    <>
      <Breadcrumbs lang={lang} dict={dict} title={about.title} />
      <section className="container section about about-full">
        <div className="about-panel">
          <Photo
            src="/doctor-saud.webp"
            alt={dict.common.doctorName}
            sizes="(max-width: 800px) 100vw, 45vw"
            portrait
            preload
          />
        </div>
        <div>
          <span className="kicker">{about.title}</span>
          <h1>{dict.common.doctorName}</h1>
          <p className="lead">{dict.common.doctorTitle}</p>
          <p>{about.text}</p>
          <div className="about-facts">
            {about.facts.map(([value, label]) => (
              <span key={value}>
                <b>{value}</b>
                {label}
              </span>
            ))}
          </div>
          <ContactButton whatsapp={dict.whatsapp} />
        </div>
      </section>
      <section className="container about-details">
        <h2>{about.understandingTitle}</h2>
        <p>{about.understandingText}</p>
        <h2>{about.areasTitle}</h2>
        <div className="about-service-links">
          {getProcedures(lang).map((procedure) => (
            <Link key={procedure.slug} href={routes.procedure(lang, procedure.slug)}>
              {procedure.title}
              <ArrowLeft size={18} />
            </Link>
          ))}
        </div>
        <h2>{about.prepareTitle}</h2>
        <p>{about.prepareText}</p>
        <Link className="text-link" href={routes.faq(lang)}>
          {about.faqLink} <ArrowLeft size={18} />
        </Link>
        <EndCta dict={dict} topic={about.ctaTopic} />
      </section>
    </>
  );
}
