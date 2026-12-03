/* "Walk around it in 3D": mounts the procedural Meraki Derma stand (meraki3d.js) with camera presets.
   Port of components/project/MerakiModel.tsx. */
const root = document.getElementById("p3d");
if (root) {
  const stamp = new URL(import.meta.url).search;
  import("./meraki3d.js" + stamp).then((mod) => {
    const params = new URLSearchParams(location.search);
    if (mod.SHOT_MODE) document.documentElement.classList.add("shot3d");
    if (!mod.hasWebGL() || params.has("nogl")) { root.classList.add("is-fallback"); return; }
    const buttons = [...root.querySelectorAll("[data-view]")];
    const mark = (v) => buttons.forEach((b) => b.classList.toggle("is-on", b.dataset.view === v));
    const handle = mod.mountMeraki(root, { onView: mark });
    if (!handle) { root.classList.add("is-fallback"); return; }
    buttons.forEach((b) => b.addEventListener("click", () => handle.setView(b.dataset.view)));
    window.addEventListener("pagehide", () => handle.dispose());
  }).catch(() => root.classList.add("is-fallback"));
}
