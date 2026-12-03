// Compares pages rendered by the PHP site with the built Next export (web/out).
// Usage: node cms/tools/parity.mjs [base=http://127.0.0.1:8099/events] [path ...]   (paths like /en/services/ ; default: all in the Next sitemap)
import { createRequire } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const require = createRequire(join(root, "web", "package.json"));
const cheerio = require("cheerio");
const base = process.argv[2]?.startsWith("http") ? process.argv[2] : "http://127.0.0.1:8099/events";
const wanted = process.argv.slice(process.argv[2]?.startsWith("http") ? 3 : 2);
const norm = (s) => s.replace(/\s+/g, " ").trim();

function bodyLines($, el, depth, out) {
  let pending = "";
  const flush = () => { const t = norm(pending); pending = ""; if (t) out.push(`${"  ".repeat(depth)}"${t}"`); };
  el.contents().each((_, n) => {
    if (n.type === "text") { pending += n.data; return; }
    if (n.type === "comment") return;
    flush();
    if (n.type === "tag" && n.attribs.id === "q-size-custom-wrap") return; // JS-only field (React renders it conditionally)
    if (n.type !== "tag") return;
    const tag = n.name;
    if (tag === "script" && $(n).attr("type") !== "application/ld+json") return;
    if (tag === "script") { out.push(`${"  ".repeat(depth)}<ldjson>`); return; }
    if (tag === "div" && n.attribs.hidden === "" && !n.attribs.class) return; // React artifact
    const attrs = Object.entries(n.attribs).filter(([k]) => k !== "style" || true).map(([k, v]) => `${k}=${JSON.stringify(norm(v))}`).sort().join(" ");
    out.push(`${"  ".repeat(depth)}<${tag}${attrs ? " " + attrs : ""}>`);
    bodyLines($, $(n), depth + 1, out);
  });
  flush();
}
function headLines($) {
  const out = [];
  out.push("title: " + norm($("title").text()));
  $("head meta, head link").each((_, n) => {
    const a = n.attribs;
    if (n.name === "link" && ["stylesheet", "preload"].includes(a.rel)) return;
    if (a.charset) return;
    out.push(`${n.name} ${Object.entries(a).map(([k, v]) => `${k}=${JSON.stringify(v)}`).sort().join(" ")}`);
  });
  return out.sort();
}
function ld($) {
  const j = JSON.parse($('script[type="application/ld+json"]').first().text() || "{}");
  const strip = (o) => { if (Array.isArray(o)) return o.map(strip); if (o && typeof o === "object") { const r = {}; for (const [k, v] of Object.entries(o)) if (k !== "dateModified") r[k] = strip(v); return r; } return o; };
  return JSON.stringify(strip(j), null, 1).split("\n");
}
function diff(a, b, label, max = 12) {
  const sa = new Set(a), sb = new Set(b);
  const onlyA = a.filter((x) => !sb.has(x)), onlyB = b.filter((x) => !sa.has(x));
  const bad = onlyA.length + onlyB.length;
  if (bad) {
    console.log(`  ✗ ${label}: ${onlyA.length} only in Next, ${onlyB.length} only in PHP`);
    onlyA.slice(0, max).forEach((x) => console.log("     NEXT  " + x.slice(0, 220)));
    onlyB.slice(0, max).forEach((x) => console.log("     PHP   " + x.slice(0, 220)));
  }
  return bad;
}

const map = readFileSync(join(root, "web", "out", "sitemap.xml"), "utf8");
const all = [...map.matchAll(/<loc>https:\/\/dashmarketing\.us\/events([^<]*)<\/loc>/g)].map((m) => m[1]);
const paths = wanted.length ? wanted : all;
let total = 0;
for (const p of paths) {
  const file = join(root, "web", "out", p.replace(/^\//, ""), "index.html");
  if (!existsSync(file)) { console.log(`skip ${p} (no built file)`); continue; }
  const next = cheerio.load(readFileSync(file, "utf8"));
  const res = await fetch(base + p);
  const php = cheerio.load(await res.text());
  console.log(`${p}  [PHP ${res.status}]`);
  let bad = 0;
  bad += diff(headLines(next), headLines(php), "head");
  bad += diff(ld(next), ld(php), "json-ld");
  const nb = [], pb = [];
  bodyLines(next, next("body"), 0, nb);
  bodyLines(php, php("body"), 0, pb);
  // order-sensitive check on the visible text sequence, set check on the markup lines
  bad += diff(nb, pb, "body markup/text");
  const tn = nb.filter((l) => l.trim().startsWith('"')).join("|"), tp = pb.filter((l) => l.trim().startsWith('"')).join("|");
  if (tn !== tp) { console.log("  ✗ visible text order differs"); bad++; }
  if (!bad) console.log("  ✓ identical");
  total += bad;
}
console.log(total ? `\n${total} difference group(s)` : "\nALL PAGES MATCH");
process.exit(total ? 1 : 0);
