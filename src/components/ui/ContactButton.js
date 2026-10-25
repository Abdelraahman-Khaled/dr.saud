import { ArrowLeft, MessageCircle } from 'lucide-react';
import { format } from '@/lib/format';
import { whatsappUrl } from '@/lib/whatsapp';

// The WhatsApp button used on inner pages ("ask about assessing your case").
export default function ContactButton({ whatsapp, topic = whatsapp.contactTopic, children = whatsapp.contactLabel }) {
  return (
    <a
      className="btn"
      href={whatsappUrl(format(whatsapp.contactMessage, { topic }))}
      target="_blank"
      rel="noopener noreferrer"
    >
      <MessageCircle size={18} />
      {children}
      <ArrowLeft size={18} />
    </a>
  );
}
