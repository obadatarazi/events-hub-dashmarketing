// Builds every share image (Open Graph / Twitter / WhatsApp / LinkedIn) into ../assets/og/.
// Each 1200x630 card is the page photo with a dark fade and the EVENTS HUB logo. Run: npm run og
// Needs Node 22.18+ (imports the typed content files directly) and `sharp` (already installed with Next).
import { mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, "..", "..", "assets");
const out = join(assets, "og");
const content = join(here, "..", "src", "content");
mkdirSync(out, { recursive: true });

const W = 1200;
const H = 630;
const logoSrc = join(assets, "dash-hub-logo.png");
const logo = await sharp(logoSrc).trim().png().toBuffer(); // 1768x444, white + lime on transparent
const logoMeta = await sharp(logo).metadata();
await sharp(logo).toFile(join(out, "logo-trim.png")); // trimmed logo, used by the PHP share-card generator (cms/)

const resizedLogo = (width) => sharp(logo).resize({ width }).png().toBuffer();

async function card(bgRel, file) {
  const bg = await sharp(join(assets, bgRel)).resize(W, H, { fit: "cover", position: "attention" }).toBuffer();
  const fade = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.38" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.92"/></linearGradient>
        <linearGradient id="l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7ED957"/><stop offset=".55" stop-color="#BEFA02"/><stop offset="1" stop-color="#E4FF3A"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#f)"/><rect y="${H - 10}" width="${W}" height="10" fill="url(#l)"/></svg>`,
  );
  const logoW = 400;
  const logoH = Math.round((logoMeta.height / logoMeta.width) * logoW);
  const logoBuf = await resizedLogo(logoW);
  await sharp(bg)
    .composite([
      { input: fade },
      { input: logoBuf, left: 48, top: H - logoH - 44 },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(join(out, file));
}

async function onBlack(file, size, logoWidth, format = "png") {
  const [w, h] = size;
  const l = await resizedLogo(logoWidth);
  const lh = Math.round((logoMeta.height / logoMeta.width) * logoWidth);
  const img = sharp({ create: { width: w, height: h, channels: 4, background: "#000000" } }).composite([
    { input: l, left: Math.round((w - logoWidth) / 2), top: Math.round((h - lh) / 2) },
  ]);
  await (format === "png" ? img.png({ compressionLevel: 9 }) : img.jpeg({ quality: 88 })).toFile(join(out, file));
}

await onBlack("logo-square.png", [600, 600], 480);
await onBlack("logo-wide.png", [1200, 300], 900);
await onBlack("icon-512.png", [512, 512], 380);

const imp = async (p) => (await import(pathToFileURL(p).href)).default;
const jobs = [];
for (const lang of ["ar", "en"]) {
  jobs.push([`home-${lang}`, "photos/events-hub-proposed-mockup/booth-corner.jpg"]);
  const pages = (await imp(join(content, "pages", `${lang}.ts`))).pages;
  for (const [id, p] of Object.entries(pages)) jobs.push([`page-${id}-${lang}`, p.seo.shareImage]);
  const dir = join(content, "projects", lang);
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".ts"))) {
    const p = await imp(join(dir, f));
    jobs.push([`project-${p.slug}-${lang}`, p.seo.image.src]);
  }
}
for (const [key, bg] of jobs) await card(bg, `${key}.jpg`);
console.log(`make-og: wrote ${jobs.length} share cards + 3 logo images to assets/og/`);
