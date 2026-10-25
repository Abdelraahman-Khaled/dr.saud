import App from'../../App';
import{pageMetadata}from'../../site.mjs';
export async function generateMetadata({params}){const{lang}=await params;return pageMetadata(lang,'')}
export default async function Home({params}){const{lang}=await params;return <App lang={lang} path="/ar"/>}
