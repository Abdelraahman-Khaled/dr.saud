# Dashboard (articles & FAQ)

The site has a built-in dashboard at **`/dashboard`** for the articles ("blogs") and the FAQ. It
works the same way as the Dr. AlMunifi dashboard (`Dr-AlMunifi---Dashboard`): same pages, same
Tiptap rich text editor, same API shape — but the API and the database live inside this Next.js
app, so there is no separate backend or external database.

## What it manages

| Dashboard page | Shows on the site |
|---|---|
| **Blogs** (`/dashboard/blogs`): title, description, slugs, category, cover per language, SEO, source, related procedure, Draft/Published | Home page "Read before your visit" (3 newest), `/articles`, procedure pages ("Read also") |
| **Blog details** (`/dashboard/blog/:id`): sections with an English and an Arabic editor, section images, preview | `/ar/articles/<slug-ar>/`, `/en/articles/<slug>/` |
| **FAQ** (`/dashboard/faq`): question + rich-text answer per language, Published, *FAQ page* / *Home page*, order | `/faq` and the home page's FAQ section |
| **Users** (`/dashboard/users`): dashboard accounts (super admins only), change password | — |

Saving in the dashboard refreshes the public pages immediately (`revalidatePath`).
Start each article section with a **Heading 2**: it becomes that section's entry in the article's
"In this article" list. The procedure pages' own FAQs and texts are still in `src/content/procedures`.

## Data: SQLite + an uploads folder

Everything is stored in one folder (default `./storage`, or `DATA_DIR`):

```
storage/
  database.sqlite   articles, sections, FAQ, users, sessions
  uploads/          images uploaded from the dashboard (served at /uploads/...)
```

- Created automatically on first start. The original articles and FAQ (from `src/content/articles`
  and the dictionaries) are copied into it once, so the site looks exactly as before.
- **Backup:** dashboard sidebar → *Download backup* (a `.tar.gz` with the database and images), or
  `npm run backup` on the server (saved in `./backups`).
- **Move to another server / restore:** stop the app, extract the backup into the storage folder,
  start the app: `mkdir -p storage && tar -xzf backup-….tar.gz -C storage`.
- `storage/` and `backups/` are in `.gitignore`: they are data, not code.

## Setup

```bash
npm install                 # installs better-sqlite3 (SQLite driver, native module)
cp .env.example .env        # set ADMIN_EMAIL / ADMIN_PASSWORD for the first account
npm run build && npm start
```

The `ADMIN_EMAIL` / `ADMIN_PASSWORD` account is created on start if it doesn't exist, and is always a
**super admin**. Only super admins can add or delete accounts (dashboard → Users); when adding one
they choose its role: *Admin* (articles and FAQ) or *Super admin* (also manages accounts). Every
account can change its own password. `npm run create-admin -- email password "Name"` adds an admin
or resets a forgotten password.

### On the server (VPS / cPanel "Setup Node.js App")

- Node.js 20.9+ (required by Next.js 16). `better-sqlite3` downloads a prebuilt binary during
  `npm install`; if the server can't, it compiles it (needs `python3`, `make`, `g++`).
- Set `DATA_DIR` to a folder **outside** the app folder (e.g. `/home/<user>/dr-saud-data`) so a new
  deployment never replaces the data.
- Serve the site over HTTPS: the session cookie is `Secure` in production
  (`COOKIE_SECURE=false` only for testing over plain HTTP).
- Run one Node process for the app (SQLite is a single file on that server).

## Code map

```
src/app/dashboard/            dashboard routes (own root layout, not the site's header/footer)
src/dashboard/                dashboard UI: pages, RichTextEditor (Tiptap), axios API client
src/app/api/                  REST API used by the dashboard (same endpoints as the AlMunifi backend)
src/app/uploads/[...path]/    serves uploaded images
src/server/                   database, seed, auth, blogs/FAQ/users data access, backup
src/lib/blog-options.js       article categories and procedures shared by dashboard and site
postcss-rtlcss-site.cjs       RTL processing for the site's CSS only (the dashboard is plain Tailwind)
```

API (all under `/api`, session cookie required except `/login`):
`POST /login` · `POST /logout` · `GET|POST /blogs` · `GET|PUT|DELETE /blogs/:id` ·
`GET|POST /blogs/:id/contents` · `PUT|DELETE /blogs/:id/contents/:contentId` ·
`GET|POST /faqs` · `PUT|DELETE /faqs/:id` · `GET|POST /users` · `DELETE /users/:id` ·
`PUT /users/password` · `GET /backup`.
Form fields use the same Rails-style keys as the AlMunifi backend (`blog[title_ar]`,
`blog[blog_photos_attributes][0][photo]`, `content[content_photos_attributes][i][_destroy]`, `faq[answer_en]`, …).
