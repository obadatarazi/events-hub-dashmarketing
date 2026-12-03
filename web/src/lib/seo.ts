import type { Metadata, Viewport } from "next";
import { dicts } from "@/content/dict";
import { getProject } from "@/content/projects";
import { HOME_OG_IMAGE } from "@/content/site";
import type { Lang } from "@/content/types";
import { absolute, absoluteAsset, BASE_PATH, homePath, projectPath } from "./paths";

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
  image: { src: string; width: number; height: number; alt?: string };
  siteName?: string;
};

function build({ lang, pathFor, title, description, ogTitle, image, siteName }: PageSeo): Metadata {
  const dict = dicts[lang];
  const url = absolute(pathFor(lang));
  return {
    title,
    description,
    icons,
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
      images: [{ url: absoluteAsset(image.src), width: image.width, height: image.height, alt: image.alt || undefined }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export function homeMetadata(lang: Lang): Metadata {
  const d = dicts[lang];
  return build({ lang, pathFor: homePath, title: d.meta.title, description: d.meta.description, ogTitle: d.meta.ogTitle, image: HOME_OG_IMAGE });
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
    image: p.seo.image,
    siteName: "EVENTS HUB by Dash Marketing",
  });
}

/** /projects/ has no page of its own: it bounces to the homepage rail. */
export function projectsIndexMetadata(lang: Lang): Metadata {
  return {
    title: lang === "ar" ? "أعمالنا | EVENTS HUB من داش ماركتنغ" : "Projects | EVENTS HUB by Dash Marketing",
    robots: { index: false, follow: true },
    alternates: { canonical: absolute(`${homePath(lang)}#projects`) },
    icons,
  };
}
