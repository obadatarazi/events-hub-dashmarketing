import type { Lang } from "../types";
import ar from "./ar";
import en from "./en";
import { PAGE_IDS, type LandingPage, type PageId, type PagesDict } from "./types";

export const pagesDicts: Record<Lang, PagesDict> = { en, ar };
export { PAGE_IDS };
export type { LandingPage, PageId, PagesDict };

export function getPage(lang: Lang, id: string): LandingPage | undefined {
  return (PAGE_IDS as readonly string[]).includes(id) ? pagesDicts[lang].pages[id as PageId] : undefined;
}
