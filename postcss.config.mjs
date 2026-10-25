// The stylesheets are written for RTL (Arabic). postcss-rtlcss keeps them as they are under
// html[dir="rtl"] and generates the mirrored rules under html[dir="ltr"] (English).
// Tailwind's own optimizer is off so values like `circle at top left` reach rtlcss unchanged;
// Next.js still minifies the final CSS.
const config = {
  plugins: {
    '@tailwindcss/postcss': { optimize: false },
    'postcss-rtlcss': {
      source: 'rtl',
      safeBothPrefix: true,
      ltrPrefix: 'html[dir="ltr"]',
      rtlPrefix: 'html[dir="rtl"]',
      bothPrefix: 'html[dir]',
    },
  },
};

export default config;
