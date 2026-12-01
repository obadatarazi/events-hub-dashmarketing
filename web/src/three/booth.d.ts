export type BoothSizeKey = "3x3" | "6x3" | "6x6" | "island" | "hero";
export type BoothModuleKey = "desk" | "ledwall" | "kiosks" | "sign" | "meeting";

export interface BoothConfig {
  size: BoothSizeKey;
  accent: string;
  modules: BoothModuleKey[];
}

export interface BoothSceneOptions {
  mode?: "hero" | "config";
  quality?: "low" | "high";
  config?: Partial<BoothConfig>;
  hotspotLayer?: HTMLElement | null;
  onReady?: () => void;
  onLayout?: (moved: boolean) => void;
}

export class BoothScene {
  constructor(canvas: HTMLCanvasElement, opts?: BoothSceneOptions);
  setConfig(partial: Partial<BoothConfig>): void;
  resetLayout(): void;
  setView(name: "photo" | "front" | "closeup"): void;
  step(dt: number): void;
  snapshot(type?: string, quality?: number): string;
  dispose(): void;
}

export const TIER: "low" | "high";
export const reduceMotion: boolean;
export const SIZES: Record<BoothSizeKey, { w: number; d: number; walls: string; label: string }>;
export const MODULES: BoothModuleKey[];
export function hasWebGL(): boolean;
export function photo(name: string): Promise<HTMLImageElement | null>;
export function onLoadProgress(fn: (p: number) => void): void;
