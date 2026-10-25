import App from'../App';
import'../style.css';import'../enhancements.css';import'../article-visuals.css';import'../content-sections.css';import'../pages.css';import'../responsive.css';import'../i18n.css';
// Shown for URLs outside /ar and /en that the proxy doesn't redirect (e.g. stray files like /favicon.ico).
export const metadata={title:'الصفحة غير موجودة | د. سعود',robots:{index:false}};
export default function GlobalNotFound(){return <html lang="ar" dir="rtl"><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin=""/><link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;600;700;800&display=swap" rel="stylesheet"/></head><body><App lang="ar" path="/ar/404"/></body></html>}
