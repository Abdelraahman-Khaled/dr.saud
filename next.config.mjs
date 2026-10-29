import { readdirSync } from 'node:fs';

// The proxy needs to tell real public files apart from unknown paths (see src/proxy.js).
const publicFiles = readdirSync(new URL('./public', import.meta.url)).map((file) => `/${file}`);

/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: true,
  reactStrictMode: true,
  // SQLite driver (native module) used by the dashboard's database; loaded by Node, not bundled.
  serverExternalPackages: ['better-sqlite3'],
  // Lets the dev server be opened at http://127.0.0.1:3000 as well as http://localhost:3000.
  allowedDevOrigins: ['127.0.0.1'],
  images: {
    qualities: [75, 90],
  },
  experimental: {
    globalNotFound: true,
  },
  env: {
    PUBLIC_FILES: JSON.stringify([...publicFiles, '/sitemap.xml', '/robots.txt']),
  },
};

export default nextConfig;
