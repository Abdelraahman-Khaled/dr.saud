import{procedures,servicePaths,articlePaths}from'./procedures.mjs';
import{procedures as proceduresEn}from'./procedures.en.mjs';
import{articles}from'./articles.mjs';
import{articles as articlesEn}from'./articles.en.mjs';
export const origin='https://dr-saud-surgery-riyadh.mohamed-refa-8835.chatgpt.site';
export const locales=['ar','en'];
// Every page, keyed by its slug under /{lang}/ ('' is the home page), with per-locale title and description.
const fixed=[
['',{ar:['د. سعود | علاج الفتوق وإعادة بناء جدار البطن في الرياض','تعرف على د. سعود وإجراءات الجراحة العامة وإعادة بناء جدار البطن بالرياض.'],en:['Dr. Saud | Hernia Treatment & Abdominal Wall Reconstruction in Riyadh','Meet Dr. Saud and learn about general surgery and abdominal wall reconstruction procedures in Riyadh.']}],
['about',{ar:['عن د. سعود الزهراني','تعرف على خبرة د. سعود ومجالات الرعاية ومكان الممارسة في الرياض.'],en:['About Dr. Saud Al-Zahrani','Learn about Dr. Saud’s experience, areas of care and place of practice in Riyadh.']}],
['procedures',{ar:['العمليات والإجراءات','تصفح الإجراءات الخمسة والتقييم والتحضير والمخاطر والتعافي.'],en:['Procedures','Browse the five procedures, with their assessment, preparation, risks and recovery.']}],
['articles',{ar:['المقالات التوعوية','مقالات عن الفتوق وجدار البطن والاستعداد والتعافي.'],en:['Educational Articles','Articles about hernias, the abdominal wall, preparation and recovery.']}],
['faq',{ar:['الأسئلة الشائعة','إجابات عن الاستشارة والمواعيد والتحضير للزيارة.'],en:['Frequently Asked Questions','Answers about the consultation, appointments and preparing for your visit.']}],
['contact',{ar:['التواصل والمواعيد','تواصل عبر واتساب للاستفسار عن الموعد في مستشفى الحمادي النزهة.'],en:['Contact & Appointments','Contact us on WhatsApp to ask about an appointment at Al Hammadi Hospital – Al Nuzha.']}],
['privacy',{ar:['الخصوصية والتواصل','معلومات التصفح والروابط الخارجية ووسائل التواصل.'],en:['Privacy & Contact','Information about browsing, external links and contact channels.']}]];
const slug=p=>p.replace(/^\/ar\//,'').replace(/\/$/,'');
export const pages=[...fixed,
...servicePaths.map((p,i)=>[slug(p),{ar:[procedures[i].title+' | د. سعود',procedures[i].summary],en:[proceduresEn[i].title+' | Dr. Saud',proceduresEn[i].summary]}]),
...articlePaths.map((p,i)=>[slug(p),{ar:[articles[i].title,articles[i].summary],en:[articlesEn[i].title,articlesEn[i].summary]}])];
export const pageUrl=(lang,s)=>'/'+lang+'/'+(s?s+'/':'');
export function pageMetadata(lang,s){const page=pages.find(p=>p[0]===s);if(!page)return{};const[title,description]=page[1][lang];const url=pageUrl(lang,s);return{title,description,alternates:{canonical:url,languages:{ar:pageUrl('ar',s),en:pageUrl('en',s),'x-default':pageUrl('ar',s)}},openGraph:{title,description,url,type:'website',locale:lang==='ar'?'ar_SA':'en_US'}}}
