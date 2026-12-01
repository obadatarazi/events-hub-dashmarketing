import Link from "next/link";
import type { Dict } from "@/content/dict";
import type { Project } from "@/content/types";
import { asset, projectPath } from "@/lib/paths";
import { SERVICE_ICONS } from "../layout/icons";
import { Rich } from "../Rich";
import { Split } from "../Split";

function SectionHead({ kicker, title, sub }: { kicker: string; title: string; sub: string }) {
  return (
    <div className="section-head">
      <div>
        <p className="section-kicker">{kicker}</p>
        <Split html={title} />
      </div>
      <p className="section-sub"><Rich html={sub} /></p>
    </div>
  );
}

export function Marquee({ items }: { items: string[] }) {
  const row = (copy: number) => items.flatMap((s, i) => [<span key={`${copy}s${i}`}>{s}</span>, <b key={`${copy}b${i}`}>✦</b>]);
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">{row(0)}{row(1)}</div>
    </div>
  );
}

export function Intro({ dict }: { dict: Dict }) {
  return (
    <section className="section intro" id="intro">
      <div className="wrap">
        <p className="section-kicker">{dict.intro.kicker}</p>
        <Split as="p" className="big-statement" mode="words" html={dict.intro.statement} />
      </div>
    </section>
  );
}

export function Showcase({ dict, projects }: { dict: Dict; projects: Project[] }) {
  const s = dict.showcase;
  return (
    <section className="showcase" id="projects">
      <div className="showcase-pin">
        <div className="showcase-head wrap">
          <div>
            <p className="section-kicker">{s.kicker}</p>
            <Split html={s.title} />
          </div>
          <p className="section-sub"><Rich html={s.sub} /></p>
        </div>
        <div className="h-track" id="h-track">
          {projects.map(({ slug, card }) => (
            <Link key={slug} className="h-card h-card--wide h-card--link" href={projectPath(dict.lang, slug)}>
              <div className="h-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset(card.image.src)} alt={card.image.alt} width={card.image.width} height={card.image.height} loading="lazy" />
              </div>
              <div className="h-cap">
                <span className="tag"><Rich html={card.tag} /></span>
                <b><Rich html={card.title} /></b>
                <em dir={card.subtitleDir}><Rich html={card.subtitle} /></em>
                {card.blurb && <p><Rich html={card.blurb} /></p>}
                <span className="h-go">{s.go}</span>
              </div>
            </Link>
          ))}
          <div className="h-card h-card--cta">
            <p className="script">{s.cta.script}</p>
            <h3>{s.cta.title}</h3>
            <p>{s.cta.text}</p>
            <a className="btn btn-primary magnetic" href="#quote"><span>{s.cta.button}</span></a>
          </div>
        </div>
        <div className="h-progress"><i id="h-progress"></i></div>
      </div>
    </section>
  );
}

export function Services({ dict }: { dict: Dict }) {
  const s = dict.services;
  return (
    <section className="section services" id="services">
      <div className="wrap">
        <SectionHead kicker={s.kicker} title={s.title} sub={s.sub} />
        <div className="svc-grid">
          {s.items.map((it, i) => (
            <article key={i} className="svc">
              <svg className="ico" viewBox="0 0 48 48">{SERVICE_ICONS[i]}</svg>
              <h3><Rich html={it.title} /></h3>
              <p>{it.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Process({ dict }: { dict: Dict }) {
  const p = dict.process;
  return (
    <section className="section process" id="process">
      <div className="wrap">
        <SectionHead kicker={p.kicker} title={p.title} sub={p.sub} />
        <div className="tl-wrap">
          <ol className="timeline" id="timeline">
            {p.steps.map((st, i) => (
              <li key={i}><span className="tl-n">{String(i + 1).padStart(2, "0")}</span><h3>{st.title}</h3><p>{st.text}</p></li>
            ))}
          </ol>
          <div className="tl-line" aria-hidden="true"><i id="tl-fill"></i></div>
        </div>
      </div>
    </section>
  );
}

export function Stats({ dict }: { dict: Dict }) {
  return (
    <section className="section stats" id="stats">
      <div className="wrap">
        <div className="stats-grid">
          {dict.stats.map((s) => (
            <div key={s.label} className="stat">
              <b dir="ltr" data-count={s.count} data-suffix={s.suffix}>{s.count}{s.suffix}</b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export { SectionHead };
