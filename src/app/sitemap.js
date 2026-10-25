import{locales,origin,pages,pageUrl}from'../site.mjs';
export default function sitemap(){return pages.flatMap(([s])=>locales.map(lang=>({url:origin+pageUrl(lang,s),alternates:{languages:Object.fromEntries(locales.map(l=>[l,origin+pageUrl(l,s)]))}})))}
