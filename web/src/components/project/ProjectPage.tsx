import Link from "next/link";
import type { CSSProperties } from "react";
import { dicts } from "@/content/dict";
import { getProject } from "@/content/projects";
import type { Project, ProjectSection } from "@/content/types";
import { absolute, homePath, projectPath } from "@/lib/paths";
import { SiteFooter } from "../layout/SiteFooter";
import { SiteHeader } from "../layout/SiteHeader";
import { PageMotion } from "../motion/PageMotion";
import { Rich } from "../Rich";
import { Split } from "../Split";
import { Gallery } from "./Gallery";
import { MerakiModel } from "./MerakiModel";

function Section({ section }: { section: ProjectSection }) {
  switch (section.type) {
    case "note":
      return (
        <section className="p-section">
          <div className="wrap"><p className="fine p-note"><Rich html={section.html} /></p></div>
        </section>
      );
    case "materials":
      return (
        <section className="p-section" aria-labelledby={section.id}>
          <div className="wrap">
            <Split id={section.id} html={section.title} />
            {section.sub && <p className="section-sub"><Rich html={section.sub} /></p>}
            <ol className="p-materials">
              {section.items.map((it, i) => <li key={i}><b><Rich html={it.title} /></b><Rich html={it.text} /></li>)}
            </ol>
            {section.note && <p className="fine p-note"><Rich html={section.note} /></p>}
          </div>
        </section>
      );
    case "model3d":
      return <MerakiModel section={section} />;
    case "lines":
      return (
        <section className="p-section" aria-labelledby={section.id}>
          <div className="wrap">
            <Split id={section.id} html={section.title} />
            <p className="section-sub p-lines-sub"><Rich html={section.sub} /></p>
            <ul className="p-lines">
              {section.lines.map((l) => (
                <li key={l.name} style={{ "--c": l.color } as CSSProperties}>
                  <span className="pl-type"><Rich html={l.type} /></span>
                  <b dir="ltr">{l.name}</b>
                  <span className="pl-for"><Rich html={l.concern} /></span>
                  <ul>{l.products.map((p) => <li key={p} dir="ltr">{p}</li>)}</ul>
                </li>
              ))}
            </ul>
            <p className="fine p-note"><Rich html={section.note} /></p>
          </div>
        </section>
      );
  }
}

export function ProjectPage({ project }: { project: Project }) {
  const dict = dicts[project.lang];
  const lang = project.lang;
  const home = homePath(lang);
  const { hero, crumbs, cta } = project;
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "EVENTS HUB", item: absolute(home) },
      { "@type": "ListItem", position: 2, name: lang === "ar" ? dicts.ar.header.nav.projects : "Projects", item: absolute(`${home}#projects`) },
      { "@type": "ListItem", position: 3, name: project.seo.breadcrumbName, item: absolute(projectPath(lang, project.slug)) },
    ],
  };

  return (
    <div className="proj">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
      <a className="skip-link" href="#main">{dict.skip}</a>
      <SiteHeader dict={dict} page={{ kind: "project", slug: project.slug }} />
      <main id="main">
        <section className="p-hero">
          <div className="wrap">
            <nav className="crumbs" aria-label={crumbs.label}>
              <ol>
                <li><Link href={home}><Rich html={crumbs.home} /></Link></li>
                <li><Link href={`${home}#projects`}><Rich html={crumbs.projects} /></Link></li>
                <li><span aria-current="page"><Rich html={crumbs.current} /></span></li>
              </ol>
            </nav>
            <p className="eyebrow"><i className="dot"></i> <Rich html={hero.eyebrow} /></p>
            <Split as="h1" html={hero.title} />
            <p className="lede"><Rich html={hero.lede} /></p>
            <dl className="p-specs" aria-label={hero.specsLabel}>
              {hero.specs.map((s, i) => (
                <div key={i}><dt><Rich html={s.label} /></dt><dd dir={s.dir}><Rich html={s.value} /></dd></div>
              ))}
            </dl>
          </div>
        </section>

        <Gallery label={project.galleryLabel} figures={project.gallery} dict={dict} />

        {project.sections.map((s, i) => <Section key={i} section={s} />)}

        <section className="wrap">
          <div className="custom-band p-cta">
            <div>
              <p className="script"><Rich html={cta.script} /></p>
              <h3><Rich html={cta.title} /></h3>
              <p><Rich html={cta.text} /></p>
            </div>
            <div className="p-actions">
              <Link className="btn btn-primary magnetic" href={`${home}#quote`}><span><Rich html={cta.primary} /></span></Link>
              <a className="btn btn-ghost magnetic" href={cta.whatsappHref} target="_blank" rel="noopener"><span><Rich html={cta.whatsapp} /></span></a>
            </div>
          </div>
          {project.more.map((m) => (
            <Link key={m.slug} className="p-more" href={projectPath(lang, m.slug)} hrefLang={lang}>
              <span className="section-kicker">{dict.project.moreKicker}</span>
              <b><Rich html={m.title} /></b>
              <span className="go">{dict.project.arrow}</span>
            </Link>
          ))}
        </section>
      </main>
      <SiteFooter dict={dict} page={{ kind: "project", slug: project.slug }} />
      <PageMotion />
    </div>
  );
}

export function projectOrThrow(lang: "en" | "ar", slug: string) {
  const p = getProject(lang, slug);
  if (!p) throw new Error(`Unknown project ${lang}/${slug}`);
  return p;
}
