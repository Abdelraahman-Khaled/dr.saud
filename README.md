# Dr. Saud Al-Zahrani — website

Bilingual (Arabic / English) website for Dr. Saud Al-Zahrani, built with Next.js 16 (App Router).
Arabic is the default language and the stylesheets are authored right-to-left.

## Scripts

```bash
npm run dev     # development server on http://localhost:3000
npm run build   # production build (all pages are pre-rendered)
npm start       # serve the production build
npm run lint    # ESLint (eslint-config-next)
```

The site needs a Node.js host (for example Vercel): `src/proxy.js` redirects `/` to `/ar/` or `/en/`
based on the visitor's saved choice or browser language.

## Project structure

```
src/
  app/
    [lang]/                 every page lives under /ar/... and /en/...
      layout.js             root layout: <html lang dir>, font, site chrome
      page.js               home
      about/ procedures/ articles/ faq/ contact/ privacy/
      [slug]/               procedure pages, e.g. /ar/hernia-repair/
      articles/[slug]/      article pages
      not-found.js          localized 404
    global-not-found.js     404 for URLs outside /ar and /en
    sitemap.js, robots.js
    globals.css             Tailwind + the site stylesheets, in cascade order
  components/
    layout/                 header, footer, logo, language switcher, floating WhatsApp button
    home/                   home page sections
    articles/ procedures/   shared article and procedure pieces
    ui/                     buttons, breadcrumbs, scroll reveal, photo, rich text
  content/                  procedures and articles, one file per language
  dictionaries/             interface text: ar.json and en.json (same keys)
  lib/                      i18n helpers, routes, metadata, WhatsApp links
  styles/                   site CSS (RTL); postcss-rtlcss generates the LTR rules
  proxy.js                  locale redirect for URLs without /ar or /en
```

## Editing content

- **Interface text** (headings, buttons, FAQ, page copy): `src/dictionaries/ar.json` and `en.json`.
  Strings may use `<br/>`, `<br desktop/>` (line break on desktop only), `<em>…</em>` and `<b>…</b>`.
- **Procedures and articles**: `src/content/procedures/{ar,en}.js` and `src/content/articles/{ar,en}.js`.
  Entries are in the same order in both languages; their URL slugs are listed in `src/content/index.js`.
- **Phone number / WhatsApp**: `src/lib/whatsapp.js`. **Site URL** (canonical links, sitemap): `src/lib/metadata.js`.

## Right-to-left and left-to-right

All CSS is written for Arabic (RTL). At build time `postcss-rtlcss` keeps those rules under
`html[dir="rtl"]` and generates mirrored copies under `html[dir="ltr"]` for English, so styles only need
to be written once. Directional icons (arrows, chevrons) are flipped for English in `src/styles/ui.css`.
