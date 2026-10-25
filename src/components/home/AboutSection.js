import Link from 'next/link';
import { ArrowLeft, Check } from 'lucide-react';
import { routes } from '@/lib/routes';
import Photo from '@/components/ui/Photo';
import Reveal from '@/components/ui/Reveal';
import RichText from '@/components/ui/RichText';

export default function AboutSection({ lang, dict }) {
  const about = dict.home.about;

  return (
    <section id="about" className="container section about">
      <Reveal className="about-panel">
        <Photo src="/doctor-saud.webp" alt={dict.common.doctorName} sizes="(max-width: 800px) 100vw, 45vw" portrait />
        <div className="about-label">
          <span className="line" />
          <span>
            <RichText text={about.label} />
          </span>
        </div>
      </Reveal>
      <Reveal>
        <span className="kicker">{about.kicker}</span>
        <h2>
          <RichText text={about.title} />
        </h2>
        {about.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <div className="about-points">
          {about.points.map((point) => (
            <span key={point}>
              <Check /> {point}
            </span>
          ))}
        </div>
        <Link className="text-link" href={routes.about(lang)}>
          {about.more} <ArrowLeft size={18} />
        </Link>
      </Reveal>
    </section>
  );
}
