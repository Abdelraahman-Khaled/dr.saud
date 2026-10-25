import { Layers, MapPin, ShieldCheck, Stethoscope } from 'lucide-react';

const icons = [Stethoscope, Layers, ShieldCheck, MapPin];

export default function TrustStrip({ items }) {
  return (
    <div className="trust-strip">
      <div className="container">
        {items.map((item, index) => {
          const Icon = icons[index];
          return (
            <span key={item}>
              <Icon />
              {item}
            </span>
          );
        })}
      </div>
    </div>
  );
}
