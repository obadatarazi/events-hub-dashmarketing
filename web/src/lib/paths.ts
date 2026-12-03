import type { Lang } from "@/content/types";
import { SITE_URL } from "@/content/site";

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** URL of a file in public/assets, for <img src> and other non-<Link> attributes. */
export const asset = (path: string) => `${BASE_PATH}/assets/${path}`;

/** Router paths (no basePath: next/link adds it). Arabic is the default, unprefixed route. */
export const homePath = (lang: Lang) => (lang === "en" ? "/en/" : "/");
export const projectPath = (lang: Lang, slug: string) => `${lang === "en" ? "/en" : ""}/projects/${slug}/`;

/** Keyword landing pages (content/pages). Same slug in both languages. */
export const pagePath = (lang: Lang, id: string) => `${lang === "en" ? "/en" : ""}/${id}/`;

/** Absolute public URLs for canonical, hreflang and Open Graph tags. */
export const absolute = (path: string) => `${SITE_URL}${path}`;
export const absoluteAsset = (path: string) => `${SITE_URL}/assets/${path}`;
