// The stylesheets are written for RTL (Arabic). postcss-rtlcss keeps them as they are under
// html[dir="rtl"] and generates the mirrored rules under html[dir="ltr"] (English).
// Tailwind's own optimizer is off so values like `circle at top left` reach rtlcss unchanged;
// Next.js still minifies the final CSS.
// The dashboard's CSS is left out of the RTL processing (see postcss-rtlcss-site.cjs).
import path from 'node:path';

const config = {
  plugins: {
    '@tailwindcss/postcss': { optimize: false },
    // Absolute path: the build loads plugins by name and would not find a relative one.
    [path.join(process.cwd(), 'postcss-rtlcss-site.cjs')]: {
      source: 'rtl',
      safeBothPrefix: true,
      ltrPrefix: 'html[dir="ltr"]',
      rtlPrefix: 'html[dir="rtl"]',
      bothPrefix: 'html[dir]',
    },
  },
};

export default config;
