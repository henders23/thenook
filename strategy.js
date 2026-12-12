import * as T from "three";
import { assemble } from "./life.js";

const sites = [
  [
    -1.26,
    -0.48,
    21,
    "Castle",
    "Lead the Royal Lions across a kingdom of 32 territories.",
  ],
  [
    1.17,
    0.66,
    20,
    "Regiments",
    "Choose a faction and try a tabletop battle or a longer campaign.",
  ],
  [
    1.5,
    -1.16,
    26,
    "Frontier",
    "Preview · Lead a mercenary company between seven towns, with every decision carrying into the next encounter.",
  ],
];
function realm() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(45, 1, 0.06, 50);
  scene.background = new T.Color(0x241b1a);
  scene.fog = new T.FogExp2(0x211922, 0.077);
  const b = assemble(scene),
    { plank, drum, oval } = b;
  const gold = 0xe5af56,
    wood = 0x62331c,
    stone = 0xffdda3,
    red = 0xbb3040,
    blue = 0x235b97;
  let seed = 174;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cone = (x, y, z, d, h, c) =>
    b.add(new T.ConeGeometry(0.5, 1, 7), x, y, z, d, h, d, c);
  // A turned oak table with brass edging and a shallow enamel sea.
  plank(0, -0.275, 0, 6.84, 0.5, 4.92, wood);
  plank(0, -0.151, 0, 6.89, 0.045, 4.97, gold);
  plank(0, -0.008, 0, 6.5, 0.042, 4.55, 0x216674);
  for (const s of [-1, 1]) {
    plank(0, 0.024, s * 2.287, 6.59, 0.061, 0.044, gold);
    plank(s * 3.266, 0.024, 0, 0.045, 0.061, 4.63, gold);
    for (let j = -15; j <= 15; j++)
      plank(
        0.205 * j,
        0.025,
        s * 2.368,
        0.017,
        0.021,
        j % 5 ? 0.06 : 0.129,
        gold,
      );
    for (let j = -11; j <= 11; j++) {
      plank(j * 1.04, 1, s * 9.7, 1.01, 8, 0.3, 0x655446);
      plank(s * 9.64, 1, j * 0.91, 0.3, 8, 0.88, 0x655446);
    }
    for (let j = -5; j <= 5; j++)
      plank(j * 2.05, 1, s * 9.42, 0.25, 8, 0.39, wood);
    for (let j = -4; j <= 4; j++) {
      const x = j * 2.05 + 1;
      plank(x, 1.89, s * 9.21, 1.23, 3.21, 0.08, j % 2 ? red : blue);
      plank(x, 1.99, s * 9.144, 0.61, 0.61, 0.03, gold, Math.PI / 4);
      for (const d of [-1, 1])
        plank(x + d * 0.534, 1.89, s * 9.144, 0.036, 3.19, 0.041, gold);
    }
    for (const z of [-2, 2]) {
      const x = s * 3.12;
      drum(x, -1.15, z, 0.45, 1.84, 0.45, wood);
      drum(x, 0.079, z, 0.25, 0.116, 0.25, gold);
      drum(x, 0.315, z, 0.127, 0.41, 0.127, stone);
      const flame = new T.Mesh(
        new T.SphereGeometry(0.061, 8, 5),
        new T.MeshBasicMaterial({ color: 0xffdf84 }),
      );
      flame.scale.y = 1.9;
      flame.position.set(x, 0.612, z);
      scene.add(flame);
      const light = new T.PointLight(0xffa23e, 3.2, 4);
      light.position.set(x, 0.76, z);
      scene.add(light);
    }
  }
  // Hex relief, a meandering channel, pine woods and a snow line.
  for (let j = -10; j <= 10; j++)
    for (let k = -13; k <= 13; k++) {
      const x = k * 0.226 + (j % 2) * 0.113,
        z = 0.196 * j;
      const river = Math.sin(z * 2.71) * 0.317;
      if (
        Math.abs(x - river) < 0.142 ||
        Math.hypot(x / 3.19, z / 2.22) > 1.04 - rand() * 0.11
      )
        continue;
      const near = sites.some(([a, c]) => Math.hypot(x - a, z - c) < 0.72);
      const high = near
        ? 0
        : Math.max(0, Math.sin(x * 2.47 + z) * 0.4 - z * 0.27 - 0.13);
      const h = near ? 0.129 : 0.1 + rand() * 0.064 + high;
      b.add(
        new T.CylinderGeometry(0.133, 0.134, 1, 6),
        x,
        h / 2,
        z,
        1,
        h,
        1,
        high > 0.35 ? 0x897e68 : rand() > 0.55 ? 0x7f9e49 : 0x9fa957,
      );
      if (high > 0.31) {
        cone(x, h + 0.126, z, 0.266, 0.37, 0x8d806b);
        cone(x, h + 0.267, z, 0.114, 0.151, 0xfff5d5);
      } else if (!near && rand() < 0.38 && Math.abs(z) > 0.19)
        cone(x, h + 0.115, z, 0.172, 0.339, 0x24543b);
    }
  for (let j = -5; j <= 5; j++)
    plank(j * 0.099, 0.184, 0, 0.09, 0.06, 0.31, wood);
  for (const z of [-0.14, 0.14]) plank(0, 0.261, z, 1.1, 0.038, 0.037, gold);
  function banner(x, y, z, c) {
    drum(x, y + 0.243, z, 0.023, 0.551, 0.023, wood);
    plank(x + 0.152, y + 0.386, z, 0.302, 0.172, 0.021, c);
    plank(x + 0.112, y + 0.386, z, 0.071, 0.071, 0.032, gold, 0.785);
  }
  for (const [x, z, id] of sites) {
    if (id === 20) {
      for (let side of [-1, 1]) {
        for (let i = -2; i <= 2; i++)
          for (let j = 0; j < 3; j++) {
            const u = x + side * (0.23 + j * 0.167),
              v = z + i * 0.181;
            drum(u, 0.188, v, 0.136, 0.085, 0.136, wood);
            drum(u, 0.309, v, 0.099, 0.174, 0.099, side < 0 ? blue : red);
            oval(u, 0.425, v, 0.109, 0.111, 0.109, gold);
          }
        banner(x + side * 0.56, 0.402, z, side < 0 ? blue : red);
      }
      continue;
    }
    const big = id === 21,
      c = big ? blue : red;
    plank(x, 0.327, z, 0.836, 0.416, 0.653, stone);
    plank(x, 0.295, z + 0.336, 0.164, 0.306, 0.04, wood);
    for (let a of [-1, 1])
      for (let d of [-1, 1]) {
        const u = x + a * 0.399,
          v = z + d * 0.299;
        drum(u, 0.421, v, 0.231, 0.611, 0.231, stone);
        drum(u, 0.704, v, 0.257, 0.084, 0.257, gold);
        cone(u, 0.904, v, 0.288, 0.319, c);
        plank(u, 0.551, v + 0.115, 0.042, 0.113, 0.022, wood);
      }
    const h = big ? 1.046 : 0.74;
    plank(x, h / 2, z, 0.433, h, 0.382, stone);
    for (let i = -1; i <= 1; i++)
      plank(x + i * 0.118, h - 0.121, z + 0.195, 0.05, 0.11, 0.017, wood);
    cone(x, h + 0.209, z, 0.632, 0.455, c);
    banner(x, h + 0.4, z, c);
  }
  b.finish();
  scene.add(new T.HemisphereLight(0xffe3b3, 0xb48970, 1.73));
  const sun = new T.DirectionalLight(0xffedcf, 2.15);
  sun.position.set(3, 6, 4);
  scene.add(sun);
  const army = assemble(scene);
  for (let i = -1; i <= 1; i++) {
    army.drum(i * 0.15, 0.06, 0, 0.12, 0.12, 0.12, blue);
    army.oval(i * 0.15, 0.16, 0, 0.105, 0.105, 0.105, gold);
  }
  army.plank(0, 0.32, 0, 0.019, 0.41, 0.019, wood);
  army.plank(0.12, 0.455, 0, 0.24, 0.14, 0.022, blue);
  const lions = army.finish();
  const flag = assemble(scene);
  flag.plank(1.652, 1.526, -1.16, 0.32, 0.19, 0.04, blue);
  const captured = flag.finish();
  return { scene, camera, lions, captured };
}

export function strategy(items) {
  const panel = document.getElementById("strategy");
  const angles = panel.querySelector(".angles"),
    link = panel.querySelector("a"),
    title = panel.querySelector("h2"),
    copy = panel.querySelector("p");
  let world,
    drag,
    index = -1,
    yaw,
    pitch;
  const march = document.getElementById("march"),
    still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let progress = 0,
    stage = 0,
    won = false;
  function step() {
    if (!still) march.disabled = true;
    if (stage >= 2) {
      select(0);
      return;
    }
    if (stage === 0) {
      stage = 1;
      pitch = 0.78;
      yaw = 0.06;
      copy.textContent =
        "The Royal Lions reach the bridge. Roll a die to take the frontier. You need 3 or more.";
      march.textContent = "Roll die";
    } else if (stage === 1) {
      const roll = 1 + Math.floor(Math.random() * 6);
      won = roll >= 3;
      stage = won ? 2 : 3;
      copy.textContent =
        "You rolled " +
        roll +
        (won
          ? ". The frontier flies your banner!"
          : ". The defenders hold. Your Lions return to the castle.");
      march.textContent = "Play again";
    }
    if (still) progress = stage === 1 ? 1 : won ? 2 : 0;
  }
  march.onclick = step;
  function select(n) {
    stage = progress = 0;
    won = false;
    march.hidden = n !== 0;
    march.disabled = false;
    march.textContent = "March to bridge";
    index = n;
    yaw = 0.06;
    pitch = n === -1 ? 0.74 : 0.4;
    const site = sites[n],
      item = site && items[site[2]];
    title.textContent = item?.title || "Strategy room";
    copy.textContent = site
      ? site[4]
      : "Choose a castle or a regiment. Drag to turn the table.";
    link.hidden = !item?.url;
    if (item?.url) {
      link.href = item.url;
      link.textContent = "Play " + item.title + " ↗";
    } else link.removeAttribute("href");
    Array.from(angles.children).forEach((b, i) =>
      b.setAttribute("aria-pressed", String(n === i - 1)),
    );
  }
  ["Kingdom", ...sites.map((s) => s[3])].forEach((text, i) => {
    const button = document.createElement("button");
    button.textContent = text;
    button.onclick = () => select(i - 1);
    angles.append(button);
  });
  panel.querySelector(".rail button").onclick = () => panel.close();
  panel.onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      yaw += e.key === "ArrowLeft" ? -0.14 : 0.14;
      e.preventDefault();
    }
  };
  panel.onpointerdown = (e) => {
    if (e.target.closest("button,a")) return;
    panel.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, yaw, pitch];
  };
  panel.onpointermove = (e) => {
    if (!drag) return;
    yaw = drag[2] - (e.clientX - drag[0]) * 0.009;
    pitch = T.MathUtils.clamp(
      drag[3] + (e.clientY - drag[1]) * 0.006,
      0.28,
      1.36,
    );
  };
  panel.onlostpointercapture = () => (drag = null);
  panel.onpointerup = (e) => {
    if (!drag || Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) > 6)
      return;
    const ray = new T.Raycaster();
    ray.setFromCamera(
      {
        x: (e.clientX / innerWidth) * 2 - 1,
        y: 1 - (e.clientY / innerHeight) * 2,
      },
      world.camera,
    );
    let closest = Infinity,
      hit = -1;
    sites.forEach(([x, z, id], i) => {
      const point = ray.ray.intersectSphere(
        new T.Sphere(new T.Vector3(x, id === 20 ? 0.33 : 0.706, z), 0.727),
        new T.Vector3(),
      );
      if (point && point.distanceTo(ray.ray.origin) < closest) {
        closest = point.distanceTo(ray.ray.origin);
        hit = i;
      }
    });
    if (hit >= 0) select(hit);
  };
  return {
    get active() {
      return panel.open;
    },
    open(start = -1) {
      world ??= realm();
      select(start);
      panel.showModal();
    },
    render(renderer, dt) {
      const moving = index === 0 && stage !== 0;
      world.lions.visible = index === 0;
      const target = stage === 1 ? 1 : won ? 2 : 0;
      progress +=
        Math.sign(target - progress) *
        Math.min(Math.abs(target - progress), dt * 1.15);
      const t = progress;
      world.lions.position.set(
        t < 1 ? -0.95 * (1 - t) : 1.48 * (t - 1),
        0.24 + 0.24 * Math.sin(Math.PI * t) ** 2,
        t < 1 ? 0.24 * (1 - t) : -0.61 * (t - 1),
      );
      world.captured.visible = won && progress >= 2;
      march.disabled = progress !== target;

      const { camera, scene } = world;
      const [x, z] = moving ? [0, 0] : sites[index] || [0, 0],
        y = index < 0 || moving ? 0.448 : index === 1 ? 0.37 : 0.92;
      camera.aspect = innerWidth / innerHeight;
      camera.fov =
        (2 * Math.atan(0.48 / Math.min(1.42, camera.aspect)) * 180) / Math.PI;
      const d = moving ? 6.9 : index < 0 ? 8.69 : 3.97;
      camera.position.set(
        x + d * Math.sin(yaw) * Math.cos(pitch),
        y + d * Math.sin(pitch),
        z + d * Math.cos(yaw) * Math.cos(pitch),
      );
      camera.lookAt(x, y, z);
      camera.updateProjectionMatrix();
      camera.projectionMatrix.elements[9] = -0.079;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      renderer.render(scene, camera);
    },
  };
}
