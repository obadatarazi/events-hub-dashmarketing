/* EVENTS HUB: Meraki Derma 70 sqm island stand, procedural 3D model (Three.js r160).
   Built from the stand's plan and renders: 10.00 m x 7.00 m island, 4.00 m high.
   Raised white floor with LED edge, curved canopy, wooden slats, five backlit product shelves,
   LED video wall (about 4 x 2 m), curved reception desk, lounge area and a glass meeting room.
   Mounted on the Meraki project pages only (projects/meraki-derma-jeddah/) by <MerakiModel />. No external models.
   Test hook: ?shot3d (+ &view=overview|reception|shelves|led|meeting|top) fills the viewport with the model for screenshots. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const params = new URLSearchParams(location.search);
const SHOT = params.has("shot3d");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || params.has("still");

/* ---------- helpers ---------- */
/* The real Meraki logo (assets/meraki-logo.png, 1600 x 462, transparent). Textures that use it are drawn with a
   vector stand-in first and repainted with the artwork as soon as the image has loaded. */
const LOGO = new Image(), logoReady = () => LOGO.complete && LOGO.naturalWidth > 0, onLogo = [];
LOGO.onload = () => onLogo.forEach((fn) => fn());
LOGO.src = (process.env.NEXT_PUBLIC_BASE_PATH || "") + "/assets/meraki-logo.png";
const ICON_W = 300; // the leaves + hand occupy the left 300 px of the artwork
function drawLogoFit(x, dx, dy, dw, dh, sx, sw) { // contain-fit a slice of the artwork into a box
  const sh = LOGO.naturalHeight, k = Math.min(dw / sw, dh / sh), w = sw * k, h = sh * k;
  x.drawImage(LOGO, sx, 0, sw, sh, dx + (dw - w) / 2, dy + (dh - h) / 2, w, h);
}
function canvasTex(w, h, draw, usesLogo = false) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const paint = () => { const x = c.getContext("2d"); x.clearRect(0, 0, w, h); draw(x, w, h); t.needsUpdate = true; };
  paint();
  if (usesLogo) onLogo.push(paint);
  return t;
}
const leaf = (x, cx, cy, rx, ry, rot, col) => { x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = col; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); x.fill(); x.restore(); };
function drawIcon(x, ox, oy, s) {
  leaf(x, ox - 0.1 * s, oy - 0.36 * s, 0.2 * s, 0.1 * s, -0.55, "#2f9a43");
  leaf(x, ox + 0.14 * s, oy - 0.42 * s, 0.17 * s, 0.09 * s, -0.15, "#6bbd45");
  x.fillStyle = "#f08a1c"; x.beginPath();
  x.moveTo(ox - 0.34 * s, oy + 0.3 * s);
  x.bezierCurveTo(ox - 0.34 * s, oy - 0.05 * s, ox - 0.1 * s, oy - 0.2 * s, ox + 0.1 * s, oy - 0.2 * s);
  x.bezierCurveTo(ox + 0.28 * s, oy - 0.2 * s, ox + 0.38 * s, oy - 0.05 * s, ox + 0.34 * s, oy + 0.02 * s);
  x.bezierCurveTo(ox + 0.2 * s, oy + 0.0 * s, ox + 0.05 * s, oy + 0.12 * s, ox - 0.1 * s, oy + 0.4 * s);
  x.closePath(); x.fill();
}
function logoTexture(withText = true) {
  return canvasTex(withText ? 1024 : 256, 256, (x, w, h) => {
    if (logoReady()) { // the real artwork: full logo, or just the leaves and hand
      if (withText) drawLogoFit(x, 0, 0, w, h, 0, LOGO.naturalWidth); else drawLogoFit(x, 0, 0, w, h, 0, ICON_W);
      return;
    }
    drawIcon(x, h * 0.5, h * 0.52, h * 0.95);
    if (withText) {
      x.fillStyle = "#7a7a7a"; x.textBaseline = "middle"; x.font = `600 ${h * 0.66}px Georgia, "Times New Roman", serif`;
      x.fillText("Meraki", h * 1.02, h * 0.56);
    }
  }, true);
}
function labelTexture(text, color) {
  return canvasTex(512, 160, (x, w, h) => {
    x.clearRect(0, 0, w, h); x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = `700 ${h * 0.58}px "Poppins", Arial, sans-serif`; x.fillText(text, w / 2, h / 2);
  });
}
function ledWallTexture() {
  return canvasTex(1024, 512, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#bfe0f7"); g.addColorStop(1, "#eef7ff");
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // soft brand motif on the left half
    [[0.2, 0.3, 0.34, "rgba(120,200,120,.35)"], [0.32, 0.62, 0.3, "rgba(255,170,90,.38)"], [0.1, 0.7, 0.22, "rgba(140,190,255,.4)"]].forEach(([cx, cy, r, c]) => {
      const rg = x.createRadialGradient(w * cx, h * cy, 4, w * cx, h * cy, h * r); rg.addColorStop(0, c); rg.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = rg; x.fillRect(0, 0, w * 0.6, h);
    });
    if (logoReady()) drawLogoFit(x, w * 0.1, h * 0.2, w * 0.3, h * 0.6, 0, ICON_W); else drawIcon(x, w * 0.25, h * 0.52, h * 0.5);
    x.fillStyle = "#1d3550"; x.font = `500 ${h * 0.115}px "Poppins", Arial, sans-serif`; x.textAlign = "left"; x.textBaseline = "alphabetic";
    x.fillText("Healthy Skin", w * 0.56, h * 0.47); x.fillText("Brighter You", w * 0.56, h * 0.6);
    x.fillStyle = "#3aa45a"; x.fillRect(w * 0.56, h * 0.65, w * 0.14, 4);
  }, true);
}
function rrShape(w, d, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + d - r); s.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + d); s.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
const flat = (geo) => geo.rotateX(-Math.PI / 2); // shape (x, y) -> plan (x, -z), extrusion -> +y

/* ---------- product shapes for the shelves (bottles, jars, droppers, tubes, cartons) ---------- */
function product(kind, body) {
  const g = new THREE.Group();
  const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.38 });
  const cyl = (r, h, y, c, rt = r) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, r, h, 16), mat(c)); m.position.y = y + h / 2; m.castShadow = true; g.add(m); };
  if (kind === "bottle") { cyl(0.032, 0.17, 0, body); cyl(0.017, 0.035, 0.17, 0xf4f4f4); }
  else if (kind === "jar") { cyl(0.046, 0.07, 0, body); cyl(0.048, 0.026, 0.07, 0xf4f4f4); }
  else if (kind === "dropper") { cyl(0.027, 0.11, 0, body); cyl(0.015, 0.05, 0.11, 0x161616); }
  else if (kind === "tube") { cyl(0.027, 0.15, 0, body, 0.02); cyl(0.02, 0.03, 0.15, 0xf4f4f4); }
  else { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.06), mat(body)); m.position.y = 0.07; m.castShadow = true; g.add(m); }
  return g;
}
const LINE_KINDS = { Expel: ["bottle", "jar"], Trichos: ["bottle", "bottle"], Lantern: ["jar", "tube"], Timeline: ["jar", "dropper"], Helios: ["tube", "box"] };

/* ---------- the stand ---------- */
function buildStand(quality) {
  const g = new THREE.Group();
  const W = 10, D = 7, FLOOR = 0.12, CAN_Y = 3.3;
  const white = new THREE.MeshStandardMaterial({ color: 0xf6f3ee, roughness: 0.4 });
  const gloss = new THREE.MeshStandardMaterial({ color: 0xfaf8f4, roughness: 0.14, metalness: 0.02 });
  const wood = new THREE.MeshStandardMaterial({ color: 0xd9b987, roughness: 0.6 });
  const black = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.3, metalness: 0.4 });
  const warm = new THREE.MeshBasicMaterial({ color: 0xffe6bb, toneMapped: false });
  const soft = new THREE.MeshBasicMaterial({ color: 0xfff3dc, toneMapped: false });
  const logoFull = logoTexture(true), logoIcon = logoTexture(false);
  const logoMat = (map) => new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false });
  const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const add = (m, x, y, z) => { m.position.set(x, y, z); g.add(m); return m; };

  // raised white floor + warm LED strip on the edge
  add(sh(new THREE.Mesh(flat(new THREE.ExtrudeGeometry(rrShape(W, D, 0.9), { depth: FLOOR, bevelEnabled: false, curveSegments: 24 })), gloss)), 0, 0, 0);
  {
    const s = rrShape(W + 0.1, D + 0.1, 0.95); s.holes.push(new THREE.Path(rrShape(W - 0.02, D - 0.02, 0.89).getPoints(24)));
    add(new THREE.Mesh(flat(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false, curveSegments: 24 })), warm), 0, 0.03, 0);
  }

  // curved canopy: rounded ring with a wavy back opening, soft LED under the edge
  {
    const outer = rrShape(W + 0.2, D + 0.2, 1.1);
    const pts = [];
    const back = (x) => 2.25 + 0.32 * Math.sin(((x + 4.5) / 9) * Math.PI * 2);
    pts.push(new THREE.Vector2(-4.5, -2.75), new THREE.Vector2(4.5, -2.75));
    for (let i = 0; i <= 48; i++) { const x = 4.5 - (i / 48) * 9; pts.push(new THREE.Vector2(x, back(x))); }
    outer.holes.push(new THREE.Path(pts));
    const geo = flat(new THREE.ExtrudeGeometry(outer, { depth: 0.78, bevelEnabled: false, curveSegments: 24 }));
    add(sh(new THREE.Mesh(geo, white)), 0, CAN_Y, 0);
    const curve = new THREE.CatmullRomCurve3(Array.from({ length: 49 }, (_, i) => { const x = 4.5 - (i / 48) * 9; return new THREE.Vector3(x, CAN_Y - 0.01, -back(x)); }));
    add(new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.02, 6, false), soft), 0, 0, 0);
    const front = new THREE.Mesh(new THREE.BoxGeometry(9, 0.04, 0.04), soft); add(front, 0, CAN_Y - 0.01, 2.75);
    // logo on the front fascia and the sides
    add(new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.72), logoMat(logoFull)), 0, CAN_Y + 0.39, D / 2 + 0.115);
    const back2 = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.72), logoMat(logoFull)); back2.rotation.y = Math.PI; add(back2, 0, CAN_Y + 0.39, -D / 2 - 0.115);
  }

  // corner pylons with wooden slats
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz]) => {
    const px = sx * 4.62, pz = sz * 3.18;
    add(sh(new THREE.Mesh(new THREE.BoxGeometry(0.55, CAN_Y - FLOOR, 0.16), white)), px, FLOOR + (CAN_Y - FLOOR) / 2, pz);
    const ic = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), logoMat(logoIcon)); add(ic, px, 1.9, pz + 0.085);
    const ic2 = ic.clone(); ic2.rotation.y = Math.PI; add(ic2, px, 1.9, pz - 0.085);
    for (let i = 0; i < 8; i++) add(sh(new THREE.Mesh(new THREE.BoxGeometry(0.1, CAN_Y - FLOOR, 0.05), wood)), px - sx * 0.16, FLOOR + (CAN_Y - FLOOR) / 2, pz - sz * (0.2 + i * 0.1));
  });

  // back wall
  add(sh(new THREE.Mesh(new THREE.BoxGeometry(9.5, CAN_Y - FLOOR, 0.2), white)), 0, FLOOR + (CAN_Y - FLOOR) / 2, -3.3);

  // five backlit product shelves (Expel, Trichos, Lantern, Timeline, Helios)
  {
    const lines = [
      ["Expel", "#2b9a3e", "#d3f1d8", 0x2b9a3e], ["Trichos", "#7b3fb5", "#e6d6fa", 0x7b3fb5], ["Lantern", "#2f6fc4", "#d3e4fb", 0x2f6fc4],
      ["Timeline", "#222222", "#ececec", 0x222222], ["Helios", "#e58a1b", "#ffe4c4", 0xe58a1b],
    ];
    lines.forEach(([name, css, tint, hex], i) => {
      const bx = -3.95 + i * 0.62, bz = -3.18;
      const back = new THREE.Mesh(new THREE.PlaneGeometry(0.59, 2.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint), toneMapped: false }));
      add(back, bx, 1.5, bz);
      for (let r = 0; r < 4; r++) add(sh(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 0.22), white)), bx, 0.55 + r * 0.55, bz + 0.1);
      for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
        const kinds = LINE_KINDS[name];
        const item = product(kinds[(k + r) % 2 === 0 ? 0 : 1], (k + r) % 2 === 0 ? hex : 0xf2f2f2);
        item.position.set(bx - 0.2 + k * 0.133, 0.566 + r * 0.55, bz + 0.12); g.add(item);
      }
      add(new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.2), new THREE.MeshBasicMaterial({ map: labelTexture(name, css), transparent: true, toneMapped: false })), bx, 2.85, bz + 0.12);
    });
  }

  // LED video wall (about 4 x 2 m)
  add(sh(new THREE.Mesh(new THREE.BoxGeometry(4.1, 2.1, 0.12), black)), 0.95, 1.95, -3.12);
  add(new THREE.Mesh(new THREE.PlaneGeometry(4, 2), new THREE.MeshBasicMaterial({ map: ledWallTexture(), toneMapped: false })), 0.95, 1.95, -3.05);

  // curved reception desk with an illuminated logo
  {
    const dx = 0.5, dz = 1.5, h = 1.05;
    add(sh(new THREE.Mesh(flat(new THREE.ExtrudeGeometry(rrShape(3.2, 0.95, 0.47), { depth: h, bevelEnabled: false, curveSegments: 24 })), gloss)), dx, FLOOR, dz);
    add(sh(new THREE.Mesh(flat(new THREE.ExtrudeGeometry(rrShape(3.26, 1.01, 0.5), { depth: 0.04, bevelEnabled: false, curveSegments: 24 })), gloss)), dx, FLOOR + h, dz);
    const pill = rrShape(2.5, 0.62, 0.31); pill.holes.push(new THREE.Path(rrShape(2.38, 0.5, 0.25).getPoints(24)));
    const ring = new THREE.Mesh(new THREE.ExtrudeGeometry(pill, { depth: 0.012, bevelEnabled: false, curveSegments: 24 }), warm);
    add(ring, dx, FLOOR + 0.62, dz + 0.482);
    add(new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.45), logoMat(logoFull)), dx, FLOOR + 0.62, dz + 0.497);
    add(new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.03, 0.05), warm), dx, FLOOR + 0.03, dz + 0.5);
  }

  // lounge: two armchair groups around round tables
  {
    const fab = new THREE.MeshStandardMaterial({ color: 0xdcd0bf, roughness: 0.95 });
    const chair = (x, z, face) => {
      const c = new THREE.Group();
      c.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.28, 24), fab)).translateY(0.3));
      c.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.5, 24, 1, false, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: 0xdcd0bf, roughness: 0.95, side: THREE.DoubleSide }))).translateY(0.5));
      c.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.12, 8), black)).translateY(0.06));
      c.position.set(x, FLOOR, z); c.rotation.y = face; g.add(c);
    };
    [[-3.1, -0.6], [-0.55, -1.2]].forEach(([cx, cz]) => {
      const t = new THREE.Group();
      t.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 32), black)).translateY(0.5));
      t.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), black)).translateY(0.25));
      t.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 24), black)).translateY(0.01));
      t.position.set(cx, FLOOR, cz); g.add(t);
      for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; chair(cx + Math.sin(a) * 0.95, cz + Math.cos(a) * 0.95, a + Math.PI); }
      add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 })), cx, FLOOR + 0.62, cz);
    });
  }

  // glass meeting room with Meraki branding
  {
    const gx0 = 2.95, gx1 = 4.85, gz0 = -3.2, gz1 = -0.9, top = 3.1;
    const glass = new THREE.MeshStandardMaterial({ color: 0xcfe6ee, roughness: 0.05, metalness: 0.15, transparent: true, opacity: 0.16, depthWrite: false });
    const pane = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), glass); m.position.set(x, y, z); m.rotation.y = ry; m.renderOrder = 2; g.add(m); };
    const cx = (gx0 + gx1) / 2, cz = (gz0 + gz1) / 2;
    pane(gx1 - gx0, top - FLOOR, cx, FLOOR + (top - FLOOR) / 2, gz1, 0);
    pane(gz1 - gz0, top - FLOOR, gx0, FLOOR + (top - FLOOR) / 2, cz, Math.PI / 2);
    pane(gz1 - gz0, top - FLOOR, gx1, FLOOR + (top - FLOOR) / 2, cz, Math.PI / 2);
    const fr = (w, h, d, x, y, z) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), black), x, y, z);
    [[gx0, gz1], [gx1, gz1], [gx0, gz0 + 0.05], [gx1, gz0 + 0.05]].forEach(([x, z]) => fr(0.04, top - FLOOR, 0.04, x, FLOOR + (top - FLOOR) / 2, z));
    fr(gx1 - gx0, 0.04, 0.04, cx, top, gz1); fr(gx1 - gx0, 0.04, 0.04, cx, FLOOR + 0.02, gz1);
    // table, chairs, branding
    add(sh(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.7), gloss)), cx, FLOOR + 0.74, cz + 0.2);
    add(sh(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.5), black)), cx, FLOOR + 0.37, cz + 0.2);
    const cm = new THREE.MeshStandardMaterial({ color: 0xcfd2d6, roughness: 0.7 });
    [[-0.4, -0.35], [0.4, -0.35], [-0.4, 0.75], [0.4, 0.75]].forEach(([ox, oz], i) => {
      const c = new THREE.Group();
      c.add(sh(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.42), cm)).translateY(0.45));
      c.add(sh(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.05), cm)).translateY(0.7).translateZ(-0.2));
      [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([lx, lz]) => c.add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.45, 0.03), black).translateX(lx).translateZ(lz).translateY(0.22)));
      c.position.set(cx + ox, FLOOR, cz + 0.2 + oz); c.rotation.y = oz < 0 ? 0 : Math.PI; g.add(c);
    });
    add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), logoMat(logoFull)), cx, 1.9, gz0 + 0.035);
  }

  // plants
  {
    const pot = new THREE.MeshStandardMaterial({ color: 0xf7f7f5, roughness: 0.4 });
    const leafM = new THREE.MeshStandardMaterial({ color: 0x2f7a35, roughness: 0.8 });
    const plant = (x, z, s = 1) => {
      const p = new THREE.Group();
      p.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.7, 20), pot)).translateY(0.35));
      for (let i = 0; i < 9; i++) {
        const l = sh(new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), leafM));
        const a = (i / 9) * Math.PI * 2; l.scale.set(0.6, 2.4 + (i % 3) * 0.4, 0.6);
        l.position.set(Math.sin(a) * 0.17, 1.15 + (i % 3) * 0.12, Math.cos(a) * 0.17);
        l.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); p.add(l);
      }
      p.scale.setScalar(s); p.position.set(x, FLOOR, z); g.add(p);
    };
    [[-4.3, 2.9], [4.3, 2.9], [-1.55, 1.6], [2.55, 1.6], [4.35, -0.45], [-4.3, -0.9]].forEach(([x, z]) => plant(x, z));
  }
  return g;
}

/* ---------- hall ---------- */
function buildHall(scene) {
  scene.background = new THREE.Color(0x17181a);
  scene.fog = new THREE.Fog(0x17181a, 16, 48);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: 0xa8a198, roughness: 0.28, metalness: 0.0 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.position.y = -0.002; scene.add(floor);
  const truss = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.6 });
  for (let i = -5; i <= 5; i++) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(80, 0.16, 0.16), truss); a.position.set(0, 9, i * 6); scene.add(a);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 80), truss); b.position.set(i * 6, 9.3, 0); scene.add(b);
  }
  const lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff1d6, toneMapped: false }), 121);
  const m = new THREE.Matrix4(); let n = 0;
  for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) { m.makeTranslation(x * 6, 8.7, z * 6); lamps.setMatrixAt(n++, m); }
  scene.add(lamps);
}

/* ---------- camera presets ---------- */
const VIEWS = {
  overview: { pos: [-2.8, 3.7, 11.7], target: [0.3, 1.8, -0.5] },
  reception: { pos: [-1.8, 1.9, 5.8], target: [0.5, 1.2, 1.4] },
  shelves: { pos: [-2.4, 1.8, 2.4], target: [-3.0, 1.5, -3.2] },
  led: { pos: [0.9, 1.9, 2.6], target: [0.95, 1.9, -3.1] },
  meeting: { pos: [3.9, 1.7, 2.4], target: [3.9, 1.3, -2.4] },
  top: { pos: [0, 12.5, 7.5], target: [0, 0.5, 0] },
};

export const SHOT_MODE = SHOT;

export function hasWebGL() {
  try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; }
}

export function mountMeraki(root, { onView = () => {} } = {}) {
  const canvas = root.querySelector("canvas");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: SHOT });
  } catch (e) { root.classList.add("is-fallback"); return null; }
  const low = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 820;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = !low; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  buildHall(scene);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(buildStand(low ? "low" : "high"));
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7f70, 0.42));
  const sun = new THREE.DirectionalLight(0xffffff, 1.35); sun.position.set(6, 14, 9); sun.castShadow = !low;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005;
  scene.add(sun);
  [[-2.5, 3.0, 0.5], [2.2, 3.0, 0.8], [0, 3.0, -1.5]].forEach(([x, y, z]) => { const l = new THREE.PointLight(0xffe0b4, 14, 9, 2); l.position.set(x, y, z); scene.add(l); });

  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 120);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 2.5; controls.maxDistance = 24; controls.maxPolarAngle = Math.PI * 0.49;
  controls.autoRotate = !reduce && !SHOT; controls.autoRotateSpeed = 0.55;
  const setView = (name, instant) => {
    const v = VIEWS[name] || VIEWS.overview;
    onView(name);
    controls.autoRotate = false;
    if (instant || reduce) { camera.position.set(...v.pos); controls.target.set(...v.target); controls.update(); tween = null; return; }
    tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...v.pos), t1: new THREE.Vector3(...v.target) };
  };
  let tween = null;
  const onDown = () => { controls.autoRotate = false; tween = null; };
  canvas.addEventListener("pointerdown", onDown);
  setView(params.get("view") && VIEWS[params.get("view")] ? params.get("view") : "overview", true);
  if (!SHOT && !reduce) { controls.autoRotate = true; }

  const resize = () => {
    const w = canvas.clientWidth || root.clientWidth, h = canvas.clientHeight || root.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();

  let visible = SHOT, raf = 0, last = performance.now();
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (tween) {
      tween.t = Math.min(1, tween.t + dt / 1.1); const k = 1 - Math.pow(1 - tween.t, 3);
      camera.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k);
      if (tween.t >= 1) tween = null;
    }
    controls.update(); renderer.render(scene, camera);
  };
  const io = new IntersectionObserver(([e]) => { visible = SHOT || e.isIntersecting; }, { rootMargin: "120px" });
  io.observe(root);
  raf = requestAnimationFrame(frame);
  window.dashMeraki = { ready: true, setView, renderer };
  const dispose = () => {
    cancelAnimationFrame(raf);
    ro.disconnect(); io.disconnect();
    canvas.removeEventListener("pointerdown", onDown);
    controls.dispose();
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
        Object.values(m).forEach((v) => { if (v && v.isTexture) v.dispose(); });
        m.dispose();
      });
    });
    scene.environment.dispose();
    renderer.dispose();
    if (window.dashMeraki && window.dashMeraki.renderer === renderer) delete window.dashMeraki;
  };
  return { setView, dispose };
}
