import type { Dir, Lang, Rich } from "../types";
import type { Faq } from "../pages/types";

export type BoothSize = "3x3" | "6x3" | "6x6" | "island";
export type BoothModule = "desk" | "ledwall" | "kiosks" | "sign" | "meeting";
export type QuoteField = "name" | "company" | "email" | "phone" | "type" | "event" | "dates";

export interface Dict {
  lang: Lang;
  dir: Dir;
  locale: string;
  altLocale: string;
  meta: { title: string; description: string; ogTitle: string };
  skip: string;
  loaderSub: string;
  header: {
    logoLabel: string;
    navLabel: string;
    nav: { configure: string; projects: string; services: string; process: string; contact: string };
    langLabel: string;
    cta: string;
    openMenu: string;
  };
  hero: {
    canvasLabel: string;
    fallbackAlt: string;
    hotspots: { anchor: "desk" | "ledwall" | "kiosks" | "lighting"; title: string; body: string }[];
    cardKicker: string;
    cardClose: string;
    cardLink: string;
    eyebrow: Rich;
    title: Rich;
    lede: Rich;
    ctaBuild: string;
    ctaQuote: string;
    hint: string;
    scrollCue: string;
  };
  marquee: string[];
  intro: { kicker: string; statement: Rich };
  config: {
    kicker: string;
    title: Rich;
    sub: string;
    canvasLabel: string;
    fallbackAlt: string;
    tip: string;
    dragHint: string;
    reset: string;
    legends: [string, string, string];
    sizeButtons: Record<BoothSize, string>;
    swatches: { value: string; title: string }[];
    customTitle: string;
    customLabel: string;
    modules: Record<BoothModule, string>;
    request: string;
    fine: string;
    summary: { size: string; accent: string; modules: string; shellOnly: string; sep: string; sizes: Record<BoothSize, string> };
  };
  showcase: { kicker: string; title: Rich; sub: Rich; go: string; cta: { script: string; title: string; text: string; button: string } };
  r2r: { kicker: string; title: Rich; sub: string; realAlt: string; renderAlt: string; labelL: string; labelR: string; rangeLabel: string; fine: string };
  services: { kicker: string; title: Rich; sub: string; items: { title: Rich; text: string }[] };
  process: { kicker: string; title: Rich; sub: string; steps: { title: string; text: string }[] };
  stats: { count: number; suffix: string; label: string }[];
  info: { kicker: string; title: Rich; paragraphs: Rich[]; faqTitle: string; faq: Faq[]; guidesTitle: string };
  quote: {
    kicker: string;
    title: Rich;
    sub: string;
    points: string[];
    waInline: string;
    offices: string;
    form: {
      name: string; namePh: string;
      company: string; companyPh: string;
      email: string; emailPh: string;
      phone: string; phonePh: string;
      type: string; types: string[];
      size: string;
      sizeGroups: { label?: string; options: { value: string; label: string }[] }[];
      customSize: string; customSizePh: string;
      event: string; eventPh: string;
      dates: string; datesPh: string;
      msg: string; msgPh: string;
      send: string;
    };
    wa: {
      hi: string;
      fields: Record<QuoteField, string>;
      boothLine: string;
      boothSize: string;
      needName: string;
      needCustomSize: string;
      opening: string;
      carryTitle: string;
      accentWord: string;
    };
  };
  footer: {
    big: Rich;
    cta: string;
    brandDir?: Dir;
    blurb: Rich;
    explore: string;
    contact: string;
    whatsapp: string;
    officesTitle: string;
    offices: string[];
    follow: string;
    guides: string;
    social: { instagram: string; facebook: string; linkedin: string; youtube: string };
  };
  waFloat: string;
  project: { moreKicker: string; arrow: string; lightbox: { label: string; close: string; prev: string; next: string } };
}
