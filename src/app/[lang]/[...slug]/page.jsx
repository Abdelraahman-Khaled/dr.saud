import{notFound}from'next/navigation';
import App from'../../../App';
import{locales,pages,pageMetadata}from'../../../site.mjs';
export function generateStaticParams(){return locales.flatMap(lang=>pages.filter(([s])=>s).map(([s])=>({lang,slug:s.split('/')})))}
export async function generateMetadata({params}){const{lang,slug}=await params;return pageMetadata(lang,slug.join('/'))}
export default async function Page({params}){const{lang,slug}=await params;const s=slug.join('/');if(!pages.some(([p])=>p===s))notFound();return <App lang={lang} path={'/ar/'+s}/>}
