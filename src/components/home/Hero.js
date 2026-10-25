import Link from 'next/link';
import { ArrowDown, ArrowLeft, MapPin, ShieldCheck } from 'lucide-react';
import { routes } from '@/lib/routes';
import Reveal from '@/components/ui/Reveal';
import RichText from '@/components/ui/RichText';
import WhatsAppButton from '@/components/ui/WhatsAppButton';
import HeroPortrait from './HeroPortrait';

export default function Hero({ lang, dict }) {
  const hero = dict.home.hero;

  return (
    <section className="hero container">
      <Reveal className="hero-copy">
        <div className="hero-intro">
          <p className="hero-name">{dict.common.doctorName}</p>
          <p className="hero-intro-note">{hero.note}</p>
        </div>
        <h1>
          <RichText text={hero.title} />
        </h1>
        <p className="lead">
          <RichText text={hero.lead} />
        </p>
        <div className="actions">
          <WhatsAppButton whatsapp={dict.whatsapp} />
          <Link className="btn outline" href={routes.about(lang)}>
            {hero.meet} <ArrowLeft size={18} />
          </Link>
        </div>
        <a className="scroll-cue" href="#about">
          <span className="mouse">
            <i />
          </span>
          <span>{hero.scrollCue}</span>
          <ArrowDown size={15} />
        </a>
        <div className="hero-proof">
          <span>
            <ShieldCheck /> {hero.experience}
          </span>
          <span>
            <MapPin /> {dict.common.hospital}
          </span>
        </div>
      </Reveal>
      <Reveal className="hero-visual" delay={0.15}>
        <HeroPortrait
          name={dict.common.doctorName}
          title={dict.common.doctorTitle}
          badge={<RichText text={hero.badge} />}
          years={<RichText text={hero.years} />}
        />
      </Reveal>
    </section>
  );
}
