import parse from "html-react-parser";
import type { Rich as RichText } from "@/content/types";

/** Renders trusted content copy that may contain inline tags (<bdi>, <b>, <a>, <br>, <span class="script">). */
export function Rich({ html }: { html: RichText }) {
  return <>{html.includes("<") || html.includes("&") ? parse(html) : html}</>;
}
