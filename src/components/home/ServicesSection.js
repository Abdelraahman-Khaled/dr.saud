import Link from 'next/link';
import { ArrowUpLeft } from 'lucide-react';
import { padNumber } from '@/lib/format';
import { routes } from '@/lib/routes';
import ProcedureIcon from '@/components/procedures/ProcedureIcon';
import Reveal from '@/components/ui/Reveal';
import RichText from '@/components/ui/RichText';

export default function ServicesSection({ lang, dict, procedures }) {
  const services = dict.home.services;

  return (
    <section id="services" className="services section">
      <div className="container">
        <Reveal className="section-head">
          <div>
            <span className="kicker">{services.kicker}</span>
            <h2>
              <RichText text={services.title} />
            </h2>
          </div>
          <p>
            <RichText text={services.intro} />
          </p>
        </Reveal>
        <div className="service-grid">
          {procedures.map((procedure) => {
            const featured = procedure.index === 0;
            return (
              <Reveal
                key={procedure.slug}
                delay={procedure.index * 0.05}
                className={featured ? 'service featured' : 'service'}
              >
                <div className="service-top">
                  <ProcedureIcon type={procedure.index} />
                  <span>{padNumber(procedure.index + 1)}</span>
                </div>
                {featured && <span className="feature-tag">{services.featuredTag}</span>}
                <h3>{procedure.title}</h3>
                <p>{services.descriptions[procedure.index]}</p>
                <Link className="text-link" href={routes.procedure(lang, procedure.slug)}>
                  {services.link} <ArrowUpLeft size={20} />
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
