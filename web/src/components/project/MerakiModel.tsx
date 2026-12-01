"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectSection } from "@/content/types";
import { params } from "@/lib/env";
import { asset } from "@/lib/paths";
import type { MerakiHandle } from "@/three/meraki3d";
import { Rich } from "../Rich";
import { Split } from "../Split";

type Model = Extract<ProjectSection, { type: "model3d" }>;

/** "Walk around it in 3D": mounts the procedural Meraki Derma stand (three/meraki3d.js) with camera presets. */
export function MerakiModel({ section }: { section: Model }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const handle = useRef<MerakiHandle | null>(null);
  const [view, setView] = useState("overview");
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let shot = false;
    import("@/three/meraki3d").then((mod) => {
      const root = rootRef.current;
      if (cancelled || !root) return;
      shot = mod.SHOT_MODE;
      if (shot) document.documentElement.classList.add("shot3d");
      if (!mod.hasWebGL() || params().has("nogl")) return setFallback(true);
      handle.current = mod.mountMeraki(root, { onView: setView });
      if (!handle.current) setFallback(true);
    });
    return () => {
      cancelled = true;
      handle.current?.dispose();
      handle.current = null;
      if (shot) document.documentElement.classList.remove("shot3d");
    };
  }, []);

  return (
    <section className="p-section p-3d" aria-labelledby={section.id}>
      <div className="wrap">
        <Split id={section.id} html={section.title} />
        <p className="section-sub"><Rich html={section.sub} /></p>
        <div className={`p3d${fallback ? " is-fallback" : ""}`} id="p3d" ref={rootRef}>
          <canvas className="gl" aria-label={section.canvasLabel} role="img"></canvas>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="p3d-fallback" src={asset(section.fallback.src)} alt={section.fallback.alt}
            width={section.fallback.width} height={section.fallback.height} loading="lazy" />
          <p className="p3d-tip"><Rich html={section.tip} /></p>
          <div className="p3d-views" role="group" aria-label={section.viewsLabel}>
            {section.views.map((v) => (
              <button key={v.id} type="button" data-view={v.id} className={view === v.id ? "is-on" : undefined}
                onClick={() => handle.current?.setView(v.id)}>
                <Rich html={v.label} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
