import * as T from "three";
import { assemble } from "./life.js";
const { PI, sin, cos } = Math;
function build(flagship, scout) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(45, 1, 0.03, 80);
  scene.background = new T.Color(0x061324);
  const stars = new T.BufferGeometry(),
    points = [];
  for (let i = 0; i < 1700; i++) {
    const h = 2 * Math.random() - 1,
      a = i * 2.4,
      r = Math.sqrt(1 - h * h);
    points.push(31 * r * cos(a), 31 * h, 31 * r * sin(a));
  }
  stars.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  scene.add(
    new T.Points(stars, new T.PointsMaterial({ color: 0xbceafa, size: 0.08 })),
  );
  scene.add(new T.HemisphereLight(0xd2f1ff, 0x7881a1, 1.7));
  for (const [x, y, z, c] of [
    [4, 5, 3, 0xffe6bf],
    [-2, 1, -4, 0x58cef7],
  ]) {
    const light = new T.DirectionalLight(c, 2.6);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const fleet = new T.Group(),
    vessel = scout.clone();
  scene.add(fleet, vessel);
  const b = assemble(fleet);
  b.drum(0, -0.55, 0, 7.32, 0.22, 7.32, 0x284356);
  for (const r of [1.1, 2.2, 3.3, 3.56])
    b.add(
      new T.TorusGeometry(r, 0.013, 4, 72),
      0,
      -0.416,
      0,
      1,
      1,
      1,
      r === 3.56 ? 0xefbd69 : 0x3788a0,
      0,
      PI / 2,
    );
  for (let i = 0; i < 8; i++)
    b.plank(0, -0.418, 0, 6.96, 0.01, 0.012, 0x467b90, 0, (i * PI) / 8);
  b.finish();
  function ship(model, x, z, size, facing, color) {
    const group = new T.Group(),
      hull = model.clone();
    fleet.add(group);
    group.position.set(x, 0, z);
    group.rotation.y = facing;
    hull.visible = true;
    hull.position.set(0, 0, 0);
    hull.scale.setScalar(size);
    group.add(hull);
    const ring = new T.Mesh(
      new T.RingGeometry(0.39, 0.43, 32),
      new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
    );
    ring.rotation.x = -PI / 2;
    ring.position.y = -0.36;
    group.add(ring);
    return group;
  }
  const blue = 0x69edff,
    red = 0xff6a4c;
  ship(flagship, 0, 0, 0.255, 0, blue);
  const contacts = [-1, 1].map((s) =>
    ship(
      s < 0 ? flagship : scout,
      0.15,
      s * 2.45,
      s < 0 ? 0.172 : 0.67,
      (s * PI) / 2,
      red,
    ),
  );
  const escorts = [-1, 1].map((s) =>
    ship(scout, -1.67, s * 0.84, 0.45, 0, blue),
  );
  const reply = new T.Mesh(
    new T.SphereGeometry(0.084, 10, 8),
    new T.MeshBasicMaterial({ color: blue }),
  );
  fleet.add(reply);
  const shield = new T.Mesh(
    new T.SphereGeometry(1, 32, 12, 0, PI),
    new T.MeshBasicMaterial({
      color: blue,
      transparent: true,
      opacity: 0.32,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  );
  shield.scale.set(1.33, 0.56, 0.76);
  fleet.add(shield);
  const pulse = new T.Mesh(
    new T.SphereGeometry(0.11, 10, 8),
    new T.MeshBasicMaterial({ color: 0xffaa55 }),
  );
  fleet.add(pulse);
  return { scene, cam, fleet, vessel, contacts, shield, pulse, escorts, reply };
}
export function shiptable(getFlagship, getScout, items) {
  const panel = document.getElementById("table"),
    copy = panel.querySelector("p"),
    buttons = panel.querySelector(".angles"),
    link = panel.querySelector("a");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let world,
    battle,
    yaw,
    pitch,
    distance,
    target,
    drag,
    round,
    score,
    attack,
    phase,
    time = 0;
  panel.querySelector("button").onclick = () => panel.close();
  function controls(labels, select) {
    buttons.replaceChildren();
    labels.forEach((label, i) => {
      const button = document.createElement("button");
      button.textContent = label;
      button.onclick = () => select(i);
      buttons.append(button);
    });
  }
  function inspect(i) {
    const views = [
      [
        0.55,
        0.45,
        3.45,
        0,
        0,
        "Mistral · A scout model for the ISS Lodestar’s next survey. Drag to orbit.",
      ],
      [
        0.54,
        0.3,
        1.55,
        0.28,
        0.15,
        "Flight deck · Choose which of 90 systems the crew should survey next in the full game.",
      ],
      [
        -1.99,
        0.18,
        1.97,
        -0.78,
        0,
        "Drive assembly · The Lodestar’s crew must research the Return Drive to get home.",
      ],
    ];
    const [a, b, d, x, y, line] = views[i];
    yaw = a;
    pitch = b;
    distance = d;
    target.set(x, y, 0);
    copy.textContent = line;
    Array.from(buttons.children).forEach((button, j) =>
      button.setAttribute("aria-pressed", i === j),
    );
  }
  function wave() {
    phase = -1;
    attack = Math.random() < 0.5 ? -1 : 1;
    world.shield.visible = world.pulse.visible = false;
    copy.textContent =
      "Wave " +
      (round + 1) +
      " / 3 · Incoming from " +
      (attack < 0 ? "port (far ship)" : "starboard (near ship)") +
      ". Which shield will you power?";
    controls(["Port", "Starboard"], (i) => {
      const side = i ? 1 : -1;
      world.shield.visible = true;
      world.shield.rotation.y = side === 1 ? 0 : PI;
      const saved = side === attack;
      if (saved) score++;
      round++;
      phase = still ? 1 : 0;
      copy.textContent =
        (saved ? "Shield held. " : "Hull hit. ") +
        score +
        " of " +
        round +
        " waves blocked.";
      controls([round === 3 ? "Try again" : "Next wave"], () => {
        if (round === 3) score = round = 0;
        wave();
      });
    });
  }
  panel.onpointerdown = (e) => {
    if (battle || e.target.closest("button,a")) return;
    panel.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, yaw, pitch];
  };
  panel.onpointermove = (e) => {
    if (!drag) return;
    yaw = drag[2] - (e.clientX - drag[0]) * 0.01;
    pitch = T.MathUtils.clamp(
      drag[3] + (e.clientY - drag[1]) * 0.009,
      -1.48,
      1.48,
    );
  };
  panel.onlostpointercapture = () => (drag = null);
  panel.onkeydown = (e) => {
    if (!battle && ["ArrowRight", "ArrowLeft"].includes(e.key)) {
      yaw += e.key === "ArrowLeft" ? -0.16 : 0.16;
      e.preventDefault();
    }
  };
  return {
    get active() {
      return panel.open;
    },
    open(id) {
      world ??= build(getFlagship(), getScout());
      battle = id === 13;
      target = new T.Vector3();
      drag = null;
      world.fleet.visible = battle;
      world.vessel.visible = !battle;
      panel.querySelector("h2").textContent = items[id].title;
      link.href = items[id].url;
      link.textContent = "Play " + items[id].title + " ↗";
      if (battle) {
        yaw = 0.08;
        pitch = 0.73;
        distance = 10.1;
        round = score = 0;
        wave();
      } else {
        controls(["Scout", "Flight deck", "Drive"], inspect);
        inspect(0);
      }
      panel.showModal();
    },
    render(renderer, dt) {
      const { scene, cam, contacts, shield, pulse, escorts, reply } = world;
      if (!still) time += dt;
      if (battle) {
        contacts.forEach((m, i) => {
          m.position.x = 0.1 + 0.64 * sin(time * 0.76 + i * PI);
        });
        if (phase >= 0) phase = Math.min(1, phase + dt * 1.28);
        const side = attack === 1 ? 1 : 0;
        const held = shield.rotation.y === (attack === 1 ? 0 : PI);
        reply.visible = phase > 0.55 && phase < 1 && held;
        if (reply.visible)
          reply.position.lerpVectors(
            escorts[side].position,
            contacts[side].position,
            (phase - 0.55) / 0.45,
          );
        escorts.forEach((m, i) => {
          m.position.x = -1.73 + 0.21 * cos(time * 1.5 + i);
          m.rotation.y = i === 0 ? 0.65 : -0.65;
        });
        pulse.visible = phase >= 0 && phase < (held ? 0.77 : 1);
        if (pulse.visible) {
          const start = contacts[attack === 1 ? 1 : 0].position;
          pulse.position.copy(start).multiplyScalar(1 - phase * 0.8);
          if (phase > 0.65) {
            pulse.material.color.set(
              shield.rotation.y === (attack === 1 ? 0 : PI)
                ? 0x88ffff
                : 0xff5031,
            );
            pulse.scale.setScalar(1 + 2 * sin(((phase - 0.65) * PI) / 0.35));
          } else {
            pulse.scale.setScalar(1);
            pulse.material.color.set(0xffaa55);
          }
        }
      }
      cam.aspect = innerWidth / innerHeight;
      cam.fov = (2 * Math.atan(0.43 / Math.min(1, cam.aspect)) * 180) / PI;
      cam.position
        .set(
          distance * cos(pitch) * sin(yaw),
          distance * sin(pitch),
          distance * cos(pitch) * cos(yaw),
        )
        .add(target);
      cam.lookAt(target);
      cam.updateProjectionMatrix();
      cam.projectionMatrix.elements[9] = -0.07;
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      renderer.render(scene, cam);
    },
  };
}
