import coastline from "./art/britain.json";
import * as T from "three";
import { assemble } from "./life.js";

const { sin, cos, PI } = Math;
const brass = 0xe5ab53,
  oak = 0x754429,
  green = 0x185356,
  ivory = 0xffedc6,
  blue = 0x50c5d2;
function part(parent, geometry, color, x = 0, y = 0, z = 0, options = {}) {
  const m = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({ color, ...options }),
  );
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function sphere(parent, c, x, y, z, w, h = w, d = w, options) {
  const m = part(parent, new T.SphereGeometry(1, 28, 18), c, x, y, z, options);
  m.scale.set(w, h, d);
  return m;
}
function ring(parent, r, y, c, t = 0.03) {
  const m = part(parent, new T.TorusGeometry(r, t, 7, 64), c, 0, y);
  m.rotation.x = PI / 2;
  return m;
}
function rotunda() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(43, 1, 0.08, 60);
  scene.background = new T.Color(0x153945);
  scene.fog = new T.FogExp2(0x122e38, 0.059);
  const b = assemble(scene),
    lights = assemble(scene);
  b.drum(0, -2.59, 0, 24, 0.32, 24, 0x765044);
  for (let j = 0; j < 24; j++) {
    const a = (PI * j) / 12,
      x = sin(a),
      z = cos(a);
    b.plank(x * 10, 2, z * 10, 2.72, 10, 0.35, 0x25464a, 0, 0, a);
    b.drum(x * 8, -0.05, z * 8, 0.38, 4.9, 0.38, 0xc49464);
    for (const y of [-2.21, 2.21])
      b.drum(x * 8, y, z * 8, 0.59, 0.29, 0.59, brass);
    lights.plank(x * 9.69, 0.18, z * 9.69, 1.48, 3.75, 0.09, 0x82c1bc, 0, 0, a);
    for (let i = -1; i <= 1; i++)
      b.plank(
        x * 9.52,
        0.18 + i * 0.98,
        z * 9.52,
        1.59,
        0.066,
        0.13,
        green,
        0,
        0,
        a,
      );
    b.plank(x * 9.5, 0, z * 9.5, 0.07, 4.3, 0.155, green, 0, 0, a);
    for (let i = 0; i < 8; i++) {
      const angle = ((i + 0.5) * PI) / 16;
      b.plank(
        7.96 * x * cos(angle),
        2.4 + 7.96 * sin(angle),
        7.96 * z * cos(angle),
        0.12,
        1.61,
        0.13,
        brass,
        0,
        -angle,
        a,
      );
    }
    if (j % 2 === 0 && j !== 0) {
      b.drum(x * 5.4, 2.31, z * 5.4, 0.045, 2.57, 0.045, brass);
      lights.ball(x * 5.4, 1.045, z * 5.4, 0.417, 0.537, 0.417, 0xffde98);
      b.drum(x * 5.4, 1.35, z * 5.4, 0.525, 0.101, 0.525, brass);
    }
  }
  b.finish();
  const lamps = lights.finish();
  lamps.material.dispose();
  lamps.material = new T.MeshBasicMaterial({ vertexColors: true });
  part(
    scene,
    new T.SphereGeometry(8.18, 48, 16, 0, 2 * PI, 0, PI / 2),
    0xab583c,
    0,
    2.4,
    0,
    { side: T.BackSide },
  );
  for (const [y, r] of [
    [2.29, 8],
    [2.56, 8],
    [4, 7.8],
    [7, 6.49],
    [-2.38, 4],
    [-2.38, 4.24],
  ])
    ring(scene, r, y, brass, 0.076);
  for (const [r, y, h, c] of [
    [2.44, -2.29, 0.29, oak],
    [2.28, -2.12, 0.095, brass],
    [2.21, -1.88, 0.4, green],
    [2.28, -1.65, 0.092, brass],
    [2.21, -1.59, 0.048, 0x163038],
  ])
    part(scene, new T.CylinderGeometry(r, r, h, 64), c, 0, y);
  ring(scene, 1.92, -1.55, brass, 0.018);
  scene.add(new T.HemisphereLight(0xf7ffff, 0xc1a78c, 1.42));
  for (const [x, y, z, c, p] of [
    [4, 7, 6, 0xffedcc, 2.25],
    [-5, 2, -4, 0x7cd9ff, 2.36],
  ]) {
    const light = new T.DirectionalLight(c, p);
    light.position.set(x, y, z);
    scene.add(light);
  }
  return { scene, camera };
}
function cell(g) {
  const skin = sphere(g, 0x41d6c3, 0, 0, 0, 1.56, 1.43, 1.54, {
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: T.DoubleSide,
    roughness: 0.23,
  });
  const nucleus = sphere(g, 0x9753ac, -0.24, 0.14, 0.33, 0.663, 0.629, 0.657, {
    roughness: 0.28,
  });
  sphere(g, 0xfbaec4, -0.32, 0.24, 0.942, 0.205);
  const b = assemble(g);
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3 + 0.22;
    b.ball(cos(a) * 1.05, sin(a) * 0.99, -0.15, 0.57, 0.41, 0.59, 0xca7848);
  }
  for (let i = 0; i < 5; i++)
    b.oval(
      -0.76 - i * 0.048,
      -0.26 + i * 0.153,
      0.759,
      0.475,
      0.074,
      0.32,
      0x83d0ed,
      -0.32,
    );
  for (let i = 0; i < 100; i++) {
    const u = 1 - (2 * i) / 100,
      r = 1.26 * Math.sqrt(1 - u * u),
      a = i * 2.4;
    b.oval(
      r * cos(a),
      u * 1.18,
      r * sin(a),
      0.056,
      0.056,
      0.056,
      i % 3 ? 0xc5fbef : 0x6eb9a7,
    );
  }
  b.finish();
  const mito = new T.Group();
  g.add(mito);
  mito.position.set(0.791, -0.241, 0.952);
  mito.rotation.z = 0.65;
  sphere(mito, 0xf58537, 0, 0, 0, 0.475, 0.249, 0.23);
  for (let i = -2; i <= 2; i++)
    sphere(
      mito,
      0x963825,
      i * 0.126,
      0,
      0.195,
      0.028,
      0.123,
      0.036,
    ).rotation.z = 0.25;
  return (i) => {
    skin.visible = i === 0;
    nucleus.material.emissive.set(i === 1 ? 0x612870 : 0);
    mito.scale.setScalar(i === 2 ? 1.45 : 1);
  };
}
function lungs(g) {
  const b = assemble(g);
  b.drum(0, 1.096, 0, 0.216, 1.03, 0.216, ivory);
  for (let j = 0; j < 9; j++)
    b.drum(0, 0.72 + j * 0.096, 0, 0.242, 0.029, 0.242, 0xbca480);
  const lobes = [];
  for (const side of [-1, 1]) {
    const m = sphere(g, 0xd26267, 0.669 * side, -0.27, 0, 0.596, 1.09, 0.54, {
      transparent: true,
      opacity: 0.79,
    });
    const p = m.geometry.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const y = p.getY(j);
      p.setX(j, p.getX(j) * (1 - 0.31 * y) + side * (0.09 - 0.14 * y));
      if (y < -0.67) p.setY(j, -0.67 + (y + 0.67) * 0.34);
    }
    m.geometry.computeVertexNormals();
    lobes.push(m);
    b.plank(
      side * 0.311,
      0.365,
      0.051,
      0.159,
      0.883,
      0.158,
      ivory,
      side * 0.84,
    );
    for (let j = 0; j < 4; j++)
      b.plank(
        side * (0.65 + j * 0.062),
        0.062 - j * 0.185,
        0.124,
        0.078,
        0.615,
        0.084,
        ivory,
        side * (j % 2 ? 0.65 : -0.39),
      );
  }
  b.finish();
  const muscle = sphere(g, 0xb34636, 0, -1.26, 0, 1.46, 0.224, 0.81);
  return (i) => {
    for (const m of lobes) {
      m.scale.set(0.596 + 0.084 * i, 1.09 + 0.16 * i, 0.54 + 0.093 * i);
      m.position.y = -0.27 - 0.09 * i;
    }
    muscle.position.y = -1.19 - 0.273 * i;
    muscle.scale.y = 0.22 - 0.15 * i;
  };
}
function power(g) {
  const b = assemble(g);
  b.plank(0, -1.28, 0, 3.85, 0.186, 1.36, green);
  b.drum(-1.31, -0.37, 0, 0.911, 1.73, 0.911, 0x637d8d);
  b.ball(-1.31, 0.46, 0, 0.919, 0.734, 0.919, 0xc7d9dd);
  for (let i = 0; i < 4; i++)
    b.drum(-1.31, -1 + i * 0.427, 0, 0.96, 0.064, 0.96, brass);
  b.drum(-0.412, -0.21, 0, 0.491, 1.927, 0.491, ivory);
  b.plank(-0.86, 0.19, 0, 0.89, 0.112, 0.112, 0xc36637);
  b.plank(-0.86, -0.866, 0, 0.89, 0.111, 0.11, blue);
  b.plank(0.085, 0.693, 0, 0.995, 0.109, 0.109, ivory);
  b.plank(0.533, 0.322, 0, 0.11, 0.831, 0.11, ivory);
  b.plank(0.085, -0.998, 0, 0.99, 0.106, 0.111, blue);
  b.plank(0.533, -0.672, 0, 0.109, 0.717, 0.11, blue);
  b.drum(1.424, -0.284, 0, 0.683, 0.818, 0.683, green, PI / 2);
  b.plank(1.418, -0.855, 0, 0.625, 0.671, 0.519, brass);
  b.finish();
  const rotor = new T.Group();
  rotor.position.set(0.542, -0.28, 0.202);
  g.add(rotor);
  const blades = assemble(rotor);
  for (let i = 0; i < 10; i++) {
    const a = i * 0.62832;
    blades.plank(
      0.339 * cos(a),
      0.339 * sin(a),
      0,
      0.431,
      0.136,
      0.117,
      brass,
      a + 0.31,
    );
  }
  blades.finish();
  sphere(rotor, 0x77635b, 0, 0, 0.03, 0.19);
  const bulb = sphere(g, ivory, 1.43, 0.45, 0, 0.287);
  const tracer = sphere(g, 0xffdf65, 0, 0, 0.17, 0.072, undefined, undefined, {
    emissive: 0xff9726,
  });
  const core = sphere(g, 0xef6428, -1.31, -0.396, 0.377, 0.279, 0.524, 0.157);
  return (i, t) => {
    tracer.visible = i > 0;
    const u = (t * 0.61) % 1;
    if (i === 1) tracer.position.set(-1.31 + 0.901 * u, 0.19, 0.4);
    else if (i === 2)
      tracer.position.set(
        -0.412 + Math.min(1, u * 2) * 0.945,
        0.693 - Math.max(0, u * 2 - 1) * 0.94,
        0.224,
      );
    else tracer.position.set(1.424, -0.274 + 0.73 * u, 0.361);
    core.material.emissive.set(i ? 0xff5621 : 0);
    rotor.rotation.z = i >= 2 ? -t * 2 : 0;
    bulb.material.emissive.set(i === 3 ? 0xffce43 : 0);
    bulb.material.color.set(i === 3 ? 0xfff79a : 0x68767b);
  };
}
function atlas(g) {
  // Natural Earth 1:50m, via world-atlas. Modern coastline for orientation.
  const toMap = ([lon, lat]) =>
    new T.Vector2((lon + 3) * 0.19, (lat - 54.7) * 0.332);
  const shapes = coastline.map((ring) => new T.Shape(ring.map(toMap)));
  part(g, new T.BoxGeometry(2.998, 3.452, 0.133), green, 0, 0, -0.119);
  part(
    g,
    new T.ExtrudeGeometry(shapes, { depth: 0.086, bevelEnabled: false }),
    0xb1c680,
  );
  const b = assemble(g);
  for (const s of [-1, 1]) {
    b.plank(s * 1.524, 0, -0.107, 0.085, 3.55, 0.184, brass);
    b.plank(0, s * 1.748, -0.107, 3.115, 0.075, 0.185, brass);
  }
  for (let i = -4; i <= 4; i++)
    b.plank(0, i * 0.36, -0.036, 2.99, 0.009, 0.009, 0x648884);
  b.finish();
  const pin = sphere(g, 0xf4482e, 0, 0, 0.149, 0.073);
  const line = part(
    g,
    new T.BoxGeometry(0.359, 0.029, 0.05),
    0xe45524,
    0.087,
    0.094,
    0.11,
  );
  line.rotation.z = 0.176;
  return (i) => {
    pin.visible = i !== 1;
    line.visible = i === 1;
    const p = toMap(i === 0 ? [-0.13, 51.51] : [0.49, 50.91]);
    pin.position.set(p.x, p.y, 0.146);
  };
}
function instrument(g) {
  const b = assemble(g);
  b.plank(0, 1.395, 0, 3.04, 0.143, 0.164, brass);
  for (const s of [-1, 1])
    b.plank(s * 1.384, -0.032, 0, 0.162, 2.922, 0.184, oak);
  b.plank(0, -1.466, 0, 3.211, 0.161, 0.709, brass);
  for (let j = -10; j <= 10; j++)
    b.plank(j * 0.122, -1.372, 0.12, 0.017, j % 5 ? 0.083 : 0.16, 0.022, ivory);
  b.finish();
  const pivot = new T.Group();
  g.add(pivot);
  pivot.position.y = 1.29;
  const string = part(pivot, new T.CylinderGeometry(0.016, 0.016, 1, 8), ivory);
  const bob = sphere(pivot, brass, 0, 0, 0, 0.228);
  return (i, t) => {
    const length = [0.5, 1, 2][i],
      h = length * 1.14;
    string.position.y = -h / 2;
    string.scale.y = h;
    bob.position.y = -h;
    pivot.rotation.z = 0.32 * cos(t * Math.sqrt(9.81 / length));
  };
}

const exhibits = [
  [
    "Cell",
    "Inside an animal cell",
    cell,
    [12],
    [
      [
        "Membrane",
        "The thin outer membrane controls what enters and leaves the cell. Remove it by choosing a structure below.",
      ],
      [
        "Nucleus",
        "The large purple nucleus holds most of the cell’s DNA. Its smaller, pink nucleolus helps make ribosomes.",
      ],
      [
        "Mitochondrion",
        "The enlarged orange structure is a mitochondrion. Its folded inner membrane helps the cell produce ATP.",
      ],
    ],
  ],
  [
    "Breathing",
    "A breath in motion",
    lungs,
    [12],
    [
      [
        "Exhale",
        "As the diaphragm relaxes it rises. The space in the chest decreases and air flows out.",
      ],
      [
        "Inhale",
        "The diaphragm contracts and moves down. The lungs expand and air flows in. Compare the two positions.",
      ],
    ],
  ],
  [
    "Energy",
    "From heat to light",
    power,
    [8, 9],
    [
      [
        "Reset",
        "Follow the energy through this simplified nuclear power station. Start with heat.",
      ],
      [
        "Heat",
        "Fission releases heat in the reactor. Hot water carries it to the steam generator.",
      ],
      [
        "Steam",
        "Heat turns water in a separate circuit into steam, which drives the turbine.",
      ],
      [
        "Electricity",
        "The spinning turbine turns a generator. The lamp shows electricity reaching a user.",
      ],
    ],
  ],
  [
    "Britain",
    "Britain through time",
    atlas,
    [10, 11],
    [
      [
        "AD 43",
        "Rome begins its conquest of Britain. The pin marks the London area, where Londinium developed soon afterwards.",
      ],
      [
        "AD 122",
        "Construction of Hadrian’s Wall begins. The line shows its approximate course across northern England.",
      ],
      [
        "1066",
        "The Norman victory near Hastings changes the English crown. The pin marks the area on this simplified map.",
      ],
    ],
  ],
  [
    "Physics",
    "The pendulum",
    instrument,
    [7],
    [
      [
        "0.5 m",
        "A short pendulum takes about 1.42 seconds per cycle. Predict what happens when you double its length.",
      ],
      [
        "1 m",
        "One cycle takes about 2.01 seconds. At small angles, the period grows with the square root of length.",
      ],
      [
        "2 m",
        "One cycle takes about 2.84 seconds. Four times the starting length gives twice the period.",
      ],
    ],
  ],
];

export function institute(items) {
  const panel = document.getElementById("institute"),
    find = (q) => panel.querySelector(q);
  const nav = find(".stations"),
    controls = find(".choices"),
    links = find(".applications");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cache = [];
  let hall, active, step, yaw, pitch, drag, clock, playing, layout;
  const resize = new ResizeObserver(() => {
    layout = null;
  });
  resize.observe(nav);
  resize.observe(find("section"));
  function buttons(parent, labels, choose) {
    parent.replaceChildren();
    labels.forEach((label, i) => {
      const button = document.createElement("button");
      button.textContent = label;
      button.onclick = () => choose(i);
      parent.append(button);
    });
  }
  function mark(parent, n) {
    Array.from(parent.children).forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i === n)),
    );
  }
  function choose(i) {
    layout = null;
    step = i;
    clock = 0;
    mark(controls, i);
    find("p").textContent = exhibits[active][4][i][1];
    const animated = active === 4 || (active === 2 && step > 0);
    find(".motion").hidden = !animated;
    playing = animated && !still;
    find(".motion").textContent = playing ? "Pause motion" : "Start motion";
  }
  function visit(i) {
    if (cache[active]) cache[active].group.visible = false;
    const [, name, make, ids, states] = exhibits[i];
    if (!cache[i]) {
      const group = new T.Group();
      cache[i] = { group, update: make(group) };
      // Keep the relief and its frame above the pedestal when tilted.
      if (make === atlas) group.scale.setScalar(0.86);
      hall.scene.add(group);
    }
    active = i;
    yaw = pitch = 0;
    cache[i].group.visible = true;
    mark(nav, i);
    find("h3").textContent = name;
    buttons(
      controls,
      states.map((s) => s[0]),
      choose,
    );
    links.replaceChildren();
    for (const id of ids) {
      const a = document.createElement("a");
      a.href = items[id].url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = items[id].title + " ↗";
      links.append(a);
    }
    choose(0);
  }
  buttons(
    nav,
    exhibits.map((e) => e[0]),
    visit,
  );
  find(".exit").onclick = () => panel.close();
  find(".motion").onclick = (e) => {
    playing = !playing;
    e.target.textContent = playing ? "Pause motion" : "Start motion";
  };
  find(".centre").onclick = () => {
    yaw = pitch = 0;
  };
  panel.onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      yaw += e.key === "ArrowRight" ? 0.15 : -0.15;
      e.preventDefault();
    }
  };
  panel.onpointerdown = (e) => {
    if (e.target.closest("button,a,section")) return;
    panel.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, yaw, pitch];
  };
  panel.onpointermove = (e) => {
    if (!drag) return;
    yaw = drag[2] + (e.clientX - drag[0]) * 0.009;
    pitch = T.MathUtils.clamp(
      drag[3] + (e.clientY - drag[1]) * 0.007,
      -0.79,
      0.79,
    );
  };
  panel.onlostpointercapture = () => (drag = null);
  return {
    get active() {
      return panel.open;
    },
    open() {
      hall ??= rotunda();
      visit(0);
      panel.showModal();
    },
    render(renderer, dt) {
      const { scene, camera } = hall,
        { group, update } = cache[active];
      if (playing) clock += dt;
      group.rotation.set(pitch, yaw, 0, "YXZ");
      update(step, clock);
      // Reserve the controls' actual rectangle when fitting the model.
      const w = innerWidth,
        h = innerHeight;
      if (!layout || layout.w !== w || layout.h !== h) {
        layout = { w, h };
        const card = find("section").getBoundingClientRect(),
          top = nav.getBoundingClientRect().bottom;
        const vertical = matchMedia(
          "(max-width:760px) and (orientation:portrait)",
        ).matches;
        const width = vertical ? w : card.left,
          height = (vertical ? card.top : h) - top;
        const size = Math.max(100, Math.min(width, height));
        camera.position.set(0, 0.55, 6.2);
        camera.lookAt(0, 0, 0);
        camera.aspect = w / h;
        camera.fov = (2 * Math.atan((0.37 * h) / size) * 180) / PI;
        camera.setViewOffset(
          w,
          h,
          (w - width) / 2,
          h / 2 - top - height / 2,
          w,
          h,
        );
      }
      renderer.render(scene, camera);
    },
  };
}
