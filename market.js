import * as T from "three";
import { assemble } from "./life.js";
const { sin, cos, PI } = Math;
const claret = 0x982f34,
  linen = 0xffe7bb,
  brass = 0xe9af52,
  navy = 0x203742,
  wood = 0x83462b;
function bookCart(scene) {
  const { plank, drum, finish } = assemble(scene);
  plank(0, 0.57, 0, 1.94, 0.56, 0.79, 0x285958);
  plank(0, 0.87, 0, 2.03, 0.08, 0.9, wood);
  for (const side of [-1, 1]) {
    plank(0.89 * side, 1.44, 0, 0.057, 1.72, 0.057, wood);
    plank(0.84 * side, 0.18, -0.32, 0.08, 0.36, 0.08, wood);
    const x = 0.76 * side;
    drum(x, 0.28, 0.42, 0.55, 0.088, 0.55, navy, 0, PI / 2);
    drum(x, 0.28, 0.47, 0.47, 0.04, 0.47, wood, 0, PI / 2);
    for (let i = 0; i < 5; i++)
      plank(x, 0.28, 0.498, 0.48, 0.025, 0.019, brass, (i * PI) / 5);
    drum(x, 0.28, 0.511, 0.128, 0.05, 0.128, brass, 0, PI / 2);
  }
  for (let i = -5; i <= 5; i++) {
    const c = i % 2 ? claret : linen;
    for (const s of [-1, 1])
      plank(i * 0.207, 2.18, 0.32 * s, 0.209, 0.05, 0.71, c, 0, s * 0.42);
    plank(i * 0.207, 1.98, 0.64, 0.207, 0.17, 0.042, c);
    drum(i * 0.207, 1.9, 0.64, 0.21, 0.042, 0.21, c, 0, PI / 2);
  }
  for (let j = 0; j < 2; j++) {
    const y = 0.93 + 0.23 * j,
      z = 0.25 - 0.4 * j;
    plank(0, y, z, 1.88, 0.09, 0.23, wood);
    for (let i = 0; i < 22; i++) {
      const x = (i - 10.5) * 0.079,
        h = 0.19 + 0.12 * (0.5 + 0.5 * sin(53 * i + j));
      plank(
        x,
        y + h / 2,
        z,
        0.073,
        h,
        0.18,
        [claret, navy, 0xb57539, 0x207975, 0x563648][(i + 3 * j) % 5],
      );
      plank(x, y + 0.12, z + 0.091, 0.064, 0.012, 0.009, brass);
    }
  }
  const cart = finish();
  cart.position.set(-5.25, 0, -0.78);
  return cart;
}
function bookseller(scene) {
  const person = new T.Group();
  scene.add(person);
  const { oval, plank, drum, finish } = assemble(person),
    skin = 0xae6545,
    hair = 0x352222;
  oval(0, 1.05, 0, 0.45, 0.64, 0.33, 0x276764);
  oval(0, 1.27, 0, 0.49, 0.22, 0.27, 0x276764);
  drum(0, 0.94, 0, 0.413, 0.067, 0.323, wood);
  plank(0, 0.94, 0.17, 0.093, 0.057, 0.014, brass);
  drum(0, 1.37, 0, 0.132, 0.18, 0.135, skin);
  oval(0, 1.53, 0, 0.31, 0.4, 0.32, skin);
  oval(0, 1.56, -0.052, 0.347, 0.4, 0.3, hair);
  oval(0, 1.53, -0.206, 0.23, 0.2, 0.21, hair);
  oval(0, 1.51, 0.159, 0.048, 0.054, 0.052, skin);
  oval(0, 1.456, 0.14, 0.068, 0.014, 0.018, 0x722e2b);
  drum(0, 1.675, 0, 0.59, 0.042, 0.54, brass);
  drum(0, 1.737, 0, 0.335, 0.134, 0.34, brass);
  drum(0, 1.714, 0, 0.345, 0.048, 0.35, claret);
  oval(0, 1.342, 0, 0.36, 0.116, 0.356, claret);
  plank(0.104, 1.215, 0.169, 0.088, 0.237, 0.04, claret, 0.2);
  for (const s of [-1, 1]) {
    oval(0.061 * s, 1.548, 0.148, 0.029, 0.026, 0.018, 0x211917);
    oval(0.143 * s, 1.477, 0.015, 0.039, 0.066, 0.042, brass);
    oval(0.247 * s, 1.12, 0, 0.133, 0.42, 0.16, 0x276764, s * 0.18);
    oval(0.262 * s, 0.88, 0.026, 0.103, 0.27, 0.11, skin);
    oval(0.26 * s, 0.763, 0.05, 0.103, 0.128, 0.095, skin);
  }
  plank(-0.26, 0.75, 0.062, 0.07, 0.29, 0.231, claret);
  plank(-0.26, 0.75, 0.073, 0.057, 0.27, 0.227, linen);
  const body = finish();
  const legs = [-1, 1].map((s) => {
    const b = assemble(person);
    b.oval(0, -0.237, 0, 0.19, 0.576, 0.229, navy);
    b.oval(0, -0.585, 0, 0.139, 0.518, 0.168, navy);
    b.oval(0, -0.792, 0.035, 0.16, 0.142, 0.284, wood);
    const leg = b.finish();
    leg.position.set(0.108 * s, 0.86, 0);
    return leg;
  });
  return { person, legs, body };
}
export function market({ scene, block, zone, sign, visibility, show, items }) {
  const cart = bookCart(scene);
  visibility.prop(cart, 28);
  block(-5.25, -0.78, 2, 0.96);
  sign(-5.25, 0.65, -0.364, "Mara’s Picks", 1.26);
  sign(-5.25, 0.65, -1.19, "Mara’s Picks", 1.26, PI);
  const { person, legs, body } = bookseller(scene);
  const shelves = [
    ["I’d like to learn something", [10, 11, 2, 8, 4, 12, 7, 9, 1, 3, 0]],
    ["Take me on an adventure", [15, 13, 16, 20, 21, 14, 17, 18, 19]],
    ["We’re playing together", [24, 22, 23, 25]],
    ["I feel like making something", [30, 28, 5, 29, 6]],
  ];
  function ask() {
    show(
      "Mara’s picks",
      "<p>“I bring a few favourites down to the quay each morning. What are you in the mood for?”</p>" +
        shelves
          .map(
            ([title], i) =>
              '<button data-shelf="' + i + '">' + title + "</button>",
          )
          .join(""),
    );
    document
      .querySelectorAll("[data-shelf]")
      .forEach((b) => (b.onclick = () => offer(+b.dataset.shelf)));
  }
  function offer(i) {
    const [, ids] = shelves[i],
      id = ids.shift();
    ids.push(id);
    const a = items[id];
    show(
      a.title,
      "<small>Mara’s picks · " +
        a.tag +
        "</small><p>" +
        a.desc +
        '</p><a target="_blank" rel="noopener" href="' +
        a.url +
        '">Open ' +
        a.title +
        ' ↗</a><button id="nextPick">Another suggestion</button><button id="shelves">Change the mood</button>',
    );
    document.getElementById("nextPick").onclick = () => offer(i);
    document.getElementById("shelves").onclick = ask;
  }
  zone(-5.25, -0.78, "Browse Mara’s picks", ask, 1.95);
  const interaction = {
    x: -3.59,
    z: -0.81,
    label: "Ask Mara for a recommendation",
    r: 1.85,
    run: ask,
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let time = 0,
    step = 0;
  return {
    interaction,
    update(dt, p) {
      const near = Math.hypot(p.x - interaction.x, p.z - interaction.z) < 2.25;
      if (!near && !still) time = (time + dt) % 22;
      const outward = time < 11,
        phase = time % 11;
      const u = Math.min(1, Math.max(0, (phase - 6) / 5));
      const v = 0.5 - 0.5 * cos(PI * u),
        t = outward ? v : 1 - v;
      const x = -3.59 + 2.22 * t,
        z = -0.81 + 0.21 * t;
      const walking = near ? 0 : sin(PI * u);
      interaction.x = x;
      interaction.z = z;
      person.position.set(x, 0.008, z);
      const dir = near
        ? Math.atan2(p.x - x, p.z - z)
        : walking > 0.06
          ? outward
            ? 1.477
            : -1.665
          : 0.38;
      person.rotation.y +=
        Math.atan2(sin(dir - person.rotation.y), cos(dir - person.rotation.y)) *
        (1 - Math.exp(-8 * dt));
      step += dt * walking * 4.3;
      body.position.y = 0.028 * walking * Math.abs(cos(step));
      legs[0].rotation.x = walking * 0.32 * sin(step);
      legs[1].rotation.x = -legs[0].rotation.x;
      person.visible = p.distanceToSquared(person.position) < 32 ** 2;
    },
  };
}
