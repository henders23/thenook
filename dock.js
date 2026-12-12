import * as T from "three";
import { assemble } from "./life.js";
const { sin, cos, PI } = Math;
const amber = 0xf7ac46,
  steel = 0x48576a,
  dark = 0x202c3a,
  ice = 0x9eeeff;
function luminous(b) {
  const m = b.finish();
  m.material.dispose();
  m.material = new T.MeshBasicMaterial({ vertexColors: true });
  return m;
}

// The inspection hall uses the same renderer as the village. Build it only
// on first entry. The original glTF geometry is shared by both displays.
function hall(model) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(48, 1, 0.12, 180);
  scene.background = new T.Color(0x102133);
  scene.fog = new T.FogExp2(0x183448, 0.014);
  const ship = model.clone();
  ship.visible = true;
  ship.position.set(0, 0, 0);
  ship.scale.setScalar(3.75);
  scene.add(ship);
  scene.add(new T.HemisphereLight(0xd2ecff, 0x647993, 1.48));
  for (const [x, y, z, c, power] of [
    [6, 8, 5, 0xffdbab, 2.25],
    [-4, 3, -6, 0x69cbff, 3.6],
  ]) {
    const light = new T.DirectionalLight(c, power);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const structure = assemble(scene),
    lit = assemble(scene),
    { plank, drum } = structure;
  plank(0, -9.22, 0, 124, 0.42, 124, dark);
  for (let j = -12; j <= 12; j++) {
    plank(j * 4, -8.985, 0, 0.047, 0.02, 99, steel);
    plank(0, -8.985, j * 4, 99, 0.02, 0.055, steel);
  }
  for (const side of [-1, 1]) {
    for (const z of [6, 7.4, 18]) {
      plank(0, -8.94, side * z, 90, 0.09, 0.16, amber);
      for (let i = -8; i <= 8; i++)
        lit.plank(i * 5, -8.86, side * z, 2.45, 0.035, 0.096, ice);
    }
    // Outboard galleries and a high row of clerestory lights
    for (let i = -6; i <= 6; i++) {
      const x = i * 8,
        z = side * 44;
      plank(x, 7, z, 7.95, 32, 0.58, dark);
      plank(x - 3.9, 7, z - side * 0.62, 0.53, 32, 1.22, steel);
      for (let y of [-4, 4, 12]) {
        plank(x, y, z - side * 1.4, 8, 0.53, 2.8, steel);
        lit.plank(
          x,
          y + 0.88,
          z - side * 0.42,
          5.8,
          0.23,
          0.16,
          y === 4 ? amber : ice,
        );
        for (let j = 0; j < 6; j++)
          lit.plank(
            x - 2.9 + j * 1.13,
            y + 3,
            z - side * 0.44,
            0.86,
            2.51,
            0.18,
            0x577689,
          );
      }
      plank(x, 18, 0, 1.4, 1.3, 90, steel);
      lit.plank(x, 17.27, side * 11, 0.61, 0.12, 18, ice);
    }
    plank(side * 54, 7, 0, 1, 32, 100, dark);
    for (let j = -7; j <= 7; j++) {
      plank(side * 53, 7, j * 6, 1.2, 30, 0.56, steel);
      for (let y of [-5, 3, 11])
        lit.plank(side * 52.3, y, j * 6, 0.27, 0.19, 4.7, amber);
    }
    // Service catwalks, safety rails and access ladders
    const z = side * 7.7;
    plank(0, -4.65, z, 37, 0.49, 2.25, steel);
    for (let k of [-1, 1]) {
      for (let y of [-4, -3.44]) plank(0, y, z + k, 37, 0.065, 0.07, amber);
      for (let j = -9; j <= 9; j++)
        plank(j * 2, -3.94, z + k, 0.055, 1.07, 0.055, amber);
    }
    for (let i = -4; i <= 4; i++) {
      plank(i * 4, -6.97, z, 0.43, 4.3, 1.62, dark);
      lit.plank(i * 4, -4.62, z + side * 1.14, 2.38, 0.097, 0.055, ice);
      plank(i * 4, -6.89, z, 5.5, 0.22, 0.34, steel, 0.8);
    }
    for (const x of [-11, 8]) {
      for (const dx of [-0.4, 0.4])
        plank(x + dx, -6.7, z + 1.35, 0.073, 4.62, 0.083, amber);
      for (let i = 0; i < 13; i++)
        plank(x, -8.71 + i * 0.34, z + 1.35, 0.84, 0.059, 0.07, steel);
    }
    // Overhead hoists pass through the cradles, clear of the bridge.
    for (const x of [-8.1, 6.9]) {
      const spread = x < 0 ? 5.9 : 3.55;
      drum(x, 6.95, side * spread, 0.076, 19.8, 0.076, steel);
      plank(x, 12.88, side * spread, 1.26, 1.43, 1.12, amber);
      plank(x, -2.99, (side * spread) / 2, 0.72, 0.42, spread + 0.63, steel);
      plank(x, -2.64, side * spread, 0.66, 1.02, 0.55, amber);
      lit.plank(x, -2.29, side * spread, 0.71, 0.116, 0.6, ice);
    }
    // Work lights along the dorsal spine and layered hull plates
    for (let j = 0; j < 15; j++) {
      const x = -11.475 + j * 1.639,
        z = side * (Math.min(0.841, 0.75 - (0.085 * x) / 3.75) + 0.09) * 3.75;
      for (let k = -1; k <= 1; k++)
        lit.plank(
          x + k * 0.437,
          0.046,
          z,
          0.26,
          0.132,
          0.052,
          j % 5 ? ice : amber,
        );
      plank(
        x,
        0.8 - 0.038 * x,
        z - side * 0.04,
        1.32,
        0.05,
        0.084,
        steel,
        0.04,
      );
    }
  }
  // A maintenance crew gives a human reference for scale.
  for (const [x, z] of [
    [-5, 7.7],
    [-3.9, 7.85],
    [8, -7.8],
    [13, 7.6],
  ]) {
    for (const s of [-1, 1]) {
      plank(x + s * 0.119, -4, z, 0.177, 0.85, 0.222, dark);
      plank(x + s * 0.25, -3.22, z, 0.145, 0.59, 0.18, amber, s * 0.14);
    }
    plank(x, -3.28, z, 0.411, 0.65, 0.27, amber);
    plank(x, -3.36, z, 0.42, 0.07, 0.28, 0xfff8bb);
    structure.oval(x, -2.84, z, 0.302, 0.37, 0.301, dark);
    drum(x, -2.714, z, 0.369, 0.13, 0.359, amber);
  }
  // Individually lit bridge panes, antenna marker lights and ventilation grilles
  for (const side of [-1, 1]) {
    for (let deck = 0; deck < 4; deck++) {
      const y = 2.33 + 0.675 * deck,
        w = 4.46 - 0.7875 * deck,
        z = (1.614 - 0.260625 * deck) * side;
      for (let x = -w + 0.25; x < w - 0.12; x += 0.32) {
        lit.plank(
          x - 4.2,
          y,
          z,
          0.234,
          0.105,
          0.037,
          cos(x * 16) > 0.4 ? 0xffdd97 : ice,
        );
        plank(x - 4.2, y - 0.24, z, 0.29, 0.184, 0.069, steel);
      }
      for (let j = -3; j <= 3; j++)
        lit.plank(
          -4.2 + w * side,
          y,
          j * Math.abs(z) * 0.267,
          0.083,
          0.099,
          Math.abs(z) * 0.21,
          ice,
        );
      plank(-4.2, y + 0.147, z, w * 2, 0.052, 0.123, dark);
    }
    for (let i = 0; i < 7; i++) {
      const x = -11.74 + i * 0.994;
      for (let j = 0; j < 6; j++)
        plank(x, 0.5 - j * 0.2, side * 5.327, 0.51, 0.065, 0.075, steel);
    }
  }
  for (let j = 0; j < 4; j++)
    lit.drum(
      (-1.79 + j * 0.31) * 3.75,
      (1.72 - j * 0.147) * 3.75,
      0,
      0.16,
      0.115,
      0.16,
      0xff4e26,
    );
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const z = side * (1.057 - i * 0.425) * 3.75;
      drum(-15.04, 0, z, 1.404, 0.09, 1.404, dark, PI / 2);
      for (let j = 0; j < 12; j++) {
        const a = (j * PI) / 6;
        lit.plank(
          -15.097,
          0.611 * cos(a),
          z + 0.611 * sin(a),
          0.06,
          0.066,
          0.21,
          0x46778c,
          0,
          a,
        );
      }
    }
  structure.finish();
  luminous(lit);
  const jets = assemble(scene);
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const z = s * (1.057 - i * 0.425) * 3.75;
      jets.drum(-15.108, 0, z, 1.078, 0.053, 1.078, 0x00bbee, PI / 2);
      jets.drum(-15.15, 0, z, 0.76, 0.054, 0.76, 0xc3ffff, PI / 2);
    }
  const glow = luminous(jets);
  const wash = new T.PointLight(0x45caff, 0, 19);
  wash.position.set(-16.7, 0.4, 0);
  scene.add(wash);
  return { scene, camera, glow, wash };
}

export function dryDock(model, game) {
  const panel = document.getElementById("dock");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const views = [
    [
      "Overview",
      0,
      0,
      -0.62,
      0.235,
      41,
      "A 30-metre display ship for Broadside. Drag to orbit or choose a closer view.",
    ],
    [
      "Bridge",
      -4.2,
      3.25,
      0.63,
      0.28,
      13,
      "From the command deck, you’ll lead a fleet across 33 star systems.",
    ],
    [
      "Hull",
      2.5,
      0.24,
      0.28,
      0.16,
      14,
      "Watch the rows of lit ports. In the game, each side has its own shield facing.",
    ],
    [
      "Engines",
      -14.7,
      0,
      -1.98,
      0.19,
      13,
      "Try the engine switch to light the stern and the maintenance bay.",
    ],
  ];
  let world,
    selected = 0,
    drag = null,
    power = false,
    time = 0;
  let yaw, pitch, distance, cx, cy;
  const controls = panel.querySelector(".angles");
  const link = panel.querySelector("a");
  link.href = game.url;
  const switcher = document.getElementById("power");
  function toggle(on) {
    power = on;
    switcher.setAttribute("aria-pressed", String(on));
    switcher.textContent = on ? "Power down" : "Power up";
  }
  function select(i) {
    selected = i;
    const [name, x, y, a, b, d, text] = views[i];
    yaw = a;
    pitch = b;
    distance = d;
    cx = x;
    cy = y;
    panel.querySelector("p").textContent = text;
    for (const button of controls.children)
      button.setAttribute("aria-pressed", String(button.textContent === name));
  }
  views.forEach(([name], i) => {
    const button = document.createElement("button");
    button.textContent = name;
    button.onclick = () => select(i);
    controls.append(button);
  });
  switcher.onclick = () => {
    if (selected !== 3) select(3);
    toggle(!power);
  };
  panel.querySelector("#leaveDock").onclick = () => panel.close();
  panel.onclose = () => {
    drag = null;
  };
  panel.onpointerdown = (e) => {
    if (e.target.closest("a,button")) return;
    panel.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, yaw, pitch];
  };
  panel.onpointermove = (e) => {
    if (!drag) return;
    yaw = drag[2] - (e.clientX - drag[0]) * 0.008;
    pitch = T.MathUtils.clamp(
      drag[3] + (e.clientY - drag[1]) * 0.006,
      -0.18,
      0.39,
    );
  };
  panel.onlostpointercapture = () => (drag = null);
  panel.onkeydown = (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      yaw += e.key === "ArrowRight" ? 0.14 : -0.14;
      e.preventDefault();
    }
  };
  return {
    get active() {
      return panel.open;
    },
    open() {
      world ??= hall(model());
      select(0);
      toggle(false);
      panel.showModal();
    },
    render(renderer, dt) {
      const { camera, scene, glow, wash } = world;
      time += dt;
      glow.visible = power;
      wash.intensity = power ? 70 + (still ? 0 : 6 * sin(time * 6)) : 0;
      camera.aspect = innerWidth / innerHeight;
      // A wider lens for narrow screens keeps the camera inside the hall.
      camera.fov =
        (2 * Math.atan(0.43 / Math.min(1.38, camera.aspect)) * 180) / PI;
      // Stay outside the hull when looking in from a close inspection point.
      if (selected === 3) yaw = T.MathUtils.clamp(yaw, -2.96, -0.18);
      if (selected === 2) yaw = T.MathUtils.clamp(yaw, -1.16, 1.16);
      const r = distance * cos(pitch);
      camera.position.set(
        cx + r * sin(yaw),
        cy + distance * sin(pitch),
        r * cos(yaw),
      );
      camera.lookAt(cx, cy, 0);
      camera.updateProjectionMatrix();
      camera.projectionMatrix.elements[9] = -0.065;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      renderer.render(scene, camera);
    },
  };
}
