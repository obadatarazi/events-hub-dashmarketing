# EVENTS HUB: SEO, GEO and social: what is built and what the owner must do outside `/events`

The site lives in `dashmarketing.us/events/`. Search engines read `robots.txt` and the main sitemap only from the domain root (the WordPress site), so a few steps cannot be done from this repo. Nothing outside `/events` was touched.

## 1. Built into the site (ships with the next deploy)
| Area | What |
| --- | --- |
| Pages | Home + 5 landing pages per language: `/exhibition-stand-design-syria/`, `/syrian-international-stands/`, `/best-exhibition-stand-companies/`, `/services/`, `/faq/` (English under `/en/…`). 14 projects per language. 40 indexable URLs. |
| Titles and descriptions | Rewritten keyword-first, Arabic and English, unique per page (`content/dict`, `content/pages`, `content/projects`). |
| Technical | `sitemap.xml` (hreflang pairs), `robots.txt` (AI crawlers allowed), `manifest.webmanifest`, canonical, hreflang `ar` / `en` / `x-default`, robots meta with `max-image-preview:large`, lazy-loaded below-fold images, one `h1` per page, footer headings fixed. |
| Structured data | `Organization` + `ProfessionalService` (Damascus, Atlanta, New Cairo, `sameAs` social links, logo), `WebSite`, `WebPage`, `BreadcrumbList`, `ItemList` of projects, `CreativeWork` per project (proposed designs marked), `Service`, `FAQPage` (home + landing pages). |
| GEO (AI answers) | `llms.txt`, `llms-full.txt`, answer-first intro on every page, visible FAQ with schema, definition sentences, consistent entity name, AI bots allowed in robots. |
| Social sharing | Every page has its own 1200×630 share card **with the EVENTS HUB logo**, plus a square logo card (WhatsApp/Telegram crops). Open Graph + Twitter card tags, `og:image:alt`, locale and alternate locale. Cards come from `npm run og` (`web/scripts/make-og.mjs`) into `assets/og/`. |
| Checks | `npm run seo-audit` after `npm run build`: sitemap URLs, one h1, canonical, hreflang, title/description length and duplicates, share images, JSON-LD parses, alt text, internal links. Last run: 40 URLs, 0 problems. |

## 2. Owner actions on the WordPress root (needed for ranking)
1. **Root `robots.txt`** (Rank Math → General Settings → Edit robots.txt): add
   ```
   Sitemap: https://dashmarketing.us/events/sitemap.xml
   User-agent: GPTBot
   Allow: /events/
   User-agent: ClaudeBot
   Allow: /events/
   User-agent: PerplexityBot
   Allow: /events/
   User-agent: Google-Extended
   Allow: /events/
   ```
   Keep the existing `Disallow: /wp-admin/` lines.
2. **Google Search Console**: add the domain property `dashmarketing.us`, then Sitemaps → submit `https://dashmarketing.us/events/sitemap.xml`. Use URL Inspection → Request indexing on the home page and the five landing pages, Arabic and English.
3. **Bing Webmaster Tools**: import from Search Console and submit the same sitemap (Bing also feeds ChatGPT search and Copilot).
4. **Link to `/events/` from the main site**: header or footer menu item (Arabic and English labels), a homepage banner, and the Dash Marketing "Services" page. The root sitemap does not mention `/events` today, and internal links from the main domain are the strongest signal you can add quickly.
5. **Profiles**: set the website field to `https://dashmarketing.us/events/` on the Facebook page, Instagram bio, LinkedIn company page and YouTube channel (these are also the `sameAs` links in the schema).
6. **Google Business Profile** for Damascus, if Google offers it for your location, with the same name, phone and category ("Exhibition stand builder" / "Trade show booth builder"). Keep name, phone and email identical to the website.
7. **Citations and backlinks**: exhibitor directories and show websites where you exhibit or build (HiTech, SYRPETRO, TEXPO, DAMPHAD, GITEX, ISS, ICT), client pages (AGT, Bluestone, Miamed, Mannai) linking to their project page, Syrian business directories, LinkedIn posts for each new project. Backlinks and time decide the final ranking.

## 3. After the deploy: test the shares
Open each, paste a project URL and one landing URL, confirm the logo card appears:
- Facebook Sharing Debugger: https://developers.facebook.com/tools/debug/ (press "Scrape Again")
- LinkedIn Post Inspector: https://www.linkedin.com/post-inspector/
- X: paste the link in a draft post (card preview shows before posting)
- WhatsApp: send the link to yourself. WhatsApp caches previews; append `?v=2` to retest
- Structured data: https://validator.schema.org/ and https://search.google.com/test/rich-results

## 4. Things to confirm or add (not invented)
- Street addresses and map coordinates for Damascus, Atlanta and New Cairo (schema has city and country only).
- Founding year, number of years in business, client logos and testimonials you can publish: they strengthen the pages for people and AI answers.
- "35+ events / 5+ countries" is shown on the site: confirm it is current.
- Arabic and English copy of the 5 new pages and the home FAQ was drafted from facts already on the site; review it before the deploy.
- Pre-existing: the home hero 3D wall asks for `photos/texpo-damascus/wide.jpg` and `reception.jpg`, which are missing from `assets/` (two 404s in the console). Add the two photos or point the code at existing ones.

## 5. Honest note on "number one"
The site now has the content, markup and sharing setup. Ranking first for "تصميم أجنحة المعارض" and "شركات تصميم أجنحة المعارض" also depends on indexing, backlinks, Google Business Profile and time. Check Search Console (Performance → Queries) after 2–4 weeks and extend the pages that get impressions.
