import { ArrowUpLeft, MessageCircle } from 'lucide-react';
import { format } from '@/lib/format';
import { whatsappUrl } from '@/lib/whatsapp';

// The main WhatsApp call to action, with a pre-filled message about `topic`.
export default function WhatsAppButton({ whatsapp, topic = whatsapp.topic, className, children = whatsapp.label }) {
  return (
    <a
      className={['btn', 'wa', className].filter(Boolean).join(' ')}
      target="_blank"
      rel="noopener noreferrer"
      href={whatsappUrl(format(whatsapp.message, { topic }))}
    >
      <MessageCircle size={19} />
      {children}
      <ArrowUpLeft size={17} />
    </a>
  );
}
