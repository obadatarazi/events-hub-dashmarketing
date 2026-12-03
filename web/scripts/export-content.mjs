// Seeds the PHP site (cms/) with today's content as JSON, so nothing is retyped.
// Reads the typed content files in web/src/content and writes cms/public/_seed/*.json.
// Run: node scripts/export-content.mjs   (Node 22.18+, type-stripping imports like make-og.mjs)
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const content = join(here, "..", "src", "content");
const seed = join(here, "..", "..", "cms", "public", "_seed");
rmSync(seed, { recursive: true, force: true });
mkdirSync(join(seed, "pages"), { recursive: true });
mkdirSync(join(seed, "projects"), { recursive: true });

const imp = async (p) => (await import(pathToFileURL(p).href));
const write = (rel, data) => writeFileSync(join(seed, rel), JSON.stringify(data, null, 2) + "\n");

// ---- site.json: contact details, brand and schema facts (the single source for header, footer, WhatsApp, JSON-LD)
const s = await imp(join(content, "site.ts"));
const en = (await imp(join(content, "dict", "en.ts"))).default;
const pub = join(here, "..", "public");
const llmsSmall = readFileSync(join(pub, "llms.txt"), "utf8");
const llmsIntro = llmsSmall.slice(llmsSmall.indexOf("\n", 0) + 1, llmsSmall.indexOf("## Key pages (English)")).trim();
const llmsFull = readFileSync(join(pub, "llms-full.txt"), "utf8").trim().replaceAll("https://dashmarketing.us/events", "{{site}}");
const ar = (await imp(join(content, "dict", "ar.ts"))).default;
write("site.json", {
  origin: s.SITE_ORIGIN,
  base_path: "/events",
  brand: { name: s.SITE_NAME, name_ar: s.SITE_NAME_AR, short: "EVENTS HUB" },
  contact: {
    whatsapp_number: s.WA_NUMBER,
    phone: { href: s.PHONE.href, label: s.PHONE.label },
    email: s.EMAIL,
    phones_extra: s.PHONES_EXTRA,
  },
  social: s.SOCIAL,
  offices: { en: en.footer.offices, ar: ar.footer.offices },
  schema: {
    areas_served: ["Syria", "United Arab Emirates", "Saudi Arabia", "Egypt", "South Africa", "Malaysia"],
    services: ["Exhibition stand design", "3D visualization", "Exhibition stand fabrication and build", "LED and AV", "Branding and graphics", "Event marketing and promotion", "International events", "Custom and private events", "Hospitality and hostesses", "Event reels and coverage"],
    description: "EVENTS HUB is the exhibitions and events studio of Dash Marketing. It designs and builds exhibition stands for Syrian and international shows from Damascus, with 3D visualization, fabrication, LED and AV, hospitality and event coverage.",
    slogan: "We’re your partners in success.",
    alternate_names: ["EVENTS HUB", s.SITE_NAME_AR, "Dash Marketing Events"],
    knows_about: ["Exhibition stand design", "Exhibition stand construction", "3D visualization", "LED and AV for exhibitions", "Event production", "Exhibitions in Syria"],
    locations: [
      { locality: "Damascus", country: "SY" },
      { locality: "Atlanta, Georgia", country: "US" },
      { locality: "New Cairo", country: "EG" },
    ],
    address: { locality: "Damascus", country: "SY" },
    catalog_name: "Exhibition stand design and build services",
    parent: { id: `${s.SITE_ORIGIN}/#person`, name: "Dash Marketing", url: `${s.SITE_ORIGIN}/` },
    last_modified: s.LAST_MODIFIED,
  },
  llms: { intro: llmsIntro, full: llmsFull },
  assets: { og_width: s.OG_SIZE.width, og_height: s.OG_SIZE.height, logo_square: s.OG_SQUARE, logo_wide: s.LOGO },
});

// ---- ui.json: every string of the home page, header, footer, forms (the dict)
const pagesEn = (await imp(join(content, "pages", "en.ts"))).default;
const pagesAr = (await imp(join(content, "pages", "ar.ts"))).default;
const { crumbsLabel: _c1, pages: _p1, pageTitles: _t1, ...pagesUiEn } = pagesEn;
const { crumbsLabel: _c2, pages: _p2, pageTitles: _t2, ...pagesUiAr } = pagesAr;
const notFound = {
  en: { title: "Page not found | EVENTS HUB", eyebrow: "Error 404", heading: "This page does not exist", text: "The link may be old or mistyped. Start from the homepage or pick one of our guides below.", home: "Back to the homepage" },
  ar: { title: "الصفحة غير موجودة | EVENTS HUB", eyebrow: "خطأ 404", heading: "هذه الصفحة غير موجودة", text: "قد يكون الرابط قديماً أو مكتوباً بشكل خاطئ. ابدأ من الصفحة الرئيسية أو اختر أحد أدلتنا أدناه.", home: "العودة إلى الصفحة الرئيسية" },
};
write("ui.json", {
  en: { ...en, pagesUi: { crumbsLabel: pagesEn.crumbsLabel, ...pagesUiEn }, notFound: notFound.en },
  ar: { ...ar, pagesUi: { crumbsLabel: pagesAr.crumbsLabel, ...pagesUiAr }, notFound: notFound.ar },
});

// ---- pages/<id>.json: landing pages
const ids = Object.keys(pagesEn.pages);
ids.forEach((id, i) => {
  write(`pages/${id}.json`, {
    id,
    order: i + 1,
    published: true,
    nav_title: { en: pagesEn.pageTitles[id], ar: pagesAr.pageTitles[id] },
    schema_service: id === "exhibition-stand-design-syria" ? "syria" : id === "syrian-international-stands" || id === "services" ? "all" : "",
    en: pagesEn.pages[id],
    ar: pagesAr.pages[id],
  });
});

// ---- projects/<slug>.json: projects, in home-rail order
const idx = readFileSync(join(content, "projects", "index.ts"), "utf8");
const fileOf = Object.fromEntries([...idx.matchAll(/import (en_\w+) from "\.\/en\/([\w-]+)"/g)].map((m) => [m[1], m[2]]));
const order = idx.match(/en: \[([^\]]+)\]/)[1].split(",").map((x) => x.trim()).filter(Boolean).map((n) => fileOf[n]);
let n = 0;
for (const [i, slug] of order.entries()) {
  const e = (await imp(join(content, "projects", "en", `${slug}.ts`))).default;
  const a = (await imp(join(content, "projects", "ar", `${slug}.ts`))).default;
  const proposed = e.hero.specs.some((x) => /proposed/i.test(String(x.value)));
  write(`projects/${slug}.json`, { slug, order: i + 1, published: true, status: proposed ? "proposed" : "accomplished", en: e, ar: a });
  n++;
}
writeFileSync(join(seed, ".htaccess"), "# private folder\n<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nOrder allow,deny\nDeny from all\n</IfModule>\n");
console.log(`export-content: site.json, ui.json, ${ids.length} pages, ${n} projects -> cms/public/_seed/`);
