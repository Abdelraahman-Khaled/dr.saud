import Link from 'next/link';
import { getDictionary, getLocale } from '@/lib/dictionaries';
import { routes } from '@/lib/routes';

export default async function NotFound() {
  const lang = await getLocale();
  const dict = await getDictionary();

  return (
    <>
      <title>{dict.meta.notFoundTitle}</title>
      <section className="container not-found">
        <span className="kicker">404</span>
        <h1>{dict.notFound.title}</h1>
        <p>{dict.notFound.text}</p>
        <Link className="btn" href={routes.home(lang)}>
          {dict.notFound.back}
        </Link>
      </section>
    </>
  );
}
