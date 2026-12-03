"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { finePointer, params, prefersReducedMotion } from "@/lib/env";
import { gsap, ScrollTrigger } from "@/lib/gsap";

type Motion = {
  getLenis: () => Lenis | null;
  scrollToEl: (el: Element | null, immediate?: boolean) => void;
  curtainJump: (el: Element) => void;
};

const MotionContext = createContext<Motion | null>(null);

export function useMotion() {
  const ctx = useContext(MotionContext);
  if (!ctx) throw new Error("useMotion must be used inside <MotionProvider>");
  return ctx;
}

const curtainSpans = () => [...document.querySelectorAll<HTMLElement>(".curtain span")];

/** Lenis smooth scroll, in-page anchor jumps (with the curtain for nav links), the custom cursor,
 *  magnetic CTAs and the services spotlight. Mounted once per root layout. */
export function MotionProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  const scrollToEl = useCallback((el: Element | null, immediate?: boolean) => {
    if (!el) return;
    const lenis = lenisRef.current;
    if (lenis) lenis.scrollTo(el as HTMLElement, { offset: -60, immediate: !!immediate, duration: 1.4 });
    else el.scrollIntoView({ behavior: prefersReducedMotion() || immediate ? "auto" : "smooth" });
  }, []);

  const curtainJump = useCallback((target: Element) => {
    if (prefersReducedMotion()) return scrollToEl(target);
    const curtain = curtainSpans();
    gsap.timeline()
      .set(curtain, { transformOrigin: "bottom" })
      .to(curtain, { scaleY: 1, duration: 0.42, ease: "power3.in", stagger: 0.06 })
      .add(() => scrollToEl(target, true))
      .set(curtain, { transformOrigin: "top" })
      .to(curtain, { scaleY: 0, duration: 0.55, ease: "power3.out", stagger: 0.06, delay: 0.05 });
  }, [scrollToEl]);

  // Lenis + GSAP ticker
  useEffect(() => {
    const root = document.documentElement;
    const reduce = prefersReducedMotion();
    if (reduce) root.classList.add("reduce-motion");
    if (params().has("capture")) root.classList.add("capture");
    if (reduce || params().has("capture")) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Lenis lives in the root layout, so App Router navigations keep the previous scroll
  // offset (e.g. homepage showcase pin). Reset to top unless a hash target should win.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (location.hash.length > 1) return;
    const lenis = lenisRef.current;
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
    ScrollTrigger.refresh();
  }, [pathname]);

  // in-page anchors
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href") || "";
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (a.closest(".nav, .nav-panel")) curtainJump(target);
      else scrollToEl(target);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [curtainJump, scrollToEl]);

  // cursor, magnetic buttons, services spotlight
  useEffect(() => {
    if (!finePointer() || prefersReducedMotion()) return;
    const root = document.documentElement;
    const ring = document.querySelector<HTMLElement>(".cursor");
    const dot = document.querySelector<HTMLElement>(".cursor-dot");
    if (!ring || !dot) return;
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, raf = 0;
    let magnet: HTMLElement | null = null;
    root.classList.add("has-cursor");

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") root.classList.add("cursor-live");
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
      const t = e.target as Element;
      const m = t.closest?.<HTMLElement>(".magnetic") || null;
      if (magnet && magnet !== m) magnet.style.transform = "";
      magnet = m;
      if (m) {
        const r = m.getBoundingClientRect();
        m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      }
      const svc = t.closest?.<HTMLElement>(".svc");
      if (svc) {
        const r = svc.getBoundingClientRect();
        svc.style.setProperty("--mx", e.clientX - r.left + "px");
        svc.style.setProperty("--my", e.clientY - r.top + "px");
      }
    };
    const loop = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    const onOver = (e: PointerEvent) => {
      const t = e.target as Element;
      ring.classList.toggle("is-hover", !!t.closest("a, button, label, input, select, textarea, .h-card, [data-lightbox]"));
      ring.classList.toggle("is-drag", !!t.closest(".gl") && !t.closest(".hotspot"));
    };
    const onLeave = () => { ring.style.opacity = "0"; dot.style.opacity = "0"; };
    const onEnter = () => { ring.style.opacity = ""; dot.style.opacity = ""; };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver);
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.documentElement.addEventListener("pointerenter", onEnter);
    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.documentElement.removeEventListener("pointerenter", onEnter);
      root.classList.remove("has-cursor", "cursor-live");
    };
  }, []);

  const value = useMemo<Motion>(() => ({ getLenis: () => lenisRef.current, scrollToEl, curtainJump }), [scrollToEl, curtainJump]);

  return (
    <MotionContext.Provider value={value}>
      <div className="curtain" aria-hidden="true"><span></span><span></span><span></span></div>
      <div className="cursor" aria-hidden="true"></div>
      <div className="cursor-dot" aria-hidden="true"></div>
      {children}
    </MotionContext.Provider>
  );
}
