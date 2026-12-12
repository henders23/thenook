// Offline mesh authoring. Units are metres, up is Y, the guide faces +Z.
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

const oil = 0x26242a,
  shade = 0x19191e,
  blue = 0x264556,
  dark = 0x222d32,
  boot = 0x49372d,
  skin = 0xf2ab82,
  beard = 0x62534b,
  grey = 0x978779,
  brass = 0xd39748,
  white = 0xffedc7;
for (const s of [-1, 1]) {
  const x = s * 0.136,
    z = s * 0.044;
  loft(
    [
      [0.016, 0.071, 0.134, x, z + 0.045],
      [0.076, 0.07, 0.14, x, z + 0.045],
      [0.123, 0.066, 0.095, x, z + 0.01],
      [0.225, 0.067, 0.066, x, z],
    ],
    boot,
    10,
    "y",
    0.75,
  );
  loft(
    [
      [0.005, 0.075, 0.14, x, z + 0.045],
      [0.035, 0.074, 0.14, x, z + 0.045],
    ],
    dark,
    10,
    "y",
    0.75,
  );
  loft(
    [
      [0.15, 0.074, 0.083, x, z],
      [0.185, 0.086, 0.085, x, z],
      [0.21, 0.074, 0.071, x, z],
      [0.42, 0.075, 0.084, x, z],
      [0.48, 0.092, 0.093, x, z + 0.015],
      [0.53, 0.084, 0.085, x, z],
      [0.65, 0.1, 0.114, x * 0.92, z],
      [0.91, 0.1, 0.111, x * 0.72, z * 0.1],
      [1, 0.093, 0.106, x * 0.64, 0],
    ],
    blue,
    10,
  );
}
loft(
  [
    [0.853, 0.239, 0.177],
    [0.88, 0.236, 0.176],
    [0.97, 0.218, 0.161],
    [1.1, 0.195, 0.142],
    [1.28, 0.232, 0.149],
    [1.363, 0.237, 0.128],
    [1.408, 0.163, 0.102],
    [1.417, 0.084, 0.08],
  ],
  oil,
  16,
  "y",
  0.88,
);
rod([0, 1.36, 0], [0, 1.53, 0.012], 0.076, 0.077, skin, 14);
rod([0, 1.405, 0], [0, 1.423, 0], 0.103, 0.094, shade, 14);
// Bound collar, stitched hem and a small brass lighthouse pin.
rod([0, 1.4, 0], [0, 1.419, 0], 0.114, 0.098, 0x48454a, 18);
loft(
  [
    [0.861, 0.241, 0.18],
    [0.875, 0.24, 0.179],
  ],
  0x37343b,
  16,
  "y",
  0.88,
);
box(0.136, 1.293, 0.134, 0.015, 0.042, 0.009, brass, 0, 0.38);
box(0.136, 1.316, 0.134, 0.027, 0.008, 0.012, white, 0, 0.38);
const body = bake("Tee");
const arms = [];
for (const s of [-1, 1]) {
  const x = 0.221 * s;
  loft(
    [
      [1.139, 0.089, 0.09, 0.291 * s, 0.011],
      [1.18, 0.089, 0.094, 0.285 * s, 0.011],
      [1.33, 0.097, 0.104, 0.231 * s, 0],
      [1.385, 0.073, 0.082, 0.21 * s, 0],
      [1.404, 0.039, 0.058, 0.204 * s, 0],
    ],
    oil,
    12,
  );
  rod([s * 0.28, 1.19, 0.008], [s * 0.317, 1.032, 0.044], 0.068, 0.056, skin);
  ell(s * 0.316, 1.037, 0.046, 0.114, 0.126, 0.113, skin);
  loft(
    [
      [1.139, 0.09, 0.092, 0.291 * s, 0.011],
      [1.152, 0.091, 0.094, 0.289 * s, 0.011],
    ],
    0x403d43,
  );
  const sleeve = bake(s === 1 ? "Sleeve" : "Greeting", [x, 1.335, 0]);
  arms.push(sleeve);
  rod([s * 0.316, 1.038, 0.045], [s * 0.326, 0.811, 0.1], 0.059, 0.042, skin);
  ell(s * 0.327, 0.779, 0.107, 0.096, 0.12, 0.067, skin);
  for (let f = 0; f < 4; f++) {
    const u = s * (0.291 + 0.024 * f);
    rod(
      [u, 0.765, 0.112],
      [u + s * (f - 1.5) * 0.007, 0.678 + 0.011 * Math.abs(f - 1.35), 0.122],
      0.013,
      0.009,
      skin,
      6,
    );
  }
  rod([s * 0.3, 0.798, 0.116], [s * 0.253, 0.745, 0.141], 0.024, 0.014, skin);
  const pivot = [s * 0.316, 1.038, 0.045];
  const lower = bake(s === 1 ? "Rest" : "Wave", pivot);
  lower.position.sub(sleeve.position);
  sleeve.add(lower);
}
loft(
  [
    [1.451, 0.056, 0.062, 0, 0.026],
    [1.48, 0.092, 0.102, 0, 0.014],
    [1.554, 0.116, 0.122, 0, 0.012],
    [1.61, 0.127, 0.128],
    [1.661, 0.121, 0.125],
    [1.732, 0.123, 0.119],
    [1.78, 0.107, 0.104],
    [1.805, 0.037, 0.042],
  ],
  skin,
  18,
);
// Tint the cheeks and jaw on the face mesh, keeping the bridge of the nose clear.
const faceGeo = parts.at(-1),
  vertices = faceGeo.attributes.position,
  tint = faceGeo.attributes.color;
for (let i = 0; i < vertices.count; i++) {
  const x = Math.abs(vertices.getX(i)),
    y = vertices.getY(i),
    z = vertices.getZ(i);
  const flush =
    Math.exp(-(((x - 0.077) / 0.04) ** 2 + ((y - 1.594) / 0.037) ** 2)) *
    Math.max(0, z * 10);
  const jaw = T.MathUtils.smoothstep(1.57 - y, 0, 0.1);
  tint.setXYZ(
    i,
    tint.getX(i) * (1 - 0.21 * jaw),
    tint.getY(i) * (1 - 0.34 * flush - 0.12 * jaw),
    tint.getZ(i) * (1 - 0.18 * flush),
  );
}
const hair = 0x49342e;
ell(0, 1.744, -0.031, 0.267, 0.163, 0.242, hair);
ell(-0.019, 1.784, 0.062, 0.208, 0.077, 0.112, hair, 0.14);
for (let i = -3; i <= 3; i++) {
  const x = 0.029 * i;
  ell(
    x,
    1.792 + 0.014 * cos(i * 0.8),
    0.092 - 0.004 * i * i,
    0.082,
    0.036,
    0.054,
    i % 2 ? 0x543d34 : 0x64493e,
    0.41 - i * 0.07,
    8,
  );
}
for (const s of [-1, 1]) {
  ell(0.123 * s, 1.614, 0.004, 0.047, 0.081, 0.044, skin);
  ell(0.132 * s, 1.612, 0.022, 0.02, 0.045, 0.01, 0xbf7257, 0, 6);
  ell(0.117 * s, 1.688, -0.022, 0.032, 0.132, 0.116, beard);
  for (let j = 0; j < 3; j++)
    ell(
      0.121 * s,
      1.691 + j * 0.014,
      0.035 - j * 0.004,
      0.008,
      0.056,
      0.013,
      grey,
      0.18 * s,
      5,
    );
  ell(0.055 * s, 1.687, 0.112, 0.075, 0.012, 0.015, hair, -0.11 * s);
  for (const d of [-1, 1]) {
    box(
      0.055 * s,
      1.642 + 0.031 * d,
      0.14,
      0.09,
      d === 1 ? 0.008 : 0.005,
      0.007,
      shade,
    );
    box((0.055 + 0.048 * d) * s, 1.642, 0.14, 0.006, 0.052, 0.007, shade);
    for (const k of [-1, 1])
      box(
        (0.055 + 0.046 * d) * s,
        1.642 + 0.028 * k,
        0.14,
        0.011,
        0.006,
        0.007,
        shade,
        -s * d * k * 0.78,
      );
  }
  rod(
    [s * 0.104, 1.663, 0.14],
    [s * 0.126, 1.656, -0.023],
    0.004,
    0.005,
    shade,
  );
  box(s * 0.099, 1.663, 0.145, 0.007, 0.004, 0.003, brass);
}
box(0, 1.656, 0.141, 0.024, 0.007, 0.009, shade);
ell(0, 1.617, 0.131, 0.034, 0.072, 0.037, skin);
ell(0, 1.599, 0.137, 0.044, 0.036, 0.05, skin);
// Follow the curved cheek surface with a dark lip edge around the smile.
for (let i = -5; i <= 5; i++) {
  const x = 0.009 * i,
    y = 1.55 + i * i * 0.00049,
    z = 0.134 - 0.00039 * i * i;
  box(x, y, z, 0.011, 0.023 - 0.00067 * i * i, 0.008, 0x984938, 0.105 * i);
  if (Math.abs(i) < 5)
    box(
      x,
      y + 0.001,
      z + 0.004,
      0.011,
      0.012 - 0.00034 * i * i,
      0.005,
      white,
      0.105 * i,
    );
}
const head = bake("Paul", [0, 1.46, 0]);
for (const s of [-1, 1]) {
  ell(0.05 * s, 1.642, 0.119, 0.052, 0.024, 0.014, white);
  ell(0.05 * s, 1.642, 0.127, 0.021, 0.022, 0.009, hair, 0, 8);
  ell(0.05 * s - 0.004, 1.646, 0.132, 0.006, 0.006, 0.003, 0xffffff, 0, 6);
}
const eyes = bake("Eyes", [0, 1.642, 0]);
eyes.position.sub(head.position);
head.add(eyes);
head.scale.set(1.23, 1.18, 1.23);
await save("keeper", [body, head, ...arms]);
if (process.argv.includes("--guide")) process.exit(0);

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
