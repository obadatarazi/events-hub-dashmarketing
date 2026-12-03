// Checks the static export in out/: sitemap URLs, one h1, canonical, hreflang, title/description, share images, JSON-LD, alt text, internal links.
// Run after `npm run build`: npm run seo-audit
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import * as cheerio from "cheerio";
const out = process.argv[2] || "out";
const sm = readFileSync(join(out, "sitemap.xml"), "utf8");
const urls = [...sm.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const toFile = (u) => join(out, u.replace("https://dashmarketing.us/events", "") || "/", "index.html");
let bad = 0; const titles = new Map(); const descs = new Map();
const err = (u, m) => { bad++; console.log("FAIL", u, m); };
for (const u of urls) {
  const f = toFile(u);
  if (!existsSync(f)) { err(u, "no file"); continue; }
  const $ = cheerio.load(readFileSync(f, "utf8"));
  const title = $("title").text(), desc = $('meta[name=description]').attr("content") || "";
  const h1 = $("h1").length, canon = $('link[rel=canonical]').attr("href");
  const hl = $('link[rel=alternate][hreflang]').map((_, e) => $(e).attr("hreflang") + "=" + $(e).attr("href")).get();
  const ogi = $('meta[property="og:image"]').map((_, e) => $(e).attr("content")).get();
  const tw = $('meta[name="twitter:image"]').attr("content");
  if (h1 !== 1) err(u, `h1=${h1}`);
  if (canon !== u) err(u, `canonical ${canon}`);
  if (hl.length !== 3) err(u, `hreflang ${hl.length}`);
  if (!title || title.length > 75) err(u, `title len ${title.length}: ${title}`);
  if (desc.length < 80 || desc.length > 200) err(u, `desc len ${desc.length}`);
  if (titles.has(title)) err(u, "dup title " + titles.get(title)); titles.set(title, u);
  if (descs.has(desc)) err(u, "dup desc"); descs.set(desc, u);
  for (const i of ogi) { const p = join(out, i.replace("https://dashmarketing.us/events", "")); if (!existsSync(p)) err(u, "og image missing " + i); }
  if (!tw || !existsSync(join(out, tw.replace("https://dashmarketing.us/events", "")))) err(u, "twitter image missing");
  const ld = $('script[type="application/ld+json"]').map((_, e) => $(e).text()).get();
  if (!ld.length) err(u, "no jsonld");
  for (const j of ld) { try { const d = JSON.parse(j); if (!d["@graph"]?.length) err(u, "empty graph"); } catch (e) { err(u, "bad json " + e.message); } }
  $("img").each((_, e) => { if ($(e).attr("alt") === undefined) err(u, "img w/o alt " + $(e).attr("src")); });
  const lang = $("html").attr("lang");
  console.log("ok", lang, h1, title.length, desc.length, ld.length, u.replace("https://dashmarketing.us/events", ""));
  // internal links
  $("a[href]").each((_, e) => { const h = $(e).attr("href"); if (h.startsWith("/events/") && !h.includes("#")) { const p = join(out, h.replace("/events", ""), "index.html"); if (!existsSync(p) && !existsSync(join(out, h.replace("/events", "")))) err(u, "broken link " + h); } });
}
console.log(urls.length, "urls,", bad, "problems");
