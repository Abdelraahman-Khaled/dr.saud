import { MapPin } from 'lucide-react';

export default function TopBar({ location, tagline }) {
  return (
    <div className="topline">
      <span>
        <MapPin size={13} /> {location}
      </span>
      <span>{tagline}</span>
    </div>
  );
}
