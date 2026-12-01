# EVENTS HUB

EVENTS HUB is the exhibitions and events studio of [Dash Marketing](https://dashmarketing.us/). This folder is a static landing page for exhibition stand design, 3D visualization, fabrication, LED and AV, hospitality and hostesses, event reels, and international or custom events.

There is no build step and no package manager. The live site is plain HTML, CSS and JavaScript. The quote form opens WhatsApp; it does not send email.

The brand name on this site is **EVENTS HUB by Dash Marketing**. Use that wording everywhere. Do not use "Dash HUB" in visitor-facing copy.

## Live URLs

| Language | URL |
| --- | --- |
| English (default) | https://dashmarketing.us/events/ |
| Arabic (RTL, Damascus-facing) | https://dashmarketing.us/events/ar/ |
| Project pages (English) | https://dashmarketing.us/events/projects/texpo-damascus/ and https://dashmarketing.us/events/projects/meraki-derma-jeddah/ |
| Project pages (Arabic) | the same slugs under https://dashmarketing.us/events/ar/projects/ |

The main Dash Marketing WordPress site lives at the domain root (`https://dashmarketing.us/`). This project is only the `/events` folder. Do not change files above that folder.

## Folder and file structure

```
dash-hub-v2/
├── index.html          English page
├── ar/index.html       Arabic page (RTL). Loads shared CSS/JS from ../
├── projects/<slug>/index.html      One page per job, English (AGT, Meraki Derma Jeddah)
├── ar/projects/<slug>/index.html   The same pages in Arabic. Load shared files from ../../../
├── styles.css          Shared styles (English and Arabic)
├── rtl.css             Arabic / RTL overrides, loaded only on /events/ar/
├── motion.js           Scroll, motion, lightbox, compare slider, quote / WhatsApp
├── booth.js            Three.js ES module: procedural booth, hero + configurator, drag
├── meraki3d.js         Three.js ES module: the Meraki Derma stand as an interactive 3D model (Meraki project pages only)
├── send.php            Disabled stub (HTTP 403 JSON). Not used by the form.
├── token.php           Disabled stub (HTTP 403 JSON). Not used by the form.
├── _boot.php           CSRF / math-captcha session helper. Blocked by .htaccess.
├── .htaccess           Denies web access to _boot.php only
├── assets/
│   ├── favicon.ico, favicon-32.png, icon-192.png, apple-touch-icon.png
│   ├── meraki-logo.png         Real Meraki logo (transparent PNG), used as the texture in the 3D model
│   ├── render-booth.jpg        3D fallback image (no WebGL) and configurator fallback
│   ├── dash-hub-logo.png       Unused leftover. The header logo is an inline SVG.
│   └── photos/<project>/       One folder per project (matches projects/ slugs); short descriptive filenames
├── screens/            Local test screenshots and a short MP4. Not used by the live pages.
├── NOTES.md            Older working notes. Some facts are outdated. Prefer this README.
└── README.md           This file
```

`ar/index.html` points at `../styles.css`, `../rtl.css`, `../motion.js`, `../booth.js` and `../assets/…`, so both languages share one copy of the scripts, styles and images.

## Tech stack

- **Plain HTML, CSS and JavaScript.** No React, no bundler, no npm scripts. Open the folder through a local static server (see [Local preview](#local-preview)). Module scripts will not run from `file://`.
- **Three.js r160** (`three@0.160.0` on unpkg), loaded as an ES module through an import map in both HTML files:

  ```html
  <script type="importmap">
  {
    "imports": {
      "three": "https://unpkg.com/three@0.160.0/build/three.module.js",
      "three/addons/": "https://unpkg.com/three@0.160.0/examples/jsm/"
    }
  }
  </script>
  ```

  `booth.js` is `type="module"`. It imports `OrbitControls`, `EffectComposer`, `RenderPass`, `UnrealBloomPass`, `OutputPass` and `RoomEnvironment` from `three/addons/`. The booth is built in code. There are no GLB or other model files.
- **GSAP 3.12.5** plus the **ScrollTrigger** plugin, from unpkg, used by `motion.js` for reveals, the pinned project gallery, the process line, stat counters and the compare-slider hint.
- **Lenis 1.1.13** (CSS and JS from unpkg) for smooth scrolling. It is skipped when the visitor has `prefers-reduced-motion`, or when the URL has `?still` or `?capture`.
- **Fonts (Google Fonts):**
  - English page: **Poppins** (400 to 900) for UI and headings, **Vujahday Script** for the lime flourish class `.script`, **Roboto** (400, 500) for small meta text (`.fine` and similar).
  - Arabic page: **Cairo** (400 to 900) plus Poppins and Roboto. Vujahday Script is not loaded. `rtl.css` sets `--font` to Poppins, then Cairo (and Tajawal as a fallback) so Latin brand words stay in Poppins and Arabic glyphs use Cairo. Flourish text on the Arabic page also uses Cairo, in lime, not a script face.

CSS custom properties in `styles.css` include `--lime: #BEFA02`, `--bg: #000`, `--font`, `--script` and `--meta`.

## Brand rules

- Colours: electric lime **#BEFA02** on black (`#000`). Supporting tokens: `#7ED957`, `#E4FF3A`, amber `#FFB347`.
- Name: **EVENTS HUB** (two words, with a gap). The header logo is an inline SVG: "EVENTS" in white, a fixed `dx="26"` gap, then "HUB" in the lime gradient. The 3D wall, desk and hanging-cube textures also say EVENTS HUB. The line under the mark is "by Dash- Marketing.US".
- Voice: "we ignite brands" / "we don't just build booths." On this site, write **EVENTS HUB by Dash Marketing**, not "Dash HUB".
- **No em dashes** in visitor-facing copy (or in this README). Use a comma, a colon, a hyphen or "to" instead.
- Favicons come from Dash Marketing's site icon: `assets/favicon.ico`, `favicon-32.png`, `icon-192.png` and `apple-touch-icon.png`.

## Page sections

Order on both the English and Arabic pages:

1. **Loader** and curtain, plus a custom cursor on fine pointers.
2. **Header.** Logo, nav (Build a booth, Projects, Services, Process, Contact), AR / EN switch, "Get a quote" button, and a burger menu under 900px. There is no Events link while that section is hidden.
3. **Hero (`#home`).** Full-viewport 3D booth canvas, hotspots (Reception, LED Wall, Product PODs, Brand Lighting), headline, two CTAs, "Drag to explore" hint.
4. **Marquee.** Repeating service names on a lime strip.
5. **Intro (`#intro`).** One large statement about the studio.
6. **Build your booth (`#configure`).** Second 3D canvas, size / accent / module controls, live summary, "Request this booth", drag hint and Reset layout.
7. **Projects (`#projects`).** A scroll-pinned horizontal rail with **one link card per job** (AGT and Meraki Derma, both Built), plus a CTA card. Each card opens that job's own page under `projects/<slug>/`. On viewports 900px and under the rail becomes a swipe rail. The lightbox now lives on the project pages, not the homepage.
8. **Render to Reality (`#render-reality`).** Compare slider: left is a capture of the Meraki Derma 3D model (`assets/photos/meraki-derma-jeddah/3d-model.jpg`, labelled "3D concept"), right is the Meraki Derma stand (`assets/photos/meraki-derma-jeddah/island-stand-front.jpg`). The homepage rail order is Meraki first, then AGT.
9. **Services (`#services`).** Ten cards in a grid (five by two on wide screens).
10. **Process (`#process`).** Six stages: Brief, 3D Concept, Production, Install, Show day, Dismantle. The line fills on scroll.
11. **Stats (`#stats`).** Two real figures only: **35+ Successful Events** and **5+ Countries**. Counters animate from `data-count` and append `data-suffix`.
12. **Events (`#events`).** Markup is present but wrapped in an HTML comment, so the section is not visible. See [Re-enable the Events section](#re-enable-the-events-section).
13. **Quote (`#quote`).** Contact copy, WhatsApp link, phone and email, and the quote form.
14. **Footer.** EVENTS HUB blurb, Explore, Contact, Offices, Follow (Instagram, Facebook, LinkedIn, YouTube, dashmarketing.us).
15. **Floating WhatsApp button** and the project **lightbox**.

## Bilingual setup

The Arabic page is a second HTML file, not a runtime translation.

| Piece | How it works |
| --- | --- |
| File | `ar/index.html` at `/events/ar/`. `lang="ar"` and `dir="rtl"`. |
| Styles | Shared `styles.css?v=7`, then `rtl.css?v=2`. |
| Scripts | The same `motion.js?v=7` and `booth.js?v=2`, with `../` paths. |
| `window.DASH_I18N` | Defined in an inline script in `ar/index.html` **before** the shared scripts. `motion.js` and `booth.js` read it for the WhatsApp message, validation text, the "configured booth" carry box, and the configurator summary labels. The English page does not set this object; both scripts fall back to built-in English strings. |
| Fonts | Cairo is loaded on the Arabic page only. `rtl.css` turns off letter-spacing and forced uppercase so Arabic letters stay joined. |
| hreflang | Both pages have `hreflang="en"`, `hreflang="ar"` and `hreflang="x-default"` (x-default points at the English URL). Canonical URLs match each language. |
| Language switch | English header: `./` (EN, current) and `ar/` (AR). Arabic header: `../` (EN) and `./` (AR, current). |

`rtl.css` keeps the marquee, project gallery, compare slider and lightbox **mechanics** in left-to-right coordinates (GSAP and the range slider depend on that), and sets the text inside those widgets back to RTL. The floating WhatsApp button moves to the lower left on the Arabic page.

To edit copy:

- **English:** change the text in `index.html`. Default WhatsApp and configurator strings also live at the top of `motion.js` (`I18N`) and in `MOD_LABELS` / size labels in `booth.js`.
- **Arabic:** change the visible text in `ar/index.html`, and keep `window.DASH_I18N` in that file in sync (greeting, field labels, booth line, "please add your name", opening note, and `cfg.sizes` / `cfg.mods`).

A native Arabic reader should still review the Arabic copy, especially wording such as "تُشعل" (ignite) and "ريلز" (reels).

## The 3D booth

`booth.js` builds one procedural stand and mounts it twice: a cinematic **hero** (`#booth-gl`) and a **configurator** (`#config-gl`). The configurator scene is created only when that section is near the viewport (`IntersectionObserver` with a 900px root margin).

The stand is inspired by the TEXPO - Damascus (AGT) booth Dash Marketing produced: a white curved reception desk, backlit fascia with flowing LED lines, an LED video wall (canvas texture that cross-fades motion graphics and the real project photos), product PODs with "Brand A / Brand B" placeholder screens (no third-party logos inventing partnerships), a hanging EVENTS HUB cube, a warm amber floor-edge strip, hall floor and aisle, ceiling lamps, and dark neighbouring stands. ACES tone mapping, soft shadows and `RoomEnvironment` reflections are on. High quality also uses `UnrealBloomPass`.

Animated figures are procedural mannequins (no external character files): a host at the desk, seated visitors at the meeting set, and walking visitors on a loop. Reduced motion leaves them in a static pose.

### Hero scene

- Size preset `hero`: 7 m by 4.6 m, L-shaped walls, all modules on (including the meeting area).
- Slow cinematic orbit that bounces between angle limits. Orbit **pauses while the visitor drags** and resumes 3.5 seconds after the last interaction.
- `OrbitControls` are damped and angle-limited. **Zoom is off in the hero** so page scroll is not hijacked. Drag empty space to look around.
- Four hotspots project from 3D anchors. A click opens an info card; Escape or a click outside closes it.

### Build your booth configurator

Default state in the form: size **6x3**, accent **Dash lime `#BEFA02`**, modules Reception desk, LED wall, Product PODs and Hanging sign on, **Meeting area off**.

| Control | Options |
| --- | --- |
| Booth size | `3x3` (3 x 3 m, corner), `6x3` (6 x 3 m, corner, default), `6x6` (6 x 6 m, corner), `island` (7 x 7 m, four sides open, central core, a POD on each corner) |
| Brand accent | Lime `#BEFA02`, cyan `#18E0FF`, red `#FF3B3B`, amber `#FFB020`, violet `#A35BFF`, plus a custom colour picker |
| Modules | `desk`, `ledwall`, `kiosks`, `sign`, `meeting` (toggles scale in or out live) |

The live summary and the badge above the canvas update as the form changes. **Request this booth** dispatches a `booth:request` event. `motion.js` fills the quote form (project type, size, a highlighted summary) and scrolls to `#quote`. The WhatsApp text then includes the size, accent and module list. Dragged item positions are **not** included.

The configurator allows zoom (scroll or pinch) and rotate. Changing size or accent rebuilds the booth. A saved drag layout is reapplied after a rebuild only if the size has not changed.

### Drag to rearrange

Drag works on the **configurator canvas only**, not on the hero.

- **Draggable:** the reception desk, each product POD, and the meeting set (table, chairs and rug move as one). Mouse or finger.
- **Fixed:** the LED wall, the hanging cube, walls, lighting, and the people.
- **Constraints:** items stay on the platform, clear the walls, and cannot push through each other (the pointer walks in small steps and can slide along a blocker). On an island booth the central core is also an obstacle. A module that is toggled off cannot be dragged.
- **Reset layout** (`#cfg-reset`) is hidden until something has been moved. It puts every item back on its original spot and shows the walking visitors again.
- While a custom layout is showing, **walking visitors are hidden** (their routes would cut through the new placement). They return on reset. The host and seated visitors stay.
- During a drag, orbit controls are disabled so the booth does not spin under the pointer.

Limitations of this first version: items cannot be rotated; the layout is not saved to disk or a URL; the layout is not added to the WhatsApp message or the "configured booth" summary.

### Fallback when WebGL is off

If WebGL is missing, or the URL has **`?nogl`**, `booth.js` adds the class `no-webgl` to `<html>` and skips the 3D scenes. CSS then hides the canvases, hotspots, drag hint and configurator tip, and shows `assets/render-booth.jpg` (the `.gl-fallback` image in both stages). If that file fails to load, the `onerror` handler swaps in `assets/photos/texpo-damascus/corner-stand.jpg`.

### Quality, motion and URL flags

Quality is detected as `low` when the pointer is coarse, the viewport is under 820px, there are 4 or fewer CPU cores, or device memory is 2 GB or less. Otherwise it is `high`. Low quality uses DPR 1, no antialias, a 512px shadow map, no bloom, 60 dust particles (200 on high), one walker, and two seated visitors. Rendering pauses when the canvas is off-screen or the tab is hidden.

Useful query flags and hooks (harmless in production):

| Flag or hook | Effect |
| --- | --- |
| `?nogl` | Force the static render fallback |
| `?quality=low` or `?quality=high` | Override the quality tier |
| `?still` | Treat as reduced motion (also set when `prefers-reduced-motion` is on) |
| `?capture` | Hide chrome for clean renders; also turns off Lenis |
| `?shot3d` (Meraki page) | Fill the viewport with the 3D model for screenshots; add `&view=overview\|reception\|shelves\|led\|meeting\|top` |
| `?view=photo`, `front` or `closeup` | Lock the hero camera to a preset |
| `?orbit=4` | Speed up the auto orbit (default is 1) |
| `?nobloom` | Disable bloom even on the high tier |
| `?manual` plus `window.dashBooth.tick(n)` | Advance frames by hand (used for recordings) |
| `window.dashMotion.flatten()` | Freeze scroll animations for screenshots |

## Quote form

The form is **WhatsApp only**. There is no email submit button. `send.php` is never called.

- Required in the browser: **Name** only. Email is marked `required` in the markup but the current handler does not validate it. If the name is empty, the page shows "Please add your name first." (Arabic: "يرجى كتابة اسمك أولاً.") and does not open WhatsApp.
- **Honeypot:** a visually hidden `<input name="website">` (clipped, not off-canvas, so it does not create a huge RTL scroll area). The current client-side handler does not inspect this field, because nothing is posted to a server.
- Fields: name, company, email, phone, project type, booth size, exhibition / event, show dates, and a free-text message. "Request this booth" can pre-fill size and show a summary box (`#cfg-carry`).
- The visible button is `#q-wa`, "Send via WhatsApp". Form `submit` and a click on that button both run `sendToWa` in `motion.js`.

### WhatsApp message

Messages go to **+963 983 639 859** via `https://wa.me/963983639859?text=…`.

The text is built in `waText()`:

1. Greeting: "Hi EVENTS HUB, I'd like a quote." (Arabic greeting from `DASH_I18N.hi`).
2. Any filled fields among name, company, email, phone, type, event, dates, each on its own line, with labels from `I18N.fields`.
3. If a booth was requested from the configurator: size, accent colour and module list. Otherwise, if a size was chosen in the form, a short "Booth size" line. **Dragged positions are not included.**
4. The free-text message, if any.

`window.open(…, "_blank", "noopener")` opens the chat. The status line reads "Opening WhatsApp with your details…".

The same number is used for the floating button, the inline "Chat on WhatsApp" link, and the footer WhatsApp link (those three open a bare chat, without the prefilled form text, unless the visitor uses the form button).

### Disabled PHP stubs

| File | What it does now |
| --- | --- |
| `send.php` | Always returns HTTP 403 and `{"ok":false,"message":"Disabled"}`. Comment in the file: email sending is switched off; the form goes to WhatsApp. |
| `token.php` | Same 403 stub as `send.php`. |
| `_boot.php` | Session helper for a CSRF token and a small math captcha (cookie name `dashhub_sid`, path `/events/`). It is **not** linked from the pages. `.htaccess` has `<Files "_boot.php"> Require all denied </Files>`, so it cannot be fetched over HTTP. |
| `styles.css` | Still contains unused `.captcha-row` rules from when the captcha was on the form. Safe to leave or delete later. |

### Re-enabling email later

This is not wired up. If email is turned back on later:

1. Keep mailbox credentials **out of this public folder**. Put a private PHP config file outside `public_html` (for example next to the domain, not in `/events`).
2. Hostinger mailbox SMTP is `smtp.hostinger.com` on port **465** (SMTPS). Plain `mail()` through the host sendmail path has already been found not to work from this account, so use SMTP, not `mail()`.
3. Restore `send.php` and `token.php` to read that private config, send the quote, and rotate a CSRF token. `_boot.php` can stay the session helper; keep it denied from direct web access.
4. Put a captcha and a hidden CSRF field back on the form, and change the front end so the form can POST to `send.php` (WhatsApp can stay as a second path).
5. You will need the password for the `info@dashmarketing.us` mailbox. Do not commit that password into this repo or into any file under `public_html`.

## How to edit the site

Make the same content change in **both** `index.html` and `ar/index.html` unless it is language-specific. After you change `styles.css`, `rtl.css`, `motion.js` or `booth.js`, bump the cache-busting query strings (below).

### Cache busting

Both homepages and all four project pages currently load:

| File | Query |
| --- | --- |
| `styles.css` | `?v=7` |
| `rtl.css` | `?v=2` (Arabic pages only) |
| `motion.js` | `?v=7` |
| `booth.js` | `?v=2` |

When you change one of those files, raise its `?v=` number in **every** HTML file: `index.html`, `ar/index.html` and each page under `projects/` and `ar/projects/` (`rtl.css` only in the Arabic files; `booth.js` only on the two homepages). If you skip this, visitors and the CDN can keep an old cached copy.

### Stats

In the `#stats` section, edit each `.stat` block so the visible text, `data-count` and `data-suffix` stay together. Example:

```html
<div class="stat"><b dir="ltr" data-count="35" data-suffix="+">35+</b><span>Successful Events</span></div>
```

`motion.js` animates from 0 to `data-count` and then appends `data-suffix`. Update the Arabic labels in `ar/index.html` too. Add or remove a `.stat` div if the number of figures changes.

### Services

The ten cards are `<article class="svc">` items inside `.svc-grid` in the `#services` section. To add, remove or rewrite a service, edit those articles (heading, paragraph, and the inline SVG icon if you want a new mark) in both language files. Current English cards:

1. Exhibition stand design
2. 3D visualization
3. Fabrication & build
4. LED & AV
5. Branding & graphics
6. Event marketing & promotion
7. International events
8. Custom / private events
9. Hospitality & Hostesses
10. Event Reels & Coverage

If you change the service names, consider updating the hero marquee as well.

### Re-enable the Events section

The calendar is hidden until real Damascus dates exist. The English file has the exact steps in the comment:

```
EVENTS CALENDAR: HIDDEN until real Damascus dates exist.
To re-enable: remove this comment wrapper, replace the template card with real Damascus dates,
and add <a href="#events">Events</a> back to the nav and footer.
```

Do this in `index.html`:

1. Remove the `<!--` just above `<section class="section events" id="events">` and the closing `-->` after that section, so the section is real markup again.
2. Replace the single template card (`DD` / `Mon YYYY` / "Event name") with real events. Each `<article class="ev">` needs a `data-region` of `mena`, `europe`, `americas` or `asia` so the region chips in `motion.js` still filter correctly.
3. Add `<a href="#events">Events</a>` to the header nav, the burger panel, and the footer Explore column.

In `ar/index.html` the comment says: copy the English block from `../index.html`, translate it, and add the nav link back. Do not publish sample or invented dates.

Region filter code in `motion.js` is already written and will work once the section is visible.

### Project pages and adding the next job

Every job has its own page, in both languages, and one teaser card on each homepage rail. There is no separate showcase index.

- **Built** work (TEXPO - Damascus / AGT) is labelled "Accomplished" and uses: TEXPO - Damascus, Dash Marketing project, AGT stand, Tech & Security. No year, size or invented stats.
- **Meraki Derma (Jeddah)** is a finished Dash project, labelled "Built". Its images are 3D renders and a plan sheet, so captions say "3D render" / "Design drawing" rather than implying site photos. Only the seven materials visible in the renders are listed. Swap in real photos when available.
- Photos `texpo-damascus/wide.jpg`, `texpo-damascus/reception.jpg` and `texpo-damascus/kiosks.jpg` must keep their names: `booth.js` uses them on the 3D LED wall.
- Project pages do **not** include the loader or `booth.js`. The Meraki pages alone also load `meraki3d.js` (with the Three.js import map) for the "Walk around it in 3D" section. They load GSAP, ScrollTrigger, Lenis and `motion.js` only. `motion.js` guards every block (rail, timeline, lightbox, quote form), so a page without those just skips them.
- Quote buttons link to the homepage `#quote`. `motion.js` re-scrolls to the hash after the loader and pinned gallery settle, so `/events/#quote` and `/events/#projects` land correctly.
- The AR / EN switch on a project page goes to the same project in the other language.
- Each page has its own title, description, canonical, `hreflang` en / ar / x-default, Open Graph and Twitter tags (absolute image URL), and a BreadcrumbList. There is no sitemap file: discovery is the homepage links. A sitemap under `/events/` would not be read unless the WordPress root `robots.txt` pointed at it, and that file stays untouched.

**The Meraki 3D model** (`meraki3d.js`) is built in code from the stand's plan: 10.00 m x 7.00 m island, 4.00 m high, raised white floor with LED edge, curved canopy, wooden slats, five backlit product shelves, 4 x 2 m LED wall, curved reception desk, lounge and glass meeting room. The shelves hold bottles, jars, droppers and tubes matched to each line (Expel, Trichos, Lantern, Timeline, Helios); packaging colours are brand-colour approximations because the brand site gives none. The page also lists the five lines and their products (names and concerns as stated on merakiderma-ksa.com, no efficacy claims repeated, no product photos copied). It mounts on `#p3d`, pauses when off-screen, falls back to the front render without WebGL (or with `?nogl`), and offers six camera views (`data-view`). To regenerate the slider image after editing the model, run a local server and capture `projects/meraki-derma-jeddah/?shot3d&still` (add `&view=reception` etc. for other angles) at 1600 x 900, then save it as `assets/photos/meraki-derma-jeddah/3d-model.jpg`. Update the camera in `VIEWS.overview` if the framing changes.

To add a job:

1. Add photos under `assets/photos/<project-slug>/` with descriptive filenames (what, who, size, place, view).
2. Copy `projects/texpo-damascus/` to `projects/<slug>/` and `ar/projects/texpo-damascus/` to `ar/projects/<slug>/`.
3. In both copies set the `<title>`, description, canonical, `hreflang`, Open Graph image (absolute URL plus width and height), breadcrumb JSON-LD, the language-switch href, copy and gallery. Each `<img>` needs real `width` and `height`; only the first image is `loading="eager"`. Lightbox indices (`data-lightbox`) run 0, 1, 2 with no gaps. Label images honestly (render vs photo). No em dashes in visitor copy.
4. Add one `<a class="h-card h-card--wide h-card--link">` teaser in both homepage rails (use the existing two as the pattern) and a "More work" link on the other project pages.
5. Bump the CSS/JS query strings if those files changed.

Captions must stay honest: AGT is a listed Dash client, and partner logos that appear inside a photo are AGT's partners, not Dash's. Only show a brand as client work if the job was delivered.

## Local preview

From this folder:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/` for English and `http://localhost:8080/ar/` for Arabic. Any other static server is fine. ES modules, the import map and Google Fonts need HTTP(S), not `file://`.

An internet connection is required for Three.js, GSAP, Lenis and the fonts (all loaded from unpkg or Google Fonts).

## Deployment

Upload **only** into the site's `public_html/events` folder on Hostinger, by SSH and tar or by SFTP.

Rules:

- **Never** change the WordPress root or any other folder under `public_html`. Other sites share the hosting account.
- **Never** use Hostinger's full-site deploy (or any tool that syncs or overwrites the whole domain).
- **Back up first.** Copy the live `events` folder to `~/domains/dashmarketing.us/events-backup-YYYYMMDD-HHMM` (use the date and time of the backup) before you upload.
- After the backup, replace the contents of `public_html/events` with this project (or a subset of it). Keep the same relative paths so `/events/ar/` still finds `../styles.css` and `../assets/`.
- You do not need to deploy `README.md`, `NOTES.md`, `screens/` or any `shots*` screenshot folders for the site to work. This README is documentation for the team, not a public page.
- After CSS or JS changes, confirm the `?v=` numbers were bumped in **every** HTML file (homepages and all project pages) before you upload. Current: `styles.css?v=9`, `rtl.css?v=2`, `motion.js?v=7`, `booth.js?v=2`, `meraki3d.js?v=1`.

A typical safe pattern is: back up the live folder, pack the project as a tar or zip, unpack it inside `public_html/events`, and leave everything above that directory untouched.

### Release checklist (this release: project pages, Meraki Derma 3D)

1. Build the upload package (the zip next to this folder, `events-hub-deploy-YYYY-MM-DD.zip`). It already leaves out `README.md`, `NOTES.md`, `screens/`, `.DS_Store` and `.htaccess.optional`.
2. Back up the live `events` folder (see above).
3. Unpack the zip **inside** `public_html/events`. New in this release: `projects/`, `ar/projects/`, `meraki3d.js`, `assets/meraki-logo.png`, the Meraki Derma photos under `assets/photos/meraki-derma-jeddah/`, the 3D capture, and blank `index.html` files in `assets/` and `assets/photos/` (they stop directory listings). Changed: both homepages, `styles.css`, `rtl.css`, `motion.js`, `.htaccess`.
4. Open each URL below in a private window, in English and Arabic, and tick it off:
   - `/events/` and `/events/ar/`: loader finishes, rail shows Meraki first then AGT, the Render to Reality slider shows the 3D model and the Meraki render.
   - `/events/#quote` and `/events/#projects`: land on the section (not the top).
   - `/events/projects/meraki-derma-jeddah/` and `/events/projects/texpo-damascus/` (and the same under `/events/ar/`): gallery opens in the lightbox, the AR / EN switch stays on the same project, "Get a quote" lands on the quote form.
   - On the Meraki page: drag the 3D model and press each view button.
   - `/events/projects/` and `/events/ar/projects/` bounce back to the Projects section.
5. Do it once on a real iPhone (Safari) and an Android phone. See Testing notes.
6. If the site shows a 500 error after upload, restore the backup. The most likely cause is `.htaccess`; the version in this release only uses `Files`, `FilesMatch` and `Require`, the same kind of directives the old file used.
7. Optional speed and security headers (gzip, caching, `nosniff`) are in `.htaccess.optional`. They are **not** active because some hosts reject them inside a folder. Enable them only if the host allows it.

## Testing notes

- Developed and checked in **headless Chrome** (desktop and a 390 px mobile viewport), including the 3D booth, drag, language switch, and the WhatsApp prefill. Before release, an automated pass (Chrome DevTools Protocol) covered both homepages and all four project pages: loader, rail order, hash links, slider, lightbox, 3D views, language switch, no console errors, no failed requests, no sideways scroll at 390 px.
- **Not yet verified on a real iPhone or in Safari.** Please check both languages on an iOS device: header overlap, the AR / EN switch, booth rotate and zoom, drag with a finger, and the WhatsApp hand-off.
- Reduced-motion: `prefers-reduced-motion` (or `?still`) disables Lenis, auto orbit, flowing LED travel and people animation, and short-circuits CSS animation. The static 3D frame (or the `?nogl` image) still shows.
- Force the fallback with `https://dashmarketing.us/events/?nogl` if you need to review the non-WebGL path.

## Known limitations and TODO

- **Portfolio.** Built jobs include TEXPO - Damascus (AGT), Meraki Derma, ICT, ISS, GITEX, DAMPHAD. More projects need photos, dates and cities from the team.
- **Meraki Derma images** are renders, not site photos. Confirm Meraki Derma is happy to be shown publicly, and note the lead render contains a hall sign ("H4.B32") and a plan sheet with unreadable text on the LED wall, both artefacts of the render.
- **Arabic copy review** also covers the project pages ("منفَّذ", "مقترح", the seven material lines).
- **Events calendar.** Hidden until real upcoming Damascus (or other) dates are approved. Do not put sample dates live.
- **Arabic copy review.** A native reader should check the translation.
- **Drag layout** is not rotated, not persisted, and not sent in the WhatsApp message.
- **Email** is off. `send.php` and `token.php` are 403 stubs. Re-enable only with a private SMTP config outside `public_html`.
- **Honeypot** is in the markup but is not checked in JavaScript, because the form never posts to the server.
- **Unused file:** `assets/dash-hub-logo.png` is not referenced. The live logo is the header SVG.
- Third-party libraries and fonts depend on unpkg and Google Fonts being reachable.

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
