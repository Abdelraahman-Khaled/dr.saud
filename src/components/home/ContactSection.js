import { ArrowUpLeft, MapPin } from 'lucide-react';
import { phoneDisplay, whatsappUrl } from '@/lib/whatsapp';
import Reveal from '@/components/ui/Reveal';
import RichText from '@/components/ui/RichText';
import WhatsAppButton from '@/components/ui/WhatsAppButton';

export default function ContactSection({ dict }) {
  const contact = dict.home.contact;

  return (
    <section id="contact" className="container contact">
      <Reveal className="contact-inner">
        <div>
          <span className="kicker">{contact.kicker}</span>
          <h2>
            <RichText text={contact.title} />
          </h2>
          <p>{contact.text}</p>
          <WhatsAppButton whatsapp={dict.whatsapp} topic={contact.topic}>
            {contact.cta}
          </WhatsAppButton>
          <small>{contact.note}</small>
        </div>
        <div className="location">
          <MapPin size={28} />
          <span>{dict.common.placeOfPractice}</span>
          <h3>{contact.hospital}</h3>
          <p>{contact.branch}</p>
          <div className="location-line" />
          <span>{contact.enquiries}</span>
          <a dir="ltr" href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
            {phoneDisplay} <ArrowUpLeft size={19} />
          </a>
        </div>
      </Reveal>
    </section>
  );
}
