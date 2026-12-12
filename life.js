import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Merge rigid parts, keeping the animated joints separate.
export function assemble(parent) {
  const parts = [];
  function add(geometry, x, y, z, w, h, d, col, rz = 0, rx = 0, ry = 0) {
    geometry.scale(w, h, d);
    geometry.rotateZ(rz);
    geometry.rotateX(rx);
    geometry.rotateY(ry);
    geometry.translate(x, y, z);
    const count = geometry.attributes.position.count;
    const c = new T.Color(col),
      rgb = new Float32Array(count * 3);
    for (let j = 0; j < count; j++) c.toArray(rgb, j * 3);
    geometry.setAttribute("color", new T.BufferAttribute(rgb, 3));
    parts.push(geometry);
  }
  return {
    add,
    oval: (...a) => add(new T.SphereGeometry(0.5, 8, 5), ...a),
    drum: (...a) => add(new T.CylinderGeometry(0.5, 0.5, 1, 12), ...a),
    ball: (...a) => add(new T.SphereGeometry(0.5, 12, 10), ...a),
    plank: (...a) => add(new T.BoxGeometry(), ...a),
    finish() {
      const m = new T.Mesh(
        mergeGeometries(parts),
        new T.MeshStandardMaterial({ vertexColors: true }),
      );
      parent.add(m);
      parts.forEach((g) => g.dispose());
      return m;
    },
  };
}
// Curve continuous boards along the keel, including the sheer at both ends.
export function hull(builder, color) {
  const width = (t) => 0.82 - 0.65 * t * t;
  function board(side, y, w, h, c) {
    const geo = new T.BoxGeometry(1, 1, 1, 1, 1, 14),
      p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = 2 * p.getZ(i),
        v = y + h * p.getY(i);
      p.setXYZ(
        i,
        side
          ? side * (width(t) + v * 0.2) + w * p.getX(i)
          : 2 * width(t) * p.getX(i),
        v + 0.15 * t * t,
        2.45 * t,
      );
    }
    geo.computeVertexNormals();
    builder.add(geo, 0, 0, 0, 1, 1, 1, c);
  }
  board(0, -0.085, 1, 0.16, 0x805136);
  for (const side of [-1, 1]) {
    board(side, 0.14, 0.09, 0.54, color);
    board(side, 0.41, 0.14, 0.07, 0xffdfa9);
    builder.plank(0, 0.29, side * 2.44, 0.48, 0.56, 0.075, color);
  }
}
function boat(scene, x, z, angle, color) {
  const builder = assemble(scene),
    { plank, finish } = builder;
  hull(builder, color);
  for (const t of [-0.54, 0, 0.54])
    plank(0, 0.29, t * 2.45, 1.68 - 1.3 * t * t, 0.08, 0.35, 0x9b5b31);
  plank(0.21, 0.5, 0.08, 0.06, 0.06, 3.35, 0xba733b);
  plank(0.21, 0.5, 1.78, 0.19, 0.068, 0.64, 0xc58942);
  const m = finish();
  m.position.set(x, -0.67, z);
  m.rotation.y = angle;
  return m;
}
export function harbour(scene) {
  const boats = [
    boat(scene, 3.24, 4.75, 0.06, 0x157a76),
    boat(scene, -4.25, 5, -0.2, 0x9d4934),
    boat(scene, 19, -15, 0.5, 0x285369),
  ];
  const dog = new T.Group();
  scene.add(dog);
  const { ball, finish } = assemble(dog),
    tan = 0xc67434,
    white = 0xffefcd,
    dark = 0x2c2119;
  ball(0, 0.43, 0, 0.39, 0.45, 0.84, tan);
  ball(0, 0.51, 0.29, 0.41, 0.49, 0.32, white);
  ball(0, 0.73, 0.39, 0.46, 0.45, 0.44, tan);
  ball(0, 0.68, 0.58, 0.28, 0.19, 0.24, white);
  ball(0, 0.72, 0.689, 0.125, 0.076, 0.074, dark);
  ball(0, 0.568, 0.363, 0.421, 0.09, 0.395, 0x22767b);
  for (let s of [-1, 1]) {
    ball(s * 0.205, 0.693, 0.354, 0.13, 0.34, 0.21, 0x7d3c1d, s * 0.2);
    ball(s * 0.095, 0.79, 0.585, 0.054, 0.063, 0.058, dark);
  }
  finish();
  const feet = [];
  for (let s of [-1, 1])
    for (let k of [-1, 1]) {
      let leg = assemble(dog);
      leg.ball(0, -0.158, 0, 0.125, 0.368, 0.14, tan);
      leg.ball(0, -0.32, 0.035, 0.14, 0.111, 0.182, white);
      const m = leg.finish();
      m.position.set(s * 0.119, 0.375, k * 0.24);
      feet.push([m, s * k]);
    }
  let tail = assemble(dog);
  tail.ball(0, 0.128, -0.15, 0.105, 0.11, 0.5, tan, 0, 0.7);
  tail.ball(0, 0.281, -0.335, 0.11, 0.12, 0.164, white, 0, 0.7);
  const tip = tail.finish();
  tip.position.set(0, 0.47, -0.31);
  const shade = new T.Mesh(
    new T.CircleGeometry(0.47, 20),
    new T.MeshBasicMaterial({
      color: 0x3c1809,
      transparent: true,
      opacity: 0.24,
    }),
  );
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = 0.009;
  shade.scale.x = 0.57;
  dog.add(shade);
  let time = 0,
    pat = 0;
  const interaction = {
    x: 0,
    z: 0,
    r: 1.8,
    label: "Pet Pip",
    run() {
      pat = 2.5;
    },
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return {
    interaction,
    update(dt, position) {
      time += dt;
      boats.forEach((boat, i) => {
        if (!reduced) {
          boat.position.y = -0.67 + 0.04 * Math.sin(time + i);
          boat.rotation.z = 0.046 * Math.sin(time * 1.6 + i);
        }
      });
      pat = Math.max(0, pat - dt);
      let near =
        Math.hypot(position.x - dog.position.x, position.z - dog.position.z) <
        1.95;
      if (!near && !pat && !reduced)
        dog.userData.t = (dog.userData.t || 0) + dt * 0.245;
      let t = (dog.userData.t || 0) + 1.87;
      interaction.x = dog.position.x = 4.45 * Math.sin(t);
      interaction.z = dog.position.z = -2.02 + 0.55 * Math.cos(t);
      dog.rotation.y = near
        ? Math.atan2(position.x - dog.position.x, position.z - dog.position.z)
        : Math.atan2(4.45 * Math.cos(t), -0.55 * Math.sin(t));
      for (let [m, s] of feet)
        m.rotation.x = near || pat || reduced ? 0 : Math.sin(t * 34) * s * 0.39;
      tip.rotation.y = reduced
        ? 0
        : Math.sin(time * (pat ? 18 : 6)) * (pat ? 1.1 : 0.54);
      interaction.label = pat ? "Pip wags his tail" : "Pet Pip";
    },
  };
}

// Filtered surf and hearth noise. Audio starts only after an explicit gesture.
export function ambience(button) {
  let context, surf, fire, pan;
  function source(freq) {
    const buffer = context.createBuffer(
      1,
      context.sampleRate * 4,
      context.sampleRate,
    );
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const node = context.createBufferSource(),
      filter = context.createBiquadFilter(),
      gain = context.createGain();
    node.loop = true;
    node.buffer = buffer;
    filter.frequency.value = freq;
    gain.gain.value = 0;
    node.connect(filter).connect(gain);
    node.start();
    return gain;
  }
  button.onclick = async () => {
    if (!context) {
      context = new AudioContext();
      surf = source(790);
      fire = source(330);
      pan = context.createStereoPanner();
      surf.connect(pan).connect(context.destination);
      fire.connect(context.destination);
      await context.resume();
    } else if (context.state === "running") await context.suspend();
    else await context.resume();
    button.setAttribute("aria-pressed", context.state === "running");
    button.textContent = context.state === "running" ? "♫" : "♩";
  };
  return (p, yaw) => {
    if (context?.state !== "running") return;
    let t = context.currentTime;
    let shore = Math.min(
      Math.max(0, -p.z),
      Math.abs(p.z + 47),
      Math.abs(p.x - 20),
    );
    surf.gain.gain.setTargetAtTime(
      (0.19 + 0.06 * Math.sin(t * 1.18) + 0.023 * Math.sin(2.6 * t)) /
        (1 + 0.24 * shore),
      t,
      0.15,
    );
    pan.pan.setTargetAtTime(-Math.sin(yaw) * 0.57, t, 0.25);
    fire.gain.setTargetAtTime(
      0.5 * Math.max(0, 1 - Math.hypot(p.x - 28, p.z + 26) / 6),
      t,
      0.11,
    );
  };
}
