export interface MerakiHandle {
  setView(name: string, instant?: boolean): void;
  dispose(): void;
}

export const SHOT_MODE: boolean;
export function hasWebGL(): boolean;
export function mountMeraki(root: HTMLElement, opts?: { onView?: (name: string) => void }): MerakiHandle | null;
