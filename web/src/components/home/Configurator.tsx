"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Dict } from "@/content/dict";
import type { BoothModule, BoothSize } from "@/content/dict/types";
import { asset } from "@/lib/paths";
import type { BoothScene } from "@/three/booth";
import { Split } from "../Split";
import { dashBooth, fontsReady, prepareBooth } from "../three/boothRuntime";
import { useHome } from "./HomeProviders";

const SIZES: BoothSize[] = ["3x3", "6x3", "6x6", "island"];
const MODULES: BoothModule[] = ["desk", "ledwall", "kiosks", "sign", "meeting"];
const LIME = "#BEFA02";

export function Configurator({ dict }: { dict: Dict }) {
  const c = dict.config;
  const { requestBooth } = useHome();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<BoothScene | null>(null);
  const [size, setSize] = useState<BoothSize>("6x3");
  const [preset, setPreset] = useState<string | null>(LIME);
  const [custom, setCustom] = useState("#ffffff");
  const [modules, setModules] = useState<BoothModule[]>(["desk", "ledwall", "kiosks", "sign"]);
  const [moved, setMoved] = useState(false);

  const accent = preset ?? custom;
  const cfg = useMemo(() => ({ size, accent, modules }), [size, accent, modules]);
  const cfgRef = useRef(cfg);

  const text = useMemo(() => ({
    size: c.summary.sizes[size],
    accent: accent.toUpperCase(),
    mods: modules.length ? modules.map((m) => c.modules[m]).join(c.summary.sep) : c.summary.shellOnly,
  }), [c, size, accent, modules]);

  // Create the configurator scene lazily, when the section comes within 900px of the viewport.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      (async () => {
        const { mod, webgl } = await prepareBooth();
        if (!webgl) return;
        await fontsReady();
        if (cancelled) return;
        const scene = new mod.BoothScene(canvas, {
          mode: "config",
          config: cfgRef.current,
          onReady: () => dashBooth({ configReady: true }),
          onLayout: setMoved,
        });
        sceneRef.current = scene;
        dashBooth({ config: scene });
      })();
    }, { rootMargin: "900px 0px" });
    io.observe(canvas);
    return () => {
      cancelled = true;
      io.disconnect();
      sceneRef.current?.dispose();
      sceneRef.current = null;
      dashBooth({ config: null, configReady: false });
    };
  }, []);

  useEffect(() => {
    cfgRef.current = cfg;
    sceneRef.current?.setConfig(cfg);
    document.documentElement.style.setProperty("--cfg-accent", cfg.accent);
  }, [cfg]);

  const toggleModule = (m: BoothModule, on: boolean) =>
    setModules((prev) => MODULES.filter((k) => (k === m ? on : prev.includes(k))));

  return (
    <section className="section configurator" id="configure">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="section-kicker">{c.kicker}</p>
            <Split html={c.title} />
          </div>
          <p className="section-sub">{c.sub}</p>
        </div>
        <div className="cfg">
          <div className="cfg-stage">
            <canvas id="config-gl" className="gl" aria-label={c.canvasLabel} role="img" ref={canvasRef}></canvas>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="gl-fallback" src={asset("render-booth.jpg")} alt={c.fallbackAlt} loading="lazy" decoding="async"
              onError={(e) => { e.currentTarget.src = asset("photos/texpo-damascus/corner-stand.jpg"); }} />
            <div className="cfg-badge" id="cfg-badge">{text.size}</div>
            <p className="cfg-tip">{c.tip}</p>
            <div className="cfg-drag" id="cfg-drag">
              <span className="cfg-drag-hint">{c.dragHint}</span>
              <button type="button" id="cfg-reset" className="cfg-reset" hidden={!moved} onClick={() => sceneRef.current?.resetLayout()}>{c.reset}</button>
            </div>
          </div>
          <form className="cfg-panel" id="cfg-form" onSubmit={(e) => e.preventDefault()}>
            <fieldset>
              <legend>{c.legends[0]}</legend>
              <div className="seg" role="radiogroup">
                {SIZES.map((s) => (
                  <label key={s}><input type="radio" name="size" value={s} checked={size === s} onChange={() => setSize(s)} /><span>{c.sizeButtons[s]}</span></label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>{c.legends[1]}</legend>
              <div className="swatches">
                {c.swatches.map((s) => (
                  <label key={s.value} title={s.title}>
                    <input type="radio" name="accent" value={s.value} checked={preset === s.value} onChange={() => setPreset(s.value)} />
                    <span style={{ "--c": s.value } as CSSProperties}></span>
                  </label>
                ))}
                <label className="custom-c" title={c.customTitle}>
                  <input type="color" name="accent-custom" value={custom} aria-label={c.customLabel}
                    onChange={(e) => { setCustom(e.target.value); setPreset(null); }} />
                  <span>+</span>
                </label>
              </div>
            </fieldset>
            <fieldset>
              <legend>{c.legends[2]}</legend>
              <div className="toggles">
                {MODULES.map((m) => (
                  <label key={m} className="tgl">
                    <input type="checkbox" name="mod" value={m} checked={modules.includes(m)} onChange={(e) => toggleModule(m, e.target.checked)} />
                    <span className="sw"></span>{c.modules[m]}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="cfg-summary" id="cfg-summary" aria-live="polite">
              <div><span>{c.summary.size}</span><b>{text.size}</b></div>
              <div><span>{c.summary.accent}</span><b><i style={{ background: accent }}></i><bdi dir="ltr">{text.accent}</bdi></b></div>
              <div><span>{c.summary.modules}</span><b>{text.mods}</b></div>
            </div>
            <button className="btn btn-primary btn-block magnetic" type="button" id="cfg-request" onClick={() => requestBooth({ ...cfg, text })}>
              <span>{c.request}</span>
            </button>
            <p className="fine">{c.fine}</p>
          </form>
        </div>
      </div>
    </section>
  );
}
