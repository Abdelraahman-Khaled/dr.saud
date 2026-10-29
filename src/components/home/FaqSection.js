import Reveal from '@/components/ui/Reveal';
import RichText from '@/components/ui/RichText';
import WhatsAppButton from '@/components/ui/WhatsAppButton';
import FaqAccordion from './FaqAccordion';

// `items` are the published questions marked "show on home" in the dashboard.
export default function FaqSection({ dict, items }) {
  const faq = dict.home.faq;

  return (
    <section id="faq" className="container section faq">
      <Reveal>
        <span className="kicker">{faq.kicker}</span>
        <h2>
          <RichText text={faq.title} />
        </h2>
        <p>
          <RichText text={faq.intro} />
        </p>
        <WhatsAppButton whatsapp={dict.whatsapp} className="outline">
          {faq.cta}
        </WhatsAppButton>
      </Reveal>
      <FaqAccordion items={items} />
    </section>
  );
}
