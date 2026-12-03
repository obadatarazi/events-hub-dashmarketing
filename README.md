# EVENTS HUB

EVENTS HUB is the exhibitions and events studio of [Dash Marketing](https://dashmarketing.us/). This repo is the `/events` microsite: exhibition stand design, 3D visualization, fabrication, LED and AV, hospitality and hostesses, event reels, and international or custom events.

The site is a **Next.js App Router app** in `web/` that builds to a **static export**. Upload the contents of `web/out/` into Hostinger's `public_html/events` folder. The quote form opens WhatsApp; it does not send email.

The brand name on this site is **EVENTS HUB by Dash Marketing**. Use that wording everywhere. Do not use "Dash HUB" in visitor-facing copy.

## Editable version (PHP + admin)

`cms/` is a PHP version of the same site with an admin panel at `/admin/`: edit text, pages, projects, images and contact details and see the change live, with history and undo. No build or re-upload for content changes. See [cms/README.md](cms/README.md) and [cms/ADMIN-GUIDE.md](cms/ADMIN-GUIDE.md). The Next app in `web/` remains the fallback.

## Live URLs

| Language | URL |
| --- | --- |
| Arabic (default, RTL, Damascus-facing) | https://dashmarketing.us/events/ |
| English | https://dashmarketing.us/events/en/ |
| Project pages (Arabic) | `https://dashmarketing.us/events/projects/<slug>/` |
| Project pages (English) | `https://dashmarketing.us/events/en/projects/<slug>/` |

The main Dash Marketing WordPress site lives at the domain root (`https://dashmarketing.us/`). This project is only the `/events` folder. Do not change files above that folder.

## Quick start (`web/`)

```bash
cd web
npm install
npm run dev          # http://localhost:3000/events/
npm run build        # static export -> web/out/
npm run preview      # http://localhost:4173/events/ (serves out/ under /events)
npm run typecheck
npm run lint
```

`predev` and `prebuild` run `npm run sync-assets`, which copies the shared `../assets` folder into `web/public/assets` (gitignored). Keep photos and brand images in the repo-root `assets/` folder; do not edit copies under `web/public/assets`.

## Folder and file structure

```
events-hub-dashmarketing/
├── web/                      Next.js app (edit and build here)
│   ├── package.json
│   ├── next.config.ts        output: "export", basePath: "/events"
│   ├── scripts/
│   │   ├── sync-assets.mjs   copies ../assets -> public/assets
│   │   └── preview.mjs       serves out/ under /events like Hostinger
│   ├── public/               synced assets land here before build
│   ├── out/                  static export (gitignored; deploy this)
│   └── src/
│       ├── app/(ar)/…        Arabic routes (default, unprefixed)
│       ├── app/(en)/en/…     English routes
│       ├── app/(legacy)/ar/… old /ar URLs, redirect to Arabic
│       ├── components/       layout, home, project, motion, 3D wrappers
│       ├── content/          EN/AR dictionaries + typed project data
│       ├── styles/           styles.css, rtl.css
│       └── three/            booth.js, meraki3d.js (ported Three.js)
├── assets/                   Source photos and icons (synced into web/)
├── index.html, ar/, projects/, *.js, styles.css, rtl.css
│                             Pre-conversion static snapshot (legacy)
├── send.php, token.php, _boot.php, .htaccess
│                             Hostinger stubs / access rules (still useful on deploy)
├── NOTES.md                  Older working notes. Prefer this README.
└── README.md                 This file
```

## Tech stack

- **Next.js** (App Router) with `output: "export"`, `basePath: "/events"`, `trailingSlash: true`.
- **React 19** + **TypeScript**.
- **Three.js r160** (bundled): procedural booth (`src/three/booth.js`) and Meraki stand (`src/three/meraki3d.js`), mounted from React components.
- **GSAP** + **ScrollTrigger** and **Lenis 1.1.13** for motion and smooth scrolling (skipped when `prefers-reduced-motion`, or when the URL has `?still` or `?capture`).
- **Fonts (Google Fonts):**
  - English: **Poppins** (UI/headings), **Vujahday Script** for `.script`, **Roboto** for meta.
  - Arabic: **Cairo** plus Poppins/Roboto. `rtl.css` keeps Latin brand words in Poppins and Arabic glyphs in Cairo.

CSS custom properties include `--lime: #BEFA02`, `--bg: #000`, `--font`, `--script` and `--meta`.

## Brand rules

- Colours: electric lime **#BEFA02** on black (`#000`). Supporting tokens: `#7ED957`, `#E4FF3A`, amber `#FFB347`.
- Name: **EVENTS HUB** (two words, with a gap). The header logo is an inline SVG: "EVENTS" in white, a fixed gap, then "HUB" in the lime gradient. The line under the mark is "by Dash- Marketing.US".
- Voice: "we ignite brands" / "we don't just build booths." Write **EVENTS HUB by Dash Marketing**, not "Dash HUB".
- **No em dashes** in visitor-facing copy (or in this README). Use a comma, a colon, a hyphen or "to" instead.
- Favicons live under `assets/` and are synced into the export.

## Page sections

Order on both the English and Arabic home pages:

1. **Loader** and curtain, plus a custom cursor on fine pointers.
2. **Header.** Logo, nav (Build a booth, Projects, Services, Process, Contact), AR / EN switch, "Get a quote", burger under 900px.
3. **Hero (`#home`).** Full-viewport 3D booth, hotspots, headline, CTAs, "Drag to explore".
4. **Marquee.** Repeating service names on a lime strip.
5. **Intro (`#intro`).** Studio statement.
6. **Build your booth (`#configure`).** Second 3D canvas, size / accent / module controls, live summary, "Request this booth", Reset layout.
7. **Projects (`#projects`).** Scroll-pinned horizontal rail (swipe under 900px) with one card per job, plus a CTA card.
8. **Render to Reality (`#render-reality`).** Compare slider (Meraki 3D capture vs stand render).
9. **Services (`#services`).** Ten cards in a grid.
10. **Process (`#process`).** Six stages; the line fills on scroll.
11. **Stats (`#stats`).** **35+ Successful Events** and **5+ Countries**.
12. **Events (`#events`).** Hidden until real Damascus dates exist.
13. **Quote (`#quote`).** Contact copy, WhatsApp, phone, email, quote form.
14. **Footer**, floating WhatsApp button, and project **lightbox** (on project pages).

## Bilingual setup

Arabic is the default route tree. English lives under `/en`. Copy is not swapped at runtime.

| Piece | How it works |
| --- | --- |
| Routes | Arabic: `/`, `/projects/<slug>/`. English: `/en/`, `/en/projects/<slug>/` (all under basePath `/events`). Old `/ar/…` URLs redirect to the Arabic pages. |
| Copy | `src/content/dict/en.ts` and `ar.ts` for shared UI; `src/content/projects/en|ar/<slug>.ts` per job. |
| Styles | Shared `styles.css`, then `rtl.css` on Arabic layouts. |
| Fonts | Cairo on Arabic pages. `rtl.css` turns off letter-spacing and forced uppercase. |
| SEO | Per-page title, description, canonical, `hreflang` en / ar / x-default, Open Graph, BreadcrumbList. |

A native Arabic reader should still review the Arabic copy.

## The 3D booth

`booth.js` builds one procedural stand and mounts it twice: a cinematic **hero** and a **configurator**. The stand is inspired by the TEXPO - Damascus (AGT) booth: curved reception desk, backlit fascia, LED video wall, product PODs, hanging EVENTS HUB cube, amber floor edge, hall context, and procedural people. ACES tone mapping, soft shadows and `RoomEnvironment` reflections are on; high quality also uses bloom.

### Hero

- Size preset `hero`: 7 m by 4.6 m, L-shaped walls, all modules on.
- Slow cinematic orbit that pauses while the visitor drags.
- Zoom off in the hero so page scroll is not hijacked.
- Four hotspots open info cards (Escape or outside click closes).

### Configurator

Default: size **6x3**, accent **Dash lime `#BEFA02`**, Reception / LED wall / Product PODs / Hanging sign on, **Meeting area off**.

| Control | Options |
| --- | --- |
| Booth size | `3x3`, `6x3` (default), `6x6`, `island` |
| Brand accent | Lime, cyan, red, amber, violet, plus custom picker |
| Modules | `desk`, `ledwall`, `kiosks`, `sign`, `meeting` |

**Request this booth** fills the quote form and scrolls to `#quote`. Drag works on the configurator only (desk, PODs, meeting set). Layout is not persisted and is not included in the WhatsApp text.

### Fallback and quality flags

| Flag or hook | Effect |
| --- | --- |
| `?nogl` | Force the static render fallback |
| `?quality=low` or `?quality=high` | Override the quality tier |
| `?still` | Treat as reduced motion |
| `?capture` | Hide chrome for clean renders; turns off Lenis |
| `?shot3d` (Meraki page) | Fill the viewport with the 3D model for screenshots |
| `?view=…` | Lock hero or Meraki camera presets |
| `?orbit=4` | Speed up auto orbit |
| `?nobloom` | Disable bloom even on high |

## Quote form

WhatsApp only. Messages go to **+963 983 639 859** via `https://wa.me/963983639859?text=…`.

- Required in the browser: **Name**.
- Fields: name, company, email, phone, project type, booth size, exhibition / event, show dates, message.
- Configurator requests add size, accent and module list to the WhatsApp text.
- Root `send.php` / `token.php` remain 403 stubs if you still upload them; the React form does not call them.

## How to edit the site

Work in `web/`. The root `index.html` / `ar/` / `projects/` tree is a pre-conversion snapshot and is not what you deploy after this conversion.

| Change | Where |
| --- | --- |
| Home / shared UI copy (EN) | `web/src/content/dict/en.ts` |
| Home / shared UI copy (AR) | `web/src/content/dict/ar.ts` |
| Project page content | `web/src/content/projects/en|ar/<slug>.ts` |
| Project rail order | `web/src/content/projects/index.ts` |
| Styles | `web/src/styles/styles.css`, `rtl.css` |
| Booth / Meraki 3D | `web/src/three/booth.js`, `meraki3d.js` |
| Photos and icons | Repo-root `assets/` (then `npm run sync-assets` or any `dev`/`build`) |

### Adding a project

1. Add photos under `assets/photos/<project-slug>/`.
2. Add `web/src/content/projects/en/<slug>.ts` and `ar/<slug>.ts` (copy an existing job as the pattern).
3. Register both in `web/src/content/projects/index.ts` (rail order).
4. Run `npm run build` and check the new routes under `/events/projects/<slug>/` and `/events/en/projects/<slug>/`.

Captions must stay honest: only show a brand as client work if the job was delivered. No em dashes in visitor copy.

### Re-enable the Events section

The calendar stays hidden until real Damascus dates exist. When you have approved dates, restore the section in the home components / dictionary, add nav and footer links, and keep region chips wired for filtering. Do not publish sample dates.

## Local preview

**Dev (hot reload):**

```bash
cd web
npm run dev
```

Open `http://localhost:3000/events/` (Arabic) and `http://localhost:3000/events/en/` (English).

**Production-like static export:**

```bash
cd web
npm run build
npm run preview
```

Open `http://localhost:4173/events/`. `preview` serves `out/` under `/events` the same way Hostinger does.

Do not open the site as `file://`. An internet connection is still needed for Google Fonts.

### Legacy static snapshot

The root HTML/CSS/JS files can still be previewed with `python3 -m http.server 8080` from the repo root, but that tree is **not** the shipping source after the React conversion.

## Deployment

Build first, then upload **only** into `public_html/events` on Hostinger (SSH/tar or SFTP).

```bash
cd web
npm ci
npm run build
```

Deploy the contents of `web/out/` into `public_html/events`. Also keep or re-upload the root `.htaccess` (and the disabled `send.php` / `token.php` stubs if you still want those paths to 403) alongside the export; Next does not emit them into `out/`.

Rules:

- **Never** change the WordPress root or any other folder under `public_html`.
- **Never** use Hostinger's full-site deploy (or any tool that syncs or overwrites the whole domain).
- **Back up first.** Copy the live `events` folder to `~/domains/dashmarketing.us/events-backup-YYYYMMDD-HHMM` before you upload.
- After the backup, replace the contents of `public_html/events` with `web/out/` (plus `.htaccess` / PHP stubs as needed). Paths must stay under `/events/` so English and Arabic URLs keep working.
- You do not need to deploy `README.md`, `NOTES.md`, `screens/`, `web/src/`, or `node_modules`.

### Release checklist

1. `cd web && npm run typecheck && npm run lint && npm run build`.
2. `npm run preview` and smoke-check home, AR/RTL, a few project pages, Meraki 3D, configurator, lightbox, quote/WhatsApp.
3. Back up the live `events` folder.
4. Unpack / sync `web/out/` **inside** `public_html/events`, and ensure `.htaccess` is present.
5. In a private window, tick off:
   - `/events/` (Arabic) and `/events/en/`
   - `/events/#quote` and `/events/#projects`
   - Several `/events/projects/<slug>/` pages and their `/en/` twins
   - `/events/ar/` still opens the Arabic home
   - Meraki 3D drag + view buttons
   - `/events/projects/` redirect back to Projects
6. Check once on a real iPhone (Safari) and an Android phone.
7. If the site returns 500 after upload, restore the backup. Start by checking `.htaccess`.

## Testing notes

- Typecheck, lint and static export (34 pages) pass locally.
- Browser parity checks cover hero, configurator, projects rail, compare slider, Meraki 3D, AR/RTL, mobile, lightbox and hotspots.
- **Still verify on a real iPhone / Safari** before treating a deploy as final.
- Reduced-motion: `prefers-reduced-motion` or `?still` disables Lenis, auto orbit and motion flourishes.
- Force the fallback with `?nogl` when reviewing the non-WebGL path.

## Known limitations and TODO

- **Live Hostinger** may still be serving the pre-conversion static HTML until `web/out/` is uploaded.
- **Arabic copy review** should cover project pages as well as the home page.
- **Events calendar** stays hidden until real dates are approved.
- **Drag layout** is not rotated, not persisted, and not sent in the WhatsApp message.
- **Email** is off. Re-enable only with a private SMTP config outside `public_html`.
- **Unused file:** `assets/dash-hub-logo.png` is not referenced. The live logo is the header SVG.

## Contact

| | |
| --- | --- |
| Main phone and WhatsApp | +963 983 639 859 (`https://wa.me/963983639859`) |
| Email | info@dashmarketing.us |
| USA | +1 (205) 207-2222 |
| Egypt | +20 127 3333 443 |
| Offices | Damascus, Syria; Atlanta, Georgia USA; New Cairo, Egypt |
| Site | https://dashmarketing.us/ |
| Social | [Instagram](https://www.instagram.com/dashmarketing.us/), [Facebook](https://www.facebook.com/DashMarketingUS/), [LinkedIn](https://www.linkedin.com/company/dash-illinois/), [YouTube](https://www.youtube.com/channel/UCbNIHGcunWSLzsumy0XKaeA) |

## SEO, GEO and share cards

Full list and the owner's root-site steps are in [SEO-HANDOFF.md](SEO-HANDOFF.md).

- Landing pages and FAQ copy live in `web/src/content/pages/{ar,en}.ts`. Add a page by adding its id to `PAGE_IDS` in `types.ts` and both language files.
- Metadata is built in `web/src/lib/seo.ts`, JSON-LD in `web/src/lib/schema.ts`. `app/sitemap.ts`, `app/robots.ts`, `app/manifest.ts` are static.
- Share cards carry the EVENTS HUB logo. After adding a project or page, or changing a project's `seo.image`, run `npm run og` (writes `assets/og/`), then `npm run build`.
- `npm run seo-audit` (after build) checks the exported pages. Run it before every deploy.
- `web/public/llms.txt` and `llms-full.txt` describe the company for AI answer engines. Update them when projects, offices or contacts change.
