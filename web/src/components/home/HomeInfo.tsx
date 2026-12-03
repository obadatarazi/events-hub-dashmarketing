import Link from "next/link";
import type { Dict } from "@/content/dict";
import { pagesDicts } from "@/content/pages";
import { PAGE_IDS } from "@/content/pages/types";
import { pagePath } from "@/lib/paths";
import { Bidi } from "../Bidi";
import { Rich } from "../Rich";

/** Visible, crawlable keyword copy + FAQ + guide links. Same answers are in the FAQPage schema. */
export function HomeInfo({ dict }: { dict: Dict }) {
  const i = dict.info;
  const t = pagesDicts[dict.lang];
  return (
    <section className="info" id="about">
      <div className="wrap info-cols">
        <div className="info-copy">
          <p className="section-kicker">{i.kicker}</p>
          <h2><Rich html={i.title} /></h2>
          {i.paragraphs.map((p, n) => <p key={n}><Bidi lang={dict.lang} html={p} /></p>)}
          <h3 className="info-sub">{i.guidesTitle}</h3>
          <nav className="info-links" aria-label={i.guidesTitle}>
            {PAGE_IDS.map((id) => <Link key={id} href={pagePath(dict.lang, id)} hrefLang={dict.lang}>{t.pageTitles[id]}</Link>)}
          </nav>
        </div>
        <div>
          <h3 className="info-sub" style={{ marginTop: 0 }}>{i.faqTitle}</h3>
          <div className="lp-faq">
            {i.faq.map((f, n) => (
              <details key={n} className="lp-q">
                <summary><h3><Bidi lang={dict.lang} html={f.q} /></h3></summary>
                <p><Bidi lang={dict.lang} html={f.a} /></p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
