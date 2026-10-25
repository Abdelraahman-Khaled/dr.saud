import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Fragment } from 'react';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import PageHeading from '@/components/ui/PageHeading';
import { getDictionary, getLocale } from '@/lib/dictionaries';
import { pageMetadata } from '@/lib/metadata';
import { routes } from '@/lib/routes';

export async function generateMetadata() {
  const lang = await getLocale();
  const dict = await getDictionary();
  return pageMetadata({ lang, path: 'privacy/', ...dict.meta.privacy });
}

export default async function PrivacyPage() {
  const lang = await getLocale();
  const dict = await getDictionary();
  const privacy = dict.privacy;

  return (
    <>
      <Breadcrumbs lang={lang} dict={dict} title={privacy.title} />
      <PageHeading eyebrow={privacy.eyebrow} title={privacy.title} description={privacy.description} />
      <article className="container privacy-page">
        {privacy.sections.map(([heading, body]) => (
          <Fragment key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </Fragment>
        ))}
        <Link className="text-link" href={routes.contact(lang)}>
          {privacy.contactLink} <ArrowLeft size={18} />
        </Link>
      </article>
    </>
  );
}
