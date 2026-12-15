// Offline sculpting kit. Shapes are signed distance fields in metres, blended
// smoothly and meshed with surface nets so that forms flow into one another.
import * as T from "three";
import { MeshoptSimplifier } from "meshoptimizer";

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const step = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
export const smax = (a, b, k) => -smin(-a, -b, k);

export const ball = (cx, cy, cz, r) => (x, y, z) =>
  Math.hypot(x - cx, y - cy, z - cz) - r;
export const egg = (cx, cy, cz, rx, ry, rz) => {
  const least = Math.min(rx, ry, rz);
  return (x, y, z) => {
    const px = x - cx,
      py = y - cy,
      pz = z - cz;
    const k0 = Math.hypot(px / rx, py / ry, pz / rz);
    if (k0 < 0.05) return (k0 - 1) * least;
    const k1 = Math.hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
    return (k0 * (k0 - 1)) / k1;
  };
};
// A tapered capsule from a to b.
export const limb = (a, b, ra, rb = ra) => {
  const bx = b[0] - a[0],
    by = b[1] - a[1],
    bz = b[2] - a[2],
    l2 = bx * bx + by * by + bz * bz;
  return (x, y, z) => {
    const px = x - a[0],
      py = y - a[1],
      pz = z - a[2];
    const t = clamp((px * bx + py * by + pz * bz) / l2, 0, 1);
    return (
      Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t)
    );
  };
};
// A chain of tapered capsules through points [x, y, z, radius].
export const chain = (points, k = 0) => {
  const parts = [];
  for (let i = 1; i < points.length; i++)
    parts.push(limb(points[i - 1], points[i], points[i - 1][3], points[i][3]));
  return (x, y, z) => {
    let d = parts[0](x, y, z);
    for (let i = 1; i < parts.length; i++) {
      const e = parts[i](x, y, z);
      d = k ? smin(d, e, k) : Math.min(d, e);
    }
    return d;
  };
};
// Elliptical sections stacked along Y. Rows are height, half width, half
// depth, centre x and centre z. Sections are interpolated smoothly.
export const column = (rows, power = 2, cap = 0.012) => {
  const n = rows.length;
  const at = (y, c) => {
    if (y <= rows[0][0]) return rows[0][c] ?? 0;
    if (y >= rows[n - 1][0]) return rows[n - 1][c] ?? 0;
    let i = 1;
    while (rows[i][0] < y) i++;
    const p0 = rows[Math.max(0, i - 2)][c] ?? 0,
      p1 = rows[i - 1][c] ?? 0,
      p2 = rows[i][c] ?? 0,
      p3 = rows[Math.min(n - 1, i + 1)][c] ?? 0;
    const t = (y - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]);
    // Catmull-Rom with tangents limited to avoid overshoot between rows.
    const m1 = (p2 - p0) / 2,
      m2 = (p3 - p1) / 2,
      t2 = t * t,
      t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * p1 +
      (t3 - 2 * t2 + t) * m1 +
      (-2 * t3 + 3 * t2) * p2 +
      (t3 - t2) * m2
    );
  };
  return (x, y, z) => {
    const w = at(y, 1),
      d = at(y, 2),
      px = Math.abs(x - at(y, 3)) / w,
      pz = Math.abs(z - at(y, 4)) / d;
    const r = (px ** power + pz ** power) ** (1 / power);
    const side = (r - 1) * Math.min(w, d);
    return smax(side, Math.max(y - rows[n - 1][0], rows[0][0] - y), cap);
  };
};
export const union =
  (k, ...fs) =>
  (x, y, z) => {
    let d = fs[0](x, y, z);
    for (let i = 1; i < fs.length; i++) d = smin(d, fs[i](x, y, z), k);
    return d;
  };
export const mirror = (f) => (x, y, z) => f(Math.abs(x), y, z);
// Evaluate a field in a frame at `origin` whose axes are the rows of `basis`.
export const place = (f, origin, basis) => (x, y, z) => {
  const px = x - origin[0],
    py = y - origin[1],
    pz = z - origin[2];
  return f(
    px * basis[0][0] + py * basis[0][1] + pz * basis[0][2],
    px * basis[1][0] + py * basis[1][1] + pz * basis[1][2],
    px * basis[2][0] + py * basis[2][1] + pz * basis[2][2],
  );
};

const hash = (i, j, k) => {
  let h = (i * 374761393 + j * 668265263 + k * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
// Smooth value noise in 0..1.
export function noise(x, y, z) {
  const i = Math.floor(x),
    j = Math.floor(y),
    k = Math.floor(z);
  const u = x - i,
    v = y - j,
    w = z - k;
  const a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v),
    c = w * w * (3 - 2 * w);
  const l = (p, q, t) => p + (q - p) * t;
  return l(
    l(
      l(hash(i, j, k), hash(i + 1, j, k), a),
      l(hash(i, j + 1, k), hash(i + 1, j + 1, k), a),
      b,
    ),
    l(
      l(hash(i, j, k + 1), hash(i + 1, j, k + 1), a),
      l(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), a),
      b,
    ),
    c,
  );
}

export const rgb = (hex) => [
  ((hex >> 16) & 255) / 255,
  ((hex >> 8) & 255) / 255,
  (hex & 255) / 255,
];
export const blend = (a, b, t) => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];

// Sample positions from lo to hi. `size(v)` gives the local spacing, so that
// detailed regions can be meshed more finely than broad ones.
export function ticks(lo, hi, size) {
  const out = [];
  const spacing = typeof size === "function" ? size : () => size;
  for (let v = lo; v < hi; v += spacing(v)) out.push(v);
  out.push(hi);
  return out;
}

// Mesh the zero surface of `f`. Options: `paint(x, y, z, nx, ny, nz)` returns
// an sRGB triple, `keep(x, y, z)` drops hidden faces, `shadow` is the field
// used for baked contact shading and `flip` mirrors the result across X.
export function nets(
  f,
  xs,
  ys,
  zs,
  { paint, keep, shadow = f, reach = 1, flip = false } = {},
) {
  const nx = xs.length,
    ny = ys.length,
    nz = zs.length,
    layer = nx * ny;
  const field = new Float32Array(layer * nz);
  for (let k = 0, n = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) field[n++] = f(xs[i], ys[j], zs[k]);
  const cell = new Int32Array(layer * nz).fill(-1);
  const pos = [];
  const corner = [
    0,
    1,
    nx,
    nx + 1,
    layer,
    layer + 1,
    layer + nx,
    layer + nx + 1,
  ];
  const edges = [
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
    [0, 2],
    [1, 3],
    [4, 6],
    [5, 7],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const base = i + nx * j + layer * k;
        let inside = 0;
        for (let c = 0; c < 8; c++) if (field[base + corner[c]] < 0) inside++;
        if (inside === 0 || inside === 8) continue;
        let sx = 0,
          sy = 0,
          sz = 0,
          count = 0;
        for (const [a, b] of edges) {
          const va = field[base + corner[a]],
            vb = field[base + corner[b]];
          if (va < 0 === vb < 0) continue;
          const t = va / (va - vb);
          const ax = xs[i + (a & 1)],
            ay = ys[j + ((a >> 1) & 1)],
            az = zs[k + (a >> 2)];
          sx += ax + t * (xs[i + (b & 1)] - ax);
          sy += ay + t * (ys[j + ((b >> 1) & 1)] - ay);
          sz += az + t * (zs[k + (b >> 2)] - az);
          count++;
        }
        cell[base] = pos.length / 3;
        pos.push(sx / count, sy / count, sz / count);
      }
  const quads = [];
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const base = i + nx * j + layer * k,
          v = field[base];
        const strides = [1, nx, layer];
        for (let a = 0; a < 3; a++) {
          if (v < 0 === field[base + strides[a]] < 0) continue;
          const u = strides[(a + 1) % 3],
            w = strides[(a + 2) % 3];
          quads.push(
            cell[base],
            cell[base - u],
            cell[base - u - w],
            cell[base - w],
            v < 0 ? 1 : 0,
          );
        }
      }
  // Settle each vertex on the surface and take its normal from the field.
  const count = pos.length / 3,
    normal = new Float32Array(count * 3),
    e = 0.0006;
  const grad = (x, y, z) => [
    f(x + e, y, z) - f(x - e, y, z),
    f(x, y + e, z) - f(x, y - e, z),
    f(x, y, z + e) - f(x, y, z - e),
  ];
  for (let i = 0; i < count; i++) {
    let x = pos[i * 3],
      y = pos[i * 3 + 1],
      z = pos[i * 3 + 2],
      g;
    for (let pass = 0; pass < 3; pass++) {
      g = grad(x, y, z);
      const l = Math.hypot(...g) || 1,
        d = clamp(f(x, y, z), -0.002, 0.002);
      x -= (g[0] / l) * d;
      y -= (g[1] / l) * d;
      z -= (g[2] / l) * d;
    }
    g = grad(x, y, z);
    const l = Math.hypot(...g) || 1;
    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
    normal.set([g[0] / l, g[1] / l, g[2] / l], i * 3);
  }
  const index = [];
  const tri = (a, b, c, outward) => {
    if (a === b || b === c || a === c) return;
    const p = (n, o) => pos[n * 3 + o];
    if (keep) {
      const cx = (p(a, 0) + p(b, 0) + p(c, 0)) / 3,
        cy = (p(a, 1) + p(b, 1) + p(c, 1)) / 3,
        cz = (p(a, 2) + p(b, 2) + p(c, 2)) / 3;
      if (!keep(cx, cy, cz)) return;
    }
    if (outward !== flip) index.push(a, b, c);
    else index.push(a, c, b);
  };
  for (let q = 0; q < quads.length; q += 5) {
    const [a, b, c, d] = quads.slice(q, q + 4),
      o = quads[q + 4] === 1;
    // Split along the shorter diagonal for even triangles.
    const ac = Math.hypot(
        pos[a * 3] - pos[c * 3],
        pos[a * 3 + 1] - pos[c * 3 + 1],
        pos[a * 3 + 2] - pos[c * 3 + 2],
      ),
      bd = Math.hypot(
        pos[b * 3] - pos[d * 3],
        pos[b * 3 + 1] - pos[d * 3 + 1],
        pos[b * 3 + 2] - pos[d * 3 + 2],
      );
    if (ac <= bd) {
      tri(a, b, c, o);
      tri(a, c, d, o);
    } else {
      tri(a, b, d, o);
      tri(b, c, d, o);
    }
  }
  // Drop vertices that no remaining face uses.
  const remap = new Int32Array(count).fill(-1);
  const P = [],
    N = [],
    C = [];
  const tone = new T.Color();
  for (let n = 0; n < index.length; n++) {
    const i = index[n];
    if (remap[i] < 0) {
      remap[i] = P.length / 3;
      const x = pos[i * 3],
        y = pos[i * 3 + 1],
        z = pos[i * 3 + 2],
        a = normal[i * 3],
        b = normal[i * 3 + 1],
        c = normal[i * 3 + 2];
      // Darken creases and contacts by probing the field along the normal.
      let light = 1;
      for (const [d, weight] of [
        [0.004, 0.3],
        [0.012, 0.3],
        [0.035, 0.25],
      ]) {
        const r = d * reach;
        light -=
          weight *
          (1 - clamp(shadow(x + a * r, y + b * r, z + c * r) / r, 0, 1));
      }
      light *= 0.9 + 0.1 * b;
      const [cr, cg, cb] = paint(x, y, z, a, b, c);
      tone.setRGB(cr, cg, cb, T.SRGBColorSpace).multiplyScalar(light);
      P.push(flip ? -x : x, y, z);
      N.push(flip ? -a : a, b, c);
      C.push(tone.r, tone.g, tone.b);
    }
    index[n] = remap[i];
  }
  return { position: P, normal: N, color: C, index };
}

// Pack a mesh into compact integer attributes. The node carries the scale.
export function pack(name, part, material, origin = [0, 0, 0]) {
  const { position, normal, color, index } = part;
  const count = position.length / 3;
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < position.length; i++) {
    lo[i % 3] = Math.min(lo[i % 3], position[i]);
    hi[i % 3] = Math.max(hi[i % 3], position[i]);
  }
  const mid = lo.map((v, i) => (v + hi[i]) / 2),
    half = Math.max(...hi.map((v, i) => v - mid[i])) || 1;
  const p = new Int16Array(count * 3),
    n = new Int16Array(count * 3),
    c = new Uint8Array(count * 3);
  for (let i = 0; i < count * 3; i++) {
    p[i] = Math.round(((position[i] - mid[i % 3]) / half) * 32767);
    n[i] = Math.round(normal[i] * 32767);
    c[i] = Math.round(clamp(color[i], 0, 1) * 255);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(p, 3, true));
  g.setAttribute("normal", new T.BufferAttribute(n, 3, true));
  g.setAttribute("color", new T.BufferAttribute(c, 3, true));
  g.setIndex(
    new T.BufferAttribute(
      count > 65535 ? new Uint32Array(index) : new Uint16Array(index),
      1,
    ),
  );
  const mesh = new T.Mesh(g, material);
  mesh.name = name;
  mesh.position.set(...mid.map((v, i) => v - origin[i]));
  mesh.scale.setScalar(half);
  console.log(name.padEnd(12), index.length / 3, "triangles");
  return mesh;
}

// Join meshes that share a material.
export function join(...parts) {
  const out = { position: [], normal: [], color: [], index: [] };
  for (const part of parts) {
    const base = out.position.length / 3;
    for (const key of ["position", "normal", "color"])
      for (const v of part[key]) out[key].push(v);
    for (const i of part.index) out.index.push(i + base);
  }
  return out;
}

// Convert ordinary three.js geometry into a part with one flat colour.
export function solid(geometry, hex, light = 1) {
  const g = geometry;
  const count = g.attributes.position.count;
  const tone = new T.Color(hex).multiplyScalar(light);
  const color = [];
  for (let i = 0; i < count; i++) color.push(tone.r, tone.g, tone.b);
  return {
    position: [...g.attributes.position.array],
    normal: [...g.attributes.normal.array],
    color,
    index: g.index ? [...g.index.array] : [...Array(count).keys()],
  };
}

// Remove triangles the eye will not miss. `error` is the largest allowed
// deviation in metres. Colour and shading edges are preserved.
export async function thin(part, ratio, error = 0.0004, hue = 1.6) {
  await MeshoptSimplifier.ready;
  const count = part.position.length / 3,
    attributes = new Float32Array(count * 6);
  for (let i = 0; i < count; i++) {
    attributes.set(part.normal.slice(i * 3, i * 3 + 3), i * 6);
    attributes.set(part.color.slice(i * 3, i * 3 + 3), i * 6 + 3);
  }
  const [reduced] = MeshoptSimplifier.simplifyWithAttributes(
    new Uint32Array(part.index),
    new Float32Array(part.position),
    3,
    attributes,
    6,
    [0.6, 0.6, 0.6, hue, hue, hue],
    null,
    Math.floor((part.index.length * ratio) / 3) * 3,
    error,
    ["ErrorAbsolute"],
  );
  const remap = new Int32Array(count).fill(-1),
    out = { position: [], normal: [], color: [], index: [] };
  for (const i of reduced) {
    if (remap[i] < 0) {
      remap[i] = out.position.length / 3;
      for (const key of ["position", "normal", "color"])
        out[key].push(...part[key].slice(i * 3, i * 3 + 3));
    }
    out.index.push(remap[i]);
  }
  return out;
}
