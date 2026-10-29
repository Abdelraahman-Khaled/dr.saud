import { MapPin, MessageCircle } from 'lucide-react';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import ContactButton from '@/components/ui/ContactButton';
import ContactForm from '@/components/ui/ContactForm';
import PageHeading from '@/components/ui/PageHeading';
import { getDictionary, getLocale } from '@/lib/dictionaries';
import { pageMetadata } from '@/lib/metadata';
import { phoneDisplay, whatsappUrl } from '@/lib/whatsapp';

const mapUrl = 'https://www.google.com/maps/search/?api=1&query=Al+Hammadi+Hospital+Al+Nuzha+Riyadh';

export async function generateMetadata() {
  const lang = await getLocale();
  const dict = await getDictionary();
  return pageMetadata({ lang, path: 'contact/', ...dict.meta.contact });
}

export default async function ContactPage() {
  const lang = await getLocale();
  const dict = await getDictionary();
  const contact = dict.contact;

  return (
    <>
      <Breadcrumbs lang={lang} dict={dict} title={dict.nav.contact} />
      <PageHeading eyebrow={contact.eyebrow} title={contact.title} description={contact.description} />
      <section className="container contact-page-grid">
        <div className="contact-page-card">
          <MapPin size={30} />
          <h2>{dict.common.placeOfPractice}</h2>
          <h3>{dict.common.hospital}</h3>
          <p>{dict.common.cityCountry}</p>
          <a className="text-link" href={mapUrl} target="_blank" rel="noopener noreferrer">
            {contact.map}
          </a>
          <small>{contact.mapNote}</small>
        </div>
        <div className="contact-page-card">
          <MessageCircle size={30} />
          <h2>{contact.whatsappTitle}</h2>
          <a className="phone-number" href={whatsappUrl()} dir="ltr">
            {phoneDisplay}
          </a>
          <p>{contact.whatsappText}</p>
          <ContactButton whatsapp={dict.whatsapp}>{contact.whatsappCta}</ContactButton>
          <small>{contact.whatsappNote}</small>
        </div>
      </section>
      <ContactForm form={contact.form} />
      <section className="container contact-checklist">
        <h2>{contact.checklistTitle}</h2>
        <ol>
          {contact.checklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
        <div className="urgent-note">
          <b>{contact.urgentTitle}</b>
          <p>{contact.urgentText}</p>
        </div>
      </section>
    </>
  );
}
