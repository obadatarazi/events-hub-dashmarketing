import type { Lang } from "@/content/types";
import { Rich } from "./Rich";

/** Latin runs (brand and show names) inside Arabic copy get their own isolate so mixed text keeps its reading order. */
export function isolateLatin(html: string): string {
  return html
    .split(/(<[^>]+>)/)
    .map((part) =>
      part.startsWith("<")
        ? part
        : part
            .replace(/&#?\w+;|[A-Za-z][A-Za-z0-9&.\-]*(?: [A-Za-z0-9&.\-]+)*/g, (m) => (m.startsWith("&") ? m : `<bdi>${m}</bdi>`))
            .replace(/\+963 983 639 859/g, '<bdi dir="ltr">+963 983 639 859</bdi>'),
    )
    .join("");
}

export function Bidi({ lang, html }: { lang: Lang; html: string }) {
  return <Rich html={lang === "ar" ? isolateLatin(html) : html} />;
}
