// One-off migration: reads the static project pages (../projects, ../ar/projects) and the homepage rails,
// and writes typed content modules to src/content/projects/<lang>/<slug>.ts.
// It throws on any markup it does not recognise, so nothing is silently dropped.
import { load } from "cheerio";
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, "..", "..");
const outDir = join(here, "..", "src", "content", "projects");

const squash = (s) => (s || "").replace(/\s+/g, " ").trim();
const html = ($el) => squash($el.html());
const text = ($el) => squash($el.text());
const asset = (src) => {
  const m = /^(?:\.\.\/)*assets\/(.+)$/.exec(src || "");
  if (!m) throw new Error(`Unexpected asset path: ${src}`);
  return m[1];
};
const pic = ($img) => ({ src: asset($img.attr("src")), alt: squash($img.attr("alt")), width: +$img.attr("width"), height: +$img.attr("height") });
const fail = (where, msg) => { throw new Error(`${where}: ${msg}`); };

function readCards(file) {
  const $ = load(readFileSync(file, "utf8"));
  const cards = {};
  const order = [];
  $("#h-track a.h-card").each((_, a) => {
    const $a = $(a);
    const slug = /projects\/([^/]+)\//.exec($a.attr("href"))[1];
    const $em = $a.find(".h-cap em");
    const card = {
      image: pic($a.find(".h-img img")),
      tag: html($a.find(".h-cap .tag")),
      title: html($a.find(".h-cap b")),
      subtitle: html($em),
    };
    if ($em.attr("dir")) card.subtitleDir = $em.attr("dir");
    const $p = $a.find(".h-cap p");
    if ($p.length) card.blurb = html($p);
    cards[slug] = card;
    order.push(slug);
  });
  return { cards, order };
}

function readProject(file, lang, slug, card) {
  const where = `${lang}/${slug}`;
  const $ = load(readFileSync(file, "utf8"));
  const ld = JSON.parse($('script[type="application/ld+json"]').html());
  const ogImg = $('meta[property="og:image"]').attr("content");
  const project = {
    slug,
    lang,
    seo: {
      title: squash($("title").text()),
      description: squash($('meta[name="description"]').attr("content")),
      image: {
        src: asset(ogImg.replace(/^https:\/\/dashmarketing\.us\/events\//, "")),
        alt: squash($('meta[property="og:image:alt"]').attr("content") || ""),
        width: +$('meta[property="og:image:width"]').attr("content"),
        height: +$('meta[property="og:image:height"]').attr("content"),
      },
      breadcrumbName: ld.itemListElement[2].name,
    },
  };

  const $main = $("main");
  const $hero = $main.children("section.p-hero");
  const $crumbs = $hero.find("nav.crumbs");
  const $li = $crumbs.find("li");
  if ($li.length !== 3) fail(where, "expected 3 breadcrumb items");
  project.crumbs = {
    label: $crumbs.attr("aria-label"),
    home: html($li.eq(0).find("a")),
    projects: html($li.eq(1).find("a")),
    current: html($li.eq(2).find("span")),
  };
  const $eyebrow = $hero.find(".eyebrow").clone();
  $eyebrow.find("i.dot").remove();
  const $specs = $hero.find("dl.p-specs");
  project.hero = {
    eyebrow: html($eyebrow),
    title: html($hero.find("h1")),
    lede: html($hero.find(".lede")),
    specsLabel: $specs.attr("aria-label"),
    specs: $specs.children("div").map((_, d) => {
      const $dd = $(d).children("dd");
      const s = { label: html($(d).children("dt")), value: html($dd) };
      if ($dd.attr("dir")) s.dir = $dd.attr("dir");
      return s;
    }).get(),
  };

  const $gal = $main.children("section.p-gallery");
  project.galleryLabel = $gal.attr("aria-label");
  project.gallery = $gal.find("figure.p-fig").map((i, f) => {
    const $f = $(f);
    if (+$f.attr("data-lightbox") !== i) fail(where, `lightbox index gap at ${i}`);
    const layout = ($f.attr("class").match(/p-fig--([a-z]+)/g) || []).map((c) => c.slice(7));
    const fig = { ...pic($f.find("img")), layout, tag: html($f.find("figcaption .tag")), title: html($f.find("figcaption b")) };
    const $em = $f.find("figcaption em");
    if ($em.length) fig.kind = html($em);
    return fig;
  }).get();

  project.sections = [];
  $main.children("section").each((_, s) => {
    const $s = $(s);
    const cls = $s.attr("class");
    if (cls === "p-hero" || cls === "p-gallery" || cls === "wrap") return;
    const $wrap = $s.children(".wrap");
    if ($s.hasClass("p-3d")) {
      const $p3d = $wrap.find(".p3d");
      const $views = $p3d.find(".p3d-views");
      project.sections.push({
        type: "model3d",
        id: $wrap.find("h2").attr("id"),
        title: html($wrap.find("h2")),
        sub: html($wrap.children(".section-sub")),
        canvasLabel: $p3d.find("canvas").attr("aria-label"),
        fallback: pic($p3d.find("img.p3d-fallback")),
        tip: html($p3d.find(".p3d-tip")),
        viewsLabel: $views.attr("aria-label"),
        views: $views.find("button").map((_, b) => ({ id: $(b).attr("data-view"), label: html($(b)) })).get(),
      });
      return;
    }
    if (cls !== "p-section") fail(where, `unknown section class "${cls}"`);
    const kids = $wrap.children().map((_, k) => $(k).prop("tagName").toLowerCase() + "." + ($(k).attr("class") || "")).get().join(" ");
    if (kids === "p.fine p-note") {
      project.sections.push({ type: "note", html: html($wrap.children("p")) });
    } else if ($wrap.children("ol.p-materials").length) {
      const sec = {
        type: "materials",
        id: $wrap.children("h2").attr("id"),
        title: html($wrap.children("h2")),
        items: $wrap.find("ol.p-materials > li").map((_, li) => {
          const $b = $(li).children("b");
          const t = html($b);
          $b.remove();
          return { title: t, text: html($(li)) };
        }).get(),
      };
      if ($wrap.children(".section-sub").length) sec.sub = html($wrap.children(".section-sub"));
      if ($wrap.children("p.fine").length) sec.note = html($wrap.children("p.fine"));
      const known = /^h2\. (p\.section-sub )?ol\.p-materials( p\.fine p-note)?$/;
      if (!known.test(kids)) fail(where, `materials section children: ${kids}`);
      project.sections.push(sec);
    } else if ($wrap.children("ul.p-lines").length) {
      project.sections.push({
        type: "lines",
        id: $wrap.children("h2").attr("id"),
        title: html($wrap.children("h2")),
        sub: html($wrap.children(".section-sub")),
        lines: $wrap.find("ul.p-lines > li").map((_, li) => {
          const $l = $(li);
          return {
            color: /--c:\s*([^;]+)/.exec($l.attr("style"))[1].trim(),
            type: html($l.children(".pl-type")),
            name: text($l.children("b")),
            concern: html($l.children(".pl-for")),
            products: $l.find("ul > li").map((_, p) => text($(p))).get(),
          };
        }).get(),
        note: html($wrap.children("p.fine")),
      });
    } else {
      fail(where, `unknown p-section children: ${kids}`);
    }
  });

  const $tail = $main.children("section.wrap");
  const $band = $tail.find(".custom-band");
  const $wa = $band.find(".p-actions a.btn-ghost");
  project.cta = {
    script: html($band.find(".script")),
    title: html($band.find("h3")),
    text: html($band.children("div").first().children("p").not(".script")),
    primary: html($band.find(".p-actions a.btn-primary span")),
    whatsapp: html($wa.find("span")),
    whatsappHref: $wa.attr("href"),
  };
  project.more = $tail.find("a.p-more").map((_, a) => ({ slug: /\.\.\/([^/]+)\//.exec($(a).attr("href"))[1], title: html($(a).find("b")) })).get();
  if (!card) fail(where, "no homepage card");
  project.card = card;
  return project;
}

const rails = { en: readCards(join(site, "index.html")), ar: readCards(join(site, "ar", "index.html")) };
if (rails.en.order.join() !== rails.ar.order.join()) throw new Error("EN and AR rails differ in order");

for (const lang of ["en", "ar"]) {
  const dir = join(site, ...(lang === "ar" ? ["ar"] : []), "projects");
  const target = join(outDir, lang);
  mkdirSync(target, { recursive: true });
  const slugs = readdirSync(dir).filter((d) => existsSync(join(dir, d, "index.html")));
  for (const slug of slugs) {
    const p = readProject(join(dir, slug, "index.html"), lang, slug, rails[lang].cards[slug]);
    const body = `import type { Project } from "../../types";\n\nconst project: Project = ${JSON.stringify(p, null, 2)};\n\nexport default project;\n`;
    writeFileSync(join(target, `${slug}.ts`), body);
  }
  console.log(`${lang}: ${slugs.length} projects`);
}

const order = rails.en.order;
const ident = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const imports = ["en", "ar"].flatMap((l) => order.map((s) => `import ${l}_${ident(s)} from "./${l}/${s}";`));
const index = `import type { Lang, Project } from "../types";
${imports.join("\n")}

/** Projects in homepage rail order. */
export const projects: Record<Lang, Project[]> = {
  en: [${order.map((s) => `en_${ident(s)}`).join(", ")}],
  ar: [${order.map((s) => `ar_${ident(s)}`).join(", ")}],
};

export const projectSlugs = projects.en.map((p) => p.slug);

export function getProject(lang: Lang, slug: string): Project | undefined {
  return projects[lang].find((p) => p.slug === slug);
}
`;
writeFileSync(join(outDir, "index.ts"), index);
console.log("rail order:", order.join(", "));
