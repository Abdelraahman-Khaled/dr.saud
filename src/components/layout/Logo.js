import Image from 'next/image';

// The logo artwork (symbol, name and title), used in the header and footer in both languages.
// Always loaded eagerly: it is above the fold in the header, and on short pages the footer copy is visible
// too. Both copies use the same image URL, so the browser downloads it only once.
export default function Logo({ common }) {
  return <Image className="logo-full" src="/logo.webp" width={316} height={80} alt={common.logoAlt} loading="eager" />;
}
