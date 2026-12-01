> **Superseded.** These are older working notes. The current, accurate documentation is `README.md`.

# Dash HUB: Version 2 (concept mockup)

Version 2 positions **Dash HUB as an events + exhibition stand studio**: stand design, 3D visualization, fabrication, LED & AV, branding, event promotion, international and custom events. It is a static front-end mockup (HTML/CSS/JS, no backend). **Version 1 is untouched** in `/workspace/dash-hub-mockup/`.

Brand tokens carried over from v1 / dashmarketing.us: electric lime `#BEFA02` on black, Poppins (display, uppercase), Vujahday Script (flourish), Roboto (meta), and the "we don't just …, we ignite brands" voice. WhatsApp: `https://wa.me/963983639859` (from the Dash site).

## Files

| File | What it does |
|---|---|
| `index.html` | Page structure and copy, import map for Three.js r160 + `three/addons/` from unpkg, GSAP/ScrollTrigger + Lenis from unpkg |
| `booth.js` | ES module. Procedural booth builder, `BoothScene` class (used twice: hero + configurator), loader, hotspots, configurator wiring |
| `motion.js` | Lenis smooth scroll, GSAP reveals, split-text, pinned horizontal gallery, process timeline, cursor, magnetic CTAs, curtain transitions, lightbox, Render→Reality slider, events filter, quote form + WhatsApp prefill |
| `styles.css` | All styling, responsive rules, reduced-motion rules |
| `assets/photos/<project>/*` | Project photos, one folder per project (matches `projects/` slugs) |
| `assets/render-booth.jpg` | Screenshot of the procedural booth (used for the slider and as the no-WebGL fallback) |
| `screens/` | Test screenshots + MP4 |

Open it through any static server (`python3 -m http.server`), module scripts do not run from `file://`.

## v2 feature list

1. **Immersive 3D hero** (Three.js, built in code; no model files)
   - White curved reception desk (extruded C-shape) with a split accent LED band and a curved logo band
   - Back + side walls with a fascia band, a backlit "DASH HUB" logo, and two stepped **flowing LED light lines** (custom shader, a light pulse travels along the tube)
   - **LED video wall** with a live canvas texture that cross-fades motion graphics ("WE IGNITE BRANDS") and the real Dash project photos
   - POD totems (screen, glass shelf, "Brand A/B" placeholder graphics, no third-party logos)
   - **Hanging logo cube** "DASH HUB" with cables and a glowing bottom edge, slowly rotating
   - Warm **amber floor-edge strip**, lime accent light, hall floor + aisle, ceiling lamp grid, dark neighbouring stands
   - Spot-light cones (additive "volumetric" beams) with drifting **dust particles**
   - **UnrealBloomPass** + OutputPass (ACES tone mapping), soft PCF shadows, RoomEnvironment reflections
   - **Slow cinematic orbit** (bounces between angle limits, gentle dolly/tilt) that pauses while you drag and resumes 3.5 s later; **OrbitControls** damped, limited polar/azimuth, no zoom in the hero so page scroll is never hijacked
   - **Hotspots** (Reception, LED Wall, Product PODs, Brand Lighting) projected from 3D anchors; click opens an info card (Esc / outside click closes)
   - **Loading screen** with a real progress bar (fonts, photos, first frame)
   - **Perf tiers**: `low` on touch / narrow (<820 px) / ≤4 cores / ≤2 GB → DPR 1, no MSAA, 140 vs 520 particles, 512 shadow map, **no bloom**. Override with `?quality=low|high`. Rendering pauses when the canvas is off-screen or the tab is hidden.
   - **No WebGL** → static render image (`?nogl` forces it). **prefers-reduced-motion** → no orbit, no flowing LEDs, no particles drift, no Lenis, no scroll animations; renders on demand only.

### Animated people (added after first review)
- **Procedural architectural-viz mannequins** (white/grey, charcoal outfits, lime name badge), not the three.js example GLBs: no licence/attribution questions, no extra downloads or CDN dependency, and shared geometry + materials (~14 small meshes per person). In production swap them for rigged GLB characters (Mixamo/RPM) driven by `AnimationMixer` (Idle / Walk / Sit / Talk).
- **Host** behind the reception desk: breathing, idle sway, slow head turns, a greeting wave every ~6 s. Lives in the desk module, so toggling *Reception desk* off removes the host.
- **Seated visitors** (2–3) on the meeting chairs: one speaks at a time (hand gestures, lean-in) while the others nod; a white speech bubble with bouncing lime "typing" dots follows the current speaker. Lives in the meeting module (toggle *Meeting area*).
- **Walking visitors** (1–2): loop POD fronts → aisle gap → LED wall → back, with a walk cycle (legs, arm swing, bob), smooth turning, and 2.4–3 s pauses facing a POD screen (head down, hand-to-chin) or the LED wall (head up). Stops are skipped if that module is off. Island booths loop round the corner PODs.
- **Counts**: walkers 2 on large booths (≥30 m², hero), 1 on small; seated 3 (2 on 3×3 or low tier); low tier / mobile caps walkers at 1. Reduced motion = static poses.

2. **Build your booth** configurator (second `BoothScene`, created lazily near the viewport): size 3×3 / 6×3 / 6×6 / Island (island swaps the walls for a two-sided central core and puts a POD on each corner), 5 accent swatches + custom colour picker, module toggles (reception desk, LED wall, PODs, hanging sign, meeting area) that scale in/out live. Live summary card. **"Request this booth"** carries the spec into the quote form (size select, project type, a highlighted summary) and into the WhatsApp prefill text.
3. **Project showcase**: GSAP ScrollTrigger-pinned horizontal gallery of the four TEXPO - Damascus (AGT) photos ("TEXPO - Damascus · Dash Marketing project · AGT stand · Tech & Security"), inner-image parallax, hover zoom, progress bar, keyboard-accessible **lightbox** (arrows / Esc). On ≤900 px it becomes a native swipe rail with scroll-snap.
4. **Render → Reality** slider: left = screenshot of this page's procedural booth, right = the real AGT stand. Draggable (range input, accessible), plays a short hint animation on first view. Labelled as illustrative.
5. **Services** ×8 with stroke-draw / bob animated SVG icons and a cursor-following glow.
6. **Process timeline** Brief → 3D Concept → Production → Install → Show day → Dismantle; the line fills and steps light up on scroll.
7. **Events hub** (condensed from v1): region chips, 4 sample listings (clearly marked "Sample"), custom-event CTA band.
8. **Stats** with honest `[placeholder]` tags; the only real number is "3 offices" (Damascus · Atlanta · New Cairo, from dashmarketing.us).
9. **Quote form** (client-side validation, mock submit, nothing is sent), WhatsApp floating button + inline link + "Send via WhatsApp" with a prefilled message, footer linking dashmarketing.us.
10. Motion layer: curtain **page transitions** (load + nav jumps), **custom lime-glow cursor** (fine pointers only; turns into "DRAG" over 3D canvases), **Lenis** smooth scroll, **split-text** reveals, scroll-scrubbed statement, **marquee**, magnetic buttons, header hide-on-scroll.

Test hooks (harmless in production, remove if preferred): `?capture` hides UI for clean renders, `?view=photo|front|closeup` fixes the camera, `?manual` + `window.dashBooth.tick(n)` advances frames deterministically (used to record the MP4), `?orbit=4` speeds the orbit, `window.dashMotion.flatten()` freezes scroll animations for screenshots.

## Honesty notes

- AGT (Advanced German Technology) is a listed Dash client; the stand is labelled "TEXPO - Damascus · Dash Marketing project" with "AGT stand · Tech & Security". No year, size or stats were invented.
- Cisco / Nokia / other logos only appear inside the real photos as AGT's partners; they are not presented as Dash partners. The 3D PODs use "Brand A/B" placeholders.
- Event listings are samples; stats are placeholders.

## How a production build would work

**Front end: React + react-three-fiber**
- Next.js (or Vite + React with SSR/pre-render for SEO) served at `dashmarketing.us/hub`.
- `@react-three/fiber` + `@react-three/drei` (`<OrbitControls>`, `<Environment>`, `<Html>` hotspots, `<useGLTF>`, `<PerformanceMonitor>` for adaptive DPR) + `@react-three/postprocessing` (Bloom, selective bloom on emissive layers only, which fixes the "white walls glow" trade-off of a global bloom).
- **GLB models from a real 3D designer**: booth modules exported from 3ds Max / Blender as Draco/Meshopt-compressed GLB, baked lightmaps (lighting quality way above real-time), KTX2 textures. The configurator swaps module GLBs per size; prices per module come from the API.
- GSAP ScrollTrigger + Lenis stay; components lazy-load the 3D chunk; a poster image is server-rendered for LCP.
- Real LED-wall loop as an `<video>` texture (MP4/WebM, muted, playsinline).

**Back end: Laravel API**
- `GET /api/events` (filters: region, type, date), `GET /api/events/{slug}`; `GET /api/projects` (case studies, photos, render/real pairs).
- `POST /api/quotes` → stores the request + configurator JSON (size, accent, modules), validates, rate-limits/Turnstile, emails the Dash team, and optionally pushes to their CRM / WhatsApp Business API.
- Admin (Laravel Filament / Nova, or the React dashboard from the Dash stack) to manage events, projects, services and quote statuses. Media on S3-compatible storage + CDN.

**Hosting the `/hub` path**
- Keep WordPress on `dashmarketing.us`; put **nginx / Cloudflare (Workers or a route rule)** in front as a reverse proxy: `location /hub/ { proxy_pass http://hub-app; }` and `/hub/api/` → Laravel. Same domain = shared SEO authority (see v1 NOTES for subdomain vs folder).
- Set the app's `basePath`/`assetPrefix` to `/hub`, and add `/hub` URLs to the WordPress sitemap or a separate sitemap index.

## Product-owner view: MVP vs later

**MVP (phase 1: ship the story and capture leads)**
- Hero with the 3D booth (procedural or one baked GLB), hotspots, static fallback
- Projects page with real case studies (TEXPO - Damascus first among AGT jobs) + lightbox
- Services, process, contact/quote form → Laravel `POST /quotes` + email to the team, WhatsApp CTA
- Events hub list + event detail pages managed from the admin
- Basic configurator (size + modules + colour → included in the quote request; no pricing)
- SEO basics: pre-rendered pages, OpenGraph, schema.org `Event` / `Organization`

**Later (phase 2+)**
- GLB module library by a 3D designer, saved configurations with a shareable link, PDF spec export
- Indicative price ranges per module (needs Dash's real pricing rules)
- Render → Reality pairs for every project; video case studies
- Exhibitor portal (floor plan upload, approvals, timelines), multi-language (Arabic RTL)
- Ticketing / registration for Dash-produced events, CRM integration, analytics dashboards
- Real stats once Dash provides figures (replace every `[placeholder]`)

**Open questions for Dash**: real numbers for the stats, which projects/clients can be shown, whether quotes should go to email, CRM or WhatsApp Business, and who owns content for the events hub.

## v3 changes (client review, 2026-11-17)

- Brand name is **EVENTS HUB** (by Dash Marketing) everywhere: title, meta, hero badge, footer, loader, WhatsApp text, alt text, and the 3D logo textures. `assets/render-booth.jpg` was re-rendered so the fallback and the slider also say EVENTS HUB.
- Header logo rebuilt as one flowing SVG `<text>` (EVENTS + HUB with a fixed gap), so the words can no longer touch.
- Stats strip: only "35+ Successful Events" and "5+ Countries", counters animate with a `data-suffix`.
- Events calendar is hidden: the markup sits inside an HTML comment in `index.html` (with re-enable steps). Nav and footer links removed.
- Services: 10 cards (added "Hospitality & Hostesses" and "Event Reels & Coverage"), 5 x 2 grid on wide screens.
- Arabic: `/events/ar/index.html` (lang="ar" dir="rtl"), `rtl.css`, Cairo font. `motion.js` and `booth.js` read `window.DASH_I18N` (defined inline in the Arabic page) for the WhatsApp message and the configurator summary. hreflang alternates on both pages, AR / EN switch in both headers.
- Drag to rearrange (configurator canvas only): desk, PODs and meeting set slide on the floor; limits = platform edges, walls, other items. Reset layout button. Visitors (walkers) hide once the layout is customised.
- Honeypot field no longer uses `left:-9999px` (it created a 10,000 px scroll area in RTL).
- Gallery, marquee, compare slider and lightbox keep LTR mechanics on the Arabic page (text inside stays RTL).
- Cache busting: styles.css?v=5, motion.js?v=6, booth.js?v=2, rtl.css?v=1.
