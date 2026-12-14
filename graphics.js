import * as T from "three";

export const presets = [
  { name: "Light", pixels: 610000, ratio: 1, shadow: 0, range: 1, samples: 0 },
  {
    name: "Balanced",
    pixels: 1120000,
    ratio: 1.15,
    shadow: 1024,
    range: 1.5,
    samples: 4,
  },
  {
    name: "High",
    pixels: 2200000,
    ratio: 1.5,
    shadow: 2048,
    range: 2.4,
    samples: 4,
  },
];
const names = ["light", "balanced", "high"];
const storage = "nook.graphics";
function readMode() {
  try {
    return localStorage.getItem(storage);
  } catch {
    return null;
  }
}
export function graphics() {
  let mode = readMode();
  if (!names.includes(mode)) mode = "auto";
  const cautious =
    (navigator.deviceMemory || 8) <= 4 ||
    (navigator.hardwareConcurrency || 8) <= 4;
  let level = mode === "auto" ? (cautious ? 0 : 1) : names.indexOf(mode);
  let start = 0,
    frames = 0,
    fast = 0,
    slow = 0,
    cool = 0,
    previous = 0,
    scale = 1;
  function reset(t) {
    frames = fast = slow = 0;
    start = previous = t;
    cool = t + 2400;
  }
  return {
    get mode() {
      return mode;
    },
    get level() {
      return level;
    },
    get preset() {
      return presets[level];
    },
    pixelRatio(w, h) {
      const v = presets[level];
      return (
        Math.min(devicePixelRatio, v.ratio, Math.sqrt(v.pixels / (w * h))) *
        scale
      );
    },
    choose(name) {
      if (!["auto", ...names].includes(name)) return;
      mode = name;
      level = name === "auto" ? (cautious ? 0 : 1) : names.indexOf(name);
      scale = 1;
      try {
        localStorage.setItem(storage, name);
      } catch {}
      reset(performance.now());
    },
    // Long windows and separate thresholds avoid bouncing between settings.
    sample(t, paused) {
      if (mode !== "auto") return false;
      if (paused || !previous) {
        reset(t);
        return false;
      }
      previous = t;
      if (t < cool) {
        start = t;
        return false;
      }
      frames++;
      if (t - start < 1800) return false;
      const fps = (frames * 1000) / (t - start);
      frames = 0;
      start = t;
      slow = fps < 27 ? slow + 1 : 0;
      fast = fps > 54 ? fast + 1 : 0;
      if (slow >= 2 && (level > 0 || scale === 1)) {
        if (level > 0) level--;
        else scale = 0.78;
      } else if (fast >= 5 && level < 2) {
        if (scale < 1) scale = 1;
        else level++;
      } else return false;
      reset(t);
      return true;
    },
  };
}

// Repack small details only when the visitor crosses a cell. Keep full
// building silhouettes, every collision and every interaction at all tiers.
export function visibility() {
  const batches = [],
    props = [];
  const bounds = new T.Box3(),
    center = new T.Vector3(),
    color = new T.Color();
  let key = "";
  return {
    batch(mesh, list, lods) {
      mesh.computeBoundingSphere();
      const entries = list.map(([m, c], i) => {
        const s = new T.Vector3().setFromMatrixScale(m);
        const point = new T.Vector3().setFromMatrixPosition(m);
        const size = Math.max(s.x, s.y, s.z);
        let range =
          size < 0.19
            ? 9
            : size < 0.42
              ? 13
              : size < 0.92
                ? 19
                : size < 1.65
                  ? 28
                  : Infinity;
        if (mesh.material.alphaTest > 0 && size > 1.1) range = Infinity;
        if (size < 1.65 && point.y > 10) range = 36;
        return { m, c, point, range };
      });
      batches.push({ mesh, entries, lods });
    },
    prop(mesh, range) {
      bounds.setFromObject(mesh);
      props.push([mesh, bounds.getCenter(center).clone(), range]);
    },
    refresh(p, level, zoom) {
      const next = [
        Math.round(p.x / 2),
        Math.round(p.y / 2),
        Math.round(p.z / 2),
        level,
        zoom,
      ].join();
      if (key === next) return;
      key = next;
      const factor = presets[level].range * (zoom ? 3 : 1);
      for (const [mesh, at, distance] of props)
        mesh.visible = p.distanceToSquared(at) < (factor * distance) ** 2;
      for (const { mesh, entries, lods } of batches) {
        mesh.geometry = lods[level];
        let i = 0;
        for (const e of entries) {
          if (p.distanceToSquared(e.point) > (factor * e.range) ** 2) continue;
          mesh.setMatrixAt(i, e.m);
          mesh.setColorAt(i++, color.set(e.c));
        }
        mesh.count = i;
        mesh.visible = i > 0;
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
      }
    },
  };
}
