"use client";

import { prefersReducedMotion } from "@/lib/env";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useMotion } from "./MotionProvider";

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

const revealSel =
  ".section-head, .svc, .ev, .stat, .cfg-stage, .cfg-panel, .compare, .custom-band, .quote-form, .quote-points li, .foot-cols > div, .timeline li, .p-fig, .p-specs, .p-materials li, .p-cta, .p-more";

function showAll() {
  $$(revealSel).forEach((el) => { el.style.opacity = "1"; el.style.visibility = "visible"; el.style.transform = "none"; });
  $$(".split-inner").forEach((el) => { el.style.transform = "none"; el.style.opacity = "1"; });
  $$(".svc").forEach((el) => el.classList.add("is-in"));
  $$(".timeline li").forEach((el) => el.classList.add("is-on"));
  const f = $("#tl-fill"); if (f) f.style.transform = "scaleX(1)";
}

/** Loader is still on screen (homepage only). */
const loaderPending = () => { const l = $("#loader"); return !!l && !l.classList.contains("is-done"); };

/** Scroll choreography for the current page: split-text reveals, page intro, hero parallax, statement scrub,
 *  generic reveals, pinned horizontal showcase, process timeline, counters and the compare hint.
 *  Elements are found by class, so the same component runs on the homepage and on project pages. */
export function PageMotion() {
  const { scrollToEl } = useMotion();

  useGSAP(() => {
    const reduce = prefersReducedMotion();
    const cleanups: (() => void)[] = [];
    const curtain = $$(".curtain span");
    const track = $("#h-track");
    const heroWords: HTMLElement[] = [];

    $$("[data-split]").forEach((el) => {
      const words = $$(".split-inner", el);
      if (el.dataset.split === "words") return;
      if (el.closest(".hero, .p-hero")) heroWords.push(...words);
      else if (!reduce) {
        gsap.set(words, { yPercent: 135 });
        ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => { gsap.to(words, { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.05 }); } });
      }
    });

    if (reduce) {
      showAll();
    } else {
      const introEls = ".hero .eyebrow, .hero .lede, .hero-ctas, .hero-hint, .p-hero .eyebrow, .p-hero .lede, .p-hero .p-specs, .p-hero .p-actions";
      const introFirst = ".hero .eyebrow, .p-hero .eyebrow";
      const introRest = ".hero .lede, .hero-ctas, .hero-hint, .p-hero .lede, .p-hero .p-specs, .p-hero .p-actions";
      if (heroWords.length) gsap.set(heroWords, { yPercent: 135 });
      if ($$(introEls).length) gsap.set(introEls, { autoAlpha: 0, y: 24 });
      gsap.set(curtain, { scaleY: 1, transformOrigin: "top" });
      let introDone = false;
      const intro = () => {
        if (introDone) return; introDone = true;
        const tl = gsap.timeline().to(curtain, { scaleY: 0, duration: 0.9, ease: "power4.inOut", stagger: 0.08 });
        if ($(introFirst)) tl.to(introFirst, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" }, "-=0.35");
        if (heroWords.length) tl.to(heroWords, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.07 }, "-=0.3");
        if ($(introRest)) tl.to(introRest, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.1 }, "-=0.7");
      };
      if (!loaderPending()) intro();
      else {
        window.addEventListener("dash:loaded", intro, { once: true });
        const t = window.setTimeout(intro, 14000);
        cleanups.push(() => { window.removeEventListener("dash:loaded", intro); clearTimeout(t); });
      }

      if ($(".hero") && $(".hero-content")) {
        gsap.to(".hero-content", { yPercent: -25, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      }

      const st = $(".big-statement");
      if (st) {
        const w = $$(".split-inner", st);
        gsap.set(w, { opacity: 0.14 });
        gsap.to(w, { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: st, start: "top 80%", end: "bottom 45%", scrub: true } });
      }

      if ($$(revealSel).length) {
        ScrollTrigger.batch(revealSel, {
          start: "top 88%", once: true,
          onEnter: (els) => { gsap.fromTo(els, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, overwrite: true, onComplete: () => els.forEach((e) => e.classList.add("is-in")) }); },
        });
        gsap.set(revealSel, { autoAlpha: 0, y: 40 });
      }

      if (track) {
        const mm = gsap.matchMedia();
        mm.add("(min-width: 901px)", () => {
          const dist = () => Math.max(0, track.scrollWidth - innerWidth);
          const tween = gsap.to(track, {
            x: () => -dist(), ease: "none",
            scrollTrigger: {
              trigger: ".showcase", pin: true, start: "top top", end: () => "+=" + dist(), scrub: 1, invalidateOnRefresh: true,
              onUpdate: (s) => { const b = $("#h-progress"); if (b) b.style.transform = `scaleX(${s.progress})`; },
            },
          });
          $$(".h-card .h-img img").forEach((img) => {
            gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: { trigger: img.closest(".h-card"), containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
          });
          return () => gsap.set(track, { x: 0 });
        });
        cleanups.push(() => mm.revert());
      }

      const items = $$(".timeline li");
      if ($("#timeline") && $("#tl-fill")) {
        gsap.fromTo("#tl-fill", { scaleX: 0 }, {
          scaleX: 1, ease: "none",
          scrollTrigger: {
            trigger: "#timeline", start: "top 75%", end: "bottom 45%", scrub: 0.6,
            onUpdate: (s) => items.forEach((li, i) => li.classList.toggle("is-on", s.progress >= i / items.length - 0.001 && s.progress > 0.01)),
          },
        });
      }

      $$("[data-count]").forEach((el) => {
        const end = +(el.dataset.count || 0), o = { v: 0 };
        ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => { gsap.to(o, { v: end, duration: 1.6, ease: "power2.out", onUpdate: () => { el.textContent = Math.round(o.v) + (el.dataset.suffix || ""); } }); } });
      });

      const cmp = $("#compare");
      if (cmp) {
        const o = { p: 50 };
        ScrollTrigger.create({ trigger: cmp, start: "top 65%", once: true, onEnter: () => {
          gsap.timeline({ onUpdate: () => cmp.style.setProperty("--pos", o.p + "%") })
            .to(o, { p: 25, duration: 0.9, ease: "power2.inOut" })
            .to(o, { p: 72, duration: 1.2, ease: "power2.inOut" })
            .to(o, { p: 50, duration: 0.8, ease: "power2.inOut", onComplete: () => { const r = $<HTMLInputElement>("#compare-range"); if (r) r.value = "50"; } });
        } });
      }
    }

    const refresh = () => ScrollTrigger.refresh();
    if (document.readyState === "complete") requestAnimationFrame(refresh);
    else { window.addEventListener("load", refresh, { once: true }); cleanups.push(() => window.removeEventListener("load", refresh)); }

    // Deep links such as /events/#quote: redo the jump once the loader, pinned gallery and fonts have settled.
    const goHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const el = id && document.getElementById(id);
      if (!el) return;
      ScrollTrigger.refresh();
      scrollToEl(el, true);
    };
    if (location.hash.length > 1) {
      if (loaderPending()) { window.addEventListener("dash:loaded", goHash, { once: true }); cleanups.push(() => window.removeEventListener("dash:loaded", goHash)); }
      else if (document.readyState === "complete") requestAnimationFrame(goHash);
      else { window.addEventListener("load", goHash, { once: true }); cleanups.push(() => window.removeEventListener("load", goHash)); }
    }

    // test hook: flatten all scroll-driven motion for static screenshots
    window.dashMotion = {
      flatten() {
        ScrollTrigger.getAll().forEach((s) => s.kill(true));
        gsap.globalTimeline.clear();
        gsap.set(curtain, { scaleY: 0 });
        const heroBits = [".hero .eyebrow", ".hero .lede", ".hero-ctas", ".hero-hint", ".hero-content"].filter((s) => $(s));
        if (heroBits.length) gsap.set(heroBits, { clearProps: "all" });
        showAll();
        if (track) gsap.set(track, { x: 0 });
        $$(".h-card .h-img img").forEach((i) => gsap.set(i, { clearProps: "transform" }));
      },
    };

    return () => { cleanups.forEach((fn) => fn()); delete window.dashMotion; };
  });

  return null;
}

declare global {
  interface Window {
    dashMotion?: { flatten(): void };
  }
}
