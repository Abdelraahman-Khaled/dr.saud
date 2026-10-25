import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { routes } from '@/lib/routes';

export default function Breadcrumbs({ lang, dict, title, parent }) {
  return (
    <div className="breadcrumbs container">
      <Link href={routes.home(lang)}>{dict.breadcrumbs.home}</Link>
      <ChevronLeft size={14} />
      {parent && (
        <>
          <Link href={parent.href}>{parent.label}</Link>
          <ChevronLeft size={14} />
        </>
      )}
      <span>{title}</span>
    </div>
  );
}
