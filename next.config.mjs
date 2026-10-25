import{readdirSync}from'node:fs';
// The proxy needs to tell real public assets apart from unknown paths (see src/proxy.js).
const publicFiles=readdirSync(new URL('./public',import.meta.url)).map(f=>'/'+f);
/** @type {import('next').NextConfig} */
const nextConfig={trailingSlash:true,reactStrictMode:true,experimental:{globalNotFound:true},env:{PUBLIC_FILES:JSON.stringify([...publicFiles,'/sitemap.xml','/robots.txt'])}};
export default nextConfig;
