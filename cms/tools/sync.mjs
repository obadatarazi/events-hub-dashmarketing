// Copies the shared assets, the CSS and the vendored libraries into cms/public/assets/.
// Photos and share cards come from ../assets (single source of truth). Run: node cms/tools/sync.mjs
import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const out = join(root, "cms", "public", "assets");
const web = join(root, "web");
const nm = join(web, "node_modules");

mkdirSync(join(out, "css"), { recursive: true });
mkdirSync(join(out, "vendor"), { recursive: true });
mkdirSync(join(out, "js"), { recursive: true });

// 1. photos, og cards, icons, logos (everything except the old static index.html)
for (const name of readdirSync(join(root, "assets"))) {
  if (name === "index.html" || name === ".DS_Store") continue;
  cpSync(join(root, "assets", name), join(out, name), { recursive: true });
}

// 2. CSS: lenis base + site styles for both languages; RTL overrides separately
const read = (p) => readFileSync(p, "utf8");
writeFileSync(join(out, "css", "site.css"), read(join(nm, "lenis", "dist", "lenis.css")) + "\n" + read(join(web, "src", "styles", "styles.css")));
writeFileSync(join(out, "css", "rtl.css"), read(join(web, "src", "styles", "rtl.css")));

// 3. vendored libraries (no CDN at runtime)
const vendor = {
  "gsap.min.js": join(nm, "gsap", "dist", "gsap.min.js"),
  "ScrollTrigger.min.js": join(nm, "gsap", "dist", "ScrollTrigger.min.js"),
  "lenis.min.js": join(nm, "lenis", "dist", "lenis.min.js"),
  "three.module.min.js": join(nm, "three", "build", "three.module.min.js"),
};
for (const [name, from] of Object.entries(vendor)) {
  if (!existsSync(from)) throw new Error(`missing ${from}; run npm install in web/`);
  cpSync(from, join(out, "vendor", name));
}
// 4. the two 3D modules (base path comes from window.EVENTS_BASE instead of the Next env var)
const patch = (t) => t.replaceAll('process.env.NEXT_PUBLIC_BASE_PATH || ""', 'window.EVENTS_BASE || ""');
for (const f of ["booth.js", "meraki3d.js"]) writeFileSync(join(out, "js", f), patch(read(join(web, "src", "three", f))));

// 5. three.js addons used by the modules, plus everything they import (served through the import map)
const jsm = join(nm, "three", "examples", "jsm");
const addons = new Set();
const walk = (rel) => {
  if (addons.has(rel)) return;
  addons.add(rel);
  const src = read(join(jsm, rel));
  for (const m of src.matchAll(/from\s+['"](\.[^'"]+)['"]/g)) walk(join(dirname(rel), m[1]).replaceAll("\\", "/"));
};
const seeds = [...read(join(out, "js", "booth.js")).matchAll(/three\/addons\/([^"]+)"/g), ...read(join(out, "js", "meraki3d.js")).matchAll(/three\/addons\/([^"]+)"/g)];
seeds.forEach((m) => walk(m[1]));
for (const rel of addons) {
  mkdirSync(join(out, "vendor", "three-addons", dirname(rel)), { recursive: true });
  cpSync(join(jsm, rel), join(out, "vendor", "three-addons", rel));
}
console.log(`sync: ${addons.size} three addons`);

const size = (d) => readdirSync(d, { recursive: true }).reduce((n, f) => { const p = join(d, f); return n + (statSync(p).isFile() ? statSync(p).size : 0); }, 0);
console.log(`sync: cms/public/assets ready (${(size(out) / 1048576).toFixed(1)} MB)`);
