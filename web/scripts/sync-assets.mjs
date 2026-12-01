// Copies the shared ../assets folder into public/assets so the site keeps one source of truth for photos.
import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "..", "..", "assets");
const dest = join(here, "..", "public", "assets");

if (!existsSync(src)) {
  console.error(`sync-assets: ${src} not found`);
  process.exit(1);
}
rmSync(dest, { recursive: true, force: true });
cpSync(src, dest, {
  recursive: true,
  filter: (p) => !p.endsWith(".DS_Store") && !p.endsWith("index.html"),
});
console.log("sync-assets: copied ../assets -> public/assets");
