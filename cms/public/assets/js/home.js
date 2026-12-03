/* EVENTS HUB home page: loader, 3D hero + hotspots, "Build your booth" configurator, compare slider, WhatsApp quote form.
   Vanilla port of components/home/{HomeProviders,Hero,Configurator,RenderReality,Quote}.tsx. ES module. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const params = new URLSearchParams(location.search);
const data = JSON.parse(document.getElementById("home-data").textContent);
const stamp = new URL(import.meta.url).search;
const LIME = "#BEFA02";
const MODULES = ["desk", "ledwall", "kiosks", "sign", "meeting"];

/* ---------- loader ---------- */
const loader = $("#loader");
const fill = $("#loader-fill");
const pctEl = $("#loader-pct");
let progress = 0;
let finished = false;
function setProgress(p) {
  progress = Math.max(progress, Math.min(1, p));
  fill.style.transform = `scaleX(${progress})`;
  pctEl.textContent = Math.round(progress * 100);
}
function finishLoading() {
  if (finished) return;
  finished = true;
  setProgress(1);
  setTimeout(() => {
    loader.classList.add("is-done");
    root.classList.add("is-loaded");
    window.dispatchEvent(new Event("dash:loaded"));
  }, 250);
}
root.classList.remove("is-loaded");
setTimeout(finishLoading, 12000);

/* ---------- 3D runtime (booth.js is loaded once, in the browser only) ---------- */
let boothPromise = null;
const loadBooth = () => (boothPromise ??= import("./booth.js" + stamp));
let fontsPromise = null;
const fontsReady = () => (fontsPromise ??= Promise.race([
  Promise.all([document.fonts.load("800 100px Poppins"), document.fonts.load("600 30px Poppins")]),
  new Promise((r) => setTimeout(r, 3000)),
]).then(() => undefined));

async function prepareBooth() {
  const mod = await loadBooth();
  const webgl = mod.hasWebGL() && !params.has("nogl");
  root.classList.toggle("no-webgl", !webgl);
  if (webgl) root.classList.add("tier-" + mod.TIER);
  return { mod, webgl };
}

/* test hooks kept from the static site: window.dashBooth.tick(n) with ?manual, heroReady / configReady */
function dashBooth(patch) {
  const d = (window.dashBooth ??= {});
  Object.assign(d, patch);
  d.tick ??= (n = 1, fps = 30) => {
    const scenes = [window.dashBooth.hero, window.dashBooth.config].filter(Boolean);
    for (let i = 0; i < n; i++) scenes.forEach((s) => s.step(1 / fps));
  };
  return d;
}

/* ---------- hero ---------- */
const LED_PHOTOS = ["texpo-damascus/wide.jpg", "texpo-damascus/reception.jpg", "texpo-damascus/kiosks.jpg"];
const fallbackSrc = (window.EVENTS_BASE || "") + "/assets/photos/texpo-damascus/corner-stand.jpg";
$$(".gl-fallback").forEach((img) => {
  const swap = () => { if (img.dataset.swapped) return; img.dataset.swapped = "1"; img.src = fallbackSrc; };
  img.addEventListener("error", swap);
  if (img.complete && img.naturalWidth === 0) swap();
});

(async function hero() {
  let mod, webgl;
  try { ({ mod, webgl } = await prepareBooth()); } catch (e) { console.error(e); dashBooth({ ready: true, webgl: false }); finishLoading(); return; }
  if (!webgl) { dashBooth({ ready: true, webgl: false }); finishLoading(); return; }
  let pFonts = 0, pPhotos = 0, done = 0;
  const update = (pFrame = 0) => setProgress(pFonts * 0.2 + pPhotos * 0.45 + pFrame * 0.35);
  LED_PHOTOS.forEach((n) => mod.photo(n).then(() => { done++; pPhotos = done / LED_PHOTOS.length; update(); }));
  await fontsReady();
  pFonts = 1; update();
  const canvas = $("#booth-gl");
  const scene = new mod.BoothScene(canvas, {
    mode: "hero",
    hotspotLayer: $("#hotspots"),
    config: { size: "hero" },
    onReady: () => { update(1); finishLoading(); dashBooth({ heroReady: true }); },
  });
  dashBooth({ hero: scene, ready: true, webgl: true, tier: mod.TIER });
  const view = params.get("view");
  if (view === "photo" || view === "front" || view === "closeup") scene.setView(view);
})();

/* hotspot card: click a pin, Escape or click outside closes it */
(function hotspots() {
  const stage = $("#hero-stage");
  const card = $("#hotspot-card");
  const pins = $$(".hotspot");
  let active = -1;
  const close = () => { active = -1; card.hidden = true; pins.forEach((p) => p.classList.remove("is-active")); };
  pins.forEach((btn, i) => btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (active === i) return close();
    const spot = data.hotspots[i];
    if (!spot) return;
    const r = btn.getBoundingClientRect(), s = stage.getBoundingClientRect();
    let x = r.left - s.left + 26, y = r.top - s.top - 20;
    const cw = Math.min(320, s.width - 32);
    if (x + cw > s.width - 16) x = r.left - s.left - cw - 16;
    x = Math.max(16, x); y = Math.max(90, Math.min(y, s.height - 240));
    card.style.left = x + "px"; card.style.top = y + "px";
    $("#hc-title").textContent = spot.title;
    $("#hc-body").textContent = spot.body;
    card.hidden = false;
    pins.forEach((p, k) => p.classList.toggle("is-active", k === i));
    active = i;
  }));
  $(".hc-close", card).addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && active >= 0) close(); });
  stage.addEventListener("pointerdown", (e) => { if (active >= 0 && !card.contains(e.target) && !e.target.closest(".hotspot")) close(); });
})();

/* ---------- quote form (WhatsApp prefill) ---------- */
const quote = (function () {
  const form = $("#quote-form");
  const q = data.quote.wa;
  const waLink = $("#q-wa");
  const note = $("#form-note");
  const carry = $("#cfg-carry");
  const customWrap = $("#q-size-custom-wrap");
  const customInput = $("#q-size-custom");
  const sizeSel = $("#q-size");
  const FIELDS = ["name", "company", "email", "phone", "type", "event", "dates"];
  const fillTpl = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const sizeLabels = {};
  data.quote.sizeGroups.forEach((g) => g.options.forEach((o) => { sizeLabels[o.value] = o.label; }));
  let booth = null;

  const text = () => {
    const fd = new FormData(form);
    const get = (k) => String(fd.get(k) || "");
    const lines = [q.hi];
    FIELDS.forEach((k) => get(k) && lines.push(`${q.fields[k]}: ${get(k)}`));
    if (booth) lines.push(fillTpl(q.boothLine, { size: booth.text.size, accent: booth.text.accent, mods: booth.text.mods }));
    else {
      const size = get("size");
      const v = size === "custom" ? get("sizeCustom").trim() : (sizeLabels[size] || size);
      if (v) lines.push(fillTpl(q.boothSize, { v }));
    }
    if (get("msg")) lines.push(get("msg"));
    return `${data.waUrl}?text=${encodeURIComponent(lines.join("\n"))}`;
  };
  const refresh = () => { waLink.href = text(); };
  const showCustom = (on) => {
    customWrap.hidden = !on;
    customInput.required = on;
    if (on) customInput.focus();
  };
  const renderCarry = () => {
    carry.textContent = "";
    if (!booth) { carry.hidden = true; return; }
    const b = document.createElement("b");
    b.textContent = q.carryTitle;
    const dot = document.createElement("span");
    dot.style.color = booth.accent;
    dot.textContent = "●";
    const bdi = document.createElement("bdi");
    bdi.dir = "ltr";
    bdi.textContent = booth.text.accent;
    carry.append(b, `${booth.text.size} · ${q.accentWord} `, dot, " ", bdi, ` · ${booth.text.mods}`);
    carry.hidden = false;
  };
  const send = (e) => {
    e.preventDefault();
    const name = form.elements.namedItem("name");
    const bad = !name.value.trim();
    name.classList.toggle("is-invalid", bad);
    const setNote = (t, err) => { note.textContent = t; note.style.color = err ? "#ff7a7a" : ""; };
    if (bad) { setNote(q.needName, true); name.focus(); return; }
    if (!customWrap.hidden && !customInput.value.trim()) { setNote(q.needCustomSize, true); customInput.focus(); return; }
    setNote(q.opening, false);
    window.open(text(), "_blank", "noopener");
  };
  form.addEventListener("input", refresh);
  form.addEventListener("change", refresh);
  form.addEventListener("submit", send);
  waLink.addEventListener("click", send);
  sizeSel.addEventListener("change", () => {
    showCustom(sizeSel.value === "custom");
    if (booth) { booth = null; renderCarry(); }
    refresh();
  });
  refresh();

  /* "Request this booth" from the configurator */
  return {
    request(r) {
      booth = r;
      form.elements.namedItem("type").selectedIndex = 0;
      sizeSel.value = r.size === "island" ? "island-stand" : r.size;
      showCustom(false);
      renderCarry();
      refresh();
      (window.dashScrollTo || ((el) => el.scrollIntoView({ behavior: "smooth" })))(document.getElementById("quote"));
      setTimeout(() => { carry.classList.remove("flash"); void carry.offsetWidth; carry.classList.add("flash"); }, 900);
    },
  };
})();

/* ---------- configurator ---------- */
(function configurator() {
  const canvas = $("#config-gl");
  const form = $("#cfg-form");
  const c = data.config;
  const badge = $("#cfg-badge");
  const reset = $("#cfg-reset");
  const summary = $$("#cfg-summary b");
  let scene = null;
  const state = { size: "6x3", accent: LIME, modules: ["desk", "ledwall", "kiosks", "sign"] };

  const read = () => {
    state.size = form.elements.size.value;
    const picked = form.querySelector('input[name="accent"]:checked');
    state.accent = picked ? picked.value : form.elements["accent-custom"].value;
    state.modules = MODULES.filter((m) => form.querySelector(`input[name="mod"][value="${m}"]`)?.checked);
  };
  const texts = () => ({
    size: c.summary.sizes[state.size],
    accent: state.accent.toUpperCase(),
    mods: state.modules.length ? state.modules.map((m) => c.modules[m]).join(c.summary.sep) : c.summary.shellOnly,
  });
  const apply = () => {
    const t = texts();
    badge.textContent = t.size;
    summary[0].textContent = t.size;
    summary[1].textContent = "";
    const sw = document.createElement("i");
    sw.style.background = state.accent;
    const bdi = document.createElement("bdi");
    bdi.dir = "ltr";
    bdi.textContent = t.accent;
    summary[1].append(sw, bdi);
    summary[2].textContent = t.mods;
    root.style.setProperty("--cfg-accent", state.accent);
    if (scene) scene.setConfig({ size: state.size, accent: state.accent, modules: [...state.modules] });
  };
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("change", (e) => {
    if (e.target.name === "accent-custom") form.querySelectorAll('input[name="accent"]').forEach((r) => { r.checked = false; });
    read();
    apply();
  });
  form.elements["accent-custom"].addEventListener("input", (e) => {
    form.querySelectorAll('input[name="accent"]').forEach((r) => { r.checked = false; });
    read(); apply();
  });
  reset.addEventListener("click", () => scene && scene.resetLayout());
  $("#cfg-request").addEventListener("click", () => {
    read();
    quote.request({ size: state.size, accent: state.accent, modules: [...state.modules], text: texts() });
  });
  read(); apply();

  // scene is created lazily, when the section comes within 900px of the viewport
  const io = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    try {
      const { mod, webgl } = await prepareBooth();
      if (!webgl) return;
      await fontsReady();
      scene = new mod.BoothScene(canvas, {
        mode: "config",
        config: { size: state.size, accent: state.accent, modules: [...state.modules] },
        onReady: () => dashBooth({ configReady: true }),
        onLayout: (moved) => { reset.hidden = !moved; },
      });
      dashBooth({ config: scene });
    } catch (err) { console.error(err); }
  }, { rootMargin: "900px 0px" });
  io.observe(canvas);
})();

/* ---------- render vs reality slider ---------- */
(function compare() {
  const box = $("#compare");
  const range = $("#compare-range");
  if (box && range) range.addEventListener("input", () => box.style.setProperty("--pos", range.value + "%"));
})();
