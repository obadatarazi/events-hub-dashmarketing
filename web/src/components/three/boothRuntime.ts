"use client";

import { params } from "@/lib/env";
import type { BoothScene } from "@/three/booth";

type BoothModule = typeof import("@/three/booth");

let modulePromise: Promise<BoothModule> | null = null;
let fontsPromise: Promise<void> | null = null;

/** The Three.js booth module, loaded once, in the browser only (keeps three.js out of the first page load). */
export const loadBooth = () => (modulePromise ??= import("@/three/booth"));

/** Canvas textures draw text in Poppins, so scenes are built after the font is ready (or 3 s, whichever comes first). */
export const fontsReady = () =>
  (fontsPromise ??= Promise.race([
    Promise.all([document.fonts.load("800 100px Poppins"), document.fonts.load("600 30px Poppins")]).then(() => undefined),
    new Promise<void>((r) => setTimeout(r, 3000)),
  ]));

/** Loads the module and flags <html> with no-webgl (CSS shows the static render) or tier-low / tier-high. */
export async function prepareBooth() {
  const mod = await loadBooth();
  const webgl = mod.hasWebGL() && !params().has("nogl");
  const root = document.documentElement;
  root.classList.toggle("no-webgl", !webgl);
  if (webgl) root.classList.add("tier-" + mod.TIER);
  return { mod, webgl };
}

/* Test hooks kept from the static site: window.dashBooth.tick(n) with ?manual, heroReady / configReady flags. */
type DashBooth = {
  ready?: boolean;
  webgl?: boolean;
  tier?: string;
  hero?: BoothScene | null;
  config?: BoothScene | null;
  heroReady?: boolean;
  configReady?: boolean;
  tick?: (n?: number, fps?: number) => void;
};

declare global {
  interface Window {
    dashBooth?: DashBooth;
  }
}

export function dashBooth(patch: DashBooth) {
  const d = (window.dashBooth ??= {});
  Object.assign(d, patch);
  d.tick ??= (n = 1, fps = 30) => {
    const scenes = [window.dashBooth?.hero, window.dashBooth?.config].filter(Boolean) as BoothScene[];
    for (let i = 0; i < n; i++) scenes.forEach((s) => s.step(1 / fps));
  };
  return d;
}
