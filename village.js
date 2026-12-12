import * as T from "three";
import { assemble } from "./life.js";
const { sin, cos, PI } = Math;
const brass = 0xe2a54a,
  bronze = 0x905231,
  green = 0x195357,
  dark = 0x21343a;
const $ = (id) => document.getElementById(id);

// Pair sliding leaves on parallel tracks so the whole doorway stays walkable.
export function entrances(scene) {
  const doors = [];
  function install(x, z, w, h, name) {
    const half = (w - 3) / 2,
      width = half / 2;
    const frame = new T.Group();
    frame.position.set(x, 0, z);
    scene.add(frame);
    const b = assemble(frame),
      paint =
        name === "Workshop"
          ? 0x903e2c
          : name === "Smuggler’s Rest"
            ? 0x693426
            : green;
    const height = Math.min(3.12, h - 0.88);
    for (const s of [-1, 1]) {
      b.plank(s * (width / 2 - 0.05), height / 2, 0, 0.1, height, 0.085, paint);
      b.plank(
        s * width * 0.23,
        height * 0.665,
        0,
        0.032,
        height * 0.6,
        0.04,
        paint,
      );
    }
    for (const y of [0.065, 0.35, 0.64, 0.96])
      b.plank(0, height * y, 0, width, y === 0.64 ? 0.043 : 0.13, 0.08, paint);
    b.plank(0, height * 0.18, 0, width - 0.14, height * 0.28, 0.065, paint);
    for (const s of [-1, 1])
      b.plank(
        0,
        height * 0.18,
        s * 0.038,
        width - 0.27,
        height * 0.2,
        0.022,
        dark,
      );
    b.plank(
      0,
      height * 0.18,
      0,
      width * 0.35,
      width * 0.35,
      0.108,
      paint,
      PI / 4,
    );
    b.drum(0, height * 0.18, 0, 0.09, 0.125, 0.09, brass, 0, PI / 2);
    const template = b.finish();
    template.removeFromParent();
    const mesh = new T.InstancedMesh(template.geometry, template.material, 4);
    frame.add(mesh);
    mesh.boundingSphere = new T.Sphere(
      new T.Vector3(0, height / 2, -0.28),
      Math.hypot(w / 2 + 0.12, height / 2),
    );
    const matrix = new T.Matrix4();
    let previous = -1;
    doors.push((p, still, level) => {
      const side = Math.max(0, Math.abs(x - p.x) - half);
      const d = Math.hypot(side, p.z - z);
      frame.visible = d < (level === 0 ? 18 : 34);
      if (!frame.visible) return;
      const open = still ? 1 : 1 - T.MathUtils.smoothstep(d, 1.7, 4.9);
      if (previous === open) return;
      previous = open;
      let i = 0;
      for (const s of [-1, 1])
        for (const track of [0, 1]) {
          const offset = T.MathUtils.lerp(
            (track + 0.5) * width,
            half + 0.51 * width,
            open,
          );
          mesh.setMatrixAt(
            i++,
            matrix.makeTranslation(s * offset, 0, -0.208 - track * 0.145),
          );
        }
      mesh.instanceMatrix.needsUpdate = true;
    });
  }
  return {
    install,
    update(p, still, level) {
      for (const move of doors) move(p, still, level);
    },
  };
}

function dial(scene, texture, visibility) {
  const map = texture(() => {});
  const surface = new T.MeshBasicMaterial({ map });
  for (const [x, y, z, r] of [
    [0, 4.78, -28.65, 0.397],
    [-6, 3.24, -11.59, 0.43],
  ]) {
    const face = new T.Mesh(new T.CircleGeometry(r, 40), surface);
    face.position.set(x, y, z);
    scene.add(face);
    visibility.prop(face, 32);
  }
  let minute = -1;
  return () => {
    const now = Math.floor(Date.now() / 60000);
    if (now === minute) return;
    minute = now;
    const date = new Date(now * 60000),
      g = map.image.getContext("2d");
    g.save();
    g.translate(256, 256);
    function circle(radius, c) {
      g.beginPath();
      g.arc(0, 0, radius, 0, PI * 2);
      g.fillStyle = c;
      g.fill();
    }
    circle(256, "#183f41");
    circle(238, "#dda456");
    circle(225, "#fff2c9");
    g.fillStyle = "#20373a";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "bold 47px Georgia";
    for (let i = 0; i < 60; i++) {
      const a = (PI * i) / 30;
      g.save();
      g.rotate(a);
      g.fillRect(-3, -219, 6, i % 5 ? 10 : 23);
      g.restore();
      if (!(i % 5))
        g.fillText(String(i / 5 || 12), sin(a) * 170, -cos(a) * 170);
    }
    function hand(angle, length, width) {
      g.save();
      g.rotate(angle);
      g.fillRect(-width / 2, -length, width, length + 28);
      g.restore();
    }
    hand(((date.getHours() + date.getMinutes() / 60) * PI) / 6, 114, 19);
    hand((date.getMinutes() * PI) / 30, 182, 12);
    circle(17, "#bb632d");
    g.restore();
    map.needsUpdate = true;
  };
}

function gear(root, x, y, r, n, c) {
  const b = assemble(root);
  b.add(new T.TorusGeometry(r - 0.025, 0.025, 5, 32), 0, 0, 0, 1, 1, 1, c);
  for (let j = 0; j < n; j++) {
    const a = (2 * PI * j) / n;
    b.plank(r * cos(a), r * sin(a), 0, 0.054, 0.041, 0.053, c, a);
  }
  for (let i = 0; i < 3; i++)
    b.plank(0, 0, 0, 2 * r - 0.055, 0.033, 0.038, c, (i * PI) / 3);
  b.drum(0, 0, 0, 0.101, 0.11, 0.101, bronze, 0, PI / 2);
  b.drum(0, 0, 0.06, 0.048, 0.024, 0.048, brass, 0, PI / 2);
  const wheel = b.finish();
  wheel.position.set(x, y, 0.301);
  return wheel;
}

function orrery(scene, visibility, still, show, zone) {
  const root = new T.Group();
  root.position.set(8, 0.92, -10.7);
  scene.add(root);
  const b = assemble(root);
  b.plank(0, 0.051, 0, 1.72, 0.102, 0.82, bronze);
  b.plank(0, 0.115, 0, 1.66, 0.026, 0.79, brass);
  b.plank(0, 0.416, 0, 1.51, 0.59, 0.49, green);
  b.plank(0, 0.735, 0, 1.63, 0.062, 0.62, brass);
  for (const s of [-1, 1])
    b.plank(s * 0.71, 0.415, 0.246, 0.053, 0.59, 0.04, brass);
  b.drum(0, 1.002, 0, 0.063, 0.52, 0.063, brass);
  b.ball(0, 1.27, 0, 0.31, 0.31, 0.31, 0xffbd47);
  for (const r of [0.378, 0.681])
    b.add(
      new T.TorusGeometry(r, 0.009, 4, 44),
      0,
      1.12,
      0,
      1,
      1,
      1,
      brass,
      0,
      PI / 2,
    );
  b.finish();
  const wheels = [
    gear(root, -0.25, 0.423, 0.264, 18, brass),
    gear(root, 0.2, 0.423, 0.176, 12, 0xe79356),
  ];
  const planets = [0.378, 0.681].map((r, i) => {
    const a = assemble(root);
    a.plank(r / 2, 0, 0, r, 0.019, 0.022, brass);
    a.drum(r, (0.32 - 0.09 * i) / 2, 0, 0.022, 0.32 - 0.09 * i, 0.022, brass);
    a.ball(r, 0.32 - 0.09 * i, 0, 0.146, 0.146, 0.146, i ? 0x57bfd3 : 0xe25b37);
    if (i) a.oval(r, 0.23, 0, 0.24, 0.014, 0.24, 0xffdda4, 0.28);
    const m = a.finish();
    m.position.y = 0.94 + i * 0.09;
    return m;
  });
  visibility.prop(root, 17);
  let angle = 0,
    speed = still ? 0 : 1;
  function controls() {
    show(
      "The clockwork sky",
      '<p>Two wheels turn a miniature solar system. Watch the small wheel as you change speed. How many times does it turn for every two turns of the large one?</p><div id="drive">' +
        ["Stop", "Run", "Double speed", "Reverse"]
          .map(
            (label, i) =>
              '<button data-speed="' +
              [0, 1, 2, -1][i] +
              '">' +
              label +
              "</button>",
          )
          .join("") +
        '</div><button id="ratio">Check my answer</button><p id="gearsAnswer" aria-live="polite"></p>',
    );
    $("ratio").onclick = () =>
      ($("gearsAnswer").textContent =
        "Three turns, in the opposite direction. The large wheel has 18 teeth. The small one has 12.");
    for (const btn of $("drive").children) {
      const value = Number(btn.dataset.speed);
      btn.setAttribute("aria-pressed", speed === value);
      btn.onclick = () => {
        speed = value;
        $("panel").close();
      };
    }
  }
  zone(8, -10.1, "Operate the clockwork sky", controls, 1.85);
  return {
    root,
    controls,
    get speed() {
      return speed;
    },
    update(dt) {
      angle = (angle + dt * speed * 0.82) % (PI * 24);
      if (!root.visible) return;
      wheels[0].rotation.z = angle;
      wheels[1].rotation.z = PI / 12 - angle * 1.5;
      planets[0].rotation.y = angle;
      planets[1].rotation.y = PI + angle / 3;
    },
  };
}

const letters = [
  {
    id: "ink",
    place: "Schoolhouse",
    author: "Kit",
    hint: "Find the red seal on the classroom blackboard.",
    lines: ["Last post", "before dusk", "— Kit"],
    body: "A gust caught my satchel on the bridge. Three letters went sailing over the roofs. If you find a red seal, read the letter before you put it back. That’s how stories travel here.",
    at: [-7.83, 1.84, -11.56, -0.08],
  },
  {
    id: "fire",
    place: "Inn",
    author: "Finn",
    hint: "Look above the fire at the inn.",
    lines: ["For the crew", "back by six", "— Finn"],
    body: "I can tell when the workshop starts up from halfway across the bay. A curl of smoke over the green awning means the little brass planets are going round again. Save me a seat by the fire.",
    at: [28, 3.31, -26.995, 0.06],
  },
  {
    id: "leaf",
    place: "Orchard",
    author: "Nell",
    hint: "Try the wooden post to the right of Nell’s bench.",
    lines: ["One page", "left to go", "— Nell"],
    body: "Kit, I found a pressed leaf in my book. There’s a tiny drawing of the whole village on the back. I can even see Finn’s bucket. Imagine sending a view like that through the post.",
    at: [0.88, 1.46, -39.78, -0.05],
  },
];

function stationery(g, lines) {
  g.fillStyle = "#fff1c9";
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#b07943";
  g.lineWidth = 4;
  g.strokeRect(15, 15, 482, 482);
  g.fillStyle = "#a5342c";
  g.beginPath();
  g.arc(256, 67, 40, 0, 2 * PI);
  g.fill();
  g.fillStyle = "#ffdb83";
  g.font = "bold 46px Georgia";
  g.textAlign = "center";
  g.fillText("N", 256, 83);
  g.fillStyle = "#2c4546";
  g.rotate(-0.04);
  for (let j = 0; j < 3; j++) {
    g.font = j === 2 ? "italic 55px cursive" : "italic 67px cursive";
    g.fillText(lines[j], 241, 203 + j * 102, 423);
    g.beginPath();
    g.moveTo(52, 222 + j * 102);
    g.lineTo(430, 222 + j * 102);
    g.lineWidth = 1;
    g.stroke();
  }
}

// Copy the rendered scene immediately after WebGL draws, without keeping a
// full-resolution drawing buffer alive or including the interface.
function postcard(canvas, show) {
  const card = document.createElement("canvas"),
    w = canvas.width,
    h = canvas.height;
  const margin = Math.round(Math.min(w, h) * 0.038),
    label = margin * 3;
  card.width = w + margin * 2;
  card.height = h + margin * 2 + label;
  const g = card.getContext("2d");
  g.fillStyle = "#fff6df";
  g.fillRect(0, 0, card.width, card.height);
  g.drawImage(canvas, margin, margin);
  g.fillStyle = "#173f40";
  g.font = "italic " + Math.round(label * 0.55) + "px Georgia";
  g.fillText(
    "Greetings from The Nook",
    margin,
    margin + h + label * 0.78,
    w * 0.76,
  );
  g.textAlign = "right";
  g.fillStyle = "#aa482f";
  g.font = "bold " + Math.round(label * 0.33) + "px Georgia";
  g.fillText("N  ✦  3/3", w + margin, margin + h + label * 0.73, w * 0.2);
  const url = card.toDataURL("image/jpeg", 0.94);
  show(
    "Village post",
    '<img id="print" alt="Postcard of your current view in The Nook" style="width:100%;max-height:48vh;object-fit:contain"><a id="saveCard" download="The-Nook.jpg">Save postcard ↓</a><p>To take another, face a new view and choose Village post on the map.</p>',
  );
  $("print").src = $("saveCard").href = url;
}

export function village({
  scene,
  texture,
  visibility,
  zone,
  show,
  block,
  arrive,
  places,
  doors,
}) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock = dial(scene, texture, visibility);
  const machine = orrery(scene, visibility, still, show, zone);
  const storage = "nook.post.v1",
    found = new Set();
  try {
    const ids = JSON.parse(localStorage.getItem(storage));
    for (const item of letters)
      if (Array.isArray(ids) && ids.includes(item.id)) found.add(item.id);
  } catch {
    /* Private browsing can disable persistence. */
  }
  const label = () => "Village post · " + found.size + "/3";
  let requested = false;
  function journal() {
    const complete = found.size === letters.length;
    show(
      label(),
      (complete
        ? '<p>You found all three letters. Frame a view anywhere in the village, then make a postcard from the map.</p><button id="takeCard">Make a postcard of this view</button>'
        : "<p>Three letters blew out of Kit’s satchel. Find each red seal to unlock the village postcard camera.</p>") +
        letters
          .map(({ id, place, hint, author }, i) =>
            found.has(id)
              ? '<button data-read="' +
                i +
                '">✓ Read ' +
                author +
                "’s letter</button>"
              : "<p>" +
                hint +
                '</p><button data-find="' +
                i +
                '">Visit ' +
                place +
                " →</button>",
          )
          .join(""),
    );
    if (complete)
      $("takeCard").onclick = () => {
        requested = true;
        $("panel").close();
      };
    for (const button of document.querySelectorAll("[data-read]"))
      button.onclick = () => read(letters[button.dataset.read]);
    for (const button of document.querySelectorAll("[data-find]"))
      button.onclick = () => {
        const place = letters[button.dataset.find].place;
        arrive(...places.find(([name]) => name === place).slice(1));
      };
  }
  function read(item) {
    found.add(item.id);
    try {
      localStorage.setItem(storage, JSON.stringify([...found]));
    } catch {}
    show(
      item.author + "’s letter",
      "<small>" +
        label() +
        '</small><p style="font:italic 20px/1.55 Georgia">' +
        item.body +
        "</p><p>— " +
        item.author +
        '</p><button id="postbook">' +
        (found.size === 3 ? "Open postcard camera" : "See the other clues") +
        "</button>",
    );
    $("postbook").onclick = journal;
  }
  const post = assemble(scene);
  post.plank(0, 0.79, 0, 0.111, 1.58, 0.11, bronze);
  post.plank(0, 1.46, 0, 0.73, 0.87, 0.125, green);
  post.plank(0, 1.92, 0, 0.84, 0.083, 0.27, bronze);
  const stand = post.finish();
  stand.position.set(0.88, 1.45, -39.88);
  visibility.prop(stand, 20);
  block(0.88, -39.88, 0.73, 0.19);
  const targets = letters.map((item) => {
    const [x, y, z, a] = item.at,
      alt = item.id === "leaf" ? 1.45 : 0;
    const paper = new T.Mesh(
      new T.PlaneGeometry(0.56, 0.69),
      new T.MeshBasicMaterial({
        map: texture((g) => stationery(g, item.lines)),
      }),
    );
    paper.position.set(x, y + alt, z);
    paper.rotation.z = a;
    scene.add(paper);
    visibility.prop(paper, 17);
    const run = () => read(item);
    zone(x, z + 0.51, "Read " + item.author + "’s letter", run, 1.69);
    return { object: paper, run };
  });
  targets.push({ object: machine.root, run: machine.controls });
  return {
    label,
    journal,

    click(ray, p) {
      for (const { object, run } of targets) {
        if (
          object.visible &&
          p.z > object.position.z &&
          object.position.distanceToSquared(p) < 23 &&
          ray.intersectObject(object, true).length
        ) {
          run();
          return true;
        }
      }
      return false;
    },
    update(dt, p, level) {
      doors.update(p, still, level);
      clock();
      machine.update(dt);
      return machine.speed !== 0;
    },
    get speed() {
      return machine.speed;
    },
    finish(canvas) {
      if (!requested) return;
      requested = false;
      postcard(canvas, show);
    },
  };
}
