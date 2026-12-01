export type Lang = "en" | "ar";

/** Copy that may contain inline markup such as <bdi>, <b>, <em> or <a>. Rendered with <Rich />. */
export type Rich = string;

export type Dir = "ltr" | "rtl";

export interface Picture {
  src: string; // path under /assets, e.g. "photos/texpo-damascus/wide.jpg"
  alt: string;
  width: number;
  height: number;
}

export interface ProjectFigure extends Picture {
  layout: string[]; // p-fig modifiers: full, half, third, tall
  tag: Rich;
  title: Rich;
  kind?: Rich;
}

export interface Spec {
  label: Rich;
  value: Rich;
  dir?: Dir;
}

export interface ProductLine {
  color: string;
  type: Rich;
  name: string;
  concern: Rich;
  products: string[];
}

export type ProjectSection =
  | { type: "note"; html: Rich }
  | { type: "materials"; id: string; title: Rich; sub?: Rich; items: { title: Rich; text: Rich }[]; note?: Rich }
  | {
      type: "model3d";
      id: string;
      title: Rich;
      sub: Rich;
      canvasLabel: string;
      fallback: Picture;
      tip: Rich;
      viewsLabel: string;
      views: { id: string; label: Rich }[];
    }
  | { type: "lines"; id: string; title: Rich; sub: Rich; lines: ProductLine[]; note: Rich };

export interface ProjectCard {
  image: Picture;
  tag: Rich;
  title: Rich;
  subtitle: Rich;
  subtitleDir?: Dir;
  blurb?: Rich;
}

export interface Project {
  slug: string;
  lang: Lang;
  seo: {
    title: string;
    description: string;
    image: Picture;
    breadcrumbName: string;
  };
  crumbs: { label: string; home: Rich; projects: Rich; current: Rich };
  hero: { eyebrow: Rich; title: Rich; lede: Rich; specsLabel: string; specs: Spec[] };
  galleryLabel: string;
  gallery: ProjectFigure[];
  sections: ProjectSection[];
  cta: { script: Rich; title: Rich; text: Rich; primary: Rich; whatsapp: Rich; whatsappHref: string };
  more: { slug: string; title: Rich }[];
  card: ProjectCard;
}
