/* EVENTS HUB: shared page behaviour (vanilla port of MotionProvider, PageMotion, SiteHeader and Gallery).
   Needs gsap, ScrollTrigger and Lenis (vendor/). Safe on every page: each block does nothing when its elements are missing. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || params.has("still");
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var hasGsap = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- header: burger + scroll state ---------- */
  var header = $("#top");
  var burger = $(".burger");
  var panel = $(".nav-panel");
  var menuOpen = false;
  function setMenu(open) {
    menuOpen = open;
    if (burger) burger.setAttribute("aria-expanded", String(open));
    if (panel) panel.hidden = !open;
  }
  if (burger) burger.addEventListener("click", function () { setMenu(!menuOpen); });
  if (panel) panel.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  if (header) {
    var lastY = window.scrollY;
    var onScroll = function () {
      var y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 40);
      if (y > 500 && y > lastY + 4 && !menuOpen) header.classList.add("is-hidden");
      if (y < lastY - 4) header.classList.remove("is-hidden");
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- smooth scroll (Lenis) + anchors ---------- */
  var lenis = null;
  if (reduce) root.classList.add("reduce-motion");
  if (params.has("capture")) root.classList.add("capture");
  if (!reduce && !params.has("capture") && typeof Lenis !== "undefined" && hasGsap) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  window.dashLenis = function () { return lenis; };

  function scrollToEl(el, immediate) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -60, immediate: !!immediate, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce || immediate ? "auto" : "smooth" });
  }
  window.dashScrollTo = scrollToEl;

  function curtainJump(target) {
    if (reduce || !hasGsap) return scrollToEl(target);
    var curtain = $$(".curtain span");
    gsap.timeline()
      .set(curtain, { transformOrigin: "bottom" })
      .to(curtain, { scaleY: 1, duration: 0.42, ease: "power3.in", stagger: 0.06 })
      .add(function () { scrollToEl(target, true); })
      .set(curtain, { transformOrigin: "top" })
      .to(curtain, { scaleY: 0, duration: 0.55, ease: "power3.out", stagger: 0.06, delay: 0.05 });
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href") || "";
    if (id.length < 2) return;
    var target;
    try { target = document.querySelector(id); } catch (err) { return; }
    if (!target) return;
    e.preventDefault();
    if (a.closest(".nav, .nav-panel")) curtainJump(target); else scrollToEl(target);
  });

  /* ---------- custom cursor, magnetic buttons, services spotlight ---------- */
  (function cursor() {
    if (!finePointer || reduce) return;
    var ring = $(".cursor"), dot = $(".cursor-dot");
    if (!ring || !dot) return;
    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, magnet = null;
    root.classList.add("has-cursor");
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "mouse") root.classList.add("cursor-live");
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
      var t = e.target;
      var m = (t.closest && t.closest(".magnetic")) || null;
      if (magnet && magnet !== m) magnet.style.transform = "";
      magnet = m;
      if (m) {
        var r = m.getBoundingClientRect();
        m.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.25 + "px, " + (e.clientY - r.top - r.height / 2) * 0.35 + "px)";
      }
      var svc = t.closest && t.closest(".svc");
      if (svc) {
        var s = svc.getBoundingClientRect();
        svc.style.setProperty("--mx", e.clientX - s.left + "px");
        svc.style.setProperty("--my", e.clientY - s.top + "px");
      }
    }, { passive: true });
    (function loop() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      requestAnimationFrame(loop);
    })();
    document.addEventListener("pointerover", function (e) {
      var t = e.target;
      ring.classList.toggle("is-hover", !!t.closest("a, button, label, input, select, textarea, .h-card, [data-lightbox]"));
      ring.classList.toggle("is-drag", !!t.closest(".gl") && !t.closest(".hotspot"));
    });
    root.addEventListener("pointerleave", function () { ring.style.opacity = "0"; dot.style.opacity = "0"; });
    root.addEventListener("pointerenter", function () { ring.style.opacity = ""; dot.style.opacity = ""; });
  })();

  /* ---------- project gallery lightbox ---------- */
  (function lightbox() {
    var figs = $$("[data-lightbox]");
    var box = $("#lightbox");
    if (!figs.length || !box) return;
    var cap = $("#lb-cap", box), figure = $("figure", box), close = $(".lb-close", box);
    var index = -1, lastFocus = null;
    var plain = function (h) { var d = document.createElement("div"); d.innerHTML = h; return (d.textContent || "").trim(); };
    function show(i) {
      var n = figs.length;
      index = ((i % n) + n) % n;
      var f = figs[index], img = $("img", f);
      var old = $("#lb-img", box);
      if (old) old.remove();
      var big = document.createElement("img");
      big.id = "lb-img";
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      figure.insertBefore(big, cap);
      var title = $("b", f), kind = $("em", f);
      cap.textContent = [title ? plain(title.innerHTML) : "", kind ? plain(kind.innerHTML) : ""].filter(Boolean).join(" · ");
    }
    function open(i) {
      lastFocus = document.activeElement;
      show(i);
      box.hidden = false;
      if (lenis) lenis.stop();
      close.focus();
    }
    function shut() {
      box.hidden = true;
      index = -1;
      if (lenis) lenis.start();
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    figs.forEach(function (f, i) {
      f.addEventListener("click", function () { open(i); });
      f.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); } });
    });
    close.addEventListener("click", shut);
    $(".lb-prev", box).addEventListener("click", function () { show(index - 1); });
    $(".lb-next", box).addEventListener("click", function () { show(index + 1); });
    box.addEventListener("click", function (e) { if (e.target === box) shut(); });
    document.addEventListener("keydown", function (e) {
      if (box.hidden) return;
      if (e.key === "Escape") shut();
      if (e.key === "ArrowRight") show(index + 1);
      if (e.key === "ArrowLeft") show(index - 1);
    });
  })();

  /* ---------- page choreography (reveals, intro, showcase, timeline, counters, compare) ---------- */
  if (!hasGsap) return;
  var revealSel = ".section-head, .svc, .ev, .stat, .cfg-stage, .cfg-panel, .compare, .custom-band, .quote-form, .quote-points li, .foot-cols > div, .timeline li, .p-fig, .p-specs, .p-materials li, .p-cta, .p-more";

  function showAll() {
    $$(revealSel).forEach(function (el) { el.style.opacity = "1"; el.style.visibility = "visible"; el.style.transform = "none"; });
    $$(".split-inner").forEach(function (el) { el.style.transform = "none"; el.style.opacity = "1"; });
    $$(".svc").forEach(function (el) { el.classList.add("is-in"); });
    $$(".timeline li").forEach(function (el) { el.classList.add("is-on"); });
    var f = $("#tl-fill"); if (f) f.style.transform = "scaleX(1)";
  }
  var loaderPending = function () { var l = $("#loader"); return !!l && !l.classList.contains("is-done"); };

  function motion() {
    var curtain = $$(".curtain span");
    var track = $("#h-track");
    var heroWords = [];

    $$("[data-split]").forEach(function (el) {
      var words = $$(".split-inner", el);
      if (el.dataset.split === "words") return;
      if (el.closest(".hero, .p-hero")) heroWords.push.apply(heroWords, words);
      else if (!reduce) {
        gsap.set(words, { yPercent: 135 });
        ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: function () { gsap.to(words, { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.05 }); } });
      }
    });

    if (reduce) {
      showAll();
    } else {
      var introEls = ".hero .eyebrow, .hero .lede, .hero-ctas, .hero-hint, .p-hero .eyebrow, .p-hero .lede, .p-hero .p-specs, .p-hero .p-actions";
      var introFirst = ".hero .eyebrow, .p-hero .eyebrow";
      var introRest = ".hero .lede, .hero-ctas, .hero-hint, .p-hero .lede, .p-hero .p-specs, .p-hero .p-actions";
      if (heroWords.length) gsap.set(heroWords, { yPercent: 135 });
      if ($$(introEls).length) gsap.set(introEls, { autoAlpha: 0, y: 24 });
      gsap.set(curtain, { scaleY: 1, transformOrigin: "top" });
      var introDone = false;
      var intro = function () {
        if (introDone) return; introDone = true;
        var tl = gsap.timeline().to(curtain, { scaleY: 0, duration: 0.9, ease: "power4.inOut", stagger: 0.08 });
        if ($(introFirst)) tl.to(introFirst, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" }, "-=0.35");
        if (heroWords.length) tl.to(heroWords, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.07 }, "-=0.3");
        if ($(introRest)) tl.to(introRest, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.1 }, "-=0.7");
      };
      if (!loaderPending()) intro();
      else {
        window.addEventListener("dash:loaded", intro, { once: true });
        setTimeout(intro, 14000);
      }

      if ($(".hero") && $(".hero-content")) {
        gsap.to(".hero-content", { yPercent: -25, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      }

      var st = $(".big-statement");
      if (st) {
        var w = $$(".split-inner", st);
        gsap.set(w, { opacity: 0.14 });
        gsap.to(w, { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: st, start: "top 80%", end: "bottom 45%", scrub: true } });
      }

      if ($$(revealSel).length) {
        ScrollTrigger.batch(revealSel, {
          start: "top 88%", once: true,
          onEnter: function (els) {
            gsap.fromTo(els, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, overwrite: true, onComplete: function () { els.forEach(function (e) { e.classList.add("is-in"); }); } });
          },
        });
        gsap.set(revealSel, { autoAlpha: 0, y: 40 });
      }

      if (track) {
        var mm = gsap.matchMedia();
        mm.add("(min-width: 901px)", function () {
          var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
          var tween = gsap.to(track, {
            x: function () { return -dist(); }, ease: "none",
            scrollTrigger: {
              trigger: ".showcase", pin: true, start: "top top", end: function () { return "+=" + dist(); }, scrub: 1, invalidateOnRefresh: true,
              onUpdate: function (s) { var b = $("#h-progress"); if (b) b.style.transform = "scaleX(" + s.progress + ")"; },
            },
          });
          $$(".h-card .h-img img").forEach(function (img) {
            gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: { trigger: img.closest(".h-card"), containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
          });
          return function () { gsap.set(track, { x: 0 }); };
        });
      }

      var items = $$(".timeline li");
      if ($("#timeline") && $("#tl-fill")) {
        gsap.fromTo("#tl-fill", { scaleX: 0 }, {
          scaleX: 1, ease: "none",
          scrollTrigger: {
            trigger: "#timeline", start: "top 75%", end: "bottom 45%", scrub: 0.6,
            onUpdate: function (s) { items.forEach(function (li, i) { li.classList.toggle("is-on", s.progress >= i / items.length - 0.001 && s.progress > 0.01); }); },
          },
        });
      }

      $$("[data-count]").forEach(function (el) {
        var end = +(el.dataset.count || 0), o = { v: 0 };
        ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: function () { gsap.to(o, { v: end, duration: 1.6, ease: "power2.out", onUpdate: function () { el.textContent = Math.round(o.v) + (el.dataset.suffix || ""); } }); } });
      });

      var cmp = $("#compare");
      if (cmp) {
        var o = { p: 50 };
        ScrollTrigger.create({ trigger: cmp, start: "top 65%", once: true, onEnter: function () {
          gsap.timeline({ onUpdate: function () { cmp.style.setProperty("--pos", o.p + "%"); } })
            .to(o, { p: 25, duration: 0.9, ease: "power2.inOut" })
            .to(o, { p: 72, duration: 1.2, ease: "power2.inOut" })
            .to(o, { p: 50, duration: 0.8, ease: "power2.inOut", onComplete: function () { var r = $("#compare-range"); if (r) r.value = "50"; } });
        } });
      }
    }

    var refresh = function () { ScrollTrigger.refresh(); };
    if (document.readyState === "complete") requestAnimationFrame(refresh); else window.addEventListener("load", refresh, { once: true });

    // deep links such as /events/#quote: redo the jump once the loader, pinned gallery and fonts have settled
    var goHash = function () {
      var id = decodeURIComponent(location.hash.slice(1));
      var el = id && document.getElementById(id);
      if (!el) return;
      ScrollTrigger.refresh();
      scrollToEl(el, true);
    };
    if (location.hash.length > 1) {
      if (loaderPending()) window.addEventListener("dash:loaded", goHash, { once: true });
      else if (document.readyState === "complete") requestAnimationFrame(goHash);
      else window.addEventListener("load", goHash, { once: true });
    }

    // test hook: flatten all scroll-driven motion for static screenshots
    window.dashMotion = {
      flatten: function () {
        ScrollTrigger.getAll().forEach(function (s) { s.kill(true); });
        gsap.globalTimeline.clear();
        gsap.set(curtain, { scaleY: 0 });
        var heroBits = [".hero .eyebrow", ".hero .lede", ".hero-ctas", ".hero-hint", ".hero-content"].filter(function (s) { return $(s); });
        if (heroBits.length) gsap.set(heroBits, { clearProps: "all" });
        showAll();
        if (track) gsap.set(track, { x: 0 });
        $$(".h-card .h-img img").forEach(function (i) { gsap.set(i, { clearProps: "transform" }); });
      },
    };
  }

  // home.js (loaded after this file) can register more work that must run once the DOM is ready
  motion();
})();
