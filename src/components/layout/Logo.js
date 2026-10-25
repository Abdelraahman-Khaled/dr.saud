import Image from 'next/image';

// The logo artwork (symbol, name and title), used in the header and footer in both languages.
export default function Logo({ common, preload = false }) {
  return <Image className="logo-full" src="/logo.webp" width={316} height={80} alt={common.logoAlt} preload={preload} />;
}
