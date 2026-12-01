/* EVENTS HUB v2: procedural exhibition booth (Three.js r160)
   One builder, two instances: the cinematic hero and the "Build your booth" configurator.
   Inspired by the AGT stand Dash Marketing produced: white curved reception desk,
   backlit wall with flowing LED lines, LED video wall, POD totems, hanging logo cube,
   warm amber floor-edge strip. No external models, everything is generated here. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const LIME = "#BEFA02";
const AMBER = "#FFB347";
const PHOTO_DIR = new URL("assets/photos/", import.meta.url).href; // works from /events/ and /events/ar/
const TXT = Object.assign({ sizes: {}, mods: {}, shellOnly: "Shell only", size: "Size", accent: "Accent", modules: "Modules" }, (window.DASH_I18N && window.DASH_I18N.cfg) || {});
const params = new URLSearchParams(location.search);
const MANUAL = params.has("manual");
const ORBIT_SPEED = parseFloat(params.get("orbit") || "1");
const ORBIT_R = parseFloat(params.get("dist") || "0");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches || params.has("still");

/* ---------- quality tier ---------- */
function detectTier() {
  const forced = params.get("quality");
  if (forced === "low" || forced === "high") return forced;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 820;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  if (coarse || small || cores <= 4 || mem <= 2) return "low";
  return "high";
}
export const TIER = detectTier();

export function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch (e) { return false; }
}

/* ---------- shared loading ---------- */
const manager = new THREE.LoadingManager();
const progressListeners = new Set();
manager.onProgress = (_url, loaded, total) => progressListeners.forEach((fn) => fn(loaded / total));
const texLoader = new THREE.TextureLoader(manager);
const photoCache = {};
function photo(name) {
  if (!photoCache[name]) {
    photoCache[name] = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = PHOTO_DIR + name;
    });
  }
  return photoCache[name];
}
export function onLoadProgress(fn) { progressListeners.add(fn); }

/* ---------- canvas textures ---------- */
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function fitFont(ctx, text, weight, start, maxW) {
  let px = start;
  ctx.font = `${weight} ${px}px Poppins, Arial, sans-serif`;
  while (ctx.measureText(text).width > maxW && px > 24) { px -= 4; ctx.font = `${weight} ${px}px Poppins, Arial, sans-serif`; }
  return px;
}

function logoTexture({ dark = true, accent = LIME, glow = true } = {}) {
  return canvasTex(1024, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const t1 = "EVENTS", t2 = "HUB";
    fitFont(ctx, t1 + " " + t2, 800, 150, w - 90);
    ctx.textBaseline = "middle";
    const w1 = ctx.measureText(t1 + " ").width, w2 = ctx.measureText(t2).width;
    const x = (w - (w1 + w2)) / 2;
    if (glow) { ctx.shadowColor = "rgba(255,255,255,0.95)"; ctx.shadowBlur = 28; }
    ctx.fillStyle = dark ? "#121212" : "#ffffff";
    ctx.fillText(t1, x, h / 2 + 6);
    ctx.fillStyle = accent;
    ctx.fillText(t2, x + w1, h / 2 + 6);
  });
}

function cubeFaceTexture(accent = LIME) {
  return canvasTex(1024, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#f4f4f2"); g.addColorStop(1, "#d9dad6");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const t1 = "EVENTS ", t2 = "HUB";
    const px = fitFont(ctx, t1 + t2, 800, 136, w - 150);
    ctx.textBaseline = "middle";
    const w1 = ctx.measureText(t1).width, w2 = ctx.measureText(t2).width;
    const x = (w - (w1 + w2)) / 2;
    ctx.fillStyle = "#151515"; ctx.fillText(t1, x, h / 2 - 14);
    ctx.fillStyle = "#151515"; ctx.fillRect(x + w1 - 8, h / 2 - px * 0.59, w2 + 26, px * 1.03);
    ctx.fillStyle = accent; ctx.fillText(t2, x + w1 + 4, h / 2 - 14);
    ctx.font = "600 34px Poppins, Arial, sans-serif";
    ctx.fillStyle = "#3a3a3a";
    ctx.fillText("EVENTS · EXHIBITIONS · STANDS", (w - ctx.measureText("EVENTS · EXHIBITIONS · STANDS").width) / 2, h - 46);
  });
}

function kioskScreenTexture(accent, label) {
  return canvasTex(512, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#0b0f02"); g.addColorStop(1, "#1c2604");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = accent; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(w * 0.78, h * 0.3, 80, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.3, 130, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#fff"; ctx.font = "700 44px Poppins, Arial"; ctx.fillText(label, 34, h - 92);
    ctx.fillStyle = accent; ctx.font = "600 26px Poppins, Arial"; ctx.fillText("PRODUCT DEMO", 34, h - 48);
  });
}

function panelGraphicTexture(accent, label) {
  return canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#f3f3f1"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#141414"; ctx.font = "800 70px Poppins, Arial";
    ctx.fillText(label, 40, h / 2);
    ctx.fillStyle = accent; ctx.fillRect(40, h / 2 + 30, 160, 12);
    ctx.fillStyle = "#555"; ctx.font = "500 30px Poppins, Arial";
    ctx.fillText("your brand here", 40, h / 2 + 90);
  });
}

/* Animated LED-wall texture: crossfades motion graphics and real Dash project photos. */
class LedWallTexture {
  constructor(accent) {
    this.c = document.createElement("canvas");
    this.c.width = 1024; this.c.height = 576;
    this.ctx = this.c.getContext("2d");
    this.texture = new THREE.CanvasTexture(this.c);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.accent = accent;
    this.imgs = [];
    ["texpo-damascus/wide.jpg", "texpo-damascus/reception.jpg", "texpo-damascus/kiosks.jpg"].forEach((n, i) =>
      photo(n).then((img) => { if (img) this.imgs[i] = img; this.draw(0); }));
    this.draw(0);
  }
  slideMotion(ctx, w, h, t) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#050505"); g.addColorStop(1, "#141c02");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      ctx.strokeStyle = i % 3 === 0 ? this.accent : "rgba(190,250,2,0.25)";
      ctx.beginPath();
      for (let x = 0; x <= w; x += 16) {
        const y = h * 0.55 + Math.sin(x * 0.006 + t * 1.2 + i * 0.45) * (40 + i * 7) + (i - 7) * 10;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = "#fff";
    ctx.font = "800 92px Poppins, Arial";
    ctx.fillText("WE IGNITE", 60, 170);
    ctx.fillStyle = this.accent;
    ctx.fillText("BRANDS", 60, 268);
    ctx.font = "600 30px Poppins, Arial"; ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.fillText("EVENTS HUB by Dash Marketing", 64, h - 60);
  }
  slidePhoto(ctx, w, h, img, t) {
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
    if (!img) return this.slideMotion(ctx, w, h, t);
    const s = 1.08 + 0.06 * Math.sin(t * 0.3);
    const ir = img.width / img.height, cr = w / h;
    let dw = w * s, dh = (w / ir) * s;
    if (ir < cr) { dw = w * s; dh = dw / ir; } else { dh = h * s; dw = dh * ir; }
    ctx.drawImage(img, (w - dw) / 2 + Math.sin(t * 0.2) * 20, (h - dh) / 2, dw, dh);
    const g = ctx.createLinearGradient(0, h * 0.5, 0, h);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.75)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = this.accent; ctx.font = "700 34px Poppins, Arial";
    ctx.fillText("DASH MARKETING PROJECT", 50, h - 50);
  }
  draw(t) {
    const { ctx } = this, w = 1024, h = 576;
    const period = 5, n = 4;
    const idx = Math.floor(t / period) % n, next = (idx + 1) % n;
    const local = (t % period) / period;
    const fade = THREE.MathUtils.smoothstep(local, 0.82, 1);
    const drawSlide = (k) => (k === 0 ? this.slideMotion(ctx, w, h, t) : this.slidePhoto(ctx, w, h, this.imgs[k - 1], t));
    ctx.globalAlpha = 1; drawSlide(idx);
    if (fade > 0) { ctx.globalAlpha = fade; drawSlide(next); ctx.globalAlpha = 1; }
    // scanline sheen
    ctx.fillStyle = "rgba(255,255,255,0.035)";
    for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
    this.texture.needsUpdate = true;
  }
}

/* ---------- materials ---------- */
const LED_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const LED_FRAG = `
uniform float uTime; uniform vec3 uColor; uniform float uIntensity; varying vec2 vUv;
void main(){
  // slow, wide, low-amplitude "breathing" pulse (no sharp edges -> no flicker)
  float f = fract(vUv.x * 1.2 - uTime * 0.08);
  float pulse = smoothstep(0.0, 0.3, f) * (1.0 - smoothstep(0.3, 0.75, f));
  vec3 c = uColor * (1.0 + pulse * 0.8) * uIntensity;
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
function ledMaterial(color, intensity = 1) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uIntensity: { value: intensity } },
    vertexShader: LED_VERT, fragmentShader: LED_FRAG, toneMapped: false,
  });
}
const GLOW = 1.6;
function glowMaterial(color, k = 3) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k * GLOW), toneMapped: false });
  m.userData.base = new THREE.Color(color); m.userData.k = k;
  return m;
}

const BEAM_FRAG = `
uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv; varying vec3 vN; varying vec3 vView;
void main(){
  float edge = pow(abs(dot(normalize(vN), normalize(vView))), 1.6);
  float fall = pow(vUv.y, 1.4);
  gl_FragColor = vec4(uColor, edge * fall * uOpacity);
}`;
const BEAM_VERT = `varying vec2 vUv; varying vec3 vN; varying vec3 vView;
void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalMatrix * normal; vView = -mv.xyz; gl_Position = projectionMatrix * mv; }`;
function beamMaterial(color, opacity) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity } },
    vertexShader: BEAM_VERT, fragmentShader: BEAM_FRAG,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
}

function dotSprite() {
  return canvasTex(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  });
}


/* ---------- people: architectural-viz mannequins, animated procedurally ----------
   Chosen over the three.js example GLBs: no licence questions, no extra downloads,
   shared geometry/materials keep ~14 draw calls per person. Front of a person = +Z. */
const PEOPLE_GEO = {};
const PEOPLE_MAT = {};
function pGeo(key, make) { return PEOPLE_GEO[key] || (PEOPLE_GEO[key] = make()); }
function pMat(key, make) { return PEOPLE_MAT[key] || (PEOPLE_MAT[key] = make()); }
const SKIN = () => pMat("skin", () => new THREE.MeshStandardMaterial({ color: 0xe9e7e2, roughness: 0.55 }));
const OUTFITS = [0x2a2c30, 0x8b8e92, 0x34404f, 0xc9c6bf, 0x1d1f22];

function makePerson({ outfit = 0, badge = null, scale = 1 } = {}) {
  const skin = SKIN();
  const cloth = pMat("cloth" + outfit, () => new THREE.MeshStandardMaterial({ color: OUTFITS[outfit % OUTFITS.length], roughness: 0.7 }));
  const pants = pMat("pants" + (outfit % 2), () => new THREE.MeshStandardMaterial({ color: outfit % 2 ? 0x3a3c40 : 0x232427, roughness: 0.75 }));
  const cap = (r, l) => pGeo(`cap${r}_${l}`, () => new THREE.CapsuleGeometry(r, l, 4, 10));
  const mesh = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.castShadow = true; return m; };

  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const pelvis = new THREE.Group(); pelvis.position.y = 0.95; body.add(pelvis);
  pelvis.add(mesh(pGeo("hip", () => new THREE.SphereGeometry(0.15, 12, 8).scale(1, 0.62, 0.8)), pants, 0));
  const torso = new THREE.Group(); pelvis.add(torso);
  const chest = mesh(cap(0.16, 0.28), cloth, 0.27); chest.scale.set(1, 1, 0.7); torso.add(chest);
  const neck = new THREE.Group(); neck.position.y = 0.6; torso.add(neck);
  const head = new THREE.Group(); neck.add(head);
  head.add(mesh(pGeo("head", () => new THREE.SphereGeometry(0.105, 16, 12).scale(0.92, 1.1, 1)), skin, 0.09));
  head.add(mesh(pGeo("neck", () => new THREE.CylinderGeometry(0.045, 0.05, 0.08, 8)), skin, -0.02));
  // a tiny "nose" so head turns read from a distance
  const nose = mesh(pGeo("nose", () => new THREE.SphereGeometry(0.022, 6, 4)), skin, 0.09); nose.position.z = 0.1; head.add(nose);
  if (badge) {
    const b = new THREE.Mesh(pGeo("badge", () => new THREE.BoxGeometry(0.07, 0.045, 0.01)), glowMaterial(badge, 1.1));
    b.position.set(0.08, 0.4, 0.115); torso.add(b);
  }
  const limb = (side, isArm) => {
    const j1 = new THREE.Group();
    if (isArm) j1.position.set(side * 0.21, 0.5, 0); else j1.position.set(side * 0.09, -0.02, 0);
    (isArm ? torso : pelvis).add(j1);
    const l1 = isArm ? 0.27 : 0.43, l2 = isArm ? 0.25 : 0.43, r = isArm ? 0.045 : 0.065;
    j1.add(mesh(cap(r, l1 - 2 * r), isArm ? cloth : pants, -l1 / 2));
    const j2 = new THREE.Group(); j2.position.y = -l1; j1.add(j2);
    j2.add(mesh(cap(r * 0.85, l2 - 2 * r), isArm ? skin : pants, -l2 / 2));
    if (!isArm) {
      const foot = mesh(pGeo("foot", () => new THREE.BoxGeometry(0.09, 0.05, 0.22)), pants, -l2 - 0.02); foot.position.z = 0.05; j2.add(foot);
    }
    return [j1, j2];
  };
  const [shL, elL] = limb(-1, true), [shR, elR] = limb(1, true);
  const [hipL, knL] = limb(-1, false), [hipR, knR] = limb(1, false);
  shL.rotation.z = -0.08; shR.rotation.z = 0.08;
  root.scale.setScalar(scale);
  return { root, body, pelvis, torso, head, shL, elL, shR, elR, hipL, knL, hipR, knR, seed: Math.random() * 10 };
}

function sitPose(p) {
  p.pelvis.position.y = 0.55; p.pelvis.position.z = -0.04;
  p.hipL.rotation.x = p.hipR.rotation.x = -1.5;
  p.knL.rotation.x = p.knR.rotation.x = 1.45;
  p.shL.rotation.x = p.shR.rotation.x = -0.35;
  p.elL.rotation.x = p.elR.rotation.x = -0.9;
}

function talkBubble() {
  const g = new THREE.Group();
  const tex = canvasTex(256, 160, (ctx) => {
    ctx.fillStyle = "rgba(255,255,255,0.94)";
    ctx.beginPath(); ctx.roundRect(8, 8, 240, 110, 52); ctx.fill();
    ctx.beginPath(); ctx.moveTo(70, 112); ctx.lineTo(56, 152); ctx.lineTo(104, 114); ctx.fill();
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.19), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
  g.add(plane);
  const dm = glowMaterial(LIME, 0.9);
  g.userData.dots = [-1, 0, 1].map((i) => {
    const d = new THREE.Mesh(pGeo("dot", () => new THREE.SphereGeometry(0.018, 8, 6)), dm);
    d.position.set(i * 0.06, 0.02, 0.01); g.add(d); return d;
  });
  return g;
}

function angleLerp(a, b, k) { let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; }

function updatePeople(refs, t, dt, camera) {
  const P = refs.people; if (!P) return;
  // host
  P.hosts.forEach((h) => {
    const s = h.seed;
    h.torso.rotation.z = Math.sin(t * 0.8 + s) * 0.03;
    h.body.position.y = Math.sin(t * 1.6 + s) * 0.006; // breathing
    h.head.rotation.y = Math.sin(t * 0.35 + s) * 0.55;
    h.head.rotation.x = Math.sin(t * 0.5) * 0.06;
    const cyc = (t + s) % 6; // greeting wave for ~2 s every 6 s
    const g = cyc < 2 ? Math.sin((cyc / 2) * Math.PI) : 0;
    h.shR.rotation.x = -0.15 - g * 1.0; h.shR.rotation.z = 0.08 + g * 0.35;
    h.elR.rotation.x = -0.25 - g * 1.2; h.elR.rotation.z = g * Math.sin(t * 9) * 0.35;
    h.shL.rotation.x = -0.25 + Math.sin(t * 0.9 + s) * 0.05; h.elL.rotation.x = -0.6;
  });
  // seated conversation: one speaker at a time, others nod
  P.seated.forEach((grp) => {
    const n = grp.people.length; if (!n) return;
    const speaker = Math.floor(t / 3.2) % n;
    grp.people.forEach((p, i) => {
      const s = p.seed, talk = i === speaker;
      p.head.rotation.x = talk ? Math.sin(t * 3 + s) * 0.06 : 0.05 + Math.max(0, Math.sin(t * 2.2 + s)) * 0.18;
      p.head.rotation.y = Math.sin(t * 0.4 + s) * 0.25;
      p.torso.rotation.x = talk ? 0.08 + Math.sin(t * 1.5) * 0.03 : -0.04;
      const a = talk ? Math.sin(t * 4.2 + s) : 0;
      p.shR.rotation.x = -0.35 - (talk ? 0.5 + a * 0.25 : 0); p.elR.rotation.x = -0.9 - (talk ? 0.3 + a * 0.3 : 0);
      p.shR.rotation.z = 0.08 + (talk ? 0.25 + Math.sin(t * 2.7) * 0.15 : 0);
      p.shL.rotation.x = -0.35 - (talk ? 0.3 + Math.sin(t * 3.4 + 1) * 0.2 : 0);
    });
    const b = grp.bubble, sp = grp.people[speaker];
    if (b && sp) {
      b.visible = true;
      b.position.copy(sp.root.parent.position).add(new THREE.Vector3(0, 1.48 + Math.sin(t * 2) * 0.015, 0));
      b.quaternion.copy(camera.quaternion);
      b.userData.dots.forEach((d, k) => (d.position.y = 0.02 + Math.max(0, Math.sin(t * 6 - k * 0.9)) * 0.025));
    }
  });
  // walkers
  P.walkers.forEach((w) => {
    const pts = w.path; if (!pts.length) return;
    const R = w.root;
    if (w.wait > 0) {
      w.wait -= dt;
      R.rotation.y = angleLerp(R.rotation.y, w.lookYaw, Math.min(1, dt * 3));
      w.head.rotation.x = THREE.MathUtils.lerp(w.head.rotation.x, w.lookPitch, Math.min(1, dt * 2));
      w.phase *= 0.9;
      // settle limbs to idle, hand-on-chin style think gesture
      [w.hipL, w.hipR, w.knL, w.knR].forEach((j) => (j.rotation.x *= 0.85));
      w.shR.rotation.x = THREE.MathUtils.lerp(w.shR.rotation.x, -0.5, dt * 2); w.elR.rotation.x = THREE.MathUtils.lerp(w.elR.rotation.x, -1.6, dt * 2);
      w.shL.rotation.x *= 0.9; w.body.position.y *= 0.8;
      return;
    }
    const target = pts[w.i];
    const dx = target.x - R.position.x, dz = target.z - R.position.z, dist = Math.hypot(dx, dz);
    if (dist < 0.06) {
      const stopOk = target.pause && (!target.needs || refs.modules[target.needs]?.visible);
      if (stopOk) { w.wait = target.pause; w.lookYaw = target.yaw; w.lookPitch = target.pitch || 0; }
      w.i = (w.i + 1) % pts.length;
      return;
    }
    const step = Math.min(dist, w.speed * dt);
    R.position.x += (dx / dist) * step; R.position.z += (dz / dist) * step;
    const inside = Math.abs(R.position.x) < refs.size.w / 2 && Math.abs(R.position.z) < refs.size.d / 2;
    R.position.y = THREE.MathUtils.lerp(R.position.y, inside ? 0.1 : 0, Math.min(1, dt * 8));
    R.rotation.y = angleLerp(R.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 4));
    w.phase += dt * w.speed * 5.4;
    const ph = w.phase, sw = Math.sin(ph);
    w.hipL.rotation.x = -sw * 0.42; w.hipR.rotation.x = sw * 0.42;
    w.knL.rotation.x = Math.max(0, sw) * 0.7; w.knR.rotation.x = Math.max(0, -sw) * 0.7;
    w.shL.rotation.x = sw * 0.32; w.shR.rotation.x = -sw * 0.32;
    w.elL.rotation.x = w.elR.rotation.x = -0.25;
    w.body.position.y = Math.abs(Math.cos(ph)) * 0.025;
    w.head.rotation.x *= 0.95; w.head.rotation.y = Math.sin(t * 0.6 + w.seed) * 0.2;
  });
}

/* ---------- size presets ---------- */
export const SIZES = {
  "3x3": { w: 3, d: 3, walls: "L", label: "3 × 3 m · corner" },
  "6x3": { w: 6, d: 3, walls: "L", label: "6 × 3 m · corner" },
  "6x6": { w: 6, d: 6, walls: "L", label: "6 × 6 m · corner" },
  island: { w: 7, d: 7, walls: "none", label: "Island · 4 sides open" },
  hero: { w: 7, d: 4.6, walls: "L", label: "Hero" },
};
export const MODULES = ["desk", "ledwall", "kiosks", "sign", "meeting"];

/* ---------- builder ---------- */
function buildBooth(cfg, quality) {
  const size = SIZES[cfg.size] || SIZES["6x3"];
  const { w, d } = size;
  const accent = cfg.accent || LIME;
  const g = new THREE.Group();
  const refs = { people: { hosts: [], seated: [], walkers: [] }, leds: [], accentGlow: [], ledWall: null, anchors: {}, modules: {}, cube: null, accentLights: [], drag: [], bounds: null };
  const white = new THREE.MeshStandardMaterial({ color: 0xf2f2ef, roughness: 0.38, metalness: 0.0 });
  const whiteGloss = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18, metalness: 0.05 });
  const black = new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.25, metalness: 0.4 });
  const wood = new THREE.MeshStandardMaterial({ color: 0xd8c3a0, roughness: 0.55 });
  const shadowy = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

  // platform
  const platH = 0.1;
  const plat = shadowy(new THREE.Mesh(new THREE.BoxGeometry(w, platH, d), wood));
  plat.position.y = platH / 2; g.add(plat);

  // amber floor-edge strip (front + open side(s))
  const stripMat = glowMaterial(AMBER, 2.2);
  const addStrip = (len, x, z, rotY) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(len, 0.025, 0.035), stripMat);
    s.position.set(x, platH * 0.55, z); s.rotation.y = rotY; g.add(s);
  };
  addStrip(w, 0, d / 2 + 0.02, 0);
  addStrip(d, w / 2 + 0.02, 0, Math.PI / 2);
  if (size.walls === "none") { addStrip(w, 0, -d / 2 - 0.02, 0); addStrip(d, -w / 2 - 0.02, 0, Math.PI / 2); }

  // walls
  const wallH = 3, wallT = 0.18;
  let wallZ = -d / 2 + wallT / 2, wallW = w, wallX = 0;
  if (size.walls === "none") { wallW = 2.8; wallZ = -0.4; wallX = 0; }
  const wall = shadowy(new THREE.Mesh(new THREE.BoxGeometry(wallW, wallH, wallT), white));
  wall.position.set(wallX, platH + wallH / 2, wallZ); g.add(wall);
  // header band protrudes a little like the AGT fascia
  const band = shadowy(new THREE.Mesh(new THREE.BoxGeometry(wallW, 0.55, 0.12), white));
  band.position.set(wallX, platH + wallH - 0.32, wallZ + wallT / 2 + 0.06); g.add(band);
  const bandGlow = new THREE.Mesh(new THREE.BoxGeometry(wallW - 0.1, 0.02, 0.02), glowMaterial("#ffffff", 1.6));
  bandGlow.position.set(wallX, platH + wallH - 0.61, wallZ + wallT / 2 + 0.1); g.add(bandGlow);

  if (size.walls === "L") {
    const side = shadowy(new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, d), white));
    side.position.set(-w / 2 + wallT / 2, platH + wallH / 2, 0); g.add(side);
    const sideBand = shadowy(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, d - wallT), white));
    sideBand.position.set(-w / 2 + wallT + 0.06, platH + wallH - 0.32, wallT / 2); g.add(sideBand);
  } else {
    // island core: also faces backwards
    const back = band.clone(); back.position.z = wallZ - wallT / 2 - 0.06; g.add(back);
  }

  // backlit logo on the fascia
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(2.6, wallW * 0.55), Math.min(2.6, wallW * 0.55) / 4),
    new THREE.MeshBasicMaterial({ map: logoTexture({ accent }), transparent: true, toneMapped: false }));
  logo.position.set(wallX - wallW * 0.12, platH + wallH - 0.32, wallZ + wallT / 2 + 0.125);
  g.add(logo); refs.logo = logo;

  // flowing LED lines on the back wall (stepped like the AGT wall graphic)
  const zLine = wallZ + wallT / 2 + 0.012;
  const x0 = wallX - wallW / 2 + 0.15, x1 = wallX + wallW / 2 - 0.15;
  const mkLine = (pts) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], zLine)), false, "catmullrom", 0.05);
    const m = ledMaterial(accent, GLOW);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.02, 6, false), m);
    refs.leds.push(m); g.add(mesh); return mesh;
  };
  const yA = platH + 2.1, yB = platH + 1.65, yC = platH + 0.55;
  const s1 = wallX - wallW * 0.05, s2 = wallX + wallW * 0.03;
  mkLine([[x0, yA], [s1, yA], [s1 + 0.04, yA - 0.02], [s2 - 0.04, yB + 0.02], [s2, yB], [x1, yB]]);
  mkLine([[x0, yB - 0.25], [s1 - 0.6, yB - 0.25], [s1 - 0.56, yB - 0.27], [s1 - 0.1, yC + 0.02], [s1 - 0.06, yC], [x1, yC]]);
  refs.anchors.lighting = new THREE.Vector3(x1 - wallW * 0.15, yB + 0.05, zLine);

  // ---------- modules ----------
  const mod = (name) => { const m = new THREE.Group(); m.name = name; refs.modules[name] = m; g.add(m); return m; };
  const small = w <= 3;

  // LED video wall
  {
    const m = mod("ledwall");
    const lw = Math.min(small ? 1.5 : 2.6, wallW * 0.5), lh = lw * 0.5625;
    const lx = size.walls === "none" ? wallX : wallX - wallW * 0.22;
    const frame = shadowy(new THREE.Mesh(new THREE.BoxGeometry(lw + 0.08, lh + 0.08, 0.06), black));
    frame.position.set(lx, platH + 0.45 + lh / 2, wallZ + wallT / 2 + 0.03); m.add(frame);
    const led = new LedWallTexture(accent);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new THREE.MeshBasicMaterial({ map: led.texture, toneMapped: false }));
    screen.position.set(lx, platH + 0.45 + lh / 2, wallZ + wallT / 2 + 0.062); m.add(screen);
    refs.ledWall = led;
    refs.anchors.ledwall = new THREE.Vector3(lx, platH + 0.45 + lh * 0.9, wallZ + wallT / 2 + 0.07);
    if (size.walls === "none") {
      const s2m = screen.clone(); s2m.rotation.y = Math.PI; s2m.position.z = wallZ - wallT / 2 - 0.062; m.add(s2m);
    }
  }

  // curved reception desk
  {
    const m = mod("desk");
    const R = small ? 0.62 : 0.95, r = R - 0.22, h = 1.05, arc = THREE.MathUtils.degToRad(230);
    const a0 = -Math.PI / 2 - arc / 2, a1 = -Math.PI / 2 + arc / 2;
    const shape = new THREE.Shape();
    shape.absarc(0, 0, R, a0, a1, false);
    shape.absarc(0, 0, r, a1, a0, true);
    const body = shadowy(new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 48 }).rotateX(-Math.PI / 2), whiteGloss));
    m.add(body);
    const topShape = new THREE.Shape();
    topShape.absarc(0, 0, R + 0.04, a0, a1, false);
    topShape.absarc(0, 0, r - 0.02, a1, a0, true);
    const top = shadowy(new THREE.Mesh(new THREE.ExtrudeGeometry(topShape, { depth: 0.04, bevelEnabled: false, curveSegments: 48 }).rotateX(-Math.PI / 2), whiteGloss));
    top.position.y = h; m.add(top);
    const plinth = new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.absarc(0, 0, R - 0.05, a0, a1, false); s.absarc(0, 0, r, a1, a0, true); return s; })(), { depth: 0.08, bevelEnabled: false, curveSegments: 40 }).rotateX(-Math.PI / 2), black);
    m.add(plinth);
    // accent light band split around the logo like the AGT desk
    const bandMat = glowMaterial(accent, 2.0); refs.accentGlow.push(bandMat);
    const bandArc = arc * 0.28;
    [[a0 + 0.05, bandArc], [a1 - 0.05 - bandArc, bandArc]].forEach(([st, len]) => {
      const t = new THREE.Mesh(new THREE.TorusGeometry(R + 0.004, 0.011, 6, 48, len).rotateZ(st).rotateX(-Math.PI / 2), bandMat);
      t.position.y = h * 0.55; m.add(t);
    });
    // desk logo (curved plane facing front)
    const logoBand = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.006, R + 0.006, R * 0.3, 32, 1, true, -R * 0.42 / R, (R * 0.84) / R),
      new THREE.MeshBasicMaterial({ map: logoTexture({ accent, glow: false }), transparent: true, toneMapped: false }));
    logoBand.position.y = h * 0.66; m.add(logoBand);
    const dx = size.walls === "none" ? 0 : (small ? 0.45 : w * 0.12), dz = size.walls === "none" ? d * 0.27 : (small ? 0.35 : d * 0.08);
    m.position.set(dx, platH, dz);
    if (cfg.people !== false) {
      const host = makePerson({ outfit: 4, badge: accent });
      host.root.position.set(0, 0, -0.12);
      m.add(host.root); refs.people.hosts.push(host);
    }
    refs.anchors.desk = new THREE.Vector3(dx, platH + h + 0.25, dz + R * 0.6);
    refs.deskPos = new THREE.Vector3(dx, platH, dz);
    refs.drag.push({ id: "desk", obj: m, radius: R + 0.12, mod: "desk" });
  }

  // POD totems
  {
    const m = mod("kiosks");
    const count = small ? 1 : size.walls === "none" ? 4 : 2;
    const labels = ["BRAND A", "BRAND B", "BRAND C", "BRAND D"];
    const mkKiosk = (i) => {
      const k = new THREE.Group();
      const base = shadowy(new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.42), black)); base.position.y = 0.02; k.add(base);
      const body = shadowy(new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.75, 0.12), white)); body.position.y = 0.04 + 0.875; k.add(body);
      const side = shadowy(new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.75, 0.14), black)); side.position.set(0.3, 0.915, 0); k.add(side);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.29), new THREE.MeshBasicMaterial({ map: kioskScreenTexture(accent, labels[i % 4]), toneMapped: false }));
      screen.position.set(-0.02, 1.38, 0.065); k.add(screen);
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.015, 0.26), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.05, metalness: 0.6 }));
      shelf.position.set(0, 1.13, 0.13); k.add(shelf);
      const gfx = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshStandardMaterial({ map: panelGraphicTexture(accent, labels[i % 4]), roughness: 0.5 }));
      gfx.position.set(-0.02, 0.62, 0.062); k.add(gfx);
      return k;
    };
    for (let i = 0; i < count; i++) {
      const k = mkKiosk(i);
      if (size.walls === "none") {
        // one totem per corner, each facing out to its aisle diagonal
        const x = (i % 2 ? 1 : -1) * (w / 2 - 0.6), z = (i < 2 ? 1 : -1) * (d / 2 - 0.6);
        k.position.set(x, platH, z);
        k.rotation.y = Math.atan2(x, z);
      } else {
        k.position.set(-w / 2 + 0.75 + i * 1.05, platH, d / 2 - 0.55);
        k.rotation.y = 0.12;
      }
      m.add(k);
    }
    m.children.forEach((k, i) => refs.drag.push({ id: "kiosk" + i, obj: k, radius: 0.46, mod: "kiosks" }));
    const first = m.children[0];
    refs.anchors.kiosks = first ? first.position.clone().add(new THREE.Vector3(0, 1.95, 0)) : new THREE.Vector3();
  }

  // hanging logo cube
  {
    const m = mod("sign");
    const cw = small ? 1.2 : 1.9, ch = 0.55;
    const face = cubeFaceTexture(accent);
    const sideMat = new THREE.MeshStandardMaterial({ map: face, emissiveMap: face, emissive: 0xffffff, emissiveIntensity: 0.38, roughness: 0.4 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0xe9e9e6, roughness: 0.5 });
    const cube = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, cw), [sideMat, sideMat, capMat, capMat, sideMat, sideMat]);
    cube.castShadow = true;
    const cy = platH + wallH + 1.1;
    const cp = refs.deskPos ? refs.deskPos.clone() : new THREE.Vector3();
    cube.position.set(cp.x, cy, cp.z - 0.2);
    m.add(cube);
    const edgeMat = glowMaterial(accent, 1.1); refs.accentGlow.push(edgeMat);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.02, 0.025, cw + 0.02), edgeMat);
    edge.position.set(0, -ch / 2, 0); cube.add(edge);
    const cableMat = new THREE.MeshBasicMaterial({ color: 0x666666 });
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 6, 4), cableMat);
      c.position.set(sx * cw * 0.4, 3 + ch / 2, sz * cw * 0.4); cube.add(c);
    });
    refs.cube = cube;
    refs.anchors.sign = cube.position.clone().add(new THREE.Vector3(0, ch / 2 + 0.2, 0));
  }

  // meeting area
  {
    const m = mod("meeting");
    const table = new THREE.Group();
    const top = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 40), whiteGloss)); top.position.y = 0.74; table.add(top);
    const leg = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 12), black)); leg.position.y = 0.37; table.add(leg);
    const foot = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 24), black)); foot.position.y = 0.01; table.add(foot);
    m.add(table);
    const chairMat = new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.6 });
    const seatCount = quality === "low" || small ? 2 : 3;
    const seated = { people: [], bubble: null };
    refs.people.seated.push(seated);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      const ch = new THREE.Group();
      const seat = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.08, 24), chairMat)); seat.position.y = 0.46; ch.add(seat);
      const back = shadowy(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.05), chairMat)); back.position.set(0, 0.68, -0.18); ch.add(back);
      const st = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.44, 8), black)); st.position.y = 0.22; ch.add(st);
      ch.position.set(Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7); ch.lookAt(0, 0, 0); // +Z faces the table, backrest away
      m.add(ch);
      if (cfg.people !== false && i < seatCount) {
        const p = makePerson({ outfit: i + 1, badge: i === 0 ? accent : null });
        sitPose(p); ch.add(p.root); seated.people.push(p);
      }
    }
    // accent rug
    const rugMat = new THREE.MeshStandardMaterial({ color: 0x1c1d1a, roughness: 0.9 });
    rugMat.userData.accentRug = true;
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1.05, 48).rotateX(-Math.PI / 2), rugMat); rug.position.y = 0.003; rug.receiveShadow = true; m.add(rug);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.03, 1.06, 64).rotateX(-Math.PI / 2), glowMaterial(accent, 1.2)); ring.position.y = 0.005; m.add(ring);
    refs.accentGlow.push(ring.material);
    let mx = w / 2 - 1.1, mz = -d / 2 + 1.35;
    if (small) { mx = 0.7; mz = -0.6; }
    if (size.walls === "none") { mx = 0; mz = -d / 2 + 1.25; }
    if (d <= 3 && !small) { mx = w / 2 - 1.0; mz = -0.25; }
    m.position.set(mx, platH, mz);
    refs.drag.push({ id: "meeting", obj: m, radius: 1.12, mod: "meeting" });
    if (seated.people.length) { seated.bubble = talkBubble(); m.add(seated.bubble); }
  }

  // walking visitors: POD fronts -> gap -> LED wall -> back
  if (cfg.people !== false) {
    const kiosks = refs.modules.kiosks.children.map((k) => k.position);
    const path = [];
    if (size.walls === "none") {
      [0, 1, 3, 2].forEach((i) => {
        const k = kiosks[i]; if (!k) return;
        const len = Math.hypot(k.x, k.z), out = (len + 0.8) / len;
        path.push({ x: k.x * out, z: k.z * out, pause: 2.6, yaw: Math.atan2(-k.x, -k.z), pitch: 0.12, needs: "kiosks" });
      });
    } else {
      const kz = d / 2 + 0.55;
      kiosks.forEach((k) => path.push({ x: k.x, z: kz, pause: 2.4, yaw: Math.PI, pitch: 0.1, needs: "kiosks" }));
      const lastK = kiosks.length ? kiosks[kiosks.length - 1].x : -w / 2 + 0.6;
      const deskLeft = refs.deskPos ? refs.deskPos.x - (small ? 0.62 : 0.95) - 0.1 : 0;
      const gx = (lastK + 0.35 + deskLeft) / 2;
      const lx = refs.anchors.ledwall.x;
      path.push({ x: gx, z: d / 2 + 0.35 }, { x: gx, z: 0.1 });
      path.push({ x: lx, z: wallZ + wallT / 2 + (small ? 0.95 : 1.35), pause: 3, yaw: Math.PI, pitch: -0.12, needs: "ledwall" });
      path.push({ x: gx, z: 0.1 }, { x: gx, z: d / 2 + 0.35 });
    }
    const maxW = quality === "low" ? 1 : (size.w * size.d >= 30 ? 2 : 1);
    for (let n = 0; n < Math.min(maxW, path.length > 1 ? 2 : 0); n++) {
      const p = makePerson({ outfit: n ? 3 : 2, badge: n ? null : "#ffffff" });
      const start = Math.floor((n * path.length) / 2);
      p.root.position.set(path[start].x, 0, path[start].z);
      Object.assign(p, { path, i: (start + 1) % path.length, wait: n ? 0 : 1.2, speed: 0.5 + n * 0.08, phase: 0, lookYaw: 0, lookPitch: 0 });
      g.add(p.root); refs.people.walkers.push(p);
    }
  }

  // accent fill lights (cheap point lights)
  const pl = new THREE.PointLight(accent, 1.3, 6, 2);
  pl.position.set(wallX + 0.5, platH + 1.4, wallZ + 1.2); g.add(pl); refs.accentLights.push(pl);

  MODULES.forEach((k) => {
    const on = cfg.modules ? cfg.modules.includes(k) : true;
    refs.modules[k].visible = on;
    refs.modules[k].scale.setScalar(on ? 1 : 0.001);
  });
  refs.size = size;
  // drag-to-arrange: floor limits + the island core wall as an obstacle
  refs.bounds = {
    minX: -w / 2 + (size.walls === "L" ? wallT + 0.04 : 0.04), maxX: w / 2 - 0.04,
    minZ: -d / 2 + (size.walls === "L" ? wallT + 0.04 : 0.04), maxZ: d / 2 - 0.04,
    block: size.walls === "none" ? { x0: wallX - wallW / 2 - 0.05, x1: wallX + wallW / 2 + 0.05, z0: wallZ - 0.3, z1: wallZ + 0.3 } : null,
  };
  refs.drag.forEach((it) => { it.base = it.obj.position.clone(); });
  return { group: g, refs };
}

/* ---------- environment (hall) ---------- */
function buildHall(scene, quality) {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.85 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // aisle carpet
  const aisle = new THREE.Mesh(new THREE.PlaneGeometry(80, 3.2), new THREE.MeshStandardMaterial({ color: 0x2a2226, roughness: 0.95 }));
  aisle.rotation.x = -Math.PI / 2; aisle.position.set(0, 0.002, 5.2); aisle.receiveShadow = true; scene.add(aisle);
  // ceiling lamp grid (bloom makes them sparkle like the hall photo)
  const lampMat = glowMaterial("#fff3dd", 2.0);
  const lampGeo = new THREE.SphereGeometry(0.09, 8, 6);
  const n = quality === "low" ? 5 : 8;
  const lamps = new THREE.InstancedMesh(lampGeo, lampMat, n * n);
  const m = new THREE.Matrix4(); let i = 0;
  for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) {
    m.makeTranslation((x - (n - 1) / 2) * 4.2, 8.5 + (z % 2) * 0.3, (z - (n - 1) / 2) * 4.2 - 2);
    lamps.setMatrixAt(i++, m);
  }
  scene.add(lamps);
  // dark neighbouring stands silhouettes
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x101012, roughness: 0.8 });
  [[-11, -6, 5, 3.2, 4], [11, -4, 6, 3.6, 4], [-2, -13, 9, 4, 2], [13, 6, 4, 2.6, 4]].forEach(([x, z, sw, sh, sd]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, sd), darkMat); b.position.set(x, sh / 2, z); scene.add(b);
  });
}

/* ---------- the app ---------- */
export class BoothScene {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.mode = opts.mode || "hero";
    this.quality = opts.quality || TIER;
    this.cfg = Object.assign({ size: "hero", accent: LIME, modules: [...MODULES] }, opts.config || {});
    this.onReady = opts.onReady || (() => {});
    this.hotspotLayer = opts.hotspotLayer || null;
    this.clock = new THREE.Clock();
    this.t = 0;
    this.running = true;
    this.visible = true;
    this.anim = [];
    this.userActive = false;
    this.lastInteract = -10;
    this.init();
  }

  init() {
    const low = this.quality === "low";
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: !low, powerPreference: "high-performance", preserveDrawingBuffer: params.has("capture") }));
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 1.75));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true;
    r.shadowMap.type = low ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;

    const scene = (this.scene = new THREE.Scene());
    scene.background = new THREE.Color(0x030303);
    scene.fog = new THREE.FogExp2(0x030303, this.mode === "hero" ? 0.045 : 0.03);
    const pmrem = new THREE.PMREMGenerator(r);
    scene.environment = pmrem.fromScene(new RoomEnvironment(r), 0.04).texture;
    scene.environmentIntensity = 0.3;

    const cam = (this.camera = new THREE.PerspectiveCamera(this.mode === "hero" ? 38 : 40, 1, 0.1, 120));
    if (this.mode === "hero") cam.position.set(7.4, 3.3, 9.2); else cam.position.set(8.5, 6.2, 10.5);
    if (window.innerWidth < window.innerHeight) cam.position.multiplyScalar(this.mode === "hero" ? 1.35 : 1.1);

    const ctl = (this.controls = new OrbitControls(cam, this.canvas));
    ctl.enableDamping = true; ctl.dampingFactor = 0.06;
    ctl.enablePan = false;
    ctl.minPolarAngle = 0.55; ctl.maxPolarAngle = 1.42;
    ctl.minAzimuthAngle = -1.1; ctl.maxAzimuthAngle = 1.35;
    ctl.minDistance = this.mode === "hero" ? 6 : 6.5; ctl.maxDistance = 24;
    ctl.target.set(0, 1.35, 0);
    ctl.enableZoom = this.mode !== "hero"; // never hijack page scroll in the hero
    ctl.rotateSpeed = 0.6;
    ctl.addEventListener("start", () => { this.userActive = true; this.requestRender(); });
    ctl.addEventListener("end", () => { this.userActive = false; this.lastInteract = this.t; });
    ctl.addEventListener("change", () => this.requestRender());

    // lights
    scene.add(new THREE.HemisphereLight(0xfff0dc, 0x2a1d10, 0.42)); // warm gallery ambient
    const key = new THREE.SpotLight(0xfff6ea, 72, 24, 0.62, 0.55, 2);
    key.position.set(2.5, 8.2, 4.5); key.target.position.set(0, 0.6, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(low ? 512 : 1536, low ? 512 : 1536);
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
    scene.add(key, key.target);
    const rim = new THREE.SpotLight(0xffeedd, 34, 22, 0.55, 0.7, 2);
    rim.position.set(-4, 7.5, 3); rim.target.position.set(-1.5, 1, -1); scene.add(rim, rim.target);
    const front = new THREE.DirectionalLight(0xfff2e2, 0.45); front.position.set(4, 5, 10); scene.add(front);

    buildHall(scene, this.quality);
    this.buildBeams();
    this.buildDust();
    this.rebuild(true);
    this.initDrag();

    // post
    this.useBloom = !low && !params.has("nobloom");
    if (this.useBloom) {
      this.composer = new EffectComposer(r);
      this.composer.addPass(new RenderPass(scene, cam));
      this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.32, 0.2, 1.8);
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
    }

    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.canvas.parentElement || this.canvas);
    this.io = new IntersectionObserver((entries) => { const e = entries[entries.length - 1]; this.visible = e.isIntersecting; if (this.visible) this.requestRender(); }, { threshold: 0.01 });
    this.io.observe(this.canvas);
    document.addEventListener("visibilitychange", () => { this.running = !document.hidden; });

    this.raf = this.raf.bind(this);
    this.firstFrame = true;
    requestAnimationFrame(this.raf);
  }

  buildBeams() {
    const low = this.quality === "low";
    this.beams = new THREE.Group();
    const spots = [[-1.6, -0.6], [0.9, 0.6], [2.6, -1.2]];
    spots.forEach(([x, z], i) => {
      const geo = new THREE.CylinderGeometry(0.06, 1.25, 7.4, low ? 16 : 32, 1, true);
      const beam = new THREE.Mesh(geo, beamMaterial(i === 1 ? "#fff1dc" : "#fbf6e8", low ? 0.028 : 0.038));
      beam.position.set(x, 8.1 - 3.7, z);
      this.beams.add(beam);
    });
    this.scene.add(this.beams);
    this.spotXZ = spots;
  }

  buildDust() {
    const n = this.quality === "low" ? 60 : 200;
    const pos = new Float32Array(n * 3);
    this.dustSeed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const [x, z] = this.spotXZ[i % this.spotXZ.length];
      const y = Math.random() * 7;
      const rad = (0.06 + (1.15 * (7.4 - (8.1 - y))) / 7.4) * Math.sqrt(Math.random());
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = x + Math.cos(a) * rad; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z + Math.sin(a) * rad;
      this.dustSeed[i] = Math.random() * 100;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.dustBase = pos.slice();
    const mat = new THREE.PointsMaterial({ size: 0.035, map: dotSprite(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xfff4e0, opacity: 0.35 });
    this.dust = new THREE.Points(geo, mat);
    this.scene.add(this.dust);
  }

  rebuild(initial = false) {
    if (this.booth) {
      this.scene.remove(this.booth.group);
      this.booth.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    }
    this.booth = buildBooth(this.cfg, this.quality);
    this.scene.add(this.booth.group);
    if (this.mode === "config" && this.layout) this.applyLayout();
    updatePeople(this.booth.refs, 1.0, 0.016, this.camera); // static pose (also what reduced-motion users see)
    if (this.hotspotLayer) this.placeHotspots();
    if (!initial) {
      const grp = this.booth.group;
      grp.scale.set(1, 0.001, 1);
      this.tween((k) => grp.scale.set(1, Math.max(0.001, k), 1), 0.7);
    }
    this.requestRender();
  }

  /* ---------- drag to rearrange (configurator only) ---------- */
  initDrag() {
    if (this.mode !== "config") return;
    const cv = this.canvas, stage = cv.parentElement || cv;
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.1);
    const root = document.documentElement;
    this.layout = {}; this.layoutSize = this.cfg.size;
    let drag = null, hoverQ = false;
    const setNdc = (e) => { const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, this.camera); };
    const live = (it) => { const m = this.booth.refs.modules[it.mod]; return m && m.visible && m.scale.x > 0.9; };
    const pick = () => {
      let best = null, bd = Infinity;
      for (const it of this.booth.refs.drag) {
        if (!live(it)) continue;
        const h = ray.intersectObject(it.obj, true).filter((x) => x.object.isMesh)[0];
        if (h && h.distance < bd) { bd = h.distance; best = it; }
      }
      return best;
    };
    const floorPoint = () => { const p = ray.ray.intersectPlane(plane, hit); return p ? hit : null; };
    const setHover = (on) => { if (on === hoverQ) return; hoverQ = on; cv.classList.toggle("is-over-item", on); root.classList.toggle("drag-hover", on); };
    const down = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      setNdc(e);
      const it = pick(); if (!it) return;
      const fp = floorPoint(); if (!fp) return;
      drag = { it, id: e.pointerId, ox: it.obj.position.x - fp.x, oz: it.obj.position.z - fp.z };
      this.controls.enabled = false; this.userActive = true;
      cv.classList.add("is-dragging"); root.classList.add("drag-hover");
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault();
    };
    const valid = (it, x, z) => {
      const b = this.booth.refs.bounds, r = it.radius;
      if (x < b.minX + r || x > b.maxX - r || z < b.minZ + r || z > b.maxZ - r) return false;
      if (b.block) { const cx = Math.max(b.block.x0, Math.min(x, b.block.x1)), cz = Math.max(b.block.z0, Math.min(z, b.block.z1)); if (Math.hypot(x - cx, z - cz) < r * 0.8) return false; }
      for (const o of this.booth.refs.drag) {
        if (o === it || !live(o) || o.obj === it.obj) continue;
        const lim = (o.radius + r) * 0.8, dn = Math.hypot(o.obj.position.x - x, o.obj.position.z - z);
        // never overlap more than now (default layouts may already touch: moving apart is always allowed)
        if (dn < lim && dn < Math.hypot(o.obj.position.x - it.obj.position.x, o.obj.position.z - it.obj.position.z) - 1e-4) return false;
      }
      return true;
    };
    const clampTo = (it, x, z) => { const b = this.booth.refs.bounds, r = it.radius; return [Math.max(b.minX + r, Math.min(b.maxX - r, x)), Math.max(b.minZ + r, Math.min(b.maxZ - r, z))]; };
    // walk the item toward the pointer in small steps so it can't tunnel through neighbours; slide along blockers
    const walkTo = (it, tx, tz) => {
      const o = it.obj, x0 = o.position.x, z0 = o.position.z, dx = tx - x0, dz = tz - z0;
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.06));
      let moved = false;
      for (let i = 1; i <= n; i++) {
        const nx = x0 + (dx * i) / n, nz = z0 + (dz * i) / n, cx = o.position.x, cz = o.position.z;
        if (valid(it, nx, nz)) { o.position.x = nx; o.position.z = nz; moved = true; }
        else if (valid(it, nx, cz)) { o.position.x = nx; moved = true; }
        else if (valid(it, cx, nz)) { o.position.z = nz; moved = true; }
        else break;
      }
      return moved;
    };
    const move = (e) => {
      if (!drag) { if (e.pointerType === "mouse") { setNdc(e); setHover(!!pick()); } return; }
      if (e.pointerId !== drag.id) return;
      setNdc(e);
      const fp = floorPoint(); if (!fp) return;
      const [x, z] = clampTo(drag.it, fp.x + drag.ox, fp.z + drag.oz);
      if (walkTo(drag.it, x, z)) this.layoutMoved(drag.it);
    };
    const up = (e) => {
      if (!drag || (e.pointerId !== undefined && e.pointerId !== drag.id)) return;
      try { cv.releasePointerCapture(drag.id); } catch (_) {}
      drag = null; this.controls.enabled = true; this.userActive = false; this.lastInteract = this.t;
      cv.classList.remove("is-dragging"); if (!hoverQ) root.classList.remove("drag-hover");
      this.requestRender();
    };
    // capture phase on the parent so we run before OrbitControls' own pointerdown
    stage.addEventListener("pointerdown", (e) => { if (e.target === cv) down(e); }, true);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("pointerleave", () => { if (!drag) { setHover(false); root.classList.remove("drag-hover"); } });
    this._dragInit = true;
  }

  layoutMoved(it) {
    if (it) this.layout[it.id] = { x: it.obj.position.x, z: it.obj.position.z };
    // visitors follow fixed routes, so they step out of the way once the layout is customised
    this.booth.refs.people.walkers.forEach((p) => (p.root.visible = false));
    this.layoutSize = this.cfg.size;
    this.requestRender();
    window.dispatchEvent(new CustomEvent("booth:layout", { detail: { moved: true } }));
  }

  applyLayout() {
    const refs = this.booth.refs;
    if (this.layoutSize !== this.cfg.size) { this.layout = {}; window.dispatchEvent(new CustomEvent("booth:layout", { detail: { moved: false } })); return; }
    let any = false;
    refs.drag.forEach((it) => { const p = this.layout && this.layout[it.id]; if (p) { it.obj.position.x = p.x; it.obj.position.z = p.z; any = true; } });
    if (any) refs.people.walkers.forEach((p) => (p.root.visible = false));
  }

  resetLayout() {
    const refs = this.booth.refs;
    refs.drag.forEach((it) => { it.obj.position.copy(it.base); });
    refs.people.walkers.forEach((p) => (p.root.visible = true));
    this.layout = {};
    this.requestRender();
    window.dispatchEvent(new CustomEvent("booth:layout", { detail: { moved: false } }));
  }

  /* test helper: client-space centre of a draggable item */
  screenPosOf(id) {
    const it = this.booth.refs.drag.find((d) => d.id === id); if (!it) return null;
    const v = new THREE.Vector3(); it.obj.getWorldPosition(v); v.y += 0.9; v.project(this.camera);
    const r = this.canvas.getBoundingClientRect();
    return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
  }

  setConfig(partial) {
    const prev = this.cfg;
    this.cfg = Object.assign({}, prev, partial);
    if (partial.size && partial.size !== prev.size) return this.rebuild();
    if (partial.accent && partial.accent !== prev.accent) return this.rebuild();
    if (partial.modules) {
      MODULES.forEach((k) => {
        const m = this.booth.refs.modules[k]; if (!m) return;
        const on = partial.modules.includes(k), was = prev.modules.includes(k);
        if (on === was) return;
        if (on) { m.visible = true; this.tween((e) => m.scale.setScalar(Math.max(0.001, e)), 0.6, "back"); }
        else this.tween((e) => { m.scale.setScalar(Math.max(0.001, 1 - e)); if (e >= 1) m.visible = false; }, 0.35);
      });
      this.requestRender();
    }
  }

  tween(fn, dur, ease) {
    if (reduceMotion) { fn(1); this.requestRender(); return; }
    this.anim.push({ fn, dur, t0: this.t, ease });
  }

  placeHotspots() {
    this.hotspots = [...this.hotspotLayer.querySelectorAll("[data-anchor]")].map((el) => ({ el, key: el.dataset.anchor }));
  }

  updateHotspots() {
    if (!this.hotspots) return;
    const rect = this.canvas.getBoundingClientRect();
    const v = new THREE.Vector3();
    this.hotspots.forEach(({ el, key }) => {
      const a = this.booth.refs.anchors[key];
      const on = a && (key === "lighting" || this.booth.refs.modules[key === "ledwall" ? "ledwall" : key]?.visible !== false);
      if (!on) { el.style.opacity = 0; return; }
      v.copy(a).project(this.camera);
      if (this.viewShiftNdc) v.x += this.viewShiftNdc;
      const behind = v.z > 1;
      const x = Math.min((v.x * 0.5 + 0.5) * rect.width, rect.width - 170), y = Math.max(90, (-v.y * 0.5 + 0.5) * rect.height);
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      const covered = this.narrow && y > rect.height * 0.42; // keep mobile hotspots clear of the headline
      el.style.opacity = behind || covered ? 0 : 1;
      el.style.pointerEvents = behind || covered ? "none" : "";
    });
  }

  resize() {
    const p = this.canvas.parentElement || this.canvas;
    const w = Math.max(1, p.clientWidth), h = Math.max(1, p.clientHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = w / h < 0.8 ? 58 : (this.mode === "hero" ? 38 : 40); // portrait phones need a wider lens
    // in the hero, nudge the booth to the right on wide screens so the headline breathes
    this.narrow = w <= 900;
    if (params.has("capture")) {
      this.camera.clearViewOffset();
    } else if (this.mode === "hero" && w > 900) {
      this.camera.setViewOffset(w, h, (document.documentElement.dir === "rtl" ? 0.17 : -0.17) * w, 0, w, h); // RTL: copy sits on the right, booth moves left
    } else if (this.mode === "hero") {
      this.camera.setViewOffset(w, h, 0, h * 0.21, w, h); // booth sits in the upper half above the copy
    } else {
      this.camera.clearViewOffset();
    }
    this.camera.updateProjectionMatrix();
    if (this.composer) {
      this.composer.setSize(w, h);
      this.composer.setPixelRatio(this.renderer.getPixelRatio());
    }
    this.requestRender();
  }

  requestRender() { this.dirty = true; }

  setView(name) {
    // fixed camera presets (used for the Render → Reality capture)
    const presets = {
      photo: { pos: [9.2, 2.5, 6.6], target: [-0.2, 1.3, 0] },
      front: { pos: [0.6, 2.4, 10.5], target: [0, 1.4, 0] },
      closeup: { pos: [4.6, 1.75, 5.4], target: [-0.4, 1.35, -0.6] },
    };
    const p = presets[name]; if (!p) return;
    this.camera.position.set(...p.pos); this.controls.target.set(...p.target);
    this.frozen = true; this.controls.update(); this.requestRender();
  }

  autoOrbit(dt) {
    if (reduceMotion || this.frozen || this.userActive || this.t - this.lastInteract < 3.5) return;
    const off = this.camera.position.clone().sub(this.controls.target);
    const sph = new THREE.Spherical().setFromVector3(off);
    const lo = this.mode === "hero" ? -0.25 : -0.8, hi = this.mode === "hero" ? 1.05 : 1.1;
    if (this.orbitDir === undefined) this.orbitDir = 1;
    const edge = Math.min(sph.theta - lo, hi - sph.theta);
    const speed = 0.07 * ORBIT_SPEED * THREE.MathUtils.clamp(edge / 0.25, 0.25, 1);
    sph.theta += this.orbitDir * speed * dt;
    if (sph.theta > hi) this.orbitDir = -1; if (sph.theta < lo) this.orbitDir = 1;
    const targetPhi = 1.18 + Math.sin(this.t * 0.11) * 0.06;
    sph.phi += (targetPhi - sph.phi) * 0.01;
    const span = Math.max(this.booth.refs.size.w, this.booth.refs.size.d);
    const targetR = (this.mode === "hero" ? (ORBIT_R || (this.camera.aspect < 1 ? 15.5 : 11)) : (6.5 + span * 1.05) * (this.camera.aspect < 0.8 ? 1.05 : 1)) + Math.sin(this.t * 0.07) * 0.8;
    sph.radius += (targetR - sph.radius) * (this.mode === "hero" ? 0.008 : 0.03);
    off.setFromSpherical(sph);
    this.camera.position.copy(this.controls.target).add(off);
    this.dirty = true;
  }

  raf() {
    requestAnimationFrame(this.raf);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    if (MANUAL) return; // test hook: frames are advanced by window.dashBooth.tick()
    this.step(dt);
  }

  step(dt) {
    if (!this.running || !this.visible) return;
    if (!reduceMotion) this.t += dt; else this.t += dt * 0.0001;
    const animating = !reduceMotion;

    // tweens
    if (this.anim.length) {
      this.anim = this.anim.filter((a) => {
        let k = Math.min(1, (this.t - a.t0) / a.dur);
        let e = a.ease === "back" ? 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2) : 1 - Math.pow(1 - k, 3);
        a.fn(k >= 1 ? 1 : e);
        return k < 1;
      });
      this.dirty = true;
    }

    this.autoOrbit(dt);
    this.controls.update();

    if (animating) {
      const R = this.booth.refs;
      R.leds.forEach((m) => (m.uniforms.uTime.value = this.t));
      updatePeople(R, this.t, dt, this.camera);
      if (R.cube) R.cube.rotation.y = this.t * 0.14;
      if (R.ledWall && (this.frame = (this.frame || 0) + 1) % 2 === 0) R.ledWall.draw(this.t);
      // dust drift
      const p = this.dust.geometry.attributes.position.array, b = this.dustBase, s = this.dustSeed;
      for (let i = 0; i < s.length; i++) {
        const k = s[i];
        p[i * 3] = b[i * 3] + Math.sin(this.t * 0.3 + k) * 0.12;
        p[i * 3 + 1] = (b[i * 3 + 1] + this.t * (0.05 + (k % 1) * 0.06)) % 7.2;
        p[i * 3 + 2] = b[i * 3 + 2] + Math.cos(this.t * 0.25 + k) * 0.12;
      }
      this.dust.geometry.attributes.position.needsUpdate = true;
      this.dirty = true;
    }

    if (!this.dirty) return;
    this.dirty = false;
    if (this.composer) this.composer.render(); else this.renderer.render(this.scene, this.camera);
    this.updateHotspots();
    if (this.firstFrame) {
      this.firstFrame = false;
      this.onReady();
    }
  }

  snapshot(type = "image/jpeg", q = 0.9) {
    if (this.composer) this.composer.render(); else this.renderer.render(this.scene, this.camera);
    return this.canvas.toDataURL(type, q);
  }
}

export { reduceMotion };

/* =====================================================================
   Page boot: loader, hero, hotspots, configurator
   ===================================================================== */
const MOD_LABELS = { desk: "Reception desk", ledwall: "LED wall", kiosks: "Product PODs", sign: "Hanging sign", meeting: "Meeting area" };

function setLoader(p) {
  const pct = Math.round(Math.min(1, p) * 100);
  const fill = document.getElementById("loader-fill"), txt = document.getElementById("loader-pct");
  if (fill) fill.style.transform = `scaleX(${pct / 100})`;
  if (txt) txt.textContent = pct;
}
function hideLoader() {
  const l = document.getElementById("loader");
  if (!l || l.classList.contains("is-done")) return;
  setLoader(1);
  setTimeout(() => { l.classList.add("is-done"); document.documentElement.classList.add("is-loaded"); window.dispatchEvent(new Event("dash:loaded")); }, 250);
}

async function boot() {
  if (params.has("capture")) document.documentElement.classList.add("capture");
  if (!hasWebGL() || params.has("nogl")) {
    document.documentElement.classList.add("no-webgl");
    hideLoader();
    window.dashBooth = { ready: true, webgl: false };
    return;
  }
  document.documentElement.classList.add("tier-" + TIER);

  // progress: fonts (20%) + photos (45%) + first frame (35%)
  let pFonts = 0, pPhotos = 0, pFrame = 0;
  const update = () => setLoader(pFonts * 0.2 + pPhotos * 0.45 + pFrame * 0.35);
  const fontP = Promise.race([
    Promise.all([document.fonts.load("800 100px Poppins"), document.fonts.load("600 30px Poppins")]),
    new Promise((r) => setTimeout(r, 3000)),
  ]).then(() => { pFonts = 1; update(); });
  const names = ["texpo-damascus/wide.jpg", "texpo-damascus/reception.jpg", "texpo-damascus/kiosks.jpg"];
  let done = 0;
  names.forEach((n) => photo(n).then(() => { done++; pPhotos = done / names.length; update(); }));
  await fontP;
  const safety = setTimeout(hideLoader, 12000);

  const heroCanvas = document.getElementById("booth-gl");
  const hero = new BoothScene(heroCanvas, {
    mode: "hero",
    hotspotLayer: document.getElementById("hotspots"),
    config: { size: "hero" },
    onReady: () => { pFrame = 1; update(); clearTimeout(safety); hideLoader(); window.dashBooth.heroReady = true; },
  });
  window.dashBooth = { hero, ready: true, webgl: true, tier: TIER };
  window.dashBooth.tick = (n = 1, fps = 30) => {
    const scenes = [window.dashBooth.hero, window.dashBooth.config].filter(Boolean);
    for (let i = 0; i < n; i++) scenes.forEach((s) => s.step(1 / fps));
  };
  if (params.get("view")) hero.setView(params.get("view"));
  setupHotspots(hero);
  setupConfigurator();
}

function setupHotspots(hero) {
  const card = document.getElementById("hotspot-card");
  const stage = document.getElementById("hero-stage");
  const title = document.getElementById("hc-title"), body = document.getElementById("hc-body");
  let active = null;
  const close = () => { card.hidden = true; if (active) active.classList.remove("is-active"); active = null; };
  document.querySelectorAll("#hotspots .hotspot").forEach((b) => {
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      if (active === b) return close();
      if (active) active.classList.remove("is-active");
      active = b; b.classList.add("is-active");
      title.textContent = b.dataset.title; body.textContent = b.dataset.body;
      card.hidden = false;
      const r = b.getBoundingClientRect(), s = stage.getBoundingClientRect();
      let x = r.left - s.left + 26, y = r.top - s.top - 20;
      const cw = Math.min(320, s.width - 32);
      if (x + cw > s.width - 16) x = r.left - s.left - cw - 16;
      x = Math.max(16, x); y = Math.max(90, Math.min(y, s.height - 240));
      card.style.left = x + "px"; card.style.top = y + "px";
    });
  });
  card.querySelector(".hc-close").addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  stage.addEventListener("pointerdown", (e) => { if (!card.contains(e.target) && !e.target.closest(".hotspot")) close(); });
}

function readConfig(form) {
  const fd = new FormData(form);
  const custom = form.querySelector('[name="accent-custom"]');
  let accent = fd.get("accent") || LIME;
  if (form.dataset.customAccent === "1") accent = custom.value;
  return { size: fd.get("size") || "6x3", accent, modules: fd.getAll("mod") };
}

function describe(cfg) {
  const size = SIZES[cfg.size];
  const mods = cfg.modules.length ? cfg.modules.map((m) => TXT.mods[m] || MOD_LABELS[m]).join(TXT.sep || ", ") : TXT.shellOnly;
  return { size: TXT.sizes[cfg.size] || size.label, accent: cfg.accent.toUpperCase(), mods };
}

function setupConfigurator() {
  const form = document.getElementById("cfg-form");
  const canvas = document.getElementById("config-gl");
  const badge = document.getElementById("cfg-badge");
  const summary = document.getElementById("cfg-summary");
  let scene = null;
  const render = () => {
    const cfg = readConfig(form);
    const d = describe(cfg);
    badge.textContent = d.size;
    summary.innerHTML = `<div><span>${TXT.size}</span><b>${d.size}</b></div><div><span>${TXT.accent}</span><b><i style="background:${cfg.accent}"></i><bdi dir="ltr">${d.accent}</bdi></b></div><div><span>${TXT.modules}</span><b>${d.mods}</b></div>`;
    document.documentElement.style.setProperty("--cfg-accent", cfg.accent);
    if (scene) scene.setConfig({ size: cfg.size, accent: cfg.accent, modules: cfg.modules });
    window.dispatchEvent(new CustomEvent("booth:config", { detail: { ...cfg, text: d } }));
    return cfg;
  };
  form.addEventListener("change", (e) => {
    if (e.target.name === "accent-custom") { form.dataset.customAccent = "1"; form.querySelectorAll('[name="accent"]').forEach((r) => (r.checked = false)); }
    if (e.target.name === "accent") form.dataset.customAccent = "0";
    render();
  });
  form.querySelector('[name="accent-custom"]').addEventListener("input", (e) => { form.dataset.customAccent = "1"; form.querySelectorAll('[name="accent"]').forEach((r) => (r.checked = false)); render(); });
  const resetBtn = document.getElementById("cfg-reset");
  window.addEventListener("booth:layout", (e) => { if (resetBtn) resetBtn.hidden = !e.detail.moved; });
  if (resetBtn) resetBtn.addEventListener("click", () => { if (scene) scene.resetLayout(); });
  const create = () => {
    if (scene) return;
    const cfg = readConfig(form);
    scene = new BoothScene(canvas, { mode: "config", config: cfg, onReady: () => (window.dashBooth.configReady = true) });
    window.dashBooth.config = scene;
  };
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { create(); io.disconnect(); } }, { rootMargin: "900px 0px" });
  io.observe(canvas);
  window.dashBooth.createConfig = create;
  window.dashBooth.setConfig = (c) => {
    if (c.size) form.querySelector(`[name="size"][value="${c.size}"]`).checked = true;
    if (c.accent) { const r = form.querySelector(`[name="accent"][value="${c.accent}"]`); if (r) { r.checked = true; form.dataset.customAccent = "0"; } }
    if (c.modules) form.querySelectorAll('[name="mod"]').forEach((cb) => (cb.checked = c.modules.includes(cb.value)));
    render();
  };
  document.getElementById("cfg-request").addEventListener("click", () => {
    const cfg = render();
    window.dispatchEvent(new CustomEvent("booth:request", { detail: { ...cfg, text: describe(cfg) } }));
  });
  render();
}

boot();
