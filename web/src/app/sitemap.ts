import type { MetadataRoute } from "next";
import { PAGE_IDS } from "@/content/pages";
import { projectSlugs } from "@/content/projects";
import { LAST_MODIFIED } from "@/content/site";
import { absolute, homePath, pagePath, projectPath } from "@/lib/paths";

export const dynamic = "force-static";

type Entry = MetadataRoute.Sitemap[number];

/** Every indexable URL, once per language, each pointing at its hreflang pair. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pair = (pathFor: (l: "ar" | "en") => string, priority: number, changeFrequency: Entry["changeFrequency"]): Entry[] =>
    (["ar", "en"] as const).map((l) => ({
      url: absolute(pathFor(l)),
      lastModified: LAST_MODIFIED,
      changeFrequency,
      priority: l === "ar" ? priority : Math.max(priority - 0.1, 0.1),
      alternates: { languages: { ar: absolute(pathFor("ar")), en: absolute(pathFor("en")), "x-default": absolute(pathFor("ar")) } },
    }));
  return [
    ...pair(homePath, 1, "weekly"),
    ...PAGE_IDS.flatMap((id) => pair((l) => pagePath(l, id), 0.9, "monthly")),
    ...projectSlugs.flatMap((slug) => pair((l) => projectPath(l, slug), 0.7, "monthly")),
  ];
}
