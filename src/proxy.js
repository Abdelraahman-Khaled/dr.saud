import{NextResponse}from'next/server';
const locales=['ar','en'];
const publicFiles=new Set(JSON.parse(process.env.PUBLIC_FILES||'[]'));
// Pick ar/en from the saved choice, then the browser's Accept-Language (by q-value), defaulting to Arabic.
function preferred(req){const saved=req.cookies.get('NEXT_LOCALE')?.value;if(locales.includes(saved))return saved;const langs=(req.headers.get('accept-language')||'').split(',').map(part=>{const[tag,q]=part.trim().split(';q=');return{lang:tag.toLowerCase().split('-')[0],q:q?parseFloat(q):1}}).filter(x=>locales.includes(x.lang)).sort((a,b)=>b.q-a.q);return langs[0]?.lang||'ar'}
export function proxy(req){const{pathname}=req.nextUrl;if(locales.some(l=>pathname===('/'+l)||pathname.startsWith('/'+l+'/')))return;if(pathname.startsWith('/_next/')||publicFiles.has(pathname))return;const url=req.nextUrl.clone();
// Unknown files (e.g. /favicon.ico) get the localized 404 instead of being treated as a language segment.
if(/\.[^/]+$/.test(pathname)){url.pathname='/ar'+pathname;return NextResponse.rewrite(url)}
url.pathname='/'+preferred(req)+pathname;return NextResponse.redirect(url,307)}
