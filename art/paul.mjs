// Paul, the village guide. Units are metres, up is Y and he faces +Z.
// Run `node art/paul.mjs` to rebuild art/keeper.glb.
import * as T from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { writeFileSync } from "node:fs";
import {
  ball,
  blend,
  chain,
  clamp,
  column,
  egg,
  join,
  limb,
  mirror,
  mix,
  nets,
  noise,
  pack,
  place,
  rgb,
  smax,
  smin,
  solid,
  step,
  thin,
  ticks,
  union,
} from "./sculpt.mjs";

globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const { PI, sin, cos, abs, exp, hypot } = Math;

const matter = (name, roughness, extra = {}) =>
  Object.assign(
    new T.MeshStandardMaterial({ vertexColors: true, roughness, ...extra }),
    { name },
  );
const skinMat = matter("Skin", 0.58),
  hairMat = matter("Hair", 0.62),
  glossMat = matter("Gloss", 0.12),
  frameMat = matter("Frame", 0.45),
  lensMat = matter("Lens", 0.06, {
    transparent: true,
    opacity: 0.1,
    depthWrite: false,
  }),
  clothMat = matter("Cloth", 0.93),
  leatherMat = matter("Leather", 0.6);

const skin = rgb(0xe3a985),
  blush = rgb(0xcf7f6c),
  lipTone = rgb(0xb4695e),
  stubble = rgb(0x8d7767),
  hairDark = rgb(0x43352d),
  hairGrey = rgb(0x9b928a);

// ---------------------------------------------------------------- head
const eyeX = 0.032,
  eyeY = 1.688,
  eyeZ = 0.0775,
  eyeR = 0.0125;
// The smile lifts the corners of the mouth and wraps around the teeth.
const smile = (f) => (x, y, z) =>
  f(x, y - 0.0085 * (x / 0.03) ** 2, z + 8 * x * x);

const cranium = egg(0, 1.705, -0.005, 0.0775, 0.095, 0.1),
  faceMass = egg(0, 1.64, 0.03, 0.0625, 0.079, 0.068),
  chin = ball(0, 1.586, 0.068, 0.024),
  jaw = mirror(limb([0.045, 1.614, 0.0], [0.01, 1.584, 0.066], 0.02)),
  cheekbone = mirror(ball(0.047, 1.664, 0.052, 0.023)),
  apple = mirror(ball(0.035, 1.643, 0.073, 0.016)),
  muzzle = egg(0, 1.616, 0.07, 0.034, 0.026, 0.028),
  browRidge = mirror(limb([0.01, 1.703, 0.086], [0.046, 1.704, 0.072], 0.012)),
  neck = column(
    [
      [1.36, 0.074, 0.074, 0, -0.02],
      [1.43, 0.066, 0.066, 0, -0.02],
      [1.47, 0.059, 0.059, 0, -0.017],
      [1.56, 0.056, 0.058, 0, -0.01],
      [1.63, 0.056, 0.057, 0, -0.008],
    ],
    2,
    0.004,
  ),
  socket = mirror(egg(eyeX, eyeY + 0.001, 0.098, 0.021, 0.013, 0.014)),
  lidBall = mirror(ball(eyeX, eyeY, eyeZ, 0.0147)),
  eyeCut = mirror((x, y, z) =>
    egg(eyeX, eyeY, 0.0915, 0.0138, 0.0052, 0.011)(x, y - 0.06 * (x - eyeX), z),
  ),
  bridge = limb([0, 1.695, 0.087], [0, 1.655, 0.112], 0.0078, 0.009),
  noseTip = ball(0, 1.6475, 0.1155, 0.0108),
  ala = mirror(egg(0.0125, 1.6425, 0.103, 0.0072, 0.0068, 0.009)),
  columella = limb([0, 1.641, 0.114], [0, 1.637, 0.1], 0.0045, 0.0055),
  nostril = mirror(egg(0.0068, 1.6365, 0.106, 0.0036, 0.0034, 0.0055)),
  upperLip = smile(egg(0, 1.6185, 0.098, 0.0265, 0.004, 0.0075)),
  lowerLip = smile(egg(0, 1.6005, 0.0965, 0.026, 0.0064, 0.008)),
  mouthCut = smile(egg(0, 1.6105, 0.102, 0.026, 0.0045, 0.013));
const earFrame = (() => {
  const length = new T.Vector3(0, 0.985, -0.17).normalize(),
    width = new T.Vector3(0.45, 0, -0.89).normalize(),
    out = new T.Vector3().crossVectors(width, length).normalize();
  width.crossVectors(length, out);
  return [width.toArray(), length.toArray(), out.toArray()];
})();
const ear = mirror(
  place(
    union(
      0.003,
      (x, y, z) =>
        smax(
          egg(0, 0, 0, 0.017, 0.031, 0.006)(x, y, z),
          -egg(0.001, 0.004, 0.0065, 0.011, 0.02, 0.0055)(x, y, z),
          0.004,
        ),
      ball(-0.012, -0.003, 0.003, 0.0045),
    ),
    [0.078, 1.676, -0.008],
    earFrame,
  ),
);
const browLine = chain([
  [0.012, 1.7035, 0, 0],
  [0.03, 1.7085, 0, 0],
  [0.051, 1.7025, 0, 0],
]);
// The crease from the wing of the nose around the corner of the smile.
const foldLine = chain([
  [0.016, 1.643, 0, 0],
  [0.029, 1.629, 0, 0],
  [0.0345, 1.611, 0, 0],
  [0.032, 1.6, 0, 0],
]);
const fold = (x, y, z) =>
  exp(-((foldLine(abs(x), y, 0) / 0.005) ** 2)) * step(0.05, 0.07, z);
const browMask = (x, y, z) =>
  step(0.0052, 0.0018, browLine(abs(x), y, 0)) * step(0.045, 0.06, z);

const head = (x, y, z) => {
  let d = smin(cranium(x, y, z), faceMass(x, y, z), 0.03);
  d = smin(d, chin(x, y, z), 0.025);
  d = smin(d, jaw(x, y, z), 0.025);
  d = smin(d, cheekbone(x, y, z), 0.03);
  d = smin(d, apple(x, y, z), 0.02);
  d = smin(d, muzzle(x, y, z), 0.02);
  d = smin(d, neck(x, y, z), 0.02);
  d = smin(d, browRidge(x, y, z), 0.015);
  d = smax(d, -socket(x, y, z), 0.012);
  d = smin(d, lidBall(x, y, z), 0.005);
  d = smin(d, bridge(x, y, z), 0.012);
  d = smin(d, noseTip(x, y, z), 0.008);
  d = smin(d, ala(x, y, z), 0.009);
  d = smin(d, columella(x, y, z), 0.005);
  d = smin(d, upperLip(x, y, z), 0.006);
  d = smin(d, lowerLip(x, y, z), 0.006);
  d = smin(d, ear(x, y, z), 0.006);
  d -= 0.0012 * browMask(x, y, z);
  d += 0.0011 * fold(x, y, z);
  d = smax(d, -eyeCut(x, y, z), 0.0015);
  d = smax(d, -mouthCut(x, y, z), 0.002);
  d = smax(d, -nostril(x, y, z), 0.003);
  return d;
};

// Short hair lifted at the front, close at the sides, greying at the temples.
const hairline = (() => {
  const keys = [
    [0, 1.75],
    [0.55, 1.752],
    [0.8, 1.763],
    [1.05, 1.722],
    [1.25, 1.678],
    [1.42, 1.674],
    [1.52, 1.709],
    [1.85, 1.709],
    [2.05, 1.662],
    [2.4, 1.624],
    [PI, 1.62],
  ];
  return (x, z) => {
    const a = Math.atan2(abs(x), z);
    let i = 1;
    while (keys[i][0] < a && i < keys.length - 1) i++;
    return mix(keys[i - 1][1], keys[i][1], step(keys[i - 1][0], keys[i][0], a));
  };
})();
const flow = (x, y, z) => {
  // Locks sweep forward and across the crown, and fall at the sides.
  const wander = noise(x * 28, y * 28, z * 28) - 0.5;
  return x * 0.9 - z * 0.42 + 0.02 * wander;
};
const clump = (x, y, z) => {
  const top = step(1.725, 1.77, y);
  const across = flow(x, y, z);
  const lock = noise(across * 190, y * 14, (z + x * 0.4) * 14);
  const tuft = noise(x * 75 + 3, y * 75, z * 75);
  return top * (0.007 * lock + 0.0035 * tuft) + (1 - top) * 0.0016 * tuft;
};
const hair = (x, y, z) => {
  const ragged = 0.004 * (noise(x * 160, y * 20, z * 160) - 0.5);
  const edge = y - hairline(x, z) + ragged;
  const front = step(0.0, 0.07, z);
  const lift =
    0.003 + 0.019 * step(1.74, 1.795, y) * (0.5 + 0.5 * step(-0.07, 0.06, z));
  const rise = step(-0.001, mix(0.012, 0.03, front), edge);
  const shell =
    smin(cranium(x, y, z), faceMass(x, y, z), 0.03) -
    lift * rise -
    clump(x, y, z) * rise -
    0.001;
  return smax(smax(shell, -edge, 0.003), -ear(x, y, z) + 0.002, 0.004);
};
const scalp = (x, y, z) => smin(head(x, y, z), hair(x, y, z), 0.002);

const paintSkin = (x, y, z, nx, ny, nz) => {
  let c = skin;
  const ax = abs(x);
  const cheek =
    exp(-(((ax - 0.041) / 0.022) ** 2) - ((y - 1.637) / 0.02) ** 2) *
    step(0.03, 0.06, z);
  c = blend(c, blush, 0.42 * cheek);
  c = blend(c, blush, 0.22 * step(0.012, 0.002, noseTip(x, y, z)));
  c = blend(c, blush, 0.3 * step(0.068, 0.082, ax) * step(1.72, 1.69, y));
  const beard = step(1.63, 1.6, y) * step(0.0, 0.05, z) * step(1.53, 1.57, y);
  c = blend(c, stubble, 0.13 * clamp(beard, 0, 1));
  const under = exp(-(((ax - eyeX) / 0.016) ** 2) - ((y - 1.676) / 0.006) ** 2);
  c = blend(c, rgb(0xb98672), 0.25 * under * step(0.06, 0.08, z));
  const lips = Math.min(upperLip(x, y, z), lowerLip(x, y, z));
  c = blend(c, lipTone, 0.85 * step(0.0022, 0.0003, lips));
  if (mouthCut(x, y, z) < 0.0009 && z + 8 * x * x < 0.0975) c = rgb(0x4a1d1c);
  const lash = eyeCut(x, y, z);
  if (lash < 0.0022)
    c = blend(
      c,
      rgb(0x2b1b15),
      (y > eyeY + 0.001 ? 0.75 : 0.3) * step(0.0022, 0.0006, lash),
    );
  c = blend(
    c,
    rgb(0x3b2d25),
    0.9 * browMask(x, y, z) * (0.75 + 0.25 * noise(x * 900, y * 300, 0)),
  );
  c = blend(c, hairDark, 0.55 * step(0.004, -0.001, hair(x, y, z)));
  const mottle = 0.97 + 0.06 * noise(x * 260, y * 260, z * 260);
  return c.map((v) => v * mottle);
};
const paintHair = (x, y, z) => {
  const strand =
    0.6 * noise(flow(x, y, z) * 330, y * 22, (z + x * 0.4) * 22) +
    0.4 * noise(x * 150, y * 150, z * 150);
  // More grey low on the sides and at the temples.
  const silver =
    0.3 + 0.42 * step(1.765, 1.7, y) + 0.1 * step(0.03, 0.07, abs(x));
  const c = blend(
    hairDark,
    hairGrey,
    0.85 * step(0.9 - silver, 1.25 - silver, strand),
  );
  const depth = 0.7 + 0.45 * clamp(clump(x, y, z) / 0.008, 0, 1);
  return c.map((v) => v * depth);
};
const fine = (lo, hi, a, b) => (v) => (v > lo && v < hi ? a : b);
const headParts = async () => {
  const skinPart = nets(
    head,
    ticks(-0.105, 0.105, 0.003),
    ticks(1.355, 1.81, fine(1.585, 1.725, 0.003, 0.0045)),
    ticks(-0.12, 0.14, fine(0.02, 0.2, 0.003, 0.0045)),
    {
      paint: paintSkin,
      shadow: scalp,
      keep: (x, y, z) => hair(x, y, z) > -0.004 && y > 1.425,
    },
  );
  const hairPart = nets(
    hair,
    ticks(-0.11, 0.11, 0.0035),
    ticks(1.6, 1.86, 0.0035),
    ticks(-0.14, 0.13, 0.0035),
    { paint: paintHair, keep: (x, y, z) => head(x, y, z) > -0.004 },
  );
  return {
    skinPart: await thin(skinPart, 0.32, 0.0003),
    hairPart: await thin(hairPart, 0.3, 0.0007, 0.8),
  };
};

// Upper teeth, seated behind the lips.
const teeth = smile((x, y, z) => {
  const qx = abs(x) - 0.0245,
    qy = abs(y - 1.613) - 0.0068,
    qz = abs(z - 0.0895) - 0.003;
  let d =
    hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) +
    Math.min(Math.max(qx, qy, qz), 0) -
    0.0018;
  let gap = 1;
  for (const edge of [0, 0.0085, 0.015, 0.0225])
    gap = Math.min(gap, abs(abs(x) - edge));
  return d + 0.0009 * exp(-((gap / 0.0007) ** 2));
});
const paintTeeth = (x, y) =>
  blend(rgb(0xf4ecdd), rgb(0xd8c3a8), step(0.012, 0.026, abs(x)) * 0.6);

function eyeball(side) {
  const rings = [
    [0.5, 0x0b0806],
    [10.5, 0x0b0806],
    [10.5, 0x3a2416],
    [19, 0x6f4a2a],
    [26, 0x4c2e19],
    [28.5, 0x23160f],
    [30.5, 0xe6dcd2],
    [45, 0xefe6dc],
    [65, 0xecdcd0],
    [95, 0xddbdb0],
  ];
  const part = { position: [], normal: [], color: [], index: [] },
    m = 18,
    tone = new T.Color();
  rings.forEach(([deg, hex], r) => {
    const t = (deg * PI) / 180;
    for (let s = 0; s <= m; s++) {
      const p = (s / m) * 2 * PI,
        n = [sin(t) * cos(p), sin(t) * sin(p), cos(t)];
      part.position.push(
        side * eyeX + eyeR * n[0],
        eyeY + eyeR * n[1],
        eyeZ + eyeR * n[2],
      );
      part.normal.push(...n);
      // The upper lid shades the top of the eye.
      tone.set(hex).multiplyScalar(1 - 0.32 * step(-0.1, 0.42, n[1]));
      part.color.push(tone.r, tone.g, tone.b);
      if (r && s < m) {
        const a = (r - 1) * (m + 1) + s,
          b = r * (m + 1) + s;
        part.index.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  });
  return part;
}
// Upper lids tucked under the brow. Turning the node about X closes them.
function lid(side) {
  const part = { position: [], normal: [], color: [], index: [] },
    cols = 12,
    rows = 7,
    r = 0.0136,
    tone = new T.Color();
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const b = mix(-1.2, 1.2, i / cols),
        // The lid edge follows the almond of the eye.
        a = mix(0.36 * cos(b * 1.2) + 0.02, 1.7, j / rows),
        n = [sin(b), cos(b) * sin(a), cos(b) * cos(a)];
      part.position.push(side * eyeX + r * n[0], r * n[1], r * n[2]);
      part.normal.push(...n);
      tone.setRGB(
        ...blend(rgb(0x2b1b15), rgb(0xc98f72), step(0, 0.3, j / rows)),
        T.SRGBColorSpace,
      );
      part.color.push(tone.r, tone.g, tone.b);
      if (j && i < cols) {
        const p = (j - 1) * (cols + 1) + i,
          q = j * (cols + 1) + i;
        part.index.push(p, p + 1, q, p + 1, q + 1, q);
      }
    }
  return part;
}

const lensX = 0.0335,
  lensY = 1.6865,
  frameZ = 0.1065;
function rounded(w, h, r, path = new T.Shape()) {
  path.moveTo(-w + r, -h);
  path.lineTo(w - r, -h);
  path.quadraticCurveTo(w, -h, w, -h + r);
  path.lineTo(w, h - r);
  path.quadraticCurveTo(w, h, w - r, h);
  path.lineTo(-w + r, h);
  path.quadraticCurveTo(-w, h, -w, h - r);
  path.lineTo(-w, -h + r);
  path.quadraticCurveTo(-w, -h, -w + r, -h);
  return path;
}
function bar(a, b, w, h) {
  const va = new T.Vector3(...a),
    vb = new T.Vector3(...b),
    g = new T.BoxGeometry(w, h, va.distanceTo(vb));
  g.lookAt(vb.clone().sub(va));
  return g.translate(...va.add(vb).multiplyScalar(0.5).toArray());
}
function glasses() {
  const black = 0x17161a,
    frames = [],
    lenses = [];
  for (const s of [-1, 1]) {
    const rim = rounded(0.0272, 0.0182, 0.007);
    rim.holes.push(rounded(0.0235, 0.0148, 0.005, new T.Path()));
    const g = new T.ExtrudeGeometry(rim, {
      depth: 0.0026,
      bevelEnabled: true,
      bevelThickness: 0.0007,
      bevelSize: 0.0007,
      bevelSegments: 2,
      curveSegments: 5,
    });
    // The top of the rim is heavier than the bottom.
    g.translate(s * lensX, lensY + 0.0008, frameZ);
    frames.push(solid(g, black));
    lenses.push(
      solid(
        new T.ShapeGeometry(rounded(0.0237, 0.015, 0.005), 5).translate(
          s * lensX,
          lensY,
          frameZ + 0.001,
        ),
        0xcfe3ee,
      ),
    );
    frames.push(
      solid(
        bar(
          [s * 0.0605, 1.6945, frameZ + 0.001],
          [s * 0.0815, 1.7, -0.004],
          0.0024,
          0.0052,
        ),
        black,
      ),
      solid(
        bar(
          [s * 0.0815, 1.7005, -0.003],
          [s * 0.08, 1.676, -0.026],
          0.0024,
          0.0046,
        ),
        black,
      ),
      solid(
        new T.BoxGeometry(0.0022, 0.0034, 0.001).translate(
          s * 0.057,
          1.6945,
          frameZ + 0.0036,
        ),
        0xc9a35a,
      ),
    );
  }
  frames.push(
    solid(
      new T.BoxGeometry(0.0145, 0.0048, 0.0032).translate(
        0,
        1.6935,
        frameZ + 0.0013,
      ),
      black,
    ),
  );
  return { frames: join(...frames), lenses: join(...lenses) };
}

const neckPivot = [0, 1.46, 0];
async function buildHead() {
  const node = new T.Object3D();
  node.name = "Paul";
  node.position.set(...neckPivot);
  const { skinPart, hairPart } = await headParts();
  node.add(pack("Face", skinPart, skinMat, neckPivot));
  node.add(pack("Hair", hairPart, hairMat, neckPivot));
  const smileTeeth = nets(
    teeth,
    ticks(-0.03, 0.03, 0.0011),
    ticks(1.602, 1.634, 0.0011),
    ticks(0.07, 0.097, 0.0011),
    {
      paint: paintTeeth,
      keep: (x, y, z) =>
        z + 8 * x * x > 0.0885 && y - 0.0085 * (x / 0.03) ** 2 < 1.6165,
    },
  );
  node.add(
    pack(
      "Eyes",
      join(eyeball(-1), eyeball(1), await thin(smileTeeth, 0.45, 0.0002)),
      glossMat,
      neckPivot,
    ),
  );
  const lids = new T.Object3D();
  lids.name = "Lids";
  lids.position.set(0, eyeY - neckPivot[1], eyeZ);
  lids.add(pack("Eyelids", join(lid(-1), lid(1)), skinMat));
  node.add(lids);
  const { frames, lenses } = glasses();
  node.add(pack("Glasses", frames, frameMat, neckPivot));
  node.add(pack("Lenses", lenses, lensMat, neckPivot));
  // Seat the head a little lower on the shoulders than it was sculpted.
  node.position.y -= 0.024;
  node.scale.setScalar(1.1);
  return node;
}

// ---------------------------------------------------------------- body
const slab = (cx, cy, cz, hx, hy, hz, r) => (x, y, z) => {
  const qx = abs(x - cx) - hx + r,
    qy = abs(y - cy) - hy + r,
    qz = abs(z - cz) - hz + r;
  return (
    hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) +
    Math.min(Math.max(qx, qy, qz), 0) -
    r
  );
};
const shoulder = [0.188, 1.418, -0.005],
  elbow = [0.238, 1.138, -0.012],
  wrist = [0.258, 0.885, 0.02];

const trunk = column(
  [
    [0.862, 0.186, 0.126, 0, 0.005],
    [0.95, 0.184, 0.129, 0, 0.009],
    [1.08, 0.173, 0.126, 0, 0.012],
    [1.22, 0.18, 0.122, 0, 0.008],
    [1.33, 0.188, 0.118, 0, 0],
    [1.4, 0.18, 0.105, 0, -0.008],
    [1.445, 0.14, 0.087, 0, -0.012],
    [1.478, 0.08, 0.074, 0, -0.018],
  ],
  2.5,
  0.01,
);
const yoke = mirror(
  union(
    0.03,
    limb([0.05, 1.455, -0.02], shoulder, 0.04, 0.05),
    ball(...shoulder, 0.053),
  ),
);
const collarY = (z) => 1.4635 - 0.24 * (z + 0.012);
const collarRing = (x, z) =>
  (hypot(x / 0.069, (z + 0.012) / 0.073) - 1) * 0.069;
const collar = (x, y, z) => hypot(collarRing(x, z), y - collarY(z)) - 0.0062;
const drape = (x, y, z) => {
  const ax = abs(x);
  // Folds gather at the waist, pull from the armpits and ripple at the hem.
  const waist =
    sin((y + 0.35 * ax) * 68) *
    step(0.07, 0.15, ax) *
    exp(-(((y - 1.07) / 0.1) ** 2));
  const pull =
    sin((y - 0.9 * ax) * 75) *
    exp(-(((y - 1.3) / 0.05) ** 2)) *
    step(0.1, 0.16, ax);
  const hem = sin(Math.atan2(x, z) * 7 + 1) * step(0.96, 0.87, y);
  const loose = noise(x * 11, y * 11, z * 11) - 0.5;
  return 0.0028 * waist + 0.002 * pull + 0.003 * hem + 0.005 * loose;
};
const shirt = (x, y, z) => {
  let d = smin(trunk(x, y, z), yoke(x, y, z), 0.035) + drape(x, y, z);
  d = smin(d, collar(x, y, z), 0.004);
  const opening = Math.max(collarRing(x, z) + 0.003, collarY(z) - 0.003 - y);
  return smax(d, -opening, 0.003);
};
const tee = rgb(0x2e2d33);
const paintShirt = (x, y, z) => {
  let c = tee;
  c = blend(c, rgb(0x3d3c44), step(0.0035, 0.001, collar(x, y, z)));
  c = blend(c, rgb(0x34333a), 0.7 * exp(-(((y - 0.882) / 0.0022) ** 2)));
  const weave = 0.92 + 0.16 * noise(x * 300, y * 300, z * 300);
  return c.map((v) => v * weave);
};

const leg = column(
  [
    [0.085, 0.059, 0.066, 0.112, -0.002],
    [0.2, 0.057, 0.061, 0.111, -0.006],
    [0.36, 0.063, 0.067, 0.108, -0.005],
    [0.5, 0.066, 0.072, 0.105, 0.006],
    [0.66, 0.082, 0.09, 0.1, 0.002],
    [0.8, 0.094, 0.102, 0.095, 0],
    [0.9, 0.095, 0.105, 0.09, 0],
  ],
  2,
  0.006,
);
const pelvis = column(
  [
    [0.77, 0.11, 0.095, 0, 0],
    [0.84, 0.162, 0.112, 0, 0.004],
    [0.95, 0.164, 0.112, 0, 0.008],
    [1.0, 0.16, 0.11, 0, 0.01],
  ],
  2.3,
  0.02,
);
const crease = (x, y, z) => {
  const ax = abs(x);
  const knee = sin(y * 92 + ax * 24) * exp(-(((y - 0.5) / 0.07) ** 2));
  const stack =
    sin(y * 125 + 2 * sin(Math.atan2(ax - 0.11, z) * 2)) * step(0.27, 0.11, y);
  const hip =
    sin((y - 0.55 * ax) * 105) *
    exp(-(((y - 0.8) / 0.05) ** 2)) *
    step(0, 0.04, z);
  return (
    0.0024 * knee +
    0.0036 * stack +
    0.002 * hip +
    0.003 * (noise(x * 16, y * 16, z * 16) - 0.5)
  );
};
const jeans = (x, y, z) =>
  smin(leg(abs(x), y, z), pelvis(x, y, z), 0.03) + crease(x, y, z);
const paintJeans = (x, y, z, nx, ny, nz) => {
  // Wear fades the thighs and knees. The cuff shows a paler turn-up.
  const wear =
    step(0.2, 0.8, nz) *
    (exp(-(((y - 0.7) / 0.13) ** 2)) + 0.7 * exp(-(((y - 0.5) / 0.05) ** 2)));
  let c = blend(rgb(0x345370), rgb(0x6385a3), 0.55 * clamp(wear, 0, 1));
  c = blend(c, rgb(0x7f9bb4), 0.5 * step(0.108, 0.094, y));
  const twill = 0.9 + 0.2 * noise((x + y) * 420, (y - x) * 90, z * 300);
  return c.map((v) => v * twill);
};

const boot = (x, y, z) => {
  const shaft = column(
    [
      [0.01, 0.047, 0.058, 0.112, -0.012],
      [0.09, 0.045, 0.052, 0.112, -0.012],
      [0.16, 0.048, 0.052, 0.112, -0.008],
    ],
    2,
    0.004,
  );
  let d = smin(
    shaft(x, y, z),
    egg(0.112, 0.036, 0.062, 0.05, 0.043, 0.134)(x, y, z),
    0.03,
  );
  d = smin(d, ball(0.112, 0.03, -0.035, 0.045)(x, y, z), 0.02);
  // A welted sole.
  d -= 0.0035 * step(0.024, 0.02, y);
  return smax(d, -y, 0.003);
};
const paintBoot = (x, y, z) => {
  let c = blend(rgb(0x5d3f2c), rgb(0x7a5639), noise(x * 60, y * 60, z * 60));
  c = blend(c, rgb(0x3d2a1f), step(0.09, 0.17, z) * 0.35);
  if (y < 0.022) c = rgb(0x1f1b19);
  return c;
};

// ---------------------------------------------------------------- arms
const armSkin = (x, y, z) =>
  smin(
    limb(shoulder, elbow, 0.047, 0.036)(x, y, z),
    ball(...elbow, 0.0365)(x, y, z),
    0.01,
  );
const sleeveEnd = 1.272;
const sleeve = (x, y, z) => {
  const tube = smin(
    limb(shoulder, elbow, 0.057, 0.05)(x, y, z),
    ball(...shoulder, 0.0565)(x, y, z),
    0.02,
  );
  const fold =
    0.0025 * sin(y * 120 + x * 40) * step(1.385, 1.33, y) +
    0.004 * (noise(x * 20, y * 20, z * 20) - 0.5);
  // The cuff tilts with the arm and stands slightly proud.
  const cut = sleeveEnd + 0.17 * (x - 0.215) - y;
  return smax(tube + fold - 0.002 * exp(-((cut / 0.004) ** 2)), cut, 0.002);
};
const paintSleeve = (x, y, z) => {
  const cut = sleeveEnd + 0.17 * (x - 0.215) - y;
  let c = blend(
    tee,
    rgb(0x34333a),
    0.7 * exp(-(((cut + 0.012) / 0.0022) ** 2)),
  );
  if (cut > -0.0015) c = rgb(0x121114);
  const weave = 0.92 + 0.16 * noise(x * 300, y * 300, z * 300);
  return c.map((v) => v * weave);
};
const forearm = (x, y, z) => {
  let d = smin(
    limb(elbow, wrist, 0.0365, 0.0265)(x, y, z),
    ball(...elbow, 0.0365)(x, y, z),
    0.01,
  );
  return smin(d, egg(0.244, 1.075, -0.004, 0.036, 0.075, 0.04)(x, y, z), 0.02);
};
const paintArm = (x, y, z) => {
  const mottle = 0.97 + 0.06 * noise(x * 260, y * 260, z * 260);
  const c = blend(
    skin,
    blush,
    0.25 *
      step(
        0.012,
        0.0,
        ball(elbow[0], elbow[1], elbow[2] - 0.03, 0.02)(x, y, z),
      ),
  );
  return c.map((v) => v * mottle);
};

// The hand hangs relaxed. In its own frame the fingers run down -Y, the
// thumb is towards +Z and the back of the hand faces +X.
const fingers = [
  [0.0285, 0.078, 0.0094, 0.75],
  [0.0095, 0.087, 0.0097, 0.9],
  [-0.0092, 0.08, 0.0092, 1.05],
  [-0.0268, 0.063, 0.0082, 1.2],
].map(([z, length, r, curl], i) => {
  const points = [[0.001, -0.094 + 0.004 * abs(i - 1), z, r]];
  let angle = 0;
  [0.45, 0.3, 0.25].forEach((share, joint) => {
    angle += [0.2, 0.3, 0.26][joint] * curl;
    const [px, py, pz] = points.at(-1);
    points.push([
      px - sin(angle) * length * share,
      py - cos(angle) * length * share,
      pz + (i - 1.5) * 0.0035 * share * 3,
      r * (1 - 0.09 * (joint + 1)),
    ]);
  });
  return chain(points, 0.002);
});
const thumb = chain(
  [
    [-0.004, -0.03, 0.03, 0.0135],
    [-0.012, -0.058, 0.05, 0.0115],
    [-0.02, -0.084, 0.06, 0.0098],
    [-0.027, -0.106, 0.064, 0.0082],
  ],
  0.003,
);
const handLocal = (x, y, z) => {
  let d = slab(0, -0.058, 0.001, 0.0115, 0.042, 0.0385, 0.011)(x, y, z);
  // The wrist sleeves over the end of the forearm.
  d = smin(d, egg(0, -0.006, 0, 0.02, 0.024, 0.0285)(x, y, z), 0.016);
  d = smin(
    d,
    limb([0, 0.03, 0], [0, -0.008, 0], 0.0282, 0.0268)(x, y, z),
    0.01,
  );
  d = smin(d, egg(-0.006, -0.045, 0.027, 0.013, 0.028, 0.015)(x, y, z), 0.01);
  let digits = thumb(x, y, z);
  for (const finger of fingers) digits = Math.min(digits, finger(x, y, z));
  d = smin(d, digits, 0.008);
  // Knuckles and the tendons on the back of the hand.
  for (const [kz, ky] of [
    [0.0285, -0.094],
    [0.0095, -0.098],
    [-0.0092, -0.094],
    [-0.0268, -0.09],
  ])
    d = smin(d, ball(0.0065, ky, kz, 0.007)(x, y, z), 0.008);
  return d;
};
const handFrame = (() => {
  const up = new T.Vector3(...elbow).sub(new T.Vector3(...wrist)).normalize(),
    fore = new T.Vector3(0, 0, 1);
  fore.addScaledVector(up, -fore.dot(up)).normalize();
  const back = new T.Vector3().crossVectors(up, fore);
  return [back.toArray(), up.toArray(), fore.toArray()];
})();
const hand = place(handLocal, wrist, handFrame);
const paintHand = (x, y, z, nx) => {
  const mottle = 0.97 + 0.06 * noise(x * 260, y * 260, z * 260);
  // Paler palm, warmer knuckles and fingertips.
  let c = blend(
    skin,
    rgb(0xe9b79b),
    0.5 * step(0.2, -0.6, nx) * step(0.875, 0.86, y),
  );
  c = blend(c, blush, 0.22 * step(0.4, 0.9, nx) * step(0.83, 0.79, y));
  c = blend(c, blush, 0.25 * step(0.745, 0.72, y));
  return c.map((v) => v * mottle);
};

const box = (lo, hi, h) => [
  ticks(lo[0], hi[0], h),
  ticks(lo[1], hi[1], h),
  ticks(lo[2], hi[2], h),
];
async function buildBody() {
  const node = new T.Object3D();
  node.name = "Tee";
  const shirtPart = await thin(
    nets(
      shirt,
      ticks(-0.28, 0.28, 0.006),
      ticks(0.84, 1.52, fine(1.4, 1.6, 0.0035, 0.006)),
      ticks(-0.17, 0.17, 0.006),
      {
        paint: paintShirt,
        shadow: (x, y, z) =>
          Math.min(
            shirt(x, y, z),
            sleeve(abs(x), y, z),
            armSkin(abs(x), y, z),
            forearm(abs(x), y, z),
          ),
      },
    ),
    0.1,
    0.0012,
    0.4,
  );
  const jeansPart = await thin(
    nets(jeans, ...box([-0.2, 0.07, -0.14], [0.2, 1.02, 0.14], 0.006), {
      paint: paintJeans,
      keep: (x, y, z) => y < 0.9,
      shadow: (x, y, z) =>
        Math.min(jeans(x, y, z), shirt(x, y, z), boot(abs(x), y, z)),
    }),
    0.1,
    0.0012,
    0.4,
  );
  node.add(pack("Clothes", join(shirtPart, jeansPart), clothMat));
  const options = {
    paint: paintBoot,
    keep: (x, y, z) => y > 0.004 && jeans(x, y, z) > -0.004,
  };
  const grid = box([0.04, -0.01, -0.1], [0.18, 0.18, 0.21], 0.004);
  const boots = join(
    await thin(nets(boot, ...grid, options), 0.15, 0.001, 0.8),
    await thin(
      nets(boot, ...grid, { ...options, flip: true }),
      0.15,
      0.001,
      0.8,
    ),
  );
  // A small brass lighthouse pin on the chest.
  let pinZ = 0.2;
  while (shirt(0.105, 1.31, pinZ) > 0) pinZ -= 0.0005;
  const pin = join(
    solid(
      new T.BoxGeometry(0.013, 0.036, 0.004).translate(
        0.105,
        1.305,
        pinZ + 0.001,
      ),
      0xd39748,
    ),
    solid(
      new T.BoxGeometry(0.022, 0.007, 0.006).translate(
        0.105,
        1.324,
        pinZ + 0.0015,
      ),
      0xffedc7,
    ),
    solid(
      new T.BoxGeometry(0.019, 0.005, 0.005).translate(
        0.105,
        1.288,
        pinZ + 0.001,
      ),
      0xb07a35,
    ),
  );
  node.add(pack("Boots", join(boots, pin), leatherMat));
  return node;
}
async function buildArm(side) {
  const flip = side < 0,
    at = (p) => [side * p[0], p[1], p[2]];
  const upper = new T.Object3D();
  upper.name = flip ? "Greeting" : "Sleeve";
  upper.position.set(...at(shoulder));
  const sleevePart = await thin(
    nets(sleeve, ...box([0.11, 1.26, -0.09], [0.29, 1.52, 0.08], 0.005), {
      paint: paintSleeve,
      shadow: (x, y, z) => Math.min(sleeve(x, y, z), armSkin(x, y, z)),
      flip,
    }),
    0.12,
    0.001,
    0.5,
  );
  upper.add(pack("Cuff", sleevePart, clothMat, at(shoulder)));
  const upperSkin = await thin(
    nets(armSkin, ...box([0.17, 1.09, -0.07], [0.3, 1.32, 0.05], 0.004), {
      paint: paintArm,
      keep: (x, y, z) => sleeve(x, y, z) > -0.003,
      shadow: (x, y, z) => Math.min(sleeve(x, y, z), armSkin(x, y, z)),
      flip,
    }),
    0.08,
    0.0008,
    0.3,
  );
  upper.add(pack("Bicep", upperSkin, skinMat, at(shoulder)));
  const lower = new T.Object3D();
  lower.name = flip ? "Wave" : "Rest";
  lower.position.set(...at(elbow)).sub(upper.position);
  upper.add(lower);
  const lowerSkin = await thin(
    nets(forearm, ...box([0.19, 0.86, -0.07], [0.31, 1.2, 0.06], 0.004), {
      paint: paintArm,
      keep: (x, y, z) => y > 0.888,
      flip,
    }),
    0.08,
    0.0008,
    0.3,
  );
  lower.add(pack("Forearm", lowerSkin, skinMat, at(elbow)));
  const palm = new T.Object3D();
  palm.name = flip ? "WaveHand" : "RestHand";
  palm.position.set(...at(wrist)).sub(new T.Vector3(...at(elbow)));
  lower.add(palm);
  const handPart = await thin(
    nets(hand, ...box([0.2, 0.68, -0.05], [0.33, 0.95, 0.11], 0.0028), {
      paint: paintHand,
      flip,
    }),
    0.2,
    0.0004,
    0.4,
  );
  palm.add(pack("Fingers", handPart, skinMat, at(wrist)));
  return upper;
}

const scene = new T.Scene();
scene.add(
  await buildBody(),
  await buildHead(),
  await buildArm(-1),
  await buildArm(1),
);
const data = await new GLTFExporter().parseAsync(scene, { binary: true });
const file = new URL("keeper.glb", import.meta.url);
let total = 0;
scene.traverse((o) => o.isMesh && (total += o.geometry.index.count / 3));
console.log(total, "triangles in all");
writeFileSync(file, new Uint8Array(data));
console.log((data.byteLength / 1024).toFixed(0) + " KB");
