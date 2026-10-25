import Link from 'next/link';
import { Activity, ArrowLeft, FileText, MessageCircle, ShieldCheck } from 'lucide-react';
import { routes } from '@/lib/routes';
import Reveal from '@/components/ui/Reveal';
import RichText from '@/components/ui/RichText';

const icons = [FileText, Activity, MessageCircle, ShieldCheck];

export default function PrepareSection({ lang, dict }) {
  const prepare = dict.home.prepare;

  return (
    <section className="prepare-section container">
      <div className="prepare-heading">
        <span className="kicker">{prepare.kicker}</span>
        <h2>
          <RichText text={prepare.title} />
        </h2>
        <p>
          <RichText text={prepare.intro} />
        </p>
        <Link href={routes.faq(lang)} className="text-link">
          {prepare.link} <ArrowLeft size={18} />
        </Link>
      </div>
      <div className="prepare-grid">
        {prepare.items.map((item, index) => {
          const Icon = icons[index];
          return (
            <Reveal
              className="prepare-card"
              key={item.title}
              from={{ opacity: 0, y: 20 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
            >
              <Icon size={23} />
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
