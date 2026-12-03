/* EVENTS HUB v2: page motion: Lenis smooth scroll, GSAP ScrollTrigger reveals, split text,
   pinned horizontal showcase, process timeline, custom cursor, magnetic CTAs, curtain
   transitions, lightbox, render→reality slider, events filter and the quote form.
   Runs on the homepage AND on projects/<slug>/ pages. Every block is guarded, so a page with no
   loader, gallery rail, timeline, lightbox or quote form just skips that block. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || params.has("still");
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const hasGsap = !!window.gsap;
  /* Language strings. The Arabic page defines window.DASH_I18N before this script runs. */
  const I18N = Object.assign({
    lang: "en",
    hi: "Hi EVENTS HUB, I'd like a quote.",
    fields: { name: "Name", company: "Company", email: "Email", phone: "Phone", type: "Type", event: "Event", dates: "Dates" },
    boothLine: "Booth: {size} · accent {accent} · {mods}",
    boothSize: "Booth size: {v}",
    needName: "Please add your name first.",
    needCustomSize: "Please enter your booth size.",
    opening: "Opening WhatsApp with your details…",
    carryTitle: "Your configured booth",
    accentWord: "accent",
  }, window.DASH_I18N || {});
  const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  if (reduce) document.documentElement.classList.add("reduce-motion");
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Lenis ---------- */
  let lenis = null;
  if (!reduce && window.Lenis && !params.has("capture")) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    if (hasGsap) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis && lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { if (!lenis) return; lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  const scrollToEl = (el, immediate) => {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -60, immediate: !!immediate, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce || immediate ? "auto" : "smooth" });
  };

  /* ---------- curtain transitions ---------- */
  const curtain = $$(".curtain span");
  function curtainJump(target) {
    if (reduce || !hasGsap) return scrollToEl(target);
    gsap.timeline()
      .set(curtain, { transformOrigin: "bottom" })
      .to(curtain, { scaleY: 1, duration: 0.42, ease: "power3.in", stagger: 0.06 })
      .add(() => scrollToEl(target, true))
      .set(curtain, { transformOrigin: "top" })
      .to(curtain, { scaleY: 0, duration: 0.55, ease: "power3.out", stagger: 0.06, delay: 0.05 });
  }

  /* ---------- anchors ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    if (a.dataset.type) { const t = $("#q-type"); if (t) t.value = a.dataset.type; }
    if (a.closest(".nav, .nav-panel")) curtainJump(target); else scrollToEl(target);
  });

  /* ---------- header + menu ---------- */
  const header = $(".header");
  const burger = $(".burger"), panel = $(".nav-panel");
  let lastY = 0;
  const onScroll = () => {
    if (!header) return;
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 40);
    header.classList.toggle("is-hidden", y > 500 && y > lastY + 4 && !(panel && panel.offsetParent));
    if (y < lastY - 4) header.classList.remove("is-hidden");
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  function closeMenu() { if (!panel) return; panel.hidden = true; burger.setAttribute("aria-expanded", "false"); }
  burger && burger.addEventListener("click", () => { const open = panel.hidden; panel.hidden = !open; burger.setAttribute("aria-expanded", String(open)); });

  /* ---------- custom cursor ---------- */
  if (finePointer && !reduce) {
    const ring = $(".cursor"), dot = $(".cursor-dot");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    document.documentElement.classList.add("has-cursor");
    window.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") document.documentElement.classList.add("cursor-live"); mx = e.clientX; my = e.clientY; dot.style.transform = `translate3d(${mx}px,${my}px,0)`; }, { passive: true });
    const loop = () => { rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18; ring.style.transform = `translate3d(${rx}px,${ry}px,0)`; requestAnimationFrame(loop); };
    loop();
    document.addEventListener("pointerover", (e) => {
      const t = e.target;
      ring.classList.toggle("is-hover", !!t.closest("a, button, label, input, select, textarea, .h-card, [data-lightbox]"));
      ring.classList.toggle("is-drag", !!t.closest(".gl") && !t.closest(".hotspot"));
    });
    document.addEventListener("pointerleave", () => { ring.style.opacity = 0; dot.style.opacity = 0; });
    document.addEventListener("pointerenter", () => { ring.style.opacity = ""; dot.style.opacity = ""; });
  }

  /* ---------- magnetic buttons ---------- */
  if (finePointer && !reduce) {
    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.25, y = (e.clientY - r.top - r.height / 2) * 0.35;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
  }

  /* ---------- split text ---------- */
  function splitWords(el) {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
            const mask = document.createElement("span"); mask.className = "split-line"; mask.style.display = "inline-block";
            const inner = document.createElement("span"); inner.className = "split-inner"; inner.textContent = p;
            mask.appendChild(inner); frag.appendChild(mask);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") {
          walk(n);
        }
      });
    };
    walk(el);
    return $$(".split-inner", el);
  }

  const revealSel = ".section-head, .svc, .ev, .stat, .cfg-stage, .cfg-panel, .compare, .custom-band, .quote-form, .quote-points li, .foot-cols > div, .timeline li, .p-fig, .p-specs, .p-materials li, .p-cta, .p-more";
  function showAll() {
    $$(revealSel).forEach((el) => { el.style.opacity = 1; el.style.visibility = "visible"; el.style.transform = "none"; });
    $$(".split-inner").forEach((el) => { el.style.transform = "none"; el.style.opacity = 1; });
    $$(".svc").forEach((el) => el.classList.add("is-in"));
    $$(".timeline li").forEach((el) => el.classList.add("is-on"));
    const f = $("#tl-fill"); if (f) f.style.transform = "scaleX(1)";
  }

  /* ---------- GSAP choreography ---------- */
  function setupMotion() {
    const splits = $$("[data-split]");
    const heroWords = [];
    splits.forEach((el) => {
      const words = splitWords(el);
      if (el.dataset.split === "words") return; // statement: scrubbed opacity below
      if (el.closest(".hero, .p-hero")) heroWords.push(...words);
      else if (!reduce && hasGsap) {
        gsap.set(words, { yPercent: 135 });
        ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => gsap.to(words, { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.05 }) });
      }
    });
    if (reduce || !hasGsap) { showAll(); return; }

    // page intro. Homepage: after the loader fires dash:loaded. Project pages have no loader, so they run it now.
    const introEls = ".hero .eyebrow, .hero .lede, .hero-ctas, .hero-hint, .p-hero .eyebrow, .p-hero .lede, .p-hero .p-specs, .p-hero .p-actions";
    const introFirst = ".hero .eyebrow, .p-hero .eyebrow";
    const introRest = ".hero .lede, .hero-ctas, .hero-hint, .p-hero .lede, .p-hero .p-specs, .p-hero .p-actions";
    const root = document.documentElement;
    gsap.set(heroWords, { yPercent: 135 });
    gsap.set(introEls, { autoAlpha: 0, y: 24 });
    gsap.set(curtain, { scaleY: 1, transformOrigin: "top" });
    let introDone = false;
    const intro = () => {
      if (introDone) return; introDone = true;
      gsap.timeline()
        .to(curtain, { scaleY: 0, duration: 0.9, ease: "power4.inOut", stagger: 0.08 })
        .to(introFirst, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" }, "-=0.35")
        .to(heroWords, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.07 }, "-=0.3")
        .to(introRest, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.1 }, "-=0.7");
    };
    if (!$("#loader")) { root.classList.add("is-loaded"); intro(); }
    else if (root.classList.contains("is-loaded")) intro();
    else {
      window.addEventListener("dash:loaded", intro, { once: true });
      setTimeout(() => { if (!root.classList.contains("is-loaded")) intro(); }, 14000);
    }

    // hero parallax out (homepage only)
    if ($(".hero") && $(".hero-content")) gsap.to(".hero-content", { yPercent: -25, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

    // statement words light up as you scroll
    const st = $(".big-statement");
    if (st) {
      const w = $$(".split-inner", st);
      gsap.set(w, { opacity: 0.14 });
      gsap.to(w, { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: st, start: "top 80%", end: "bottom 45%", scrub: true } });
    }

    // generic reveals
    ScrollTrigger.batch(revealSel, {
      start: "top 88%", once: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, overwrite: true, onComplete: () => els.forEach((e) => e.classList.add("is-in")) }),
    });
    gsap.set(revealSel, { autoAlpha: 0, y: 40 });

    // horizontal showcase
    const mm = gsap.matchMedia();
    if ($("#h-track")) mm.add("(min-width: 901px)", () => {
      const track = $("#h-track");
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

    // process timeline
    const items = $$(".timeline li");
    if ($("#timeline") && $("#tl-fill")) gsap.fromTo("#tl-fill", { scaleX: 0 }, {
      scaleX: 1, ease: "none",
      scrollTrigger: {
        trigger: "#timeline", start: "top 75%", end: "bottom 45%", scrub: 0.6,
        onUpdate: (s) => items.forEach((li, i) => li.classList.toggle("is-on", s.progress >= i / items.length - 0.001 && s.progress > 0.01)),
      },
    });

    // counters
    $$("[data-count]").forEach((el) => {
      const end = +el.dataset.count, o = { v: 0 };
      ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => gsap.to(o, { v: end, duration: 1.6, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v) + (el.dataset.suffix || "")) }) });
    });
    // compare hint
    const cmp = $("#compare");
    if (cmp) {
      const o = { p: 50 };
      ScrollTrigger.create({ trigger: cmp, start: "top 65%", once: true, onEnter: () => {
        gsap.timeline().to(o, { p: 25, duration: 0.9, ease: "power2.inOut" }).to(o, { p: 72, duration: 1.2, ease: "power2.inOut" }).to(o, { p: 50, duration: 0.8, ease: "power2.inOut",
          onComplete: () => ($("#compare-range").value = 50) })
          .eventCallback("onUpdate", () => cmp.style.setProperty("--pos", o.p + "%"));
      } });
    }
    window.addEventListener("load", () => ScrollTrigger.refresh());
  }

  /* ---------- services spotlight ---------- */
  $$(".svc").forEach((el) => el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", e.clientX - r.left + "px"); el.style.setProperty("--my", e.clientY - r.top + "px");
  }));

  /* ---------- lightbox (project pages; the homepage rail links out instead) ---------- */
  const lb = $("#lightbox");
  const figs = $$("[data-lightbox]");
  if (lb && figs.length) {
    const lbImg = $("#lb-img"), lbCap = $("#lb-cap");
    const txt = (sel, f) => { const n = $(sel, f); return n ? n.textContent.trim() : ""; };
    const shots = figs.map((f) => ({ src: $("img", f).currentSrc || $("img", f).src, alt: $("img", f).alt, cap: [txt("figcaption b", f), txt("figcaption em", f)].filter(Boolean).join(" · ") }));
    let lbI = 0, lastFocus = null;
    const lbShow = (i) => { lbI = (i + shots.length) % shots.length; const s = shots[lbI]; lbImg.src = s.src; lbImg.alt = s.alt; lbCap.textContent = s.cap; };
    const lbOpen = (i) => { lastFocus = document.activeElement; lbShow(i); lb.hidden = false; lenis && lenis.stop(); $(".lb-close", lb).focus(); };
    const lbClose = () => { lb.hidden = true; lenis && lenis.start(); lastFocus && lastFocus.focus(); };
    figs.forEach((f, n) => { f.tabIndex = 0; f.setAttribute("role", "button"); f.addEventListener("click", () => lbOpen(n)); f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); lbOpen(n); } }); });
    $(".lb-close", lb).addEventListener("click", lbClose);
    $(".lb-prev", lb).addEventListener("click", () => lbShow(lbI - 1));
    $(".lb-next", lb).addEventListener("click", () => lbShow(lbI + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb) lbClose(); });
    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") lbClose(); if (e.key === "ArrowRight") lbShow(lbI + 1); if (e.key === "ArrowLeft") lbShow(lbI - 1);
    });
  }

  /* ---------- render → reality ---------- */
  const range = $("#compare-range");
  range && range.addEventListener("input", () => $("#compare").style.setProperty("--pos", range.value + "%"));

  /* ---------- events filter ---------- */
  $$(".regions .chip").forEach((c) => c.addEventListener("click", () => {
    $$(".regions .chip").forEach((x) => { x.classList.toggle("is-on", x === c); x.setAttribute("aria-selected", String(x === c)); });
    const r = c.dataset.region;
    $$(".ev").forEach((ev) => ev.classList.toggle("is-dim", r !== "all" && ev.dataset.region !== r));
  }));

  /* ---------- quote form (homepage only) ---------- */
  const form = $("#quote-form");
  if (form) {
    const carry = $("#cfg-carry"), note = $("#form-note"), wa = $("#q-wa");
    let booth = null;
    const sizeSelect = $("#q-size");
    const customWrap = $("#q-size-custom-wrap");
    const customInput = $("#q-size-custom");
    const sizeLabel = (value) => {
      if (!sizeSelect || !value) return value;
      const opt = [...sizeSelect.options].find((o) => o.value === value);
      return opt ? opt.textContent.trim() : value;
    };
    const syncCustomSize = () => {
      if (!customWrap) return;
      const on = sizeSelect?.value === "custom";
      customWrap.hidden = !on;
      if (on && customInput) customInput.focus();
    };
    const waText = () => {
      const fd = new FormData(form);
      const lines = [I18N.hi];
      ["name", "company", "email", "phone", "type", "event", "dates"].forEach((k) => fd.get(k) && lines.push(`${I18N.fields[k]}: ${fd.get(k)}`));
      if (booth) lines.push(fill(I18N.boothLine, { size: booth.text.size, accent: booth.text.accent, mods: booth.text.mods }));
      else {
        const size = String(fd.get("size") || "");
        const sizeVal = size === "custom" ? String(fd.get("sizeCustom") || "").trim() : sizeLabel(size);
        if (sizeVal) lines.push(fill(I18N.boothSize, { v: sizeVal }));
      }
      if (fd.get("msg")) lines.push(fd.get("msg"));
      return "https://wa.me/963983639859?text=" + encodeURIComponent(lines.join("\n"));
    };
    const refreshWa = () => { if (wa) wa.href = waText(); };
    form.addEventListener("input", refreshWa);
    form.addEventListener("change", syncCustomSize);
    syncCustomSize();
    window.addEventListener("booth:request", (e) => {
      booth = e.detail;
      carry.hidden = false;
      carry.innerHTML = `<b>${I18N.carryTitle}</b>${booth.text.size} · ${I18N.accentWord} <span style="color:${booth.accent}">●</span> <bdi dir="ltr">${booth.text.accent}</bdi> · ${booth.text.mods}`;
      $("#q-type").selectedIndex = 0;
      $("#q-size").value = booth.size === "island" ? "island-stand" : booth.size;
      syncCustomSize();
      refreshWa();
      scrollToEl($("#quote"));
      setTimeout(() => { carry.classList.remove("flash"); void carry.offsetWidth; carry.classList.add("flash"); }, 900);
    });
    // For now the form goes to WhatsApp only (email sending is switched off).
    const sendToWa = (e) => {
      e.preventDefault();
      const f = form.elements.name, bad = !f.value.trim();
      f.classList.toggle("is-invalid", bad);
      if (bad) { note.style.color = "#ff7a7a"; note.textContent = I18N.needName; f.focus(); return; }
      if (sizeSelect?.value === "custom" && !(customInput?.value || "").trim()) {
        note.style.color = "#ff7a7a";
        note.textContent = I18N.needCustomSize || (I18N.lang === "ar" ? "يرجى إدخال مساحة الجناح." : "Please enter your booth size.");
        customInput?.focus();
        return;
      }
      note.style.color = ""; note.textContent = I18N.opening;
      window.open(waText(), "_blank", "noopener");
    };
    form.addEventListener("submit", sendToWa);
    if (wa) wa.addEventListener("click", sendToWa);
    refreshWa();
  }

  /* ---------- boot ---------- */
  setupMotion();

  /* Deep links such as /events/#quote (from a project page). The browser's own jump happens before the
     loader, the pinned gallery and web fonts have settled the layout, so redo it once everything is in place. */
  const goHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const el = id && document.getElementById(id);
    if (!el) return;
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    scrollToEl(el, true);
  };
  if (location.hash.length > 1) {
    if ($("#loader") && !document.documentElement.classList.contains("is-loaded")) window.addEventListener("dash:loaded", goHash, { once: true });
    else if (document.readyState === "complete") goHash();
    else window.addEventListener("load", goHash, { once: true });
  }

  // test hook: flatten all scroll-driven motion for static screenshots
  window.dashMotion = {
    lenis,
    flatten() {
      if (lenis) { lenis.destroy(); lenis = null; }
      if (window.ScrollTrigger) ScrollTrigger.getAll().forEach((s) => s.kill(true));
      if (hasGsap) gsap.globalTimeline.clear();
      gsap.set(curtain, { scaleY: 0 });
      gsap.set([".hero .eyebrow", ".hero .lede", ".hero-ctas", ".hero-hint", ".hero-content"], { clearProps: "all" });
      showAll();
      gsap.set("#h-track", { x: 0 });
      $$(".h-card .h-img img").forEach((i) => gsap.set(i, { clearProps: "transform" }));
    },
  };
})();
