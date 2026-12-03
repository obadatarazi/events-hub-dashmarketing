import type { Rich, Spec } from "../types";

export const PAGE_IDS = [
  "exhibition-stand-design-syria",
  "syrian-international-stands",
  "best-exhibition-stand-companies",
  "services",
  "faq",
] as const;
export type PageId = (typeof PAGE_IDS)[number];

export interface Faq {
  q: string;
  a: string;
}

export type Block =
  | { type: "text"; title: Rich; paragraphs: Rich[] }
  | { type: "cards"; title: Rich; intro?: Rich; items: { title: Rich; text: Rich }[]; ordered?: boolean }
  | { type: "projects"; title: Rich; intro?: Rich; slugs: string[] }
  | { type: "faq"; title: Rich; items: Faq[] };

export interface LandingPage {
  id: PageId;
  seo: {
    title: string;
    description: string;
    breadcrumbName: string;
    /** photo under assets/ used as the background of the share card (the logo is added on top) */
    shareImage: string;
    shareAlt: string;
  };
  hero: { eyebrow: Rich; title: Rich; lede: Rich; specsLabel: string; specs: Spec[] };
  blocks: Block[];
  related: PageId[];
  cta: { script: Rich; title: Rich; text: Rich; primary: Rich; whatsapp: Rich; whatsappText: string };
}

export interface PagesDict {
  crumbsLabel: string;
  home: string;
  relatedKicker: string;
  go: string;
  viewProject: string;
  pageTitles: Record<PageId, string>;
  pages: Record<PageId, LandingPage>;
}
