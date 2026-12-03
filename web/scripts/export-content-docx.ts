/**
 * Export all EVENTS HUB website copy (English + Arabic) into one
 * organized, editable Word document for content review.
 *
 * Usage: npx tsx scripts/export-content-docx.ts
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  AlignmentType,
  Bookmark,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  InternalHyperlink,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  convertInchesToTwip,
} from "docx";

import en from "../src/content/dict/en";
import ar from "../src/content/dict/ar";
import { projects } from "../src/content/projects";
import type { Dict } from "../src/content/dict/types";
import type { Project, ProjectSection } from "../src/content/types";
import { EMAIL, PHONE, PHONES_EXTRA, SITE_URL, SOCIAL, WA_NUMBER } from "../src/content/site";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "../../EVENTS-HUB-Website-Content-EN-AR.docx");

// Page content width (A4, 0.7" margins): 11906 - 2*1008 ≈ 9890 DXA
const PAGE_W = 9890;
const LABEL_W = 2200;
const COL_W = Math.floor((PAGE_W - LABEL_W) / 2); // EN / AR columns

const LIME = "BEFA02";
const DARK = "0B0F14";
const MUTED = "5A6570";
const ROW_ALT = "F4F6F8";
const HEADER_BG = "0B0F14";
const WHITE = "FFFFFF";
const BORDER = "D0D5DA";

const thin = { style: BorderStyle.SINGLE, size: 4, color: BORDER };
const borders = { top: thin, bottom: thin, left: thin, right: thin };
function pageBreak(): Paragraph {
  return new Paragraph({ children: [new PageBreak()] });
}

/** Clickable internal jump link (Word bookmark hyperlink). */
function jumpLink(
  anchor: string,
  label: string,
  opts: { bold?: boolean; size?: number; color?: string } = {},
): InternalHyperlink {
  return new InternalHyperlink({
    anchor,
    children: [
      new TextRun({
        text: label,
        bold: opts.bold,
        size: opts.size ?? 20,
        color: opts.color ?? "0563C1",
        font: "Calibri",
        underline: {},
      }),
    ],
  });
}

function backToIndex(spacingBefore = 200): Paragraph {
  return new Paragraph({
    spacing: { before: spacingBefore, after: 80 },
    children: [
      jumpLink("index", "↑ Back to Index", { bold: true, size: 18 }),
      new TextRun({ text: "   ·   ", size: 18, color: MUTED, font: "Calibri" }),
      jumpLink("doc-top", "Top of document", { size: 18 }),
    ],
  });
}

function stripHtml(s: string | undefined | null): string {
  if (!s) return "";
  return String(s)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+\n/g, "\n")
    .replace(/\n\s+/g, "\n")
    .trim();
}

function p(
  text: string,
  opts: {
    bold?: boolean;
    size?: number;
    color?: string;
    italics?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    spacingBefore?: number;
    spacingAfter?: number;
    rtl?: boolean;
    font?: string;
  } = {},
): Paragraph {
  const lines = stripHtml(text).split("\n");
  return new Paragraph({
    alignment: opts.align,
    bidirectional: opts.rtl,
    spacing: {
      before: opts.spacingBefore ?? 0,
      after: opts.spacingAfter ?? 60,
      line: 276,
    },
    children: lines.length
      ? lines.flatMap((line, i) => {
          const run = new TextRun({
            text: line || " ",
            bold: opts.bold,
            italics: opts.italics,
            size: opts.size ?? 20,
            color: opts.color ?? DARK,
            font: opts.font ?? (opts.rtl ? "Arial" : "Calibri"),
            rightToLeft: opts.rtl,
          });
          return i === 0 ? [run] : [new TextRun({ break: 1 }), run];
        })
      : [
          new TextRun({
            text: " ",
            size: opts.size ?? 20,
            color: opts.color ?? DARK,
            font: opts.font ?? "Calibri",
          }),
        ],
  });
}

function h1(text: string, bookmarkId?: string): Paragraph {
  const titleRun = new TextRun({
    text,
    bold: true,
    size: 36,
    color: DARK,
    font: "Calibri",
  });
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 160 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 12, color: LIME, space: 8 },
    },
    children: bookmarkId
      ? [new Bookmark({ id: bookmarkId, children: [titleRun] })]
      : [titleRun],
  });
}

function h2(text: string, bookmarkId?: string): Paragraph {
  const titleRun = new TextRun({
    text,
    bold: true,
    size: 28,
    color: DARK,
    font: "Calibri",
  });
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 120 },
    children: bookmarkId
      ? [new Bookmark({ id: bookmarkId, children: [titleRun] })]
      : [titleRun],
  });
}

function h3(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 80 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 22,
        color: MUTED,
        font: "Calibri",
      }),
    ],
  });
}

function note(text: string): Paragraph {
  return p(text, { size: 18, color: MUTED, italics: true, spacingAfter: 120 });
}

function spacer(after = 120): Paragraph {
  return new Paragraph({ spacing: { after }, children: [] });
}

function cell(
  children: Paragraph[],
  width: number,
  opts: { shade?: string; rtl?: boolean; vAlign?: "center" | "top" } = {},
): TableCell {
  return new TableCell({
    borders,
    width: { size: width, type: WidthType.DXA },
    shading: opts.shade
      ? { type: ShadingType.CLEAR, fill: opts.shade, color: "auto" }
      : undefined,
    verticalAlign: opts.vAlign === "center" ? "center" : "top",
    children: children.length ? children : [p(" ")],
  });
}

function headerRow(): TableRow {
  return new TableRow({
    tableHeader: true,
    children: [
      cell([p("Field / Label", { bold: true, size: 18, color: WHITE })], LABEL_W, {
        shade: HEADER_BG,
        vAlign: "center",
      }),
      cell([p("English (EN)", { bold: true, size: 18, color: WHITE })], COL_W, {
        shade: HEADER_BG,
        vAlign: "center",
      }),
      cell(
        [p("العربية (AR)", { bold: true, size: 18, color: WHITE, rtl: true, align: AlignmentType.RIGHT })],
        COL_W,
        { shade: HEADER_BG, vAlign: "center", rtl: true },
      ),
    ],
  });
}

function row(
  label: string,
  enText: string,
  arText: string,
  alt = false,
): TableRow {
  const shade = alt ? ROW_ALT : WHITE;
  return new TableRow({
    children: [
      cell([p(label, { bold: true, size: 17, color: MUTED })], LABEL_W, { shade }),
      cell([p(enText, { size: 19 })], COL_W, { shade }),
      cell(
        [p(arText, { size: 19, rtl: true, align: AlignmentType.RIGHT })],
        COL_W,
        { shade, rtl: true },
      ),
    ],
  });
}

function bilingualTable(rows: [string, string, string][]): Table {
  return new Table({
    width: { size: PAGE_W, type: WidthType.DXA },
    columnWidths: [LABEL_W, COL_W, COL_W],
    rows: [headerRow(), ...rows.map(([l, e, a], i) => row(l, e, a, i % 2 === 1))],
  });
}

function sectionIntro(title: string, hint?: string, bookmarkId?: string): (Paragraph | Table)[] {
  const out: (Paragraph | Table)[] = [h2(title, bookmarkId)];
  if (hint) out.push(note(hint));
  return out;
}

/** Flatten dict pairs into labeled EN/AR rows for a homepage section. */
function dictSection(
  title: string,
  pairs: [string, string, string][],
  hint?: string,
  bookmarkId?: string,
): (Paragraph | Table)[] {
  return [...sectionIntro(title, hint, bookmarkId), bilingualTable(pairs), spacer(200)];
}

function homepageContent(enD: Dict, arD: Dict): (Paragraph | Table)[] {
  const children: (Paragraph | Table)[] = [
    h1("1. Homepage & Site-wide Copy", "sec-homepage"),
    note(
      "Edit the English and Arabic cells side by side. Keep HTML markup notes in mind: the live site may wrap key words in emphasis spans — plain text here is fine for review; development will re-apply styling.",
    ),
  ];

  children.push(
    ...dictSection(
      "1.1 SEO / Browser Meta",
      [
        ["Page title", enD.meta.title, arD.meta.title],
        ["Meta description", enD.meta.description, arD.meta.description],
        ["Open Graph title", enD.meta.ogTitle, arD.meta.ogTitle],
      ],
      undefined,
      "sec-seo",
    ),
  );

  children.push(
    ...dictSection("1.2 Header & Navigation", [
      ["Skip link", enD.skip, arD.skip],
      ["Loader subtitle", enD.loaderSub, arD.loaderSub],
      ["Logo accessibility label", enD.header.logoLabel, arD.header.logoLabel],
      ["Nav landmark label", enD.header.navLabel, arD.header.navLabel],
      ["Nav · Configure", enD.header.nav.configure, arD.header.nav.configure],
      ["Nav · Projects", enD.header.nav.projects, arD.header.nav.projects],
      ["Nav · Services", enD.header.nav.services, arD.header.nav.services],
      ["Nav · Process", enD.header.nav.process, arD.header.nav.process],
      ["Nav · Contact", enD.header.nav.contact, arD.header.nav.contact],
      ["Language switch label", enD.header.langLabel, arD.header.langLabel],
      ["Header CTA", enD.header.cta, arD.header.cta],
      ["Open menu (mobile)", enD.header.openMenu, arD.header.openMenu],
    ], undefined, "sec-header"),
  );

  const hotspotRows: [string, string, string][] = [];
  enD.hero.hotspots.forEach((h, i) => {
    const a = arD.hero.hotspots[i];
    hotspotRows.push([`Hotspot ${i + 1} · Anchor`, h.anchor, a?.anchor ?? ""]);
    hotspotRows.push([`Hotspot ${i + 1} · Title`, h.title, a?.title ?? ""]);
    hotspotRows.push([`Hotspot ${i + 1} · Body`, h.body, a?.body ?? ""]);
  });

  children.push(
    ...dictSection(
      "1.3 Hero",
      [
        ["Canvas label (a11y)", enD.hero.canvasLabel, arD.hero.canvasLabel],
        ["Fallback image alt", enD.hero.fallbackAlt, arD.hero.fallbackAlt],
        ["Card kicker", enD.hero.cardKicker, arD.hero.cardKicker],
        ["Card close", enD.hero.cardClose, arD.hero.cardClose],
        ["Card link", enD.hero.cardLink, arD.hero.cardLink],
        ["Eyebrow", enD.hero.eyebrow, arD.hero.eyebrow],
        ["Title", enD.hero.title, arD.hero.title],
        ["Lede / intro paragraph", enD.hero.lede, arD.hero.lede],
        ["CTA · Build booth", enD.hero.ctaBuild, arD.hero.ctaBuild],
        ["CTA · Quote", enD.hero.ctaQuote, arD.hero.ctaQuote],
        ["Hint", enD.hero.hint, arD.hero.hint],
        ["Scroll cue", enD.hero.scrollCue, arD.hero.scrollCue],
        ...hotspotRows,
      ],
      "Hero title may include emphasis words (e.g. “ignite” / “تُشعل”) that appear in a script style on the site.",
      "sec-hero",
    ),
  );

  const marqueeLen = Math.max(enD.marquee.length, arD.marquee.length);
  const marqueeRows: [string, string, string][] = [];
  for (let i = 0; i < marqueeLen; i++) {
    marqueeRows.push([`Marquee item ${i + 1}`, enD.marquee[i] ?? "", arD.marquee[i] ?? ""]);
  }
  children.push(...dictSection("1.4 Marquee Strip", marqueeRows, undefined, "sec-marquee"));

  children.push(
    ...dictSection(
      "1.5 Studio Intro",
      [
        ["Kicker", enD.intro.kicker, arD.intro.kicker],
        ["Statement", enD.intro.statement, arD.intro.statement],
      ],
      undefined,
      "sec-intro",
    ),
  );

  const swatchRows: [string, string, string][] = enD.config.swatches.map((s, i) => [
    `Swatch · ${s.value}`,
    s.title,
    arD.config.swatches[i]?.title ?? "",
  ]);

  children.push(
    ...dictSection("1.6 Booth Configurator", [
      ["Kicker", enD.config.kicker, arD.config.kicker],
      ["Title", enD.config.title, arD.config.title],
      ["Subtitle", enD.config.sub, arD.config.sub],
      ["Canvas label", enD.config.canvasLabel, arD.config.canvasLabel],
      ["Fallback alt", enD.config.fallbackAlt, arD.config.fallbackAlt],
      ["Tip", enD.config.tip, arD.config.tip],
      ["Drag hint", enD.config.dragHint, arD.config.dragHint],
      ["Reset", enD.config.reset, arD.config.reset],
      ["Legend 1", enD.config.legends[0], arD.config.legends[0]],
      ["Legend 2", enD.config.legends[1], arD.config.legends[1]],
      ["Legend 3", enD.config.legends[2], arD.config.legends[2]],
      ["Size · 3×3", enD.config.sizeButtons["3x3"], arD.config.sizeButtons["3x3"]],
      ["Size · 6×3", enD.config.sizeButtons["6x3"], arD.config.sizeButtons["6x3"]],
      ["Size · 6×6", enD.config.sizeButtons["6x6"], arD.config.sizeButtons["6x6"]],
      ["Size · Island", enD.config.sizeButtons.island, arD.config.sizeButtons.island],
      ...swatchRows,
      ["Custom colour title", enD.config.customTitle, arD.config.customTitle],
      ["Custom colour label", enD.config.customLabel, arD.config.customLabel],
      ["Module · Desk", enD.config.modules.desk, arD.config.modules.desk],
      ["Module · LED wall", enD.config.modules.ledwall, arD.config.modules.ledwall],
      ["Module · Kiosks", enD.config.modules.kiosks, arD.config.modules.kiosks],
      ["Module · Sign", enD.config.modules.sign, arD.config.modules.sign],
      ["Module · Meeting", enD.config.modules.meeting, arD.config.modules.meeting],
      ["Request button", enD.config.request, arD.config.request],
      ["Fine print", enD.config.fine, arD.config.fine],
      ["Summary · Size", enD.config.summary.size, arD.config.summary.size],
      ["Summary · Accent", enD.config.summary.accent, arD.config.summary.accent],
      ["Summary · Modules", enD.config.summary.modules, arD.config.summary.modules],
      ["Summary · Shell only", enD.config.summary.shellOnly, arD.config.summary.shellOnly],
      ["Summary size · 3×3", enD.config.summary.sizes["3x3"], arD.config.summary.sizes["3x3"]],
      ["Summary size · 6×3", enD.config.summary.sizes["6x3"], arD.config.summary.sizes["6x3"]],
      ["Summary size · 6×6", enD.config.summary.sizes["6x6"], arD.config.summary.sizes["6x6"]],
      ["Summary size · Island", enD.config.summary.sizes.island, arD.config.summary.sizes.island],
    ], undefined, "sec-config"),
  );

  children.push(
    ...dictSection(
      "1.7 Selected Work (Showcase)",
      [
        ["Kicker", enD.showcase.kicker, arD.showcase.kicker],
        ["Title", enD.showcase.title, arD.showcase.title],
        ["Subtitle (cities)", enD.showcase.sub, arD.showcase.sub],
        ["View project link", enD.showcase.go, arD.showcase.go],
        ["CTA script word", enD.showcase.cta.script, arD.showcase.cta.script],
        ["CTA title", enD.showcase.cta.title, arD.showcase.cta.title],
        ["CTA text", enD.showcase.cta.text, arD.showcase.cta.text],
        ["CTA button", enD.showcase.cta.button, arD.showcase.cta.button],
      ],
      undefined,
      "sec-showcase",
    ),
  );

  children.push(
    ...dictSection(
      "1.8 Render → Reality",
      [
        ["Kicker", enD.r2r.kicker, arD.r2r.kicker],
        ["Title", enD.r2r.title, arD.r2r.title],
        ["Subtitle", enD.r2r.sub, arD.r2r.sub],
        ["Real photo alt", enD.r2r.realAlt, arD.r2r.realAlt],
        ["Render alt", enD.r2r.renderAlt, arD.r2r.renderAlt],
        ["Label left (3D)", enD.r2r.labelL, arD.r2r.labelL],
        ["Label right (real)", enD.r2r.labelR, arD.r2r.labelR],
        ["Range slider label", enD.r2r.rangeLabel, arD.r2r.rangeLabel],
        ["Fine print", enD.r2r.fine, arD.r2r.fine],
      ],
      undefined,
      "sec-r2r",
    ),
  );

  const serviceRows: [string, string, string][] = [
    ["Kicker", enD.services.kicker, arD.services.kicker],
    ["Title", enD.services.title, arD.services.title],
    ["Subtitle", enD.services.sub, arD.services.sub],
  ];
  enD.services.items.forEach((item, i) => {
    const a = arD.services.items[i];
    serviceRows.push([`Service ${i + 1} · Title`, item.title, a?.title ?? ""]);
    serviceRows.push([`Service ${i + 1} · Text`, item.text, a?.text ?? ""]);
  });
  children.push(...dictSection("1.9 Services", serviceRows, undefined, "sec-services"));

  const processRows: [string, string, string][] = [
    ["Kicker", enD.process.kicker, arD.process.kicker],
    ["Title", enD.process.title, arD.process.title],
    ["Subtitle", enD.process.sub, arD.process.sub],
  ];
  enD.process.steps.forEach((step, i) => {
    const a = arD.process.steps[i];
    processRows.push([`Step ${i + 1} · Title`, step.title, a?.title ?? ""]);
    processRows.push([`Step ${i + 1} · Text`, step.text, a?.text ?? ""]);
  });
  children.push(...dictSection("1.10 Process", processRows, undefined, "sec-process"));

  const statRows: [string, string, string][] = enD.stats.map((s, i) => {
    const a = arD.stats[i];
    return [
      `Stat ${i + 1}`,
      `${s.count}${s.suffix} — ${s.label}`,
      a ? `${a.count}${a.suffix} — ${a.label}` : "",
    ];
  });
  children.push(...dictSection("1.11 Stats", statRows, undefined, "sec-stats"));

  const typeRows: [string, string, string][] = enD.quote.form.types.map((t, i) => [
    `Project type option ${i + 1}`,
    t,
    arD.quote.form.types[i] ?? "",
  ]);
  const sizeOptionRows: [string, string, string][] = [];
  enD.quote.form.sizeGroups.forEach((g, gi) => {
    if (g.label) {
      sizeOptionRows.push([
        `Size group ${gi + 1} label`,
        g.label,
        arD.quote.form.sizeGroups[gi]?.label ?? "",
      ]);
    }
    g.options.forEach((o, oi) => {
      sizeOptionRows.push([
        `Size option · ${o.value || "(empty)"}`,
        o.label,
        arD.quote.form.sizeGroups[gi]?.options[oi]?.label ?? "",
      ]);
    });
  });

  children.push(
    ...dictSection("1.12 Quote / Contact Form", [
      ["Kicker", enD.quote.kicker, arD.quote.kicker],
      ["Title", enD.quote.title, arD.quote.title],
      ["Subtitle", enD.quote.sub, arD.quote.sub],
      ["Point 1", enD.quote.points[0], arD.quote.points[0]],
      ["Point 2", enD.quote.points[1], arD.quote.points[1]],
      ["Point 3", enD.quote.points[2], arD.quote.points[2]],
      ["WhatsApp inline link", enD.quote.waInline, arD.quote.waInline],
      ["Offices line", enD.quote.offices, arD.quote.offices],
      ["Field · Name", enD.quote.form.name, arD.quote.form.name],
      ["Placeholder · Name", enD.quote.form.namePh, arD.quote.form.namePh],
      ["Field · Company", enD.quote.form.company, arD.quote.form.company],
      ["Placeholder · Company", enD.quote.form.companyPh, arD.quote.form.companyPh],
      ["Field · Email", enD.quote.form.email, arD.quote.form.email],
      ["Placeholder · Email", enD.quote.form.emailPh, arD.quote.form.emailPh],
      ["Field · Phone", enD.quote.form.phone, arD.quote.form.phone],
      ["Placeholder · Phone", enD.quote.form.phonePh, arD.quote.form.phonePh],
      ["Field · Type", enD.quote.form.type, arD.quote.form.type],
      ...typeRows,
      ["Field · Size", enD.quote.form.size, arD.quote.form.size],
      ...sizeOptionRows,
      ["Field · Custom size", enD.quote.form.customSize, arD.quote.form.customSize],
      ["Placeholder · Custom size", enD.quote.form.customSizePh, arD.quote.form.customSizePh],
      ["Field · Event", enD.quote.form.event, arD.quote.form.event],
      ["Placeholder · Event", enD.quote.form.eventPh, arD.quote.form.eventPh],
      ["Field · Dates", enD.quote.form.dates, arD.quote.form.dates],
      ["Placeholder · Dates", enD.quote.form.datesPh, arD.quote.form.datesPh],
      ["Field · Message", enD.quote.form.msg, arD.quote.form.msg],
      ["Placeholder · Message", enD.quote.form.msgPh, arD.quote.form.msgPh],
      ["Send button", enD.quote.form.send, arD.quote.form.send],
      ["WA · Greeting", enD.quote.wa.hi, arD.quote.wa.hi],
      ["WA field · Name", enD.quote.wa.fields.name, arD.quote.wa.fields.name],
      ["WA field · Company", enD.quote.wa.fields.company, arD.quote.wa.fields.company],
      ["WA field · Email", enD.quote.wa.fields.email, arD.quote.wa.fields.email],
      ["WA field · Phone", enD.quote.wa.fields.phone, arD.quote.wa.fields.phone],
      ["WA field · Type", enD.quote.wa.fields.type, arD.quote.wa.fields.type],
      ["WA field · Event", enD.quote.wa.fields.event, arD.quote.wa.fields.event],
      ["WA field · Dates", enD.quote.wa.fields.dates, arD.quote.wa.fields.dates],
      ["WA · Booth line template", enD.quote.wa.boothLine, arD.quote.wa.boothLine],
      ["WA · Booth size template", enD.quote.wa.boothSize, arD.quote.wa.boothSize],
      ["WA · Need name", enD.quote.wa.needName, arD.quote.wa.needName],
      ["WA · Need custom size", enD.quote.wa.needCustomSize, arD.quote.wa.needCustomSize],
      ["WA · Opening message", enD.quote.wa.opening, arD.quote.wa.opening],
      ["WA · Carry title", enD.quote.wa.carryTitle, arD.quote.wa.carryTitle],
      ["WA · Accent word", enD.quote.wa.accentWord, arD.quote.wa.accentWord],
    ], undefined, "sec-quote"),
  );

  children.push(
    ...dictSection(
      "1.13 Footer",
      [
        ["Big line", enD.footer.big, arD.footer.big],
        ["CTA", enD.footer.cta, arD.footer.cta],
        ["Blurb", enD.footer.blurb, arD.footer.blurb],
        ["Explore heading", enD.footer.explore, arD.footer.explore],
        ["Contact heading", enD.footer.contact, arD.footer.contact],
        ["WhatsApp label", enD.footer.whatsapp, arD.footer.whatsapp],
        ["Offices heading", enD.footer.officesTitle, arD.footer.officesTitle],
        ["Office 1", enD.footer.offices[0], arD.footer.offices[0]],
        ["Office 2", enD.footer.offices[1], arD.footer.offices[1]],
        ["Office 3", enD.footer.offices[2], arD.footer.offices[2]],
        ["Follow heading", enD.footer.follow, arD.footer.follow],
        ["Social · Instagram", enD.footer.social.instagram, arD.footer.social.instagram],
        ["Social · Facebook", enD.footer.social.facebook, arD.footer.social.facebook],
        ["Social · LinkedIn", enD.footer.social.linkedin, arD.footer.social.linkedin],
        ["Social · YouTube", enD.footer.social.youtube, arD.footer.social.youtube],
        ["Floating WhatsApp button", enD.waFloat, arD.waFloat],
      ],
      undefined,
      "sec-footer",
    ),
  );

  children.push(
    ...dictSection(
      "1.14 Project Page Shared UI",
      [
        ["More work kicker", enD.project.moreKicker, arD.project.moreKicker],
        ["Arrow", enD.project.arrow, arD.project.arrow],
        ["Lightbox label", enD.project.lightbox.label, arD.project.lightbox.label],
        ["Lightbox close", enD.project.lightbox.close, arD.project.lightbox.close],
        ["Lightbox previous", enD.project.lightbox.prev, arD.project.lightbox.prev],
        ["Lightbox next", enD.project.lightbox.next, arD.project.lightbox.next],
      ],
      undefined,
      "sec-project-ui",
    ),
  );

  children.push(backToIndex(240));
  return children;
}

function contactBlock(): (Paragraph | Table)[] {
  return [
    h1("2. Contact & Site Constants", "sec-contact"),
    note("These values are shared across languages (not translated). Change carefully."),
    bilingualTable([
      ["Site URL", SITE_URL, SITE_URL],
      ["Email", EMAIL, EMAIL],
      ["WhatsApp number", WA_NUMBER, WA_NUMBER],
      ["Primary phone", PHONE.label, PHONE.label],
      ["Extra phone 1", PHONES_EXTRA[0]?.label ?? "", PHONES_EXTRA[0]?.label ?? ""],
      ["Extra phone 2", PHONES_EXTRA[1]?.label ?? "", PHONES_EXTRA[1]?.label ?? ""],
      ["Instagram", SOCIAL.instagram, SOCIAL.instagram],
      ["Facebook", SOCIAL.facebook, SOCIAL.facebook],
      ["LinkedIn", SOCIAL.linkedin, SOCIAL.linkedin],
      ["YouTube", SOCIAL.youtube, SOCIAL.youtube],
      ["Dash Marketing", SOCIAL.dash, SOCIAL.dash],
    ]),
    backToIndex(200),
  ];
}

function sectionPairs(enP: Project, arP: Project): [string, string, string][] {
  const rows: [string, string, string][] = [];
  const max = Math.max(enP.sections.length, arP.sections.length);

  for (let i = 0; i < max; i++) {
    const e = enP.sections[i];
    const a = arP.sections[i];
    const prefix = `Section ${i + 1}`;
    if (!e && !a) continue;

    const type = e?.type ?? a?.type ?? "?";
    rows.push([`${prefix} · Type`, type, type]);

    if (type === "note") {
      const enS = e as Extract<ProjectSection, { type: "note" }> | undefined;
      const arS = a as Extract<ProjectSection, { type: "note" }> | undefined;
      rows.push([`${prefix} · Note HTML`, enS?.html ?? "", arS?.html ?? ""]);
    } else if (type === "materials") {
      const enS = e as Extract<ProjectSection, { type: "materials" }> | undefined;
      const arS = a as Extract<ProjectSection, { type: "materials" }> | undefined;
      rows.push([`${prefix} · ID`, enS?.id ?? "", arS?.id ?? ""]);
      rows.push([`${prefix} · Title`, enS?.title ?? "", arS?.title ?? ""]);
      rows.push([`${prefix} · Subtitle`, enS?.sub ?? "", arS?.sub ?? ""]);
      const items = Math.max(enS?.items.length ?? 0, arS?.items.length ?? 0);
      for (let j = 0; j < items; j++) {
        rows.push([
          `${prefix} · Item ${j + 1} title`,
          enS?.items[j]?.title ?? "",
          arS?.items[j]?.title ?? "",
        ]);
        rows.push([
          `${prefix} · Item ${j + 1} text`,
          enS?.items[j]?.text ?? "",
          arS?.items[j]?.text ?? "",
        ]);
      }
      if (enS?.note || arS?.note) {
        rows.push([`${prefix} · Note`, enS?.note ?? "", arS?.note ?? ""]);
      }
    } else if (type === "model3d") {
      const enS = e as Extract<ProjectSection, { type: "model3d" }> | undefined;
      const arS = a as Extract<ProjectSection, { type: "model3d" }> | undefined;
      rows.push([`${prefix} · ID`, enS?.id ?? "", arS?.id ?? ""]);
      rows.push([`${prefix} · Title`, enS?.title ?? "", arS?.title ?? ""]);
      rows.push([`${prefix} · Subtitle`, enS?.sub ?? "", arS?.sub ?? ""]);
      rows.push([`${prefix} · Canvas label`, enS?.canvasLabel ?? "", arS?.canvasLabel ?? ""]);
      rows.push([`${prefix} · Fallback alt`, enS?.fallback.alt ?? "", arS?.fallback.alt ?? ""]);
      rows.push([`${prefix} · Tip`, enS?.tip ?? "", arS?.tip ?? ""]);
      rows.push([`${prefix} · Views label`, enS?.viewsLabel ?? "", arS?.viewsLabel ?? ""]);
      const views = Math.max(enS?.views.length ?? 0, arS?.views.length ?? 0);
      for (let j = 0; j < views; j++) {
        rows.push([
          `${prefix} · View ${j + 1} id`,
          enS?.views[j]?.id ?? "",
          arS?.views[j]?.id ?? "",
        ]);
        rows.push([
          `${prefix} · View ${j + 1} label`,
          enS?.views[j]?.label ?? "",
          arS?.views[j]?.label ?? "",
        ]);
      }
    } else if (type === "lines") {
      const enS = e as Extract<ProjectSection, { type: "lines" }> | undefined;
      const arS = a as Extract<ProjectSection, { type: "lines" }> | undefined;
      rows.push([`${prefix} · ID`, enS?.id ?? "", arS?.id ?? ""]);
      rows.push([`${prefix} · Title`, enS?.title ?? "", arS?.title ?? ""]);
      rows.push([`${prefix} · Subtitle`, enS?.sub ?? "", arS?.sub ?? ""]);
      rows.push([`${prefix} · Note`, enS?.note ?? "", arS?.note ?? ""]);
      const lines = Math.max(enS?.lines.length ?? 0, arS?.lines.length ?? 0);
      for (let j = 0; j < lines; j++) {
        const el = enS?.lines[j];
        const al = arS?.lines[j];
        rows.push([`${prefix} · Line ${j + 1} type`, el?.type ?? "", al?.type ?? ""]);
        rows.push([`${prefix} · Line ${j + 1} name`, el?.name ?? "", al?.name ?? ""]);
        rows.push([`${prefix} · Line ${j + 1} concern`, el?.concern ?? "", al?.concern ?? ""]);
        rows.push([
          `${prefix} · Line ${j + 1} products`,
          (el?.products ?? []).join(", "),
          (al?.products ?? []).join(", "),
        ]);
      }
    }
  }
  return rows;
}

function projectContent(enP: Project, arP: Project, index: number): (Paragraph | Table)[] {
  const n = index + 1;
  const children: (Paragraph | Table)[] = [
    h1(`3.${n} Project: ${stripHtml(enP.hero.title) || enP.slug}`, `project-${enP.slug}`),
    note(`Slug: ${enP.slug}  ·  URL path: /projects/${enP.slug}  (and Arabic equivalent)`),
  ];

  children.push(
    h3("SEO"),
    bilingualTable([
      ["SEO title", enP.seo.title, arP.seo.title],
      ["SEO description", enP.seo.description, arP.seo.description],
      ["Breadcrumb name", enP.seo.breadcrumbName, arP.seo.breadcrumbName],
      ["OG image alt", enP.seo.image.alt, arP.seo.image.alt],
      ["OG image path", enP.seo.image.src, arP.seo.image.src],
    ]),
    spacer(80),
  );

  children.push(
    h3("Breadcrumbs"),
    bilingualTable([
      ["Label (a11y)", enP.crumbs.label, arP.crumbs.label],
      ["Home", enP.crumbs.home, arP.crumbs.home],
      ["Projects", enP.crumbs.projects, arP.crumbs.projects],
      ["Current", enP.crumbs.current, arP.crumbs.current],
    ]),
    spacer(80),
  );

  const specRows: [string, string, string][] = [
    ["Eyebrow", enP.hero.eyebrow, arP.hero.eyebrow],
    ["Title", enP.hero.title, arP.hero.title],
    ["Lede", enP.hero.lede, arP.hero.lede],
    ["Specs label", enP.hero.specsLabel, arP.hero.specsLabel],
  ];
  const specCount = Math.max(enP.hero.specs.length, arP.hero.specs.length);
  for (let i = 0; i < specCount; i++) {
    specRows.push([
      `Spec ${i + 1} · Label`,
      enP.hero.specs[i]?.label ?? "",
      arP.hero.specs[i]?.label ?? "",
    ]);
    specRows.push([
      `Spec ${i + 1} · Value`,
      enP.hero.specs[i]?.value ?? "",
      arP.hero.specs[i]?.value ?? "",
    ]);
  }
  children.push(h3("Hero"), bilingualTable(specRows), spacer(80));

  const galleryRows: [string, string, string][] = [
    ["Gallery label", enP.galleryLabel, arP.galleryLabel],
  ];
  const gCount = Math.max(enP.gallery.length, arP.gallery.length);
  for (let i = 0; i < gCount; i++) {
    const eg = enP.gallery[i];
    const ag = arP.gallery[i];
    galleryRows.push([`Image ${i + 1} · Tag`, eg?.tag ?? "", ag?.tag ?? ""]);
    galleryRows.push([`Image ${i + 1} · Title`, eg?.title ?? "", ag?.title ?? ""]);
    galleryRows.push([`Image ${i + 1} · Kind`, eg?.kind ?? "", ag?.kind ?? ""]);
    galleryRows.push([`Image ${i + 1} · Alt`, eg?.alt ?? "", ag?.alt ?? ""]);
    galleryRows.push([`Image ${i + 1} · Path`, eg?.src ?? "", ag?.src ?? ""]);
  }
  children.push(h3("Gallery"), bilingualTable(galleryRows), spacer(80));

  const secRows = sectionPairs(enP, arP);
  if (secRows.length) {
    children.push(h3("Page Sections"), bilingualTable(secRows), spacer(80));
  }

  children.push(
    h3("Project CTA"),
    bilingualTable([
      ["Script word", enP.cta.script, arP.cta.script],
      ["Title", enP.cta.title, arP.cta.title],
      ["Text", enP.cta.text, arP.cta.text],
      ["Primary button", enP.cta.primary, arP.cta.primary],
      ["WhatsApp button", enP.cta.whatsapp, arP.cta.whatsapp],
      ["WhatsApp href", enP.cta.whatsappHref, arP.cta.whatsappHref],
    ]),
    spacer(80),
  );

  const moreRows: [string, string, string][] = [];
  const mCount = Math.max(enP.more.length, arP.more.length);
  for (let i = 0; i < mCount; i++) {
    moreRows.push([`Related ${i + 1} · Slug`, enP.more[i]?.slug ?? "", arP.more[i]?.slug ?? ""]);
    moreRows.push([`Related ${i + 1} · Title`, enP.more[i]?.title ?? "", arP.more[i]?.title ?? ""]);
  }
  if (moreRows.length) {
    children.push(h3("Related Projects"), bilingualTable(moreRows), spacer(80));
  }

  children.push(
    h3("Homepage Card"),
    bilingualTable([
      ["Card tag", enP.card.tag, arP.card.tag],
      ["Card title", enP.card.title, arP.card.title],
      ["Card subtitle", enP.card.subtitle, arP.card.subtitle],
      ["Card blurb", enP.card.blurb ?? "", arP.card.blurb ?? ""],
      ["Card image alt", enP.card.image.alt, arP.card.image.alt],
      ["Card image path", enP.card.image.src, arP.card.image.src],
    ]),
    backToIndex(200),
  );

  return children;
}

function indexLinkRow(label: string, anchor: string, indent = false): Paragraph {
  return new Paragraph({
    spacing: { after: 80, line: 276 },
    indent: indent ? { left: convertInchesToTwip(0.25) } : undefined,
    children: [
      jumpLink(anchor, label, { size: indent ? 19 : 21, bold: !indent }),
    ],
  });
}

function coverAndIndex(): Paragraph[] {
  const today = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const paras: Paragraph[] = [
    new Paragraph({
      spacing: { before: 800, after: 80 },
      alignment: AlignmentType.CENTER,
      children: [
        new Bookmark({
          id: "doc-top",
          children: [
            new TextRun({
              text: "EVENTS HUB",
              bold: true,
              size: 56,
              color: DARK,
              font: "Calibri",
            }),
          ],
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [
        new TextRun({
          text: "by Dash Marketing",
          size: 28,
          color: MUTED,
          font: "Calibri",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 18, color: LIME, space: 1 },
      },
      spacing: { after: 400 },
      children: [
        new TextRun({
          text: "Website Content Export — English & Arabic",
          bold: true,
          size: 32,
          color: DARK,
          font: "Calibri",
        }),
      ],
    }),
    p(`Exported: ${today}`, {
      align: AlignmentType.CENTER,
      size: 20,
      color: MUTED,
      spacingAfter: 80,
    }),
    p(`Live site: ${SITE_URL}`, {
      align: AlignmentType.CENTER,
      size: 20,
      color: MUTED,
      spacingAfter: 280,
    }),
    p("How to use this document", {
      bold: true,
      size: 22,
      spacingAfter: 100,
      align: AlignmentType.CENTER,
    }),
    p(
      "Click any blue link in the Index below to jump to that section. On every page, use Index in the header/footer, or ↑ Back to Index at the end of each section.",
      { size: 19, spacingAfter: 60, align: AlignmentType.CENTER, color: MUTED },
    ),
    p(
      "Edit text in the English or Arabic table cells. Keep both languages aligned. Mark unused lines — don’t delete rows if you want changes tracked.",
      { size: 19, spacingAfter: 200, align: AlignmentType.CENTER, color: MUTED },
    ),
    pageBreak(),

    // —— Clickable Index ——
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 120, after: 120 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 12, color: LIME, space: 8 },
      },
      children: [
        new Bookmark({
          id: "index",
          children: [
            new TextRun({
              text: "Index — Quick Navigation",
              bold: true,
              size: 36,
              color: DARK,
              font: "Calibri",
            }),
          ],
        }),
      ],
    }),
    note("Click a blue link to jump. Ctrl/Cmd-click in some Word versions. Links also work in Word Online and most desktop Word apps."),

    indexLinkRow("1. Homepage & Site-wide Copy", "sec-homepage"),
    indexLinkRow("1.1 SEO / Browser Meta", "sec-seo", true),
    indexLinkRow("1.2 Header & Navigation", "sec-header", true),
    indexLinkRow("1.3 Hero", "sec-hero", true),
    indexLinkRow("1.4 Marquee Strip", "sec-marquee", true),
    indexLinkRow("1.5 Studio Intro", "sec-intro", true),
    indexLinkRow("1.6 Booth Configurator", "sec-config", true),
    indexLinkRow("1.7 Selected Work (Showcase)", "sec-showcase", true),
    indexLinkRow("1.8 Render → Reality", "sec-r2r", true),
    indexLinkRow("1.9 Services", "sec-services", true),
    indexLinkRow("1.10 Process", "sec-process", true),
    indexLinkRow("1.11 Stats", "sec-stats", true),
    indexLinkRow("1.12 Quote / Contact Form", "sec-quote", true),
    indexLinkRow("1.13 Footer", "sec-footer", true),
    indexLinkRow("1.14 Project Page Shared UI", "sec-project-ui", true),
    spacer(120),
    indexLinkRow("2. Contact & Site Constants", "sec-contact"),
    spacer(120),
    indexLinkRow("3. Project Pages", "sec-projects"),
  ];

  projects.en.forEach((proj, i) => {
    const arP = projects.ar[i];
    const enTitle = stripHtml(proj.hero.title);
    const arTitle = stripHtml(arP?.hero.title ?? "");
    paras.push(
      indexLinkRow(
        `3.${i + 1}  ${enTitle}${arTitle && arTitle !== enTitle ? `  /  ${arTitle}` : ""}`,
        `project-${proj.slug}`,
        true,
      ),
    );
  });

  paras.push(pageBreak());
  return paras;
}

async function main() {
  const body: (Paragraph | Table)[] = [
    ...coverAndIndex(),
    ...homepageContent(en, ar),
    pageBreak(),
    ...contactBlock(),
    pageBreak(),
    h1("3. Project Pages", "sec-projects"),
    note(
      "Each project has matching English and Arabic content side by side. Edit either language; keep field labels so updates can be applied back to the website.",
    ),
  ];

  projects.en.forEach((enP, i) => {
    const arP = projects.ar.find((p) => p.slug === enP.slug) ?? projects.ar[i];
    if (!arP) return;
    if (i > 0) body.push(pageBreak());
    body.push(...projectContent(enP, arP, i));
  });

  const doc = new Document({
    creator: "EVENTS HUB · Dash Marketing",
    title: "EVENTS HUB Website Content — EN & AR",
    description: "Full bilingual website copy export for editorial review",
    styles: {
      default: {
        document: {
          run: { font: "Calibri", size: 20, color: DARK },
          paragraph: { spacing: { after: 60, line: 276 } },
        },
        heading1: {
          run: { font: "Calibri", size: 36, bold: true, color: DARK },
          paragraph: { spacing: { before: 360, after: 160 }, keepNext: true },
        },
        heading2: {
          run: { font: "Calibri", size: 28, bold: true, color: DARK },
          paragraph: { spacing: { before: 280, after: 120 }, keepNext: true },
        },
        heading3: {
          run: { font: "Calibri", size: 22, bold: true, color: MUTED },
          paragraph: { spacing: { before: 200, after: 80 }, keepNext: true },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4
            margin: {
              top: convertInchesToTwip(0.75),
              bottom: convertInchesToTwip(0.75),
              left: convertInchesToTwip(0.7),
              right: convertInchesToTwip(0.7),
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                border: {
                  bottom: { style: BorderStyle.SINGLE, size: 6, color: LIME, space: 4 },
                },
                spacing: { after: 80 },
                children: [
                  new TextRun({
                    text: "EVENTS HUB  ·  Website Content EN / AR",
                    size: 15,
                    color: MUTED,
                    font: "Calibri",
                  }),
                  new TextRun({
                    text: "     ",
                    size: 15,
                    font: "Calibri",
                  }),
                  jumpLink("index", "Index", { size: 15, bold: true }),
                  new TextRun({
                    text: "  ·  ",
                    size: 15,
                    color: MUTED,
                    font: "Calibri",
                  }),
                  jumpLink("doc-top", "Top", { size: 15 }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                border: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: BORDER, space: 6 },
                },
                spacing: { before: 60 },
                children: [
                  jumpLink("index", "↑ Index", { size: 15, bold: true }),
                  new TextRun({
                    text: "  ·  ",
                    size: 15,
                    color: MUTED,
                    font: "Calibri",
                  }),
                  jumpLink("doc-top", "Top", { size: 15 }),
                  new TextRun({
                    text: "                                      Page ",
                    size: 15,
                    color: MUTED,
                    font: "Calibri",
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 15,
                    color: MUTED,
                    font: "Calibri",
                  }),
                  new TextRun({
                    text: "  ·  Dash Marketing",
                    size: 15,
                    color: MUTED,
                    font: "Calibri",
                  }),
                ],
              }),
            ],
          }),
        },
        children: body,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, buffer);
  console.log(`Wrote ${OUT}`);
  console.log(`Projects: ${projects.en.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
