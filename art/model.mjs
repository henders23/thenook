// Offline mesh authoring for the scenery models. Units are metres, up is Y.
// The guide is sculpted separately in paul.mjs.
// Export shared materials and indexed vertex colours to keep each part one draw.
import * as T from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { writeFileSync } from "node:fs";
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const { sin, cos, PI } = Math;
const point = new T.Vector3();
let parts = [];
const material = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.76,
});
function paint(geo, col) {
  geo.deleteAttribute("uv");
  const pos = geo.attributes.position,
    colors = new Uint8Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const shade = 0.86 + 0.14 * geo.attributes.normal.getY(i);
    const c = new T.Color(col).multiplyScalar(shade);
    colors.set([c.r * 255, c.g * 255, c.b * 255], i * 3);
  }
  geo.setAttribute("color", new T.BufferAttribute(colors, 3, true));
  parts.push(geo);
}
function bake(name, origin = [0, 0, 0]) {
  const g = mergeGeometries(parts);
  parts = [];
  g.translate(...origin.map((n) => -n));
  const mesh = new T.Mesh(g, material);
  mesh.name = name;
  mesh.position.set(...origin);
  console.log(name, g.index.count / 3);
  return mesh;
}
function ell(x, y, z, w, h, d, c, rz = 0, n = 10) {
  paint(
    new T.SphereGeometry(0.5, n, 6)
      .scale(w, h, d)
      .rotateZ(rz)
      .translate(x, y, z),
    c,
  );
}
function box(x, y, z, w, h, d, c, rz = 0, ry = 0) {
  paint(
    new T.BoxGeometry(w, h, d).rotateZ(rz).rotateY(ry).translate(x, y, z),
    c,
  );
}
function rod(a, b, r1, r2, c, n = 8) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a));
  const g = new T.CylinderGeometry(r2, r1, v.length(), n);
  g.applyQuaternion(
    new T.Quaternion().setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      v.normalize(),
    ),
  );
  paint(g.translate(...a.map((x, i) => (x + b[i]) / 2)), c);
}
// Section rows are height, half width, half depth, x offset, z offset.
function loft(rows, col, n = 12, axis = "y", exponent = 1) {
  const pts = [],
    idx = [];
  const pow = (x) => Math.sign(x) * Math.abs(x) ** exponent;
  for (const [j, [y, w, d, x = 0, z = 0]] of rows.entries())
    for (let i = 0; i < n; i++) {
      const a = (2 * PI * i) / n,
        u = x + w * pow(sin(a)),
        v = z + d * pow(cos(a));
      pts.push(...(axis === "x" ? [y, -u, v] : [u, y, v]));
      if (j) {
        const p = (j - 1) * n + i,
          q = (j - 1) * n + ((i + 1) % n);
        idx.push(p, q, p + n, q, q + n, p + n);
      }
    }
  for (let i = 1, k = (rows.length - 1) * n; i < n - 1; i++)
    idx.push(0, i + 1, i, k, k + i, k + i + 1);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  paint(g, col);
}
async function save(name, meshes) {
  const scene = new T.Scene();
  scene.add(...meshes);
  const data = await new GLTFExporter().parseAsync(scene, { binary: true });
  writeFileSync(new URL(name + ".glb", import.meta.url), new Uint8Array(data));
}

const blue = 0x264556,
  dark = 0x222d32,
  brass = 0xd39748,
  white = 0xffedc7;

// A coastal oak with wind-bent leaders, fluted trunk and long surface roots.
const bark = 0x74503b;
loft(
  [
    [-0.03, 0.55, 0.47],
    [0.19, 0.399, 0.394],
    [0.55, 0.29, 0.297, -0.04, 0.014],
    [1.28, 0.275, 0.232, -0.13, 0.096],
    [1.63, 0.326, 0.256, -0.073, 0.08],
    [2.16, 0.213, 0.186, 0.132, 0.046],
    [2.82, 0.119, 0.127, 0.18, 0.12],
    [3.55, 0.045, 0.05, 0.04, 0.27],
  ],
  bark,
  9,
);
for (let i = 0; i < 6; i++) {
  const a = (i * PI) / 3,
    u = cos(a),
    v = sin(a),
    h = 1.72 + 0.19 * (i % 3);
  const elbow = [u * 0.94, h + 0.59, v * 0.75],
    fork = [u * 1.37, h + 1.38, v * 1.28];
  rod([0, h - 0.21, 0.08], elbow, 0.202, 0.135, bark, 7);
  rod(elbow, fork, 0.145, 0.089, 0x795c43, 6);
  rod(
    fork,
    [u * 1.71 - v * 0.41, 3.94, v * 1.46 + u * 0.41],
    0.093,
    0.019,
    bark,
    5,
  );
  rod(
    elbow,
    [u * 1.91 + v * 0.33, h + 1.23, v * 1.97 - u * 0.33],
    0.097,
    0.025,
    bark,
    5,
  );
  rod(
    [0.14 * u, 0.61, 0.14 * v],
    [u * 0.98, -0.036, v * 0.77],
    0.144,
    0.056,
    bark,
    6,
  );
}
await save("oak", [bake("Oak")]);

// Mistral, a twin-boom research launch. The fuselage runs along +X.
const shell = 0xeee3cc,
  stripe = 0xd76128,
  glass = 0x19546c,
  graphite = 0x394451;
loft(
  [
    [-0.82, 0.09, 0.17],
    [-0.68, 0.15, 0.24],
    [-0.41, 0.184, 0.25],
    [0.07, 0.185, 0.239],
    [0.5, 0.126, 0.195],
    [0.91, 0.079, 0.119],
    [1.06, 0.028, 0.056],
  ],
  shell,
  12,
  "x",
  0.73,
);
loft(
  [
    [-0.08, 0.044, 0.129, -0.161],
    [0.105, 0.079, 0.158, -0.186],
    [0.284, 0.078, 0.143, -0.176],
    [0.579, 0.018, 0.09, -0.117],
  ],
  glass,
  10,
  "x",
  0.65,
);
box(0.132, 0.236, 0, 0.41, 0.029, 0.036, white, 0.004);
for (let s of [-1, 1]) {
  const z = s * 0.61;
  box(-0.275, 0.012, s * 0.397, 0.395, 0.075, 0.558, shell, 0, 0.52 * s);
  box(-0.11, 0.013, s * 0.326, 0.079, 0.081, 0.293, stripe, 0, 0.52 * s);
  box(-0.415, 0.033, s * 0.412, 0.122, 0.057, 0.344, graphite, 0, 0.52 * s);
  loft(
    [
      [-0.824, 0.108, 0.11, 0, z],
      [-0.711, 0.14, 0.145, 0, z],
      [-0.27, 0.133, 0.128, 0, z],
      [-0.063, 0.079, 0.081, 0, z],
      [0.14, 0.028, 0.031, 0, z],
    ],
    shell,
    10,
    "x",
  );
  rod([-0.646, 0, z], [-0.49, 0, z], 0.147, 0.145, stripe, 12);
  rod([-0.905, 0, z], [-0.812, 0, z], 0.133, 0.104, graphite, 12);
  rod([-0.919, 0, z], [-0.91, 0, z], 0.098, 0.097, 0x5adaff, 12);
  for (let x of [-0.77, -0.727, -0.682])
    rod([x, 0, z], [x + 0.017, 0, z], 0.142, 0.142, graphite, 12);
  for (let j = 0; j < 6; j++)
    box(-0.415 + j * 0.065, 0.037, 0.248 * s, 0.043, 0.059, 0.019, glass);
  box(-0.264, -0.054, 0.247 * s, 0.55, 0.03, 0.02, stripe);
  box(-0.657, 0.173, s * 0.144, 0.11, 0.277, 0.026, stripe, 0.45);
  rod([0.31, 0.119, 0.135 * s], [0.51, 0.104, 0.105 * s], 0.017, 0.011, brass);
}
rod([-0.94, 0, 0], [-0.71, 0, 0], 0.173, 0.149, graphite, 12);
rod([-0.95, 0, 0], [-0.94, 0, 0], 0.122, 0.122, 0x58caff, 12);
await save("mistral", [bake("Mistral")]);

// Suspended exhibition model. Each tier narrows toward the prow.
loft(
  [
    [-3.47, 0.31, 0.64],
    [-3.18, 0.53, 0.89],
    [-1.77, 0.56, 0.849],
    [0.4, 0.35, 0.67],
    [2.46, 0.254, 0.46],
    [3.91, 0.06, 0.193],
  ],
  graphite,
  10,
  "x",
  0.71,
);
for (let s of [-1, 1]) {
  for (let j = 0; j < 15; j++) {
    const x = -3.06 + j * 0.437,
      w = Math.min(0.841, 0.75 - 0.085 * x);
    const base = 0.21 - 0.038 * x;
    box(
      x,
      base,
      s * w,
      0.39,
      0.222,
      0.158,
      j % 4 === 0 ? brass : 0x8999a4,
      0.04,
      0.072 * s,
    );
    box(x, -base * 0.75, s * w, 0.395, 0.14, 0.133, blue, 0.04, 0.072 * s);
    for (let k = 0; k < 3; k++)
      box(
        x - 0.12 + k * 0.117,
        0.012,
        s * (w + 0.058),
        0.075,
        0.044,
        0.053,
        j % 5 ? 0x91edff : 0xffb858,
      );
  }
  const z = s * 1.057;
  loft(
    [
      [-3.54, 0.238, 0.285, 0, z],
      [-2.89, 0.376, 0.34, 0, z],
      [-1.58, 0.298, 0.272, 0, z],
      [-0.34, 0.097, 0.112, 0, z * 0.74],
    ],
    0x576674,
    8,
    "x",
    0.65,
  );
  for (let j = 0; j < 7; j++)
    box(
      -3.13 + j * 0.265,
      0.03,
      z + s * 0.289,
      0.163,
      0.412,
      0.142,
      j === 3 ? brass : graphite,
    );
  for (let j = 0; j < 3; j++) {
    let u = z - j * s * 0.425;
    rod([-3.98, 0, u], [-3.26, 0, u], 0.237, 0.208, dark, 12);
    for (let x of [-3.96, -3.78, -3.59])
      rod([x, 0, u], [x + 0.058, 0, u], 0.251, 0.251, 0x84919a, 12);
    rod([-4, 0, u], [-3.97, 0, u], 0.184, 0.18, 0x74dfff, 12);
  }
  box(0.98, 0.393, s * 0.264, 3.03, 0.11, 0.24, 0x899ba3, -0.08);
  box(2.555, 0.198, s * 0.369, 2.27, 0.118, 0.149, brass, -0.087, 0.095 * s);
}
for (let i = 0; i < 4; i++) {
  box(
    -1.12,
    0.57 + 0.18 * i,
    0,
    2.38 - 0.42 * i,
    0.172,
    0.854 - 0.139 * i,
    i === 3 ? brass : 0x70838a,
  );
  box(
    -1.12,
    0.62 + 0.18 * i,
    0,
    2.39 - 0.42 * i,
    0.04,
    0.86 - 0.139 * i,
    glass,
  );
}
for (let j = 0; j < 4; j++)
  rod(
    [-1.79 + j * 0.31, 0.91, 0],
    [-1.79 + j * 0.31, 1.72 - j * 0.147, 0],
    0.038,
    0.016,
    0x9da9ab,
  );
await save("flagship", [bake("Flagship")]);
