import * as T from "three";
import { assemble } from "./life.js";

const { sin, cos, PI } = Math,
  navy = 0x243448,
  cream = 0xffe9bd,
  leather = 0x633824,
  red = 0x9e3830,
  gold = 0xf5ab34;

// Local +Z faces forward. Batch rigid pieces together at each moving joint.
function makeResident(scene, role, coat, skin, hair, hat) {
  const root = new T.Group();
  scene.add(root);
  const seated = role === "reader",
    fishing = role === "angler",
    walking = !seated && !fishing;
  const torso = assemble(root),
    face = assemble(root),
    arms = [],
    legs = [];
  const hip = seated ? 0.68 : 0.84;
  torso.oval(0, hip + 0.23, 0, 0.45, 0.63, 0.33, coat);
  torso.oval(0, hip + 0.4, 0, 0.51, 0.24, 0.315, coat);
  torso.drum(0, hip + 0.08, 0, 0.42, 0.07, 0.33, leather);
  torso.plank(0, hip + 0.08, 0.17, 0.08, 0.05, 0.021, gold);
  torso.drum(0, hip + 0.52, 0, 0.15, 0.19, 0.15, skin);
  torso.oval(0, hip + 0.49, 0, 0.39, 0.115, 0.36, hat);
  for (let i = 0; i < 3; i++)
    torso.oval(0, hip + 0.19 + i * 0.092, 0.165, 0.032, 0.032, 0.021, cream);
  if (role === "post") {
    torso.plank(0, hip + 0.3, 0.178, 0.055, 0.57, 0.03, leather, -0.84);
    torso.plank(-0.224, hip + 0.011, 0.135, 0.23, 0.25, 0.144, leather);
    torso.plank(-0.224, hip + 0.06, 0.214, 0.24, 0.12, 0.019, 0xac6034);
    torso.plank(-0.224, hip + 0.025, 0.228, 0.04, 0.043, 0.015, gold);
  }
  face.oval(0, 0.147, 0, 0.32, 0.398, 0.331, skin);
  face.oval(0, 0.19, -0.05, 0.346, 0.385, 0.308, hair);
  face.oval(0, 0.129, 0.164, 0.051, 0.059, 0.05, skin);
  face.oval(0, 0.079, 0.152, 0.068, 0.014, 0.017, 0x702a24);
  if (fishing) {
    face.oval(0, 0.034, 0.062, 0.285, 0.192, 0.228, hair);
    face.oval(0, 0.097, 0.158, 0.14, 0.037, 0.034, hair);
    face.oval(0, 0.31, 0, 0.365, 0.235, 0.365, hat);
    face.drum(0, 0.257, 0, 0.384, 0.084, 0.38, hat);
  } else if (seated) {
    face.oval(0, 0.24, -0.182, 0.236, 0.227, 0.21, hair);
    face.oval(-0.067, 0.29, 0.084, 0.226, 0.114, 0.154, hair);
  } else {
    face.drum(0, 0.31, 0, 0.373, 0.122, 0.38, hat);
    face.drum(0, 0.262, 0, 0.38, 0.044, 0.389, navy);
    face.drum(
      0,
      0.248,
      0.073,
      role === "post" ? 0.37 : 0.535,
      0.025,
      0.469,
      hat,
    );
  }
  for (const side of [-1, 1]) {
    const x = side * 0.064;
    face.oval(x, 0.167, 0.153, 0.028, 0.032, 0.021, 0x241920);
    face.oval(x, 0.204, 0.147, 0.066, 0.014, 0.016, hair, side * 0.1);
    face.oval(side * 0.154, 0.133, 0, 0.044, 0.081, 0.05, skin);
    if (seated) {
      face.add(
        new T.TorusGeometry(0.051, 0.006, 4, 12),
        x,
        0.168,
        0.167,
        1,
        1,
        1,
        navy,
      );
      torso.oval(side * 0.103, hip - 0.009, 0.214, 0.19, 0.206, 0.57, navy);
      torso.oval(
        side * 0.112,
        0.373,
        0.467,
        0.145,
        0.582,
        0.165,
        navy,
        0,
        -0.125,
      );
      torso.oval(side * 0.112, 0.091, 0.553, 0.174, 0.155, 0.276, leather);
    } else {
      const limb = walking ? assemble(root) : torso,
        y = walking ? 0 : hip,
        offset = walking ? 0 : side * 0.115;
      limb.oval(offset, y - 0.225, 0, 0.194, 0.542, 0.207, navy);
      limb.oval(offset, y - 0.576, 0, 0.15, 0.477, 0.165, navy);
      limb.oval(offset, y - 0.763, 0.04, 0.168, 0.15, 0.285, leather);
      if (walking) {
        const leg = limb.finish();
        leg.position.set(side * 0.11, hip, 0);
        legs.push(leg);
      }
    }
    const arm = walking ? assemble(root) : torso,
      y = walking ? 0 : hip + 0.4,
      ax = walking ? 0 : side * 0.236;
    arm.oval(ax, y - 0.151, 0.03, 0.153, 0.41, 0.164, coat, 0, -0.22);
    if (walking) {
      arm.oval(0, -0.414, 0.089, 0.113, 0.311, 0.123, coat, 0, -0.21);
      arm.oval(0, -0.57, 0.125, 0.11, 0.146, 0.103, skin);
      const m = arm.finish();
      m.position.set(side * 0.248, y + hip + 0.4, 0);
      arms.push(m);
    } else {
      arm.oval(
        ax * 0.86,
        y - 0.299,
        0.198,
        0.124,
        0.139,
        0.36,
        coat,
        0,
        0.18,
        -side * 0.31,
      );
      arm.oval(ax * 0.64, y - 0.274, 0.351, 0.123, 0.117, 0.15, skin);
    }
  }
  let rod, line;
  if (seated) {
    face.plank(0, 0.17, 0.17, 0.034, 0.012, 0.01, navy);
    for (const side of [-1, 1]) {
      torso.plank(
        side * 0.103,
        0.868,
        0.363,
        0.217,
        0.306,
        0.029,
        red,
        0,
        -0.56,
        -side * 0.4,
      );
      torso.plank(
        side * 0.103,
        0.875,
        0.348,
        0.203,
        0.288,
        0.035,
        cream,
        0,
        -0.56,
        -side * 0.4,
      );
    }
    torso.plank(0, 0.868, 0.383, 0.037, 0.317, 0.047, leather, 0, -0.56);
  } else if (fishing) {
    torso.plank(0, 0.964, 0.354, 0.43, 0.045, 0.046, leather);
    torso.drum(0, 0.953, 0.367, 0.143, 0.095, 0.143, gold, PI / 2);
    const pole = assemble(root),
      tackle = assemble(root);
    pole.plank(0, 0, 1.075, 0.027, 0.032, 2.15, leather);
    rod = pole.finish();
    rod.position.set(0, 0.964, 0.354);
    tackle.plank(0, 1.17, 0, 0.008, 2.34, 0.008, cream);
    tackle.oval(0, 0, 0, 0.095, 0.153, 0.095, red);
    line = tackle.finish();
    torso.drum(-0.42, 0.174, 0.045, 0.326, 0.34, 0.326, 0x507276);
    torso.drum(-0.42, 0.343, 0.045, 0.35, 0.03, 0.35, cream);
    torso.drum(-0.42, 0.36, 0.045, 0.305, 0.01, 0.305, navy);
  }
  const head = face.finish();
  head.position.y = hip + 0.537;
  torso.finish();
  return { root, head, rod, line, legs, arms };
}

export function residents({ scene, block, zones, show, detail, ridge, items }) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const people = [];
  function add(model, name, x, z, angle, line, id, route) {
    const { root } = model;
    root.position.set(x, ridge(z) + 0.008, z);
    root.rotation.y = angle;
    const interaction = {
      x,
      z,
      r: route ? 1.45 : 1.65,
      label: "Talk to " + name,
      run() {
        const index = items.findIndex((a) => a.id === id);
        show(
          name,
          "<p>" +
            line +
            '</p><button id="localPick">' +
            items[index].title +
            " →</button>",
        );
        document.getElementById("localPick").onclick = () => detail(index);
      },
    };
    zones.push(interaction);
    people.push({ ...model, interaction, route, angle });
  }
  const angler = makeResident(
    scene,
    "angler",
    0xd58822,
    0xbf7853,
    0xddd3ba,
    navy,
  );
  add(
    angler,
    "Finn",
    1.32,
    10.44,
    1.36,
    "See the boat rounding the headland? If you fancy taking the helm of something bigger, try the shipyard.",
    "g-broadside",
  );
  block(1.32, 10.44, 0.52, 0.49);
  const reader = makeResident(
    scene,
    "reader",
    0x247573,
    0xa65e41,
    0x382222,
    red,
  );
  add(
    reader,
    "Nell",
    -1.82,
    -39.78,
    0.04,
    "There’s room beside me. I’m collecting words for my next story. Want to add a few to your own collection?",
    "wordhoard",
  );
  add(
    makeResident(scene, "post", 0x2a526a, 0x955135, 0x281b19, red),
    "Kit",
    -5.8,
    -3.32,
    PI / 2,
    "I carry letters between the school and the workshop. When I get stuck on a sentence, I take it to Draft Lab.",
    "draft-lab",
    { from: -5.8, to: 5.8, time: 2, travel: 11 },
  );
  add(
    makeResident(scene, "gardener", 0x587648, 0xe6a174, 0x6d3727, gold),
    "Bea",
    -16,
    -14.4,
    PI / 2,
    "I’ve been sketching leaves from the orchard. Take a closer look through the lens at the Institute.",
    "loupe",
    { from: -16, to: 7, time: 12, travel: 20 },
  );
  let clock = 0;
  return {
    walkers: people
      .filter((person) => person.route)
      .map((person) => person.interaction),
    talk(ray, p) {
      for (const { root, interaction } of people) {
        if (
          root.visible &&
          p.distanceToSquared(root.position) < 20 &&
          ray.intersectObject(root, true).length
        ) {
          interaction.run();
          return true;
        }
      }
      return false;
    },
    update(dt, p, level) {
      if (still) dt = 0;
      clock += dt;
      for (const {
        root,
        interaction,
        route,
        head,
        rod,
        line,
        legs,
        arms,
        angle,
      } of people) {
        const pos = root.position,
          near = Math.hypot(pos.x - p.x, pos.z - p.z) < 1.8;
        root.visible = p.distanceToSquared(pos) < [14, 23, 32][level] ** 2;
        if (route) {
          const { travel, from, to } = route,
            half = travel + 3;
          if (!near) route.time = (route.time + dt) % (2 * half);
          const backwards = route.time >= half,
            t = route.time % half,
            u = Math.min(t, travel);
          const distance =
            (to - from) * (backwards ? 1 - u / travel : u / travel);
          pos.x = interaction.x = from + distance;
          if (!root.visible) continue;
          const speed =
            near || still ? 0 : Math.min(1, u * 3, (travel - u) * 3);
          const stride = sin(distance * 5.4) * speed;
          const target = near
            ? Math.atan2(p.x - pos.x, p.z - pos.z)
            : (backwards ? -1 : 1) *
              (PI / 2 -
                PI * T.MathUtils.smoothstep(t, travel + 0.6, travel + 2.5));
          const delta = target - root.rotation.y;
          root.rotation.y +=
            Math.atan2(sin(delta), cos(delta)) * (1 - Math.exp(-7 * dt));
          for (let i = 0; i < 2; i++) {
            const swing = (i ? 1 : -1) * stride;
            legs[i].rotation.x = 0.375 * swing;
            arms[i].rotation.x = -0.34 * swing;
          }
          pos.y = 0.008 + 0.023 * speed - 0.047 * stride * stride;
        } else if (root.visible) {
          if (rod) {
            // Pivot at the grip and keep the float on the water as the tip lifts.
            const tilt =
              0.3 +
              0.03 * sin(clock * 1.6) +
              0.18 * Math.max(0, sin(clock * 0.72)) ** 12;
            rod.rotation.x = -tilt;
            line.position.set(
              0,
              -0.67 + 0.035 * sin(2 * clock),
              0.354 + 2.15 * cos(tilt),
            );
            line.scale.y = (0.964 + 2.15 * sin(tilt) - line.position.y) / 2.34;
          }
          const reading = root === reader.root;
          head.rotation.x = reading
            ? 0.48 + 0.035 * sin(clock * 1.3)
            : 0.15 + 0.11 * sin(clock * 1.6);
          head.rotation.y = reading
            ? 0.12 * sin(clock * 2)
            : 0.24 * sin(clock * 0.82);
          if (!still && near) {
            const turn = Math.atan2(p.x - pos.x, p.z - pos.z) - angle;
            head.rotation.y = T.MathUtils.clamp(
              Math.atan2(sin(turn), cos(turn)),
              -0.86,
              0.86,
            );
            head.rotation.x = -0.08;
          }
        }
      }
    },
  };
}
