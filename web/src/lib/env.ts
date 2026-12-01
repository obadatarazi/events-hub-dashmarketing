/* Browser-only flags. Same query hooks as the static site: ?still ?capture ?nogl ?quality ?manual ?view ?orbit ?shot3d */
export const params = () => new URLSearchParams(window.location.search);

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches || params().has("still");

export const finePointer = () => window.matchMedia("(pointer: fine)").matches;
