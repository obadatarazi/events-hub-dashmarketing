"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Dict } from "@/content/dict";
import { params } from "@/lib/env";
import { asset } from "@/lib/paths";
import { Rich } from "../Rich";
import { Split } from "../Split";
import { dashBooth, fontsReady, prepareBooth } from "../three/boothRuntime";
import { useHome } from "./HomeProviders";

const LED_PHOTOS = ["texpo-damascus/wide.jpg", "texpo-damascus/reception.jpg", "texpo-damascus/kiosks.jpg"];

export function Hero({ dict }: { dict: Dict }) {
  const h = dict.hero;
  const { setProgress, finishLoading } = useHome();
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hotspotsRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [cardPos, setCardPos] = useState<CSSProperties>({});

  // 3D scene. Loader progress: fonts 20% + LED-wall photos 45% + first frame 35%.
  useEffect(() => {
    let cancelled = false;
    let dispose = () => {};
    (async () => {
      const { mod, webgl } = await prepareBooth();
      if (cancelled) return;
      if (!webgl) { dashBooth({ ready: true, webgl: false }); finishLoading(); return; }
      let pFonts = 0, pPhotos = 0, done = 0;
      const update = (pFrame = 0) => setProgress(pFonts * 0.2 + pPhotos * 0.45 + pFrame * 0.35);
      LED_PHOTOS.forEach((n) => mod.photo(n).then(() => { done++; pPhotos = done / LED_PHOTOS.length; update(); }));
      await fontsReady();
      pFonts = 1; update();
      if (cancelled || !canvasRef.current) return;
      const hero = new mod.BoothScene(canvasRef.current, {
        mode: "hero",
        hotspotLayer: hotspotsRef.current,
        config: { size: "hero" },
        onReady: () => { update(1); finishLoading(); dashBooth({ heroReady: true }); },
      });
      dashBooth({ hero, ready: true, webgl: true, tier: mod.TIER });
      const view = params().get("view");
      if (view === "photo" || view === "front" || view === "closeup") hero.setView(view);
      dispose = () => { hero.dispose(); dashBooth({ hero: null, heroReady: false }); };
    })();
    return () => { cancelled = true; dispose(); };
  }, [setProgress, finishLoading]);

  // hotspot card: Escape or a click outside closes it
  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setActive(null); };
    const stage = stageRef.current;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element;
      if (!cardRef.current?.contains(t) && !t.closest(".hotspot")) setActive(null);
    };
    document.addEventListener("keydown", onKey);
    stage?.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); stage?.removeEventListener("pointerdown", onDown); };
  }, [active]);

  const openHotspot = (i: number, btn: HTMLButtonElement) => {
    if (active === i) return setActive(null);
    const stage = stageRef.current;
    if (!stage) return;
    const r = btn.getBoundingClientRect(), s = stage.getBoundingClientRect();
    let x = r.left - s.left + 26, y = r.top - s.top - 20;
    const cw = Math.min(320, s.width - 32);
    if (x + cw > s.width - 16) x = r.left - s.left - cw - 16;
    x = Math.max(16, x); y = Math.max(90, Math.min(y, s.height - 240));
    setCardPos({ left: x + "px", top: y + "px" });
    setActive(i);
  };

  const spot = active === null ? null : h.hotspots[active];
  const fallback = asset("render-booth.jpg");

  return (
    <section className="hero" id="home">
      <div className="hero-stage" id="hero-stage" ref={stageRef}>
        <canvas id="booth-gl" className="gl" aria-label={h.canvasLabel} role="img" ref={canvasRef}></canvas>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="gl-fallback" src={fallback} alt={h.fallbackAlt}
          onError={(e) => { e.currentTarget.src = asset("photos/texpo-damascus/corner-stand.jpg"); }} />
        <div className="hotspots" id="hotspots" ref={hotspotsRef}>
          {h.hotspots.map((s, i) => (
            <button key={s.anchor} className={`hotspot${active === i ? " is-active" : ""}`} data-anchor={s.anchor} type="button"
              onClick={(e) => { e.stopPropagation(); openHotspot(i, e.currentTarget); }}>
              <i></i><span>{s.title}</span>
            </button>
          ))}
        </div>
        <div className="hotspot-card" id="hotspot-card" role="dialog" aria-modal="false" aria-labelledby="hc-title" hidden={!spot} style={cardPos} ref={cardRef}>
          <button className="hc-close" type="button" aria-label={h.cardClose} onClick={() => setActive(null)}>×</button>
          <p className="hc-kicker">{h.cardKicker}</p>
          <h3 id="hc-title">{spot?.title}</h3>
          <p id="hc-body">{spot?.body}</p>
          <a href="#configure" className="hc-link">{h.cardLink}</a>
        </div>
      </div>
      <div className="hero-veil" aria-hidden="true"></div>
      <div className="wrap hero-wrap">
        <div className="hero-content">
          <p className="eyebrow"><i className="dot"></i> <Rich html={h.eyebrow} /></p>
          <Split as="h1" className="split" html={h.title} />
          <p className="lede"><Rich html={h.lede} /></p>
          <div className="hero-ctas">
            <a className="btn btn-primary magnetic" href="#configure"><span>{h.ctaBuild}</span></a>
            <a className="btn btn-ghost magnetic" href="#quote"><span>{h.ctaQuote}</span></a>
          </div>
        </div>
      </div>
      <div className="hero-hint" aria-hidden="true"><span className="drag-ico"></span> {h.hint}</div>
      <a className="scroll-cue" href="#intro" aria-label={h.scrollCue}><span></span></a>
    </section>
  );
}
