"use client";

import { useRef, type CSSProperties } from "react";
import type { Dict } from "@/content/dict";
import { asset } from "@/lib/paths";
import { SectionHead } from "./Sections";

/* The --pos custom property is written directly (here and by the GSAP hint in PageMotion), not through React state,
   so dragging never re-renders the section. */
export function RenderReality({ dict }: { dict: Dict }) {
  const r = dict.r2r;
  const compareRef = useRef<HTMLDivElement>(null);
  return (
    <section className="section r2r" id="render-reality">
      <div className="wrap">
        <SectionHead kicker={r.kicker} title={r.title} sub={r.sub} />
        <div className="compare" id="compare" style={{ "--pos": "50%" } as CSSProperties} ref={compareRef}>
          {/* eslint-disable @next/next/no-img-element */}
          <img className="cmp-real" src={asset("photos/meraki-derma-jeddah/island-stand-front.jpg")} alt={r.realAlt} loading="lazy" decoding="async" />
          <div className="cmp-render-wrap">
            <img className="cmp-render" src={asset("photos/meraki-derma-jeddah/3d-model.jpg")} alt={r.renderAlt} loading="lazy" decoding="async" />
          </div>
          {/* eslint-enable @next/next/no-img-element */}
          <span className="cmp-label cmp-l">{r.labelL}</span>
          <span className="cmp-label cmp-r">{r.labelR}</span>
          <div className="cmp-handle" aria-hidden="true"><i></i></div>
          <input type="range" min="0" max="100" defaultValue="50" aria-label={r.rangeLabel} id="compare-range"
            onInput={(e) => compareRef.current?.style.setProperty("--pos", e.currentTarget.value + "%")} />
        </div>
        <p className="fine">{r.fine}</p>
      </div>
    </section>
  );
}
