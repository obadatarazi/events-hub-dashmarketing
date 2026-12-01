"use client";

import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/content/dict";
import type { ProjectFigure } from "@/content/types";
import { asset } from "@/lib/paths";
import { useMotion } from "../motion/MotionProvider";
import { Rich } from "../Rich";

const plain = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();

export function Gallery({ label, figures, dict }: { label: string; figures: ProjectFigure[]; dict: Dict }) {
  const lb = dict.project.lightbox;
  const { getLenis } = useMotion();
  const [index, setIndex] = useState<number | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = index !== null;
  const n = figures.length;

  const show = (i: number) => setIndex(((i % n) + n) % n);
  const openAt = (i: number) => { lastFocus.current = document.activeElement as HTMLElement; show(i); };
  const close = () => setIndex(null);

  useEffect(() => {
    if (!open) return;
    getLenis()?.stop();
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") setIndex((i) => (i === null ? i : (i + 1) % n));
      if (e.key === "ArrowLeft") setIndex((i) => (i === null ? i : (i - 1 + n) % n));
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      getLenis()?.start();
      lastFocus.current?.focus();
    };
  }, [open, n, getLenis]);

  const shot = open ? figures[index] : null;

  return (
    <>
      <section className="p-gallery" aria-label={label}>
        <div className="wrap p-grid">
          {figures.map((f, i) => (
            <figure key={f.src} className={["p-fig", ...f.layout.map((l) => `p-fig--${l}`)].join(" ")} data-lightbox={i}
              tabIndex={0} role="button" onClick={() => openAt(i)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openAt(i); } }}>
              <div className="p-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset(f.src)} alt={f.alt} width={f.width} height={f.height} loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : undefined} decoding="async" />
              </div>
              <figcaption>
                <span className="tag"><Rich html={f.tag} /></span>
                <b><Rich html={f.title} /></b>
                {f.kind && <em><Rich html={f.kind} /></em>}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      <div className="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label={lb.label} hidden={!open}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <button className="lb-close" type="button" aria-label={lb.close} onClick={close} ref={closeRef}>×</button>
        <button className="lb-prev" type="button" aria-label={lb.prev} onClick={() => index !== null && show(index - 1)}>‹</button>
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {shot && <img id="lb-img" key={shot.src} src={asset(shot.src)} alt={shot.alt} />}
          <figcaption id="lb-cap">{shot ? [plain(shot.title), shot.kind ? plain(shot.kind) : ""].filter(Boolean).join(" · ") : ""}</figcaption>
        </figure>
        <button className="lb-next" type="button" aria-label={lb.next} onClick={() => index !== null && show(index + 1)}>›</button>
      </div>
    </>
  );
}
