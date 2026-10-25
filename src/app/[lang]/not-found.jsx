'use client';
import{usePathname}from'next/navigation';
import App from'../../App';
export default function NotFound(){const lang=usePathname()?.split('/')[1]==='en'?'en':'ar';return <><title>{lang==='en'?'Page not found | Dr. Saud':'الصفحة غير موجودة | د. سعود'}</title><App lang={lang} path="/ar/404"/></>}
