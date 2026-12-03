import Link from "next/link";
import { dicts } from "@/content/dict";
import { pagesDicts } from "@/content/pages";
import type { Block, LandingPage as LandingPageData } from "@/content/pages/types";
import { getProject } from "@/content/projects";
import { WA_NUMBER } from "@/content/site";
import type { Lang } from "@/content/types";
import { asset, homePath, pagePath, projectPath } from "@/lib/paths";
import { pageSchema } from "@/lib/schema";
import { SiteFooter } from "../layout/SiteFooter";
import { SiteHeader } from "../layout/SiteHeader";
import { PageMotion } from "../motion/PageMotion";
import { JsonLd } from "../seo/JsonLd";
import { Bidi } from "../Bidi";
import { Rich } from "../Rich";
import { Split } from "../Split";

function Blocks({ lang, blocks }: { lang: Lang; blocks: Block[] }) {
  const t = pagesDicts[lang];
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.type) {
          case "text":
            return (
              <section key={i} className="lp-sec">
                <div className="wrap lp-narrow">
                  <h2><Rich html={b.title} /></h2>
                  {b.paragraphs.map((p, j) => <p key={j}><Bidi lang={lang} html={p} /></p>)}
                </div>
              </section>
            );
          case "cards":
            return (
              <section key={i} className="lp-sec">
                <div className="wrap">
                  <h2><Rich html={b.title} /></h2>
                  {b.intro && <p className="lp-intro"><Bidi lang={lang} html={b.intro} /></p>}
                  <ol className={`lp-grid${b.ordered ? " is-ordered" : ""}`}>
                    {b.items.map((it, j) => (
                      <li key={j} className="lp-card">
                        {b.ordered && <span className="tl-n">{String(j + 1).padStart(2, "0")}</span>}
                        <h3><Bidi lang={lang} html={it.title} /></h3>
                        <p><Bidi lang={lang} html={it.text} /></p>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>
            );
          case "projects":
            return (
              <section key={i} className="lp-sec">
                <div className="wrap">
                  <h2><Rich html={b.title} /></h2>
                  {b.intro && <p className="lp-intro"><Bidi lang={lang} html={b.intro} /></p>}
                  <ul className="lp-projects">
                    {b.slugs.map((slug) => {
                      const p = getProject(lang, slug);
                      if (!p) return null;
                      const img = p.card.image;
                      return (
                        <li key={slug}>
                          <Link className="lp-proj" href={projectPath(lang, slug)} hrefLang={lang}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={asset(img.src)} alt={img.alt} width={img.width} height={img.height} loading="lazy" decoding="async" />
                            <span className="lp-proj-cap">
                              <b><Rich html={p.card.title} /></b>
                              <em dir={p.card.subtitleDir}><Rich html={p.card.subtitle} /></em>
                              <span className="h-go">{t.viewProject}</span>
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </section>
            );
          case "faq":
            return (
              <section key={i} className="lp-sec">
                <div className="wrap lp-narrow">
                  <h2><Rich html={b.title} /></h2>
                  <div className="lp-faq">
                    {b.items.map((f, j) => (
                      <details key={j} className="lp-q">
                        <summary><h3><Bidi lang={lang} html={f.q} /></h3></summary>
                        <p><Bidi lang={lang} html={f.a} /></p>
                      </details>
                    ))}
                  </div>
                </div>
              </section>
            );
        }
      })}
    </>
  );
}

export function LandingPage({ lang, page }: { lang: Lang; page: LandingPageData }) {
  const dict = dicts[lang];
  const t = pagesDicts[lang];
  const home = homePath(lang);
  const { hero, cta } = page;
  const wa = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(cta.whatsappText)}`;
  return (
    <div className="proj lp">
      <JsonLd data={pageSchema(lang, page, t.home)} />
      <a className="skip-link" href="#main">{dict.skip}</a>
      <SiteHeader dict={dict} page={{ kind: "page", id: page.id }} />
      <main id="main">
        <section className="p-hero">
          <div className="wrap">
            <nav className="crumbs" aria-label={t.crumbsLabel}>
              <ol>
                <li><Link href={home}>{t.home}</Link></li>
                <li><span aria-current="page">{page.seo.breadcrumbName}</span></li>
              </ol>
            </nav>
            <p className="eyebrow"><i className="dot"></i> <Rich html={hero.eyebrow} /></p>
            <Split as="h1" html={hero.title} />
            <p className="lede"><Bidi lang={lang} html={hero.lede} /></p>
            <dl className="p-specs" aria-label={hero.specsLabel}>
              {hero.specs.map((s, i) => (
                <div key={i}><dt><Rich html={s.label} /></dt><dd dir={s.dir}><Bidi lang={lang} html={s.value} /></dd></div>
              ))}
            </dl>
          </div>
        </section>

        <Blocks lang={lang} blocks={page.blocks} />

        <section className="wrap lp-end">
          <div className="custom-band p-cta">
            <div>
              <p className="script"><Rich html={cta.script} /></p>
              <h2 className="lp-cta-title"><Rich html={cta.title} /></h2>
              <p><Bidi lang={lang} html={cta.text} /></p>
            </div>
            <div className="p-actions">
              <Link className="btn btn-primary magnetic" href={`${home}#quote`}><span><Rich html={cta.primary} /></span></Link>
              <a className="btn btn-ghost magnetic" href={wa} target="_blank" rel="noopener"><span><Rich html={cta.whatsapp} /></span></a>
            </div>
          </div>
          {page.related.map((id) => (
            <Link key={id} className="p-more" href={pagePath(lang, id)} hrefLang={lang}>
              <span className="section-kicker">{t.relatedKicker}</span>
              <b>{t.pageTitles[id]}</b>
              <span className="go">{t.go}</span>
            </Link>
          ))}
        </section>
      </main>
      <SiteFooter dict={dict} page={{ kind: "page", id: page.id }} />
      <PageMotion />
    </div>
  );
}
