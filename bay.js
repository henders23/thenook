import * as T from "three";
import { assemble, hull } from "./life.js";
const { sin, cos, PI } = Math;

// Small inshore fishing launch. All the fittings share the hull's draw call.
function launch(scene) {
  const b = assemble(scene),
    { plank, drum, oval } = b;
  const red = 0x993e29,
    paint = 0xffe9bd,
    iron = 0x233638,
    glass = 0x295259;
  hull(b, 0x1a6265);
  plank(0, 0.35, 0.41, 1.31, 0.18, 2.65, red);
  plank(0, 0.695, 0.49, 1.19, 0.74, 1.23, paint);
  plank(0, 0.84, 0.49, 1.208, 0.351, 1.25, glass);
  for (const side of [-1, 1]) {
    for (const z of [-0.141, 0.49, 1.12])
      plank(0.58 * side, 0.84, z, 0.052, 0.39, 0.049, paint);
    for (const z of [-0.13, 1.12])
      plank(0.177 * side, 0.84, z, 0.046, 0.39, 0.045, paint);
    for (const z of [-1.31, -0.52, 0.27]) {
      const x = side * (0.98 - 0.1 * z * z);
      drum(x, 0.21, z, 0.32, 0.107, 0.32, iron, PI / 2);
      drum(x + side * 0.058, 0.21, z, 0.142, 0.009, 0.142, 0x235654, PI / 2);
    }
    plank(
      0.46 * side,
      1.157,
      0.79,
      0.139,
      0.089,
      0.14,
      side < 0 ? red : 0x56b485,
    );
    for (let j = 0; j < 3; j++)
      plank(0.292 * side, 0.087 + 0.116 * j, -1.13, 0.38, 0.1, 0.61, 0xc68341);
  }
  plank(0, 1.09, 0.49, 1.34, 0.082, 1.39, red);
  drum(0.29, 1.34, 0.13, 0.13, 0.56, 0.13, iron);
  drum(0, 1.73, 0.41, 0.049, 1.28, 0.049, iron);
  plank(0, 1.87, 0.41, 1.26, 0.038, 0.052, iron);
  plank(0, 2.195, 0.207, 0.026, 0.207, 0.425, red);
  oval(0, 2.397, 0.41, 0.113, 0.112, 0.11, paint);
  for (let i = 0; i < 4; i++)
    oval(
      0.24 * i - 0.37,
      0.49,
      -1.31,
      0.28,
      0.27,
      0.31,
      i % 2 ? paint : 0xe26725,
    );
  const boat = b.finish();
  boat.scale.set(1.65, 1.72, 1.83);
  return boat;
}

// Each bird has a flexible outer wing, a rigid inner wing and a forked tail.
// Stream the entire flock as one small vertex buffer.
function gulls(scene) {
  const geo = new T.BufferGeometry(),
    colors = [],
    indices = [];
  for (let i = 0; i < 8; i++) {
    const k = i * 14;
    for (let j = 0; j < 14; j++)
      colors.push(
        ...new T.Color(
          j === 9 || j === 13 ? 0x26343e : j === 0 ? 0xf7ae38 : 0xfff9ea,
        ).toArray(),
      );
    for (const tri of [
      [0, 1, 2],
      [1, 2, 3],
      [1, 3, 4],
      [2, 3, 5],
      [1, 6, 7],
      [1, 3, 7],
      [6, 7, 8],
      [7, 8, 9],
      [2, 10, 11],
      [2, 3, 11],
      [10, 11, 12],
      [11, 12, 13],
    ])
      indices.push(...tri.map((n) => k + n));
  }
  const pos = new T.BufferAttribute(
    new Float32Array(colors.length),
    3,
  ).setUsage(T.DynamicDrawUsage);
  geo.setAttribute("position", pos);
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  const mesh = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
  );
  mesh.frustumCulled = false;
  scene.add(mesh);
  return (time, level, night) => {
    mesh.visible = !night;
    if (night) return;
    const count = level === 0 ? 3 : level === 1 ? 6 : 8;
    geo.setDrawRange(0, count * 36);
    let n = 0;
    for (let i = 0; i < count; i++) {
      const a = time * 0.213 + i * 0.137 - 0.26 + (i > 3 ? PI : 0);
      const x = 21 * sin(a) + i * 0.54,
        y = 8.31 + 0.52 * (i % 3) + 1.5 * sin(a * 2 + i),
        z = -1 - 17 * cos(a) + 0.89 * i;
      const dir = Math.atan2(21 * cos(a), 17 * sin(a)),
        c = cos(dir),
        s = sin(dir);
      const flap =
        0.36 * sin(14 * time + 3 * i) * Math.max(0, sin(time * 1.6 + i));
      function v(u, h, w) {
        pos.setXYZ(n++, x + c * u + s * w, y + h + 0.17 * u, z - s * u + c * w);
      }
      v(0, -0.03, 0.37);
      v(-0.066, 0.044, 0.14);
      v(0.066, 0.044, 0.14);
      v(0, -0.066, -0.16);
      v(-0.123, 0, -0.34);
      v(0.123, 0, -0.34);
      for (const side of [-1, 1]) {
        v(side * 0.37, 0.16 + flap * 0.44, 0.12);
        v(side * 0.41, 0.125 + flap * 0.44, -0.087);
        v(side * 0.65, 0.076 + flap * 0.84, -0.056);
        v(side * 0.845, -0.02 + flap, -0.205);
      }
    }
    pos.needsUpdate = true;
  };
}

// A single transparent pass for all hearths. Camera-facing quads expand and
// fade as they drift. No particle allocation or sorting in the frame loop.
function hearths(scene, stacks) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d"),
    gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "#fff");
  gradient.addColorStop(0.53, "#ffffff65");
  gradient.addColorStop(1, "#ffffff00");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const geo = new T.BufferGeometry(),
    uv = [],
    indices = [],
    N = stacks.length * 10;
  const pos = new T.BufferAttribute(new Float32Array(N * 12), 3);
  const rgba = new T.BufferAttribute(new Float32Array(N * 16).fill(1), 4);
  for (let i = 0; i < N; i++) {
    const k = i * 4;
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
  }
  geo.setIndex(indices);
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute("position", pos);
  geo.setAttribute("color", rgba);
  const mesh = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
      vertexColors: true,
    }),
  );
  mesh.frustumCulled = false;
  scene.add(mesh);
  const right = new T.Vector3(),
    up = new T.Vector3();
  return (time, level, night, cam, running) => {
    mesh.visible = level > 0;
    if (!mesh.visible) return;
    right.set(1, 0, 0).applyQuaternion(cam.quaternion);
    up.set(0, 1, 0).applyQuaternion(cam.quaternion);
    mesh.material.opacity = night ? 0.052 : 0.144;
    let k = 0;
    for (const [x, y, z, workshop] of stacks) {
      if (workshop && !running) continue;
      if ((x - cam.position.x) ** 2 + (z - cam.position.z) ** 2 > 45 ** 2)
        continue;
      for (let j = 0; j < 10; j++) {
        const t = (time * 0.19 + j * 0.1 + Math.abs(x)) % 1,
          r = 0.126 + t * 0.92;
        const dx = x + t * t * 3.7 + t * 0.26 * sin(j + time),
          dy = y + t * 3.76,
          dz = z + t * 0.6;
        for (let i = 0; i < 4; i++) {
          const a = i === 1 || i === 2 ? r : -r,
            b = i < 2 ? -r : r;
          pos.setXYZ(
            k,
            dx + a * right.x + b * up.x,
            dy + a * right.y + b * up.y,
            dz + a * right.z + b * up.z,
          );
          rgba.setW(k++, Math.min(1, t * 15) * (1 - t));
        }
      }
    }
    geo.setDrawRange(0, k * 1.5);
    pos.needsUpdate = rgba.needsUpdate = true;
  };
}
export function bay(scene, stacks, sea) {
  const boat = launch(scene),
    birds = gulls(scene),
    smoke = hearths(scene, stacks);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let time = 0;
  return (dt, level, night, cam, running) => {
    if (!still) time += dt;
    const a = time * 0.077 + 0.21;
    boat.position.set(
      29 * sin(a),
      -0.71 + 0.058 * sin(time * 1.54),
      26 - 7 * cos(a),
    );
    boat.rotation.set(
      0.022 * sin(time * 1.3),
      Math.atan2(29 * cos(a), 7 * sin(a)),
      0.053 * sin(time * 1.74),
      "YXZ",
    );
    sea.material.uniforms.cutter.value.set(
      boat.position.x,
      boat.position.z,
      sin(boat.rotation.y),
      cos(boat.rotation.y),
    );
    birds(time, level, night);
    smoke(time, still ? 0 : level, night, cam, running);
  };
}
