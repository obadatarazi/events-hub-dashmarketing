import type { Lang } from "@/content/types";
import { BASE_PATH, homePath } from "@/lib/paths";

/** /projects/ and /ar/projects/ have no listing page: send visitors to the homepage rail. */
export function ProjectsRedirect({ lang }: { lang: Lang }) {
  const target = `${BASE_PATH}${homePath(lang)}#projects`;
  return (
    <>
      <meta httpEquiv="refresh" content={`0; url=${target}`} />
      <p style={{ padding: 40 }}>
        <a href={target} style={{ color: "#BEFA02" }}>{lang === "ar" ? "شاهد أعمالنا" : "See our projects"}</a>
      </p>
    </>
  );
}
