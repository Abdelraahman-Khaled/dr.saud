import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ProcedureIcon from '@/components/procedures/ProcedureIcon';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import PageHeading from '@/components/ui/PageHeading';
import { getProcedures } from '@/content';
import { getDictionary, getLocale } from '@/lib/dictionaries';
import { pageMetadata } from '@/lib/metadata';
import { routes } from '@/lib/routes';

export async function generateMetadata() {
  const lang = await getLocale();
  const dict = await getDictionary();
  return pageMetadata({ lang, path: 'procedures/', ...dict.meta.procedures });
}

export default async function ProceduresPage() {
  const lang = await getLocale();
  const dict = await getDictionary();

  return (
    <>
      <Breadcrumbs lang={lang} dict={dict} title={dict.nav.procedures} />
      <PageHeading
        eyebrow={dict.proceduresIndex.eyebrow}
        title={dict.nav.procedures}
        description={dict.proceduresIndex.description}
      />
      <div className="container section index-services">
        {getProcedures(lang).map((procedure) => (
          <Link
            className={`index-service ${procedure.index === 0 ? 'primary' : ''}`}
            href={routes.procedure(lang, procedure.slug)}
            key={procedure.slug}
          >
            <ProcedureIcon type={procedure.index} />
            <div>
              <h2>{procedure.title}</h2>
              <p>{procedure.summary}</p>
              <span>
                {dict.proceduresIndex.explore} <ArrowLeft size={18} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
