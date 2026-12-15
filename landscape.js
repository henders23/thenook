import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const { sin, cos, PI } = Math;

// Generate each patch independently so changing grass density never moves
// a tree or alters the seeded layout of the rest of the village.
function random(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function meadow(scene, trees) {
  const rand = random(517);
  const floor = document.createElement("canvas");
  floor.width = 1024;
  floor.height = 512;
  const g = floor.getContext("2d");
  const path = (z) => -1 + 0.58 * sin((z + 40) * 0.87);
  const clear = (x, z) =>
    Math.abs(x - path(z)) < 0.89 ||
    Math.abs(z + 41.97 + 0.53 * sin(0.74 * x)) < 0.52;
  // Paint turf in world coordinates. The contact shading also works without
  // the directional shadow map on the Light preset.
  g.fillStyle = "#7f913e";
  g.fillRect(0, 0, 1024, 512);
  g.scale(51.2, 51.2);
  g.translate(10, 47);
  for (let j = 0; j < 26000; j++) {
    const x = rand() * 20 - 10,
      z = rand() * 10 - 47;
    const size = j < 1700 ? 0.65 * rand() : 0.074 * rand();
    g.fillStyle = clear(x, z)
      ? j % 2
        ? "#e2c28365"
        : "#a0805366"
      : j % 3
        ? "#4b683c25"
        : "#d8c96036";
    g.beginPath();
    g.ellipse(x, z, size, size * 0.43, rand() * PI, 0, 2 * PI);
    g.fill();
  }
  function paver(x, z, w, d, angle) {
    g.save();
    g.translate(x, z);
    g.rotate(angle);
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5;
      g.lineTo(
        w *
          Math.sign(cos(a)) *
          Math.sqrt(Math.abs(cos(a))) *
          (0.44 + 0.09 * rand()),
        d *
          Math.sign(sin(a)) *
          Math.sqrt(Math.abs(sin(a))) *
          (0.46 + 0.08 * rand()),
      );
    }
    g.closePath();
    g.lineWidth = 0.03;
    g.strokeStyle = "#8a764e";
    g.stroke();
    g.fillStyle = ["#cbb78a", "#d1bd9a", "#bfa887", "#ded1b0"][
      Math.floor(4 * rand())
    ];
    g.fill();
    g.restore();
  }
  for (let i = 0; i < 31; i++) {
    const x = -9.67 + i * 0.643;
    if (Math.abs(x + 1.5) > 1)
      paver(
        x,
        -41.97 - 0.53 * sin(0.74 * x),
        0.644,
        0.89,
        -0.29 * cos(0.74 * x),
      );
  }
  for (let i = 0; i < 18; i++) {
    const z = -46.73 + i * 0.553;
    for (const s of [-1, 1])
      paver(path(z) + s * 0.38, z, 0.76, 0.558, (rand() - 0.5) * 0.15);
  }
  for (const [x, , z, h] of trees) {
    if (z > -37) continue;
    const shade = g.createRadialGradient(x, z, 0.08, x, z, h * 0.49);
    shade.addColorStop(0, "#1e2113c0");
    shade.addColorStop(0.55, "#19251852");
    shade.addColorStop(1, "#15201600");
    g.fillStyle = shade;
    g.fillRect(x - 3, z - 3, 6, 6);
    g.fillStyle = "#242e191f";
    for (let i = 0; i < 130; i++) {
      const a = rand() * PI * 2,
        r = rand() * 2.18;
      g.beginPath();
      g.ellipse(
        x - 0.6 + r * cos(a),
        z - 0.37 + r * sin(a),
        rand() * 0.37,
        0.117,
        a,
        0,
        2 * PI,
      );
      g.fill();
    }
  }
  g.fillStyle = "#29261677";
  g.fillRect(-2.27, -40.17, 2.55, 0.82);
  const map = new T.CanvasTexture(floor);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const grass = new T.Mesh(
    new T.PlaneGeometry(20, 10),
    new T.MeshStandardMaterial({ map }),
  );
  grass.rotation.x = -PI / 2;
  grass.position.set(0, 1.468, -42);
  grass.receiveShadow = true;
  scene.add(grass);

  // Four cutouts on one atlas. Anchor the contrasting flower stems at the
  // ground and bend just the tops in the vertex shader.
  const atlas = document.createElement("canvas");
  atlas.width = 1024;
  atlas.height = 256;
  const c = atlas.getContext("2d");
  for (let column = 0; column < 4; column++) {
    c.save();
    c.translate(column * 256, 0);
    c.beginPath();
    c.rect(0, 0, 256, 256);
    c.clip();
    for (let i = 0; i < 110; i++) {
      const x = rand() * 256,
        y = 255 - rand() * (column ? 130 : 197),
        lean = rand() * 81 - 40;
      c.fillStyle = ["#5b7538", "#a6a94c", "#789542", "#385a2a", "#c3b45c"][
        i % 5
      ];
      c.beginPath();
      c.moveTo(x, 257);
      c.quadraticCurveTo(x + lean * 0.31, 206, x + lean, y);
      c.quadraticCurveTo(x + lean * 0.62, 204, x + 8, 257);
      c.fill();
    }
    if (column)
      for (let j = 0; j < 9; j++) {
        const x = 29 + rand() * 195,
          y = 21 + rand() * 115;
        c.strokeStyle = "#547131";
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(x - 17, 256);
        c.quadraticCurveTo(x + 9, y + 89, x, y);
        c.stroke();
        c.fillStyle = ["", "#fff5da", "#feb827", "#bc9bea"][column];
        for (let k = 0; k < 6; k++) {
          const a = (k * PI) / 3;
          c.beginPath();
          c.ellipse(x + cos(a) * 8, y + sin(a) * 8, 9, 4.7, a, 0, 2 * PI);
          c.fill();
        }
        c.fillStyle = "#c56b23";
        c.beginPath();
        c.arc(x, y, 5.6, 0, PI * 2);
        c.fill();
      }
    c.restore();
  }
  const tufts = new T.CanvasTexture(atlas);
  tufts.colorSpace = T.SRGBColorSpace;
  const material = new T.MeshLambertMaterial({
    map: tufts,
    side: T.DoubleSide,
    alphaTest: 0.39,
  });
  const wind = { value: 0 };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.breeze = wind;
    shader.vertexShader =
      "uniform float breeze;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
  #include <begin_vertex>
  transformed.x+=uv.y*uv.y*.095*sin(breeze*2.2+instanceMatrix[3].x*1.45+instanceMatrix[3].z);
  `,
      );
  };
  const dummy = new T.Object3D(),
    patches = [];
  for (let i = 0; i < 4; i++) {
    const geo = new T.PlaneGeometry(1, 1).translate(0, 0.5, 0),
      uv = geo.attributes.uv;
    for (let j = 0; j < uv.count; j++)
      uv.setX(j, (i + 0.01 + uv.getX(j) * 0.98) / 4);
    const patch = new T.InstancedMesh(geo, material, i ? 188 : 820);
    for (let j = 0; j < patch.count;) {
      const x = rand() * 19.62 - 9.81,
        z = rand() * 9.57 - 46.8;
      if (clear(x, z) || (Math.abs(x + 1) < 1.52 && Math.abs(z + 40) < 0.93))
        continue;
      if (i && sin(x * 2.2 + i * 2) + cos(3.5 * z) < 0.64) continue;
      dummy.position.set(x, 1.46, z);
      dummy.scale.set(
        0.22 + rand() * 0.28,
        (i ? 0.22 : 0.096) + rand() * 0.247,
        1,
      );
      dummy.rotation.y = rand() * PI;
      dummy.updateMatrix();
      patch.setMatrixAt(j++, dummy.matrix);
    }
    scene.add(patch);
    patches.push(patch);
  }
  return (t, p, level) => {
    wind.value = t;
    for (const patch of patches) {
      patch.visible = p.z < -16;
      patch.count = Math.floor(
        patch.instanceMatrix.count * [0.57, 0.84, 1][level],
      );
    }
  };
}

// Terraced promontories break up the sea horizon and leave a clear sailing
// corridor for the cutter, the ketch and the telescope's sea arch.
function coast(scene) {
  const rand = random(182);
  const positions = [],
    colors = [],
    indices = [];
  const tint = new T.Color();
  const sites = [
    [-52, 1, 21, 28, 10],
    [53, 35, 20, 14, 6],
    [-30, 63, 29, 14, 9],
    [22, -76, 30, 15, 11],
    [-56, -55, 28, 16, 12],
    [74, -12, 15, 22, 9],
  ];
  // Three overlapping tiers give the far conifers a ragged outline.
  const pineGeo = mergeGeometries(
    [0, 1, 2].map((i) =>
      new T.ConeGeometry(1 - i * 0.27, 0.52, 7)
        .rotateY(i * 0.6)
        .translate(0, -0.24 + i * 0.25, 0),
    ),
  );
  const pines = new T.InstancedMesh(
    pineGeo,
    new T.MeshLambertMaterial(),
    sites.length * 28,
  );
  const dummy = new T.Object3D();
  let count = 0;
  for (const [x, z, w, d, h] of sites) {
    const start = positions.length / 3;
    const rings = [
      [1, -2, 0x765f4e],
      [0.97, 0.02, 0xa88762],
      [0.84, 0.21, 0xc8ac82],
      [0.8, 0.26, 0x867558],
      [0.765, 0.51, 0xceb48c],
      [0.742, 0.53, 0x6f7550],
      [0.51, 0.71, 0x4f6444],
      [0.25, 0.91, 0x55663f],
      [0, 1, 0x5f6c47],
    ];
    for (let j = 0; j < rings.length; j++)
      for (let i = 0; i < 40; i++) {
        const [r, y, c] = rings[j],
          a = (i * PI) / 20;
        const u =
          r *
          (0.9 +
            0.112 * sin(3 * a + x) +
            0.091 * cos(6 * a) +
            0.061 * sin(15 * a) +
            rand() * 0.036);
        const px = x + cos(a) * w * u,
          pz = z + sin(a) * d * u;
        const py =
          y < 0
            ? y
            : y *
                h *
                (1 +
                  u *
                    (0.32 * sin(4 * a + z) +
                      0.18 * cos(6 * a) +
                      0.19 * sin(a))) +
              u * rand() * 0.34 -
              0.88;
        positions.push(px, py, pz);
        tint.set(c).multiplyScalar(0.74 + rand() * 0.51);
        colors.push(tint.r, tint.g, tint.b);
        if (j) {
          const k = start + j * 40 + i,
            next = start + j * 40 + ((i + 1) % 40);
          indices.push(k - 40, k, next - 40, next - 40, k, next);
        }
        if (j === 6 && i % 3 === 0) {
          const height = 2 + rand() * 3.7;
          dummy.position.set(px, py + height * 0.25, pz);
          dummy.scale.set(0.14, height, 0.14);
          dummy.updateMatrix();
          pines.setMatrixAt(count, dummy.matrix);
          pines.setColorAt(count++, tint.set(0x654532));
          dummy.position.y += height * 0.43;
          dummy.scale.set(1.53, height * 0.68, 1.55);
          dummy.updateMatrix();
          pines.setMatrixAt(count, dummy.matrix);
          pines.setColorAt(count++, tint.set(i % 2 ? 0x26402f : 0x35492d));
        }
      }
  }
  const geo = new T.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const islands = new T.Mesh(
    geo,
    new T.MeshLambertMaterial({ vertexColors: true }),
  );
  scene.add(islands, pines);
}

export function landscape(scene, trees, oakLeaves) {
  coast(scene);
  const grass = meadow(scene, trees);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const breeze = { value: 0 };
  oakLeaves.onBeforeCompile = (shader) => {
    shader.uniforms.breeze = breeze;
    shader.vertexShader =
      "uniform float breeze;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
 #include <begin_vertex>
 transformed.x+=.029*uv.y*sin(breeze*1.3+instanceMatrix[3].x*.56+instanceMatrix[3].z*.4);
 `,
      );
  };
  return (t, p, level) => {
    breeze.value = still ? 0 : t * 0.001;
    grass(breeze.value, p, level);
  };
}

// Roof furniture uses the same stone, timber and glass batches as the walls.
export function roofline({ box, shape, timber, solid, brick, cream, teal }) {
  const outline = new T.Shape();
  outline.moveTo(-0.5, 0);
  outline.lineTo(0, 1);
  outline.lineTo(0.5, 0);
  outline.closePath();
  const gable = new T.ExtrudeGeometry(outline, {
    depth: 1,
    bevelEnabled: false,
  }).translate(0, 0, -0.5);
  return (x, z, w, h, d, col, name) => {
    shape(gable, x, h - 0.013, z, w, w * 0.235, d, col, brick);
    if (name === "Institute") return;
    const tile = x < 0 ? 0xab5036 : 0x934632;
    box(x, h + w * 0.234 + 0.129, z, 0.255, 0.132, d + 0.916, tile);
    for (const s of [-1, 1]) {
      box(
        x + s * (w * 0.507 + 0.12),
        h - 0.23,
        z,
        0.117,
        0.127,
        d + 0.87,
        0x534137,
      );
      box(
        x + s * (w * 0.5 + 0.053),
        (h - 0.23) * 0.5,
        z - d * 0.41,
        0.092,
        h - 0.23,
        0.092,
        0x70523b,
      );
    }
    const front = z - d / 2;
    // Attic shutters on the harbour side of the ridge.
    box(x, h + 0.48, front - 0.044, 0.94, 0.802, 0.109, cream);
    box(x, h + 0.48, front - 0.113, 0.744, 0.648, 0.076, 0x264855);
    box(x, h + 0.48, front - 0.164, 0.057, 0.669, 0.052, cream);
    box(x, h + 0.48, front - 0.164, 0.781, 0.046, 0.052, cream);
    for (const side of [-1, 1])
      box(
        x + side * 0.657,
        h + 0.48,
        front - 0.077,
        0.352,
        0.753,
        0.128,
        teal,
        timber,
      );
    if (name === "Schoolhouse" || name === "Workshop" || !name) return;
    // Small inset dormers on opposite pitches, facing along the coast.
    for (const s of [-1, 1]) {
      const u = x + s * w * 0.317,
        v = z + 0.165 * d * s,
        y = h + 0.111 * w;
      box(u - s * 0.33, y + 0.18, v, 0.81, 1.04, 1.39, 0xffe1b5, brick);
      box(u + s * 0.102, y + 0.284, v, 0.077, 0.641, 0.942, 0x264855);
      box(u + s * 0.157, y + 0.284, v, 0.047, 0.664, 0.071, cream);
      box(u + s * 0.158, y + 0.287, v, 0.049, 0.052, 0.95, cream);
      for (const k of [-1, 1]) {
        box(u + s * 0.126, y + 0.27, v + k * 0.513, 0.074, 0.773, 0.071, cream);
        box(
          u - s * 0.33,
          y + 0.792,
          v + k * 0.382,
          1.307,
          0.114,
          0.895,
          tile,
          solid,
          0,
          0,
          k * 0.339,
        );
      }
    }
  };
}

export function cupola({
  box,
  cyl,
  shape,
  solid,
  glow,
  brick,
  cream,
  iron,
  lights,
}) {
  const gold = 0xbc8848;
  const rib = new T.TubeGeometry(
    new T.CatmullRomCurve3(
      Array.from({ length: 10 }, (_, i) => {
        const a = (i * PI) / 18;
        return new T.Vector3(4.145 * cos(a), 3 * sin(a), 0);
      }),
    ),
    12,
    0.048,
    4,
    false,
  );
  for (let j = 0; j < 16; j++)
    shape(rib, 0, 7.36, -32, 1, 1, 1, 0x9e7547, solid, 0, (j * PI) / 8);
  for (const y of [5.43, 7.29, 7.54])
    cyl(0, y, -32, 8.44, 0.113, 8.44, 0x34766a);
  cyl(0, 10.33, -32, 1.58, 0.17, 1.58, gold);
  cyl(0, 10.74, -32, 0.948, 0.712, 0.948, 0x264855);
  cyl(0, 11.48, -32, 0.073, 1.43, 0.073, gold);
  // Deep portico with a curved stone head and inset brass detailing.
  for (const s of [-1, 1]) {
    box(1.22 * s, 1.473, -28.735, 0.334, 2.947, 0.527, cream, brick);
    for (const y of [0.21, 2.762])
      box(s * 1.22, y, -28.735, 0.526, 0.283, 0.632, cream, brick);
    for (let j = 0; j < 5; j++)
      box(
        s * (0.142 + j * 0.148),
        1.37,
        -28.862,
        0.126,
        2.682,
        0.068,
        0x1a5852,
      );
    for (const y of [0.35, 1.17, 2.37])
      box(0.407 * s, y, -28.797, 0.777, 0.064, 0.086, gold);
    box(0.121 * s, 1.475, -28.72, 0.051, 0.325, 0.057, gold);
    box(s * 1.936, 2.39, -28.539, 0.206, 0.47, 0.205, 0xffd391, glow);
    for (const y of [2.114, 2.661])
      box(s * 1.936, y, -28.539, 0.37, 0.087, 0.37, iron);
    box(s * 1.936, 2.67, -28.787, 0.072, 0.072, 0.475, iron);
    lights.add(s * 1.936, 2.39, -28.34, 1.71);
  }
  for (let j = 0; j < 17; j++) {
    const a = ((j + 0.5) * PI) / 17;
    box(
      1.221 * cos(a),
      2.856 + 0.573 * sin(a),
      -28.742,
      0.319,
      0.248,
      0.448,
      cream,
      brick,
      Math.atan2(0.573 * cos(a), -1.221 * sin(a)),
    );
  }
}

// One tiling bark sample for the entire grove. Object-space coordinates
// keep the grain in place as each instance is rotated and scaled.
export function bark(geometry, material) {
  const rand = random(942);
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#dccdb9";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2900; i++) {
    const x = 256 * rand(),
      y = 256 * rand(),
      length = rand() * 69;
    g.lineWidth = 0.6 + rand() * 2.2;
    g.strokeStyle = i % 3 ? "#53382756" : "#fff9ed80";
    for (const offset of [0, -256]) {
      g.beginPath();
      g.moveTo(x, y + offset);
      for (let k = 1; k <= 4; k++)
        g.lineTo(x + 2 * sin(i + k * 0.8), y + offset + k * length * 0.25);
      g.stroke();
    }
  }
  const texture = new T.CanvasTexture(c);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  const pos = geometry.attributes.position,
    n = geometry.attributes.normal;
  const uv = new T.BufferAttribute(new Float32Array(pos.count * 2), 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i);
    uv.setXY(
      i,
      (x * 0.83 + z * 0.46 + 0.064 * n.getX(i)) * 0.79,
      pos.getY(i) * 0.45 + 0.09 * n.getY(i),
    );
  }
  geometry.setAttribute("uv", uv);
  material.map = texture;
  material.needsUpdate = true;
}
