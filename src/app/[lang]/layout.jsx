import{notFound}from'next/navigation';
import{locales,origin,pageMetadata}from'../../site.mjs';
// Same cascade order as the original Vite bundle.
import'../../style.css';import'../../enhancements.css';import'../../article-visuals.css';import'../../content-sections.css';import'../../pages.css';import'../../responsive.css';import'../../i18n.css';
export function generateStaticParams(){return locales.map(lang=>({lang}))}
export const viewport={themeColor:'#104e64',width:'device-width',initialScale:1};
export async function generateMetadata({params}){const{lang}=await params;return{metadataBase:new URL(origin),icons:{icon:'/symbol.png'},...pageMetadata(lang,'')}}
export default async function RootLayout({children,params}){const{lang}=await params;if(!locales.includes(lang))notFound();return <html lang={lang} dir={lang==='ar'?'rtl':'ltr'}><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin=""/><link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;600;700;800&display=swap" rel="stylesheet"/></head><body>{children}</body></html>}
