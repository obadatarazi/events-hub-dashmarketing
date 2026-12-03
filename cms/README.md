# EVENTS HUB CMS (PHP + JSON)

The editable version of the site. `public/` is the upload folder (goes to `public_html/events/`). Content lives in JSON files outside the code, edited in `/admin/`. The Next.js app in `web/` stays as the fallback and as the parity reference.

Owner instructions: [ADMIN-GUIDE.md](ADMIN-GUIDE.md) (English + Arabic).

## Layout
| Path | What |
| --- | --- |
| `public/index.php`, `.htaccess` | front controller, rewrite rules, caching rules |
| `public/_app/` | PHP code (`Site`, `Content`, `Store`, `Seo`, `Schema`, `Admin*`, `Tree`, `Media`, `Cards`, templates, admin views). Blocked from the web |
| `public/_seed/` | starting content, copied to the data folder on first request. Made by `web/scripts/export-content.mjs` |
| `public/admin/` | admin entry, `admin.js`, `admin.css` |
| `public/assets/` | css, js, vendor libs, photos, share cards. Photos, og and icons come from `node tools/sync.mjs` (gitignored) |
| data folder | `<parent of public_html>/<folder>-data/`, else `public/_data/` (auto-blocked). Holds site/ui/pages/projects JSON, history, cache, sessions, `admin.json` |

## Commands
```bash
sh cms/tools/dev.sh                     # http://127.0.0.1:8099/events/ (data in cms/.devdata, delete it to reseed)
node cms/tools/parity.mjs               # PHP pages vs web/out (needs the dev server and a built web/out)
node cms/tools/roundtrip-diff.mjs       # data folder vs _seed, after saving every editor unchanged
sh cms/tools/build-zip.sh               # ../events-hub-cms-deploy-<date>.zip with a fresh _app/setup.key
```

## Rules the code keeps
- Same public URLs as the static site. `/ar/...` 301s to the unprefixed path, deleted pages and projects 301 to a chosen page.
- Content is sanitised on save (b, em, br, bdi, a[href], span.script/hl/dir only). The admin sends one JSON payload; `Tree::clean` cleans it.
- Every save snapshots the old file to `history/` (keep 50 or 90 days). Restores are saves too.
- `dateModified` and sitemap `lastmod` come from the content file's modified time.
- Admin: argon2id/bcrypt, CSRF on every POST, lockout after 5 wrong passwords for 15 minutes, session cookie scoped to `/admin/`, CSP without inline JS, `noindex`.
- Changing `_app/*.php` or templates purges the page cache automatically (cache key includes a code stamp).
