import type { Metadata, Viewport } from "next";
import { dicts } from "@/content/dict";
import { getPage, pagesDicts } from "@/content/pages";
import { getProject } from "@/content/projects";
import { OG_SIZE, OG_SQUARE, SITE_NAME, SITE_NAME_AR, ogImage } from "@/content/site";
import type { Lang } from "@/content/types";
import { absolute, absoluteAsset, BASE_PATH, homePath, pagePath, projectPath } from "./paths";

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#000000" };

const icons: Metadata["icons"] = {
  icon: [
    { url: `${BASE_PATH}/assets/favicon.ico`, sizes: "any" },
    { url: `${BASE_PATH}/assets/favicon-32.png`, type: "image/png", sizes: "32x32" },
    { url: `${BASE_PATH}/assets/icon-192.png`, type: "image/png", sizes: "192x192" },
  ],
  apple: `${BASE_PATH}/assets/apple-touch-icon.png`,
};

type PageSeo = {
  lang: Lang;
  pathFor: (lang: Lang) => string;
  title: string;
  description: string;
  ogTitle: string;
  /** key of the generated share card in assets/og (every card carries the EVENTS HUB logo) */
  card: string;
  cardAlt: string;
};

function build({ lang, pathFor, title, description, ogTitle, card, cardAlt }: PageSeo): Metadata {
  const dict = dicts[lang];
  const url = absolute(pathFor(lang));
  const share = ogImage(card, cardAlt);
  const siteName = lang === "ar" ? SITE_NAME_AR : SITE_NAME;
  return {
    title: { absolute: title },
    description,
    applicationName: SITE_NAME,
    authors: [{ name: SITE_NAME, url: absolute(homePath(lang)) }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    icons,
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    alternates: {
      canonical: url,
      languages: { en: absolute(pathFor("en")), ar: absolute(pathFor("ar")), "x-default": absolute(pathFor("ar")) },
    },
    openGraph: {
      title: ogTitle,
      description,
      type: "website",
      url,
      siteName,
      locale: dict.locale,
      alternateLocale: dict.altLocale,
      images: [
        { url: absoluteAsset(share.src), width: OG_SIZE.width, height: OG_SIZE.height, alt: cardAlt, type: "image/jpeg" },
        { url: absoluteAsset(OG_SQUARE.src), width: OG_SQUARE.width, height: OG_SQUARE.height, alt: `${SITE_NAME} logo`, type: "image/png" },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [{ url: absoluteAsset(share.src), alt: cardAlt }],
    },
  };
}

export function homeMetadata(lang: Lang): Metadata {
  const d = dicts[lang];
  return build({
    lang,
    pathFor: homePath,
    title: d.meta.title,
    description: d.meta.description,
    ogTitle: d.meta.ogTitle,
    card: `home-${lang}`,
    cardAlt: lang === "ar" ? "شعار EVENTS HUB فوق تصوّر جناح هوية EVENTS HUB بالأسود والإضاءة الليمونية" : "EVENTS HUB logo over the EVENTS HUB brand exhibition booth concept, black with lime lighting",
  });
}

export function projectMetadata(lang: Lang, slug: string): Metadata {
  const p = getProject(lang, slug);
  if (!p) return {};
  return build({
    lang,
    pathFor: (l) => projectPath(l, slug),
    title: p.seo.title,
    description: p.seo.description,
    ogTitle: p.seo.title,
    card: `project-${slug}-${lang}`,
    cardAlt: p.seo.image.alt,
  });
}

export function pageMetadata(lang: Lang, id: string): Metadata {
  const p = getPage(lang, id);
  if (!p) return {};
  return build({
    lang,
    pathFor: (l) => pagePath(l, id),
    title: p.seo.title,
    description: p.seo.description,
    ogTitle: p.seo.title,
    card: `page-${id}-${lang}`,
    cardAlt: p.seo.shareAlt,
  });
}

export const pageIds = (lang: Lang) => Object.keys(pagesDicts[lang].pages);

/** /projects/ has no page of its own: it bounces to the homepage rail. */
export function projectsIndexMetadata(lang: Lang): Metadata {
  return {
    title: lang === "ar" ? "أعمالنا | EVENTS HUB من داش ماركتنغ" : "Projects | EVENTS HUB by Dash Marketing",
    robots: { index: false, follow: true },
    alternates: { canonical: absolute(homePath(lang)) },
    icons,
  };
}
