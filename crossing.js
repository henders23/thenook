import * as T from "three";
import { assemble, hull } from "./life.js";

// The launch pulls up alongside the west edge of the jetty. Its bow stays
// in world space as the visitor steps ashore.
export function crossing(scene, land, host) {
  const overlay = document.getElementById("crossing");
  const audioControl = (e) => e.target.closest?.("#audio, #music");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let start = null,
    boat = null,
    active = false;
  function launch() {
    const b = assemble(scene);
    hull(b, 0x144e52);
    for (let j = -4; j <= 4; j++)
      b.plank(j * 0.15, 0.09, 0, 0.145, 0.045, 3.5, 0xa55b34);
    for (const s of [-1, 1]) {
      b.plank(s * 0.73, 0.54, 0.52, 0.065, 0.059, 1.37, 0xe9b76d);
      for (const z of [0, 1])
        b.drum(s * 0.73, 0.44, z, 0.045, 0.22, 0.045, 0xe9b76d);
    }
    b.plank(0, 0.32, 1.56, 1.12, 0.12, 0.35, 0x85492a);
    b.drum(0, 0.49, 1.57, 0.14, 0.23, 0.14, 0xd89945);
    for (let i = 0; i < 4; i++)
      b.add(
        new T.TorusGeometry(0.184 - i * 0.015, 0.026, 5, 24),
        0.26,
        0.407 + i * 0.04,
        1.56,
        1,
        1,
        1,
        0xffda91,
        Math.PI / 2,
      );
    return b.finish();
  }
  function first() {
    if (still.matches) return false;
    try {
      return !localStorage.getItem("nook.landed");
    } catch {
      return true;
    }
  }
  function play() {
    if (active) return;
    host.reset();
    land();
    boat ??= launch();
    boat.visible = true;
    active = true;
    start = null;
    overlay.hidden = false;
    document.body.classList.add("sailing");
  }
  function finish() {
    if (!active) return;
    active = false;
    boat.visible = false;
    overlay.hidden = true;
    document.body.classList.remove("sailing");
    try {
      localStorage.setItem("nook.landed", "1");
    } catch {}
    land();
    host.present();
  }
  document.getElementById("skip").onclick = finish;
  window.addEventListener(
    "keydown",
    (e) => {
      if (
        active &&
        e.key !== "Tab" &&
        e.key !== "Shift" &&
        !(audioControl(e) && ["Enter", " "].includes(e.key))
      ) {
        finish();
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  document.addEventListener(
    "click",
    (e) => {
      if (active && !audioControl(e) && !overlay.contains(e.target)) finish();
    },
    true,
  );
  return {
    first,
    play,
    finish,
    get active() {
      return active;
    },
    update(t, p) {
      if (!active) return;
      if (start === null && t > 0) start = t;
      const time = start === null ? 0 : (t - start) * 0.001;
      if (time >= 8) {
        finish();
        return;
      }
      const eased = T.MathUtils.smoothstep(time, 0, 6.5),
        dock = T.MathUtils.smoothstep(time, 6.4, 8);
      const bob = 0.044 * Math.sin(time * 2.8) * (1 - dock),
        x = -3.05 - 6.6 * (1 - eased) ** 1.5,
        z = 29 - 19.7 * eased;
      const heading = 0.42 * (1 - eased);
      boat.position.set(x, -0.64 + bob, z);
      boat.rotation.set(
        0.022 * Math.sin(time * 2.2),
        Math.PI - heading,
        0.018 * Math.cos(time * 2.1),
        "YXZ",
      );
      p.set(
        x * (1 - dock),
        0.91 + bob + 0.74 * dock + 0.19 * Math.sin(dock * Math.PI),
        z - 1.3 * dock,
      );
      return [
        -0.37 + 0.37 * dock,
        0.034 - 0.12 * Math.sin(eased * Math.PI) - 0.12 * dock,
      ];
    },
  };
}
