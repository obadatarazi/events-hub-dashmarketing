import type { Lang } from "../types";
import ar from "./ar";
import en from "./en";
import type { Dict } from "./types";

export const dicts: Record<Lang, Dict> = { en, ar };
export type { Dict } from "./types";
