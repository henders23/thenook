import { rooms } from "./rooms.js";
import { crossing } from "./crossing.js";
import { classroom } from "./classroom.js";
import { shiptable } from "./shiptable.js";
import { entrances, village } from "./village.js";
import { residents } from "./residents.js";
import { landscape, roofline, cupola } from "./landscape.js";
import { institute } from "./institute.js";
import { strategy } from "./strategy.js";
import { study } from "./study.js";
import { lane } from "./lane.js";
import { dryDock } from "./dock.js";
import { host } from "./host.js";
import { bay } from "./bay.js";
import { market } from "./market.js";
import { collection } from "./collection.js";
import { graphics, visibility } from "./graphics.js";
import { router } from "./route.js";
import { pipeline } from "./post.js";
import { catalogue } from "./fallback.js";
import {
  distantCoast,
  yacht,
  headland,
  islandMap,
  spiral,
  top,
  steps,
  flights,
} from "./headland.js";
import { waterfront } from "./waterfront.js";
import { materials, contactShadows } from "./materials.js";
import { ambience } from "./sound.js";
import { harbour } from "./life.js";
import { furnish } from "./interiors.js";
import { weather, garden, lanterns, fireflies } from "./atmosphere.js";
import * as T from "three";
import items from "./items.json";
const $ = (id) => document.getElementById(id),
  canvas = $("world"),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(65, 1, 0.06, 270);
const quality = graphics(),
  visibilitySet = visibility();
let renderer;
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: quality.level > 0 });
} catch {
  catalogue(
    items,
    "This browser could not start WebGL 2. You can still explore the full collection below.",
  );
}
if (renderer) runVillage();
function runVillage() {
  let ended = false;
  canvas.addEventListener("webglcontextlost", () => {
    ended = true;
    sound.dispose();
    window.onresize = window.onkeydown = window.onkeyup = window.onblur = null;
    catalogue(items, "The 3D view stopped. Your projects are available here.");
  });
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const post = pipeline(renderer),
    view = { render: (s, c) => post.render(s, c) };
  const pi = Math.PI,
    V = T.Vector3,
    sin = Math.sin,
    cos = Math.cos;
  let seed = 521;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    pick = (a) => a[Math.floor(rand() * a.length)];
  function resize() {
    renderer.setPixelRatio(quality.pixelRatio(innerWidth, innerHeight));
    renderer.setSize(innerWidth, innerHeight);
    cam.aspect = innerWidth / innerHeight;
    cam.fov = $("world").classList.contains("zoom")
      ? 29
      : cam.aspect < 1
        ? 82
        : 65;
    cam.updateProjectionMatrix();
  }
  window.onresize = resize;
  resize();
  scene.fog = new T.FogExp2(0xffebd4, 0.009);
  const sun = new T.DirectionalLight(0xffe1ae, 2.95),
    skyLight = new T.HemisphereLight(0xd2ebff, 0xffc594, 1.18);
  sun.position.set(28, 19, 14);
  sun.target.position.set(0, 0, -14);
  scene.add(sun, skyLight, sun.target);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -36,
    right: 36,
    bottom: -36,
    top: 36,
    near: 1,
    far: 100,
  });
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.00025;
  const sky = new T.Mesh(
    new T.SphereGeometry(215, 20, 12),
    new T.ShaderMaterial({
      side: T.BackSide,
      uniforms: { night: { value: 0 } },
      vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    }),
  );
  scene.add(sky);
  const sea = new T.Mesh(
    new T.PlaneGeometry(360, 360),
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, night: { value: 0 } },
      vertexShader: `varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
    }),
  );
  sea.rotation.x = -pi / 2;
  sea.position.y = -0.83;
  scene.add(sea);
  weather(sky, sea, rand);
  function texture(draw) {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    let g = c.getContext("2d");
    draw(g);
    const m = new T.CanvasTexture(c);
    m.colorSpace = T.SRGBColorSpace;
    m.anisotropy = 4;
    m.wrapS = m.wrapT = T.RepeatWrapping;
    return m;
  }
  const lights = lanterns(scene, texture);
  const { brick, timber, paving, roof, ready } = materials();
  const foliage = garden(texture, rand),
    sprig = new T.PlaneGeometry();
  const outerRock = new T.IcosahedronGeometry(0.58, 1);
  const rockPts = outerRock.attributes.position;
  for (let i = 0; i < rockPts.count; i++) {
    let x = rockPts.getX(i),
      y = rockPts.getY(i),
      z = rockPts.getZ(i),
      n = 1 + 0.18 * sin(31 * x + 23 * y + 14 * z);
    rockPts.setXYZ(i, x * n, y * n, z * n);
  }
  outerRock.computeVertexNormals();
  const rocks = brick.clone();
  rocks.flatShading = true;
  rocks.bumpScale = 0.012;

  const ridge = (z) => 1.45 * T.MathUtils.smoothstep(-z, 35, 37);
  const boxGeo = new T.BoxGeometry(),
    roundGeo = new T.CylinderGeometry(0.5, 0.5, 1, 16),
    leafGeo = new T.IcosahedronGeometry(0.57),
    coneGeo = new T.ConeGeometry(0.5, 1, 12),
    ballGeo = new T.SphereGeometry(0.5, 24, 16);
  const groups = new Map(),
    solid = new T.MeshStandardMaterial(),
    glow = new T.MeshBasicMaterial();
  let root = scene;
  const teal = 0x237575,
    brown = 0x673f28,
    cream = 0xffedcd,
    iron = 0x233939,
    gold = 0xd6973e;
  function shape(
    geo,
    x,
    y,
    z,
    w,
    h,
    d,
    col,
    mat = solid,
    rz = 0,
    ry = 0,
    rx = 0,
  ) {
    if (
      [0x244858, 0x264855, 0x314552, 0x80c6ce, 0x284957, 0x527982].includes(col)
    ) {
      mat = lights.glass;
      col = 0xffffff;
    }
    let o = new T.Mesh(geo, mat);
    o.position.set(x, y + (root === scene ? ridge(z) : 0), z);
    o.rotation.set(rx, ry, rz, "YXZ");
    o.scale.set(w, h, d);
    if (root !== scene) {
      o.material = mat.clone();
      o.material.color.set(col);
      root.add(o);
      return o;
    }
    o.updateMatrix();
    // Partition common instances so distant streets behind the viewer are culled.
    let key = geo.uuid + mat.uuid;
    if (geo === boxGeo || geo === sprig || geo === leafGeo)
      key += Math.floor((x + 10) / 20) + ":" + Math.floor((z + 14) / 18);
    if (!groups.has(key)) groups.set(key, { geo, mat, list: [] });
    groups.get(key).list.push([o.matrix, col]);
    return o;
  }
  const box = (...a) => shape(boxGeo, ...a),
    cyl = (...a) => shape(roundGeo, ...a),
    leaf = (...a) => shape(leafGeo, ...a);
  function flush() {
    const options = new Map([
      [
        roundGeo,
        [8, 12, 16].map((n) => new T.CylinderGeometry(0.5, 0.5, 1, n)),
      ],
      [ballGeo, [8, 12, 18].map((n) => new T.SphereGeometry(0.5, n, n * 0.67))],
      [outerRock, [new T.IcosahedronGeometry(0.57, 0), outerRock, outerRock]],
      [
        coneGeo,
        [new T.ConeGeometry(0.5, 1, 6), new T.ConeGeometry(0.5, 1, 9), coneGeo],
      ],
    ]);
    for (const { geo, mat, list } of groups.values()) {
      let m = new T.InstancedMesh(geo, mat, list.length);
      m.castShadow = mat !== glow;
      m.receiveShadow = mat !== glow && mat !== foliage && mat !== oakLeaves;
      list.forEach(([tr, c], i) => {
        m.setMatrixAt(i, tr);
        m.setColorAt(i, new T.Color(c));
      });
      scene.add(m);
      visibilitySet.batch(m, list, options.get(geo) || [geo, geo, geo]);
    }
    groups.clear();
  }
  function sign(x, y, z, title, w = 2, angle = 0) {
    let map = texture((g) => {
      g.canvas.height = 128;
      g.scale(1, 0.25);
      g.fillStyle = "#184743";
      g.fillRect(0, 0, 512, 512);
      g.strokeStyle = "#e7c782";
      g.lineWidth = 9;
      g.strokeRect(10, 20, 492, 472);
      g.scale(1, 4);
      g.fillStyle = "#fff4cf";
      g.textAlign = "center";
      g.font = "bold 54px Georgia";
      g.fillText(title, 256, 81, 453);
    });
    let m = new T.Mesh(
      new T.PlaneGeometry(w, w / 4),
      new T.MeshBasicMaterial({ map }),
    );
    m.position.set(x, y + ridge(z), z);
    scene.add(m);
    m.rotation.y = angle;
    visibilitySet.prop(m, 22);
  }
  const walls = [],
    zones = [];
  function block(x, z, w, d) {
    walls.push([x, z, w / 2 + 0.23, d / 2 + 0.23]);
  }
  function zone(x, z, label, run, r = 2.6) {
    zones.push({ x, z, label, run, r });
  }
  // Stone quays, timber landing and pub bridge
  const land = [
    [0, -9, 23, 18],
    [-5, -25, 43, 22],
    [0, -40, 35, 14],
    [28, -22, 14, 14],
    [18.5, -21, 6, 3.6],
    [0, 6, 3.6, 12],
  ];
  for (let [x, z, w, d] of land.slice(0, -1)) {
    const geo = new T.BoxGeometry(
        w,
        1.5,
        d,
        w === 6 ? 40 : 1,
        1,
        Math.ceil(d * 4),
      ),
      uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (uv.getX(i) * (Math.abs(geo.attributes.normal.getX(i)) > 0.5 ? d : w)) /
          3.7,
        (uv.getY(i) *
          (Math.abs(geo.attributes.normal.getY(i)) > 0.5 ? d : 1.5)) /
          3.7,
      );
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++)
      if (pos.getY(i) > 0) pos.setY(i, pos.getY(i) + ridge(z + pos.getZ(i)));
    if (w === 6)
      for (let i = 0; i < pos.count; i++)
        if (pos.getY(i) < 0)
          pos.setY(
            i,
            -0.75 +
              1.32 * Math.sqrt(Math.max(0, 1 - (pos.getX(i) / 2.34) ** 2)),
          );
    geo.computeVertexNormals();
    const m = new T.Mesh(geo, paving);
    m.position.set(
      x,
      -0.75 + (w === 43 ? -0.007 : w === 35 ? 0.006 : w === 6 ? 0.009 : 0),
      z,
    );
    m.receiveShadow = true;
    scene.add(m);
  }
  for (let i = 0; i < 40; i++)
    box(
      0,
      -0.1,
      0.15 + i * 0.3,
      3.6,
      0.2,
      0.29,
      pick([0xe5b184, 0xf1c797, 0xd4a883]),
      timber,
    );
  for (let s of [-1, 1]) {
    for (let z = 0; z <= 12; z += 3) {
      cyl(1.78 * s, -0.15, z, 0.28, 1.8, 0.28, brown, timber);
      for (let j = 0; j < 4; j++)
        cyl(1.78 * s, 0.38 + 0.055 * j, z, 0.33, 0.047, 0.33, 0xd3ad73);
    }
    for (let j = 0; j <= 12; j++) {
      let x = 16 + j * 0.418,
        z = -21 + s * 1.65;
      box(x, 0.29, z, 0.417, 0.58, 0.27, cream, brick);
      box(x, 0.61, z, 0.416, 0.09, 0.39, 0xd3a97e);
      if (j % 3 === 0) cyl(x, 0.81, z, 0.065, 0.4, 0.065, iron);
    }
    box(18.52, 0.99, -21 + s * 1.65, 5.07, 0.083, 0.083, brown);

    block(18.5, -21 + s * 1.65, 5.2, 0.3);
  }
  for (let [x, z, w, d] of land.slice(0, 4))
    for (let s of [-1, 1])
      for (let i = 0; i < 50; i++) {
        let a = x + s * (w / 2 + 0.5),
          b = z + (rand() - 0.5) * d;
        if (i % 2) {
          a = x + (rand() - 0.5) * w;
          b = z + s * (d / 2 + 0.45);
        }
        if (
          land.some(
            ([u, v, l, k]) =>
              Math.abs(a - u) < l / 2 + 0.2 && Math.abs(b - v) < k / 2 + 0.2,
          )
        )
          continue;
        shape(
          outerRock,
          a,
          -0.97 - rand() * 0.14,
          b,
          1 + rand() * 2,
          1 + rand() * 1.15,
          2,
          pick([0xb3a189, 0xe3d5ba, 0x88796b]),
          rocks,
          rand() * 0.4,
          rand() * 3,
        );
      }
  const coastQuality = distantCoast(scene, rand);
  yacht({ box, cyl, shape, ballGeo, solid, teal, brown, cream });
  function pot(x, z) {
    cyl(x, 0.27, z, 0.56, 0.54, 0.56, 0xb55931);
    cyl(x, 0.51, z, 0.64, 0.1, 0.64, 0xdf8553);
    for (let j = 0; j < 16; j++) {
      let u = x + rand() * 0.6 - 0.3,
        v = z + rand() * 0.6 - 0.3;
      leaf(u, 0.75, v, 0.25, 0.6, 0.24, 0x57763e, solid, rand() - 0.5);
      leaf(
        u,
        1 + rand() * 0.2,
        v,
        0.18,
        0.17,
        0.2,
        pick([0xffb24c, 0xeb4779, 0xffece0]),
      );
    }
    block(x, z, 0.47, 0.47);
  }
  const trees = [];
  const oakLeaves = new T.MeshLambertMaterial({
    side: T.DoubleSide,
    alphaTest: 0.53,
  });
  function tree(x, z, h = 5) {
    block(x, z, 0.65, 0.65);
    trees.push([x, ridge(z), z, h]);
    // Crossed leaf sprays around the six leaders of the shared oak.
    for (let i = 0; i < 6; i++) {
      let a = (i * pi) / 3 + trees.length * 2.4;
      for (let j = 0; j < 4; j++) {
        let b = a + (rand() - 0.5) * 1.36;
        let r = h * (0.13 + rand() * 0.29);
        let xx = x + cos(b) * r,
          zz = z + sin(b) * r,
          yy = h * (0.94 + rand() * 0.16) - r * 0.63;
        for (let n = 0; n < 2; n++)
          shape(
            sprig,
            xx,
            yy + ridge(z) - ridge(zz),
            zz,
            h * 0.56,
            h * 0.41,
            1,
            pick([0xffffff, 0xefffc0, 0xffebbd]),
            oakLeaves,
            rand() - 0.5,
            b + n * pi * 0.5,
            rand() * 1.4 - 0.7,
          );
      }
    }
  }
  function windowAt(x, z, y = 1.85) {
    box(x, y, z, 1.34, 1.84, 0.16, cream);
    box(x, y, z + 0.1, 1.12, 1.62, 0.09, 0x264855);
    box(x, y, z + 0.16, 0.07, 1.62, 0.06, cream);
    box(x, y, z + 0.16, 1.12, 0.065, 0.06, cream);
    for (let s of [-1, 1]) {
      box(x + s * 0.91, y, z, 0.45, 1.74, 0.18, teal, timber);
      for (let j = -3; j <= 3; j++)
        box(x + s * 0.91, y + j * 0.2, z + 0.1, 0.41, 0.05, 0.06, 0x215652);
    }
    box(x, y - 0.94, z, 1.6, 0.12, 0.47, cream);
  }
  const stacks = [],
    doors = entrances(scene);
  const trimRoof = roofline({
    box,
    shape,
    timber,
    solid,
    brick,
    iron,
    cream,
    teal,
  });
  function house(x, f, w, d, h, name, open = false, col = cream) {
    const z = f - d / 2;
    if (open) {
      if (name !== "Shipyard") doors.install(x, f, w, h, name);
      // Roof vents and painted bargeboards
      for (let side of [-1, 1]) {
        box(
          x + side * w * 0.25,
          h + w * 0.117,
          f + 0.51,
          w * 0.58 + 0.3,
          0.165,
          0.12,
          side === 1 ? brown : 0x733e2a,
          timber,
          -side * 0.44,
        );
        box(
          x + side * w * 0.25,
          h + w * 0.117 - 0.11,
          f + 0.49,
          w * 0.56,
          0.047,
          0.12,
          cream,
          solid,
          -side * 0.44,
        );
      }
      if (!["Schoolhouse", "Workshop"].includes(name)) {
        cyl(
          x,
          h + 0.72,
          f + 0.08,
          0.88,
          0.14,
          0.88,
          cream,
          solid,
          0,
          0,
          pi / 2,
        );
        cyl(x, h + 0.72, f + 0.18, 0.69, 0.1, 0.69, teal, solid, 0, 0, pi / 2);
        for (let i = -2; i <= 2; i++)
          box(
            x,
            h + 0.72 + i * 0.11,
            f + 0.25,
            0.54 - 0.028 * i * i,
            0.04,
            0.08,
            cream,
          );
      }
      box(x, h / 2, f - d, w, h, 0.24, col, brick);
      block(x, f - d, w, 0.24);
      for (let s of [-1, 1]) {
        if (name === "Paul’s Study" && s === 1) {
          const edge = x + w / 2 - 0.12;
          for (const side of [-1, 1])
            box(edge, h / 2, z + side * 2.32, 0.24, h, 1.36, col, brick);
          box(edge, 0.5, z, 0.24, 1, 3.28, col, brick);
          box(edge, (h + 3) / 2, z, 0.24, h - 3, 3.28, col, brick);
        } else box(x + s * (w / 2 - 0.12), h / 2, z, 0.24, h, d, col, brick);
        block(x + s * (w / 2 - 0.12), z, 0.24, d);
        box(x + s * (w / 2 - 0.75), h / 2, f, 1.5, h, 0.26, col, brick);
        block(x + s * (w / 2 - 0.75), f, 1.5, 0.26);
        box(
          x + s * (w / 2 - 0.85),
          1.57,
          f + 0.19,
          1.36,
          3.14,
          0.16,
          teal,
          timber,
        );
        for (let j of [0.32, 2.72])
          box(x + s * (w / 2 - 0.85), j, f + 0.3, 1.38, 0.11, 0.09, 0x114342);
      }
      box(x, h - 0.42, f, w, 0.84, 0.3, col, brick);
      for (let j = 0; j < 6; j++)
        box(x, h - 0.16, f - (j * d) / 6, w, 0.32, 0.2, brown, timber);
      cyl(x, h - 0.6, z, 0.65, 0.18, 0.65, gold);
      cyl(x, h - 0.71, z, 0.46, 0.08, 0.46, 0xffda79, glow);
    } else {
      box(x, h / 2, z, w, h, d, col, brick);
      block(x, z, w, d);
      box(x, 1.37, f, 1.62, 2.75, 0.2, teal, timber);
      cyl(x + 0.53, 1.2, f + 0.15, 0.12, 0.12, 0.12, gold);
      for (let s of [-1, 1]) {
        windowAt(x + s * w * 0.31, f);
        if (h > 5.5) windowAt(x + s * w * 0.31, f, 4.6);
      }
    }
    for (let s of [-1, 1]) {
      const slope = 0.44;
      box(
        x + (s * w) / 4,
        h + w * 0.117,
        z,
        w * 0.58 + 0.3,
        0.23,
        d + 0.9,
        0xffffff,
        roof,
        -s * slope,
      );
      for (let j = 0; j <= Math.floor(d * 3) + 2; j++) {
        cyl(
          x + s * (w * 0.512 + 0.06),
          h - 0.015,
          f + 0.36 - j / 3,
          0.18,
          0.39,
          0.18,
          pick([0xc8744b, 0xb45d3a, 0xaf5534]),
          solid,
          -s * (pi / 2 + 0.44),
        );
      }
      box(x + s * w * 0.5, h - 0.1, z, 0.22, 0.25, d + 0.6, brown);
    }
    trimRoof(x, z, w, h, d, col, name);
    // High casements along the two formerly blank walls facing the square.
    if (name === "Curious Shop" || name === "Paul’s Study") {
      const side = x < 0 ? 1 : -1;
      const edge = x + side * w * 0.5;
      for (const u of [z - 1.36, z + 1.36]) {
        box(edge, 2.96, u, 0.16, 2.26, 1.43, cream);
        box(edge + side * 0.11, 2.96, u, 0.075, 2.056, 1.21, 0x264855);
        box(edge + side * 0.17, 2.96, u, 0.052, 2.124, 0.059, cream);
        for (const y of [2.596, 3.361])
          box(edge + side * 0.17, y, u, 0.053, 0.048, 1.22, cream);
        box(edge + side * 0.133, 1.824, u, 0.443, 0.139, 1.685, cream, brick);
        for (const d of [-1, 1]) {
          box(
            edge + side * 0.083,
            2.96,
            u + d * 0.951,
            0.135,
            2.132,
            0.391,
            teal,
            timber,
          );
          for (const y of [2.192, 3.702])
            box(
              edge + side * 0.151,
              y,
              u + d * 0.951,
              0.038,
              0.059,
              0.397,
              iron,
            );
        }
      }
    }
    if (open) {
      for (let side of [-1, 1]) {
        for (let j = 0; j < 4; j++)
          box(
            x + side * (w / 2 - 0.79),
            3.19 + ((h - 3.2) * (j + 0.5)) / 4,
            f + 0.18,
            1.49,
            (h - 3.2) / 4 - 0.03,
            0.12,
            teal,
            timber,
          );
      }
      for (let s of [-1, 1]) {
        for (let j = 0; j < 7; j++)
          box(
            x + s * (w / 2 - 0.28 - j * 0.18),
            1.57,
            f + 0.285,
            0.018,
            3.12,
            0.02,
            0x154d49,
          );
        box(
          x + s * (w / 2 - 0.85),
          1.5,
          f + 0.32,
          1.73,
          0.095,
          0.06,
          0x155757,
          solid,
          s * 0.94,
        );
        box(
          x + s * (w / 2 - 2.4),
          1.64,
          f + 0.18,
          0.155,
          3.3,
          0.25,
          brown,
          timber,
        );
        cyl(x + s * (w / 2 - 2.05), 2.5, f + 0.58, 0.08, 0.63, 0.08, iron);
        shape(
          coneGeo,
          x + s * (w / 2 - 2.05),
          2.28,
          f + 0.58,
          0.41,
          0.24,
          0.41,
          iron,
        );
        cyl(
          x + s * (w / 2 - 2.05),
          2.05,
          f + 0.58,
          0.24,
          0.29,
          0.24,
          0xffdc85,
          glow,
        );
        lights.add(x + s * (w / 2 - 2.05), 2.05, f + 0.74, 1.85);
        box(x + s * (w / 2 - 2.05), 2.81, f + 0.4, 0.08, 0.09, 0.46, iron);
      }
      for (let j = 0; j < 15; j++)
        box(
          x,
          0.016,
          z - d / 2 + ((j + 0.5) * d) / 15,
          w - 0.52,
          0.025,
          d / 15 - 0.01,
          pick([0xad7854, 0xc29165, 0xc18559]),
          timber,
        );
    }
    box(x, h - 0.03, f + 0.18, w + 0.32, 0.21, 0.26, brown, timber);
    if (name)
      sign(
        x,
        name === "Workshop" ? 3.46 : name === "Institute" ? 3.924 : h - 0.49,
        name === "Workshop"
          ? -3.37
          : name === "Institute"
            ? f + 0.56
            : f + 0.29,
        name,
        Math.min(w * 0.55, 3),
      );
    // Glazed back windows and chimney stacks visible from the lighthouse
    if (name !== "Institute") {
      for (let s of [-1, 1]) {
        let a = x + s * w * 0.265;
        box(a, 2, f - d - 0.14, 1.42, 1.78, 0.12, cream);
        box(a, 2, f - d - 0.215, 1.23, 1.57, 0.07, 0x314552);
        for (let k of [-1, 1])
          box(a + k * 0.94, 2, f - d - 0.175, 0.46, 1.8, 0.14, teal, timber);
        box(a, 2, f - d - 0.27, 0.066, 1.61, 0.06, cream);
        box(a, 2, f - d - 0.27, 1.26, 0.067, 0.06, cream);
      }
      let a = x + w * 0.31;
      if (
        ["Schoolhouse", "Workshop", "Smuggler’s Rest", "Curious Shop"].includes(
          name,
        )
      )
        stacks.push([a, h + 2.67, f - d * 0.72 + 0.21, name === "Workshop"]);
      box(a, h + 1, f - d * 0.72, 0.65, 2.45, 0.74, cream, brick);
      box(a, h + 2.25, f - d * 0.72, 0.86, 0.18, 0.96, brown);
      for (let s of [-1, 1])
        cyl(a, h + 2.49, f - d * 0.72 + s * 0.21, 0.28, 0.36, 0.28, 0x99402a);
    }
    if (name !== "Schoolhouse" && name !== "Workshop")
      for (let j = 0; j < 38; j++) {
        let t = rand(),
          u = x - w * 0.48 + w * 0.25 * t;
        shape(
          sprig,
          u,
          h - 0.24 - rand() * (1.9 - 1.75 * t),
          f + 0.4,
          0.79,
          0.74,
          1,
          pick([0x576323, 0x934246, 0xe32c6c, 0xf96094, 0x456632]),
          foliage,
          rand(),
        );
      }
    pot(x + w * 0.5 - 0.4, f + 0.6);
  }
  house(-6, -5, 8, 7, 4.2, "Schoolhouse", true);
  house(6, -5, 8, 7, 4.65, "Workshop", true);
  waterfront({
    shape,
    box,
    cyl,
    leaf,
    sign,
    solid,
    timber,
    brick,
    roof,
    glow,
    ballGeo,
    teal,
    cream,
    iron,
    gold,
    brown,
    sprig,
    foliage,
    rand,
  });
  for (let x of [3.27, 8.73]) block(x, -3.98, 0.22, 0.22);
  box(-6, 2.1, -11.78, 5, 2.4, 0.1, brown);
  box(-6, 2.1, -11.69, 4.8, 2.2, 0.1, 0x214237);
  function desk(x, z) {
    box(x, 0.84, z, 1.85, 0.14, 0.97, 0xcc884a, timber);
    block(x, z, 1.85, 0.97);
    for (let i of [-0.8, 0.8])
      for (let j of [-0.37, 0.37])
        box(x + i, 0.43, z + j, 0.1, 0.86, 0.1, brown);
  }
  for (let x of [-8, -4])
    for (let z of [-7, -9.7]) {
      desk(x, z);
      for (let i = 0; i < 3; i++)
        box(
          x + 0.39,
          0.95 + 0.095 * i,
          z,
          0.48,
          0.088,
          0.35,
          pick([teal, 0x9a3830, cream]),
          solid,
          0,
          rand() * 0.45,
        );
      box(x - 0.35, 0.926, z, 0.52, 0.018, 0.67, cream);
    }
  cyl(-4, 1.12, -6.74, 0.058, 0.49, 0.058, iron);
  cyl(-4, 0.95, -6.74, 0.32, 0.06, 0.32, iron);
  shape(ballGeo, -4, 1.52, -6.74, 0.34, 0.58, 0.33, iron);
  for (let i = -3; i <= 3; i++)
    cyl(
      -4,
      1.52 + i * 0.057,
      -6.74,
      0.35 - 0.01 * i * i,
      0.027,
      0.35 - 0.01 * i * i,
      0xcca45c,
    );
  sign(-4, 0.71, -6.49, "Speakathon", 1.28);
  sign(-8, 0.71, -6.49, "Draft Lab", 1.2);
  desk(6, -7.6);
  desk(8, -10.7);
  for (let i = 0; i < 8; i++) {
    box(6, 1.1 + i * 0.32, -11.65, 5, 0.09, 0.4, brown);
    for (let j = 0; j < 6; j++)
      box(
        4 + rand() * 4,
        1.26 + i * 0.32,
        -11.65,
        0.3,
        0.21,
        0.2,
        pick([gold, teal, cream]),
      );
  }
  const ship = new T.Group();
  scene.add(ship);
  ship.position.set(6, 1.56, -7.6);
  ship.rotation.y = 0.52;
  ship.rotation.x = 0.22;
  cyl(6, 1.13, -7.6, 0.06, 0.49, 0.06, gold);
  sign(6, 0.71, -7.09, "Prototype", 1.32);
  house(-18, -18, 11, 10, 6.4, "Shipyard", true);
  house(-7, -17, 7, 6, 5.8, "Curious Shop", true, 0xffdb9e);
  house(9, -17, 7, 6, 5.7, "Paul’s Study", true, 0xffb793);
  house(28, -22, 9, 6, 4.9, "Smuggler’s Rest", true);
  house(0, -29, 10, 6, 5, "Institute");
  cyl(0, 6.18, -32, 7.94, 2.45, 7.94, cream, brick);
  shape(ballGeo, 0, 7.36, -32, 8.26, 5.96, 8.26, 0x4e9286);
  cupola({
    box,
    cyl,
    shape,
    scene,
    solid,
    glow,
    brick,
    cream,
    teal,
    iron,
    lights,
  });
  for (let x of [-19, -11, 10]) house(x, -30, 7, 5, 4.4, "");
  for (let i of [-1, 1]) cyl(-14 + i * 2.5, 3, -41, 3, 6, 3, cream, brick);
  box(-14, 1.9, -41, 4, 3.8, 1, cream, brick);
  block(-14, -41, 8, 3);
  for (let i = -4; i <= 4; i++)
    box(-14 + i, 4, -41, 0.57, 1, 0.97, cream, brick);
  cyl(12, 8, -42, 4.5, 16, 4.5, 0xfff8e3);
  block(12, -42, 7.15, 7.15);
  for (let y of [12.4, 15.8]) cyl(12, y, -42, 4.75, 0.6, 4.75, 0xb84323);
  cyl(12, 16.25, -42, 5.4, 0.36, 5.4, iron);
  cyl(12, 17.5, -42, 3, 2.3, 3, 0xffd572, glow);
  for (let j = 0; j < 8; j++)
    cyl(
      12 + 1.52 * cos((j * pi) / 4),
      17.5,
      -42 + 1.52 * sin((j * pi) / 4),
      0.15,
      2.3,
      0.15,
      iron,
    );
  shape(coneGeo, 12, 19.3, -42, 4.4, 1.7, 4.4, iron);
  function bench(x, z) {
    for (let j = 0; j < 4; j++)
      box(x, 0.52, z + j * 0.16, 2.6, 0.1, 0.14, brown, timber);
    for (let j = 0; j < 3; j++)
      box(x, 0.77 + j * 0.2, z, 2.6, 0.15, 0.11, brown, timber);
    for (let s of [-1, 1]) box(x + s, 0.29, z + 0.2, 0.14, 0.58, 0.5, iron);
    block(x, z + 0.2, 2.6, 0.62);
    zone(x, z + 1, "Sit on the bench", () => sit(x, z));
  }
  tree(-9.7, -2.1, 5.3);
  bench(-7.8, -1.6);
  for (let [x, z] of [
    [-12, -17],
    [4, -15],
    [13, -20],
    [24, -18],
    [-24.88, -30.86],
    [7, -27],
    [-5, -26],
    [-10, -37],
    [-17, -33],
  ])
    tree(x, z);
  for (let x = -7; x <= 5; x += 4)
    for (let z of [-38, -45]) tree(x, z, 4 + rand());
  bench(-1, -40);
  for (let [x, z] of [
    [-10.7, -1],
    [10.7, -1],
    [1.6, -13],
    [14, -16],
    [22, -19],
    [31, -17],
    [-13, -25],
    [6, -37],
  ]) {
    cyl(x, 1.55, z, 0.09, 3.1, 0.09, iron);
    lights.add(x, 3.22 + ridge(z), z + 0.16, 2.5);
    cyl(x, 3.22, z, 0.34, 0.53, 0.34, 0xffdc8c, glow);
    shape(coneGeo, x, 3.62, z, 0.6, 0.33, 0.6, iron);
    block(x, z, 0.1, 0.1);
  }
  // Mooring lines, flags, flowers and details at eye level
  for (let side of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 10; k++) {
        const h = (i) => 0.45 - 0.29 * sin((i * pi) / 10);
        box(
          1.78 * side,
          (h(k) + h(k + 1)) / 2,
          j * 3 + 0.15 + k * 0.3,
          0.055,
          0.056,
          0.32,
          0xae7f4c,
          timber,
          0,
          0,
          Math.atan((h(k) - h(k + 1)) / 0.3),
        );
      }
    for (let j = 0; j < 40; j++)
      for (let l of [-1, 1])
        cyl(
          side * 1.45,
          0.002,
          0.15 + j * 0.3 + l * 0.07,
          0.034,
          0.01,
          0.034,
          iron,
        );
    for (let j = 0; j < 5; j++)
      cyl(side * 1.78, 0.749, 3 * j, 0.29, 0.04, 0.29, 0xae8050);
  }
  for (let x of [-3.9, 3.9]) {
    cyl(x, 2.95, -4.95, 0.075, 5.9, 0.075, iron);
    cyl(x, 5.95, -4.95, 0.15, 0.16, 0.15, gold);
  }
  for (let i = 0; i < 30; i++) {
    let x = -3.9 + 0.26 * (i + 0.5),
      y = 4.65 + 0.069 * x * x;
    box(x, y, -4.88, 0.28, 0.024, 0.024, brown, solid, Math.atan(0.138 * x));
    if (!(i % 2)) {
      cyl(x, y - 0.105, -4.855, 0.024, 0.2, 0.024, iron);
      shape(ballGeo, x, y - 0.21, -4.855, 0.116, 0.145, 0.116, 0xffdf9b, glow);
      lights.add(x, y - 0.21, -4.855, 0.85);
    }
    if (i % 2)
      shape(
        coneGeo,
        x,
        y - 0.245,
        -4.88,
        0.33,
        0.49,
        0.038,
        [teal, cream, 0xef992c, 0xd25331][((i - 1) / 2) % 4],
        solid,
        pi + 0.138 * x,
      );
  }
  for (let x of [-4.1, -3.4, 2.55, 8, 8.72]) pot(x, -3.87);

  for (let i = 0; i < 16; i++) {
    let x = -7.97 + i * 0.26;
    box(
      x,
      2.04 + 0.42 * sin(i * 0.45),
      -11.61,
      0.265,
      0.021,
      0.018,
      cream,
      solid,
      0.59 * cos(i * 0.45),
    );
  }
  for (let i = 0; i < 4; i++) {
    box(-4.35, 1.44 + i * 0.31, -11.6, 0.57, 0.018, 0.012, cream);
    box(-7.8, 1.64 + i * 0.31, -11.6, 0.56, 0.018, 0.012, cream);
  }
  for (let x of [-8, -4]) {
    for (let z of [-7, -9.7]) {
      box(x, 0.48, z - 0.76, 0.68, 0.12, 0.5, brown, timber);
      for (let s of [-1, 1])
        box(x + 0.27 * s, 0.56, z - 0.92, 0.065, 1.09, 0.08, brown);
      box(x, 0.97, z - 0.91, 0.61, 0.23, 0.07, 0x9a542d, timber);
      block(x, z - 0.78, 0.64, 0.43);
    }
  }
  for (let x of [-9.78, -2.22, 2.22, 9.78]) {
    let s = x === -9.78 || x === 2.22 ? 1 : -1;
    for (let z of [-7.6, -10.3]) {
      box(x + s * 0.04, 2, z, 0.08, 1.9, 1.64, 0x80c6ce);
      for (let j of [-1, 0, 1]) {
        box(x + s * 0.1, 2, z + j * 0.83, 0.1, 2, 0.08, cream);
        box(x + s * 0.1, 2 + j * 0.94, z, 0.1, 0.08, 1.7, cream);
      }
    }
  }
  const updateLandscape = landscape(scene, trees, oakLeaves);
  // Fruit clusters on a shared low-poly mesh.
  for (let x = -7; x <= 5; x += 4)
    for (let z of [-38, -45])
      for (let i = 0; i < 19; i++) {
        const a = i * 2.4;
        leaf(
          x + 1.51 * cos(a),
          2.98 + 0.36 * sin(i * 1.77),
          z + 1.51 * sin(a),
          0.143,
          0.164,
          0.143,
          0xf3911c,
        );
      }
  // A dedicated game at each table, and an unobstructed path to the inn
  for (let [x, z, id] of [
    [25, -20, 24],
    [31, -20, 22],
    [25, -17, 23],
    [31, -17, 25],
  ]) {
    cyl(x, 0.46, z, 0.2, 0.92, 0.2, brown);
    cyl(x, 0.94, z, 1.58, 0.13, 1.58, 0xae6a34, timber);
    box(x, 1.03, z, 0.5, 0.03, 0.32, cream);
    cyl(x, 1.06, z, 0.1, 0.04, 0.1, 0xba271d);
    sign(x, 0.81, z + 0.8, items[id].title, 1.22);
    block(x, z, 1.3, 1.3);
    for (let s of [-1, 1]) {
      cyl(x + s * 1.13, 0.28, z, 0.27, 0.56, 0.27, brown);
      cyl(x + s * 1.13, 0.57, z, 0.51, 0.11, 0.51, teal);
      block(x + s * 1.13, z, 0.4, 0.4);
    }
    zone(x, z, "Play " + items[id].title, () => detail(id), 2.3);
  }
  // Keep the two game stands to either side of the central gate.
  sign(-14, 1.64, -40.11, "Strategy room", 1.84);

  for (const side of [-1, 1]) {
    box(-14 + side * 0.994, 1.25, -40.31, 0.183, 2.52, 0.32, cream, brick);

    cyl(-14 + side * 1.64, 2.47, -39.423, 0.234, 0.441, 0.234, 0xffce71, glow);
    lights.add(-14 + side * 1.64, 3.92, -39.294, 1.26);
  }
  for (let x of [-16.34, -11.66]) {
    desk(x, -39.4);
    const id = x < -14 ? 20 : 21;
    zone(x, -38.95, items[id].title, () => detail(id), 1.8);
    sign(x, 0.69, -38.89, items[id].title, 1.63);
    box(x, 0.943, -39.4, 1.67, 0.052, 0.89, 0x788e48);
    for (let s of [-1, 1]) {
      let m = x + 0.56 * s;
      cyl(m, 1.12, -39.4, 0.177, 0.33, 0.177, cream, brick);
      shape(
        coneGeo,
        m,
        1.39,
        -39.4,
        0.24,
        0.27,
        0.24,
        s === 1 ? teal : 0xb53c21,
      );
      cyl(m, 1.52, -39.4, 0.014, 0.32, 0.014, brown);
      box(m + 0.09, 1.63, -39.4, 0.18, 0.099, 0.02, s === 1 ? teal : 0xb53c21);
      for (let j = 0; j < 5; j++) {
        cyl(
          x + 0.26 * s,
          1.09,
          -39.74 + 0.15 * j,
          0.049,
          0.145,
          0.049,
          s === 1 ? teal : 0xb53c21,
        );
      }
    }
    for (let k = 0; k < 9; k++)
      leaf(
        x + rand() * 1.4 - 0.7,
        0.95,
        -39.4 + rand() * 0.68 - 0.34,
        0.28,
        0.24,
        0.25,
        pick([0x557557, 0x849751, 0xae8453]),
      );
  }
  for (let s of [-1, 1]) {
    let x = s * 2.8;
    cyl(x, 1.72, -26, 0.16, 3.44, 0.16, iron);
    shape(ballGeo, x, 3.51, -26, 0.5, 0.5, 0.5, 0xffdf93, glow);
    block(x, -26, 0.18, 0.18);
  }
  // Eaves and striped awning at the shop
  for (let i = 0; i < 13; i++) {
    box(
      -10 + i * 0.5,
      3.02,
      -16.37,
      0.5,
      0.09,
      1.38,
      i % 2 ? cream : 0xd27e36,
      solid,
      0,
      0,
      0.23,
    );
    box(-10 + i * 0.5, 2.75, -15.72, 0.5, 0.3, 0.08, i % 2 ? cream : 0xd27e36);
  }
  furnish({
    box,
    cyl,
    shape,
    ballGeo,
    coneGeo,
    block,
    sign,
    zone,
    detail,
    directory,
    solid,
    timber,
    glow,
    brick,
    items,
    rand,
  });
  // Copper lantern atop the institute, window arcade and clock
  cyl(0, 11.12, -32, 1.02, 0.56, 1.02, 0x37554b);
  shape(coneGeo, 0, 11.76, -32, 1.65, 0.91, 1.65, 0x357662);
  for (let i = 0; i < 16; i++) {
    let a = (i * pi) / 8;
    cyl(3.99 * cos(a), 6.32, -32 + 3.99 * sin(a), 0.21, 2.09, 0.21, 0xc49859);
    let b = a + pi / 16;
    box(
      3.99 * cos(b),
      6.35,
      -32 + 3.99 * sin(b),
      0.82,
      1.5,
      0.13,
      0x284957,
      solid,
      0,
      pi / 2 - b,
    );
    box(4.09 * cos(b), 6.35, -32 + 4.09 * sin(b), 0.048, 1.5, 0.048, cream);
  }

  cyl(0, 4.78, -28.87, 0.94, 0.2, 0.94, gold, solid, 0, 0, pi / 2);
  cyl(0, 4.78, -28.73, 0.79, 0.1, 0.79, cream, solid, 0, 0, pi / 2);
  const life = harbour(scene),
    sound = ambience($("audio"), $("music"));
  zones.push(life.interaction);
  const updateBay = bay(scene, stacks, sea);
  const stall = market({
    scene,
    block,
    zone,
    sign,
    visibility: visibilitySet,
    show,
    items,
  });
  zones.push(stall.interaction);
  const locals = residents({ scene, block, zones, show, detail, ridge, items });
  const home = { x: 0.94, y: 0, z: 5.19, angle: -0.28, r: 3.05 };
  const guideZone = {
    ...home,
    label: "Talk to Paul Hendrie",
    run: () => paul.greet(),
  };
  zones.push(guideZone);
  for (let side of [-1, 1])
    for (let z of [0, 6, 12]) {
      const x = side * 1.78;
      cyl(x, 0.91, z, 0.175, 0.28, 0.175, 0xffda82, glow);
      cyl(x, 1.065, z, 0.23, 0.05, 0.23, iron);
      shape(coneGeo, x, 1.16, z, 0.29, 0.16, 0.29, teal);
      for (let j = 0; j < 4; j++)
        cyl(
          x + 0.088 * cos((j * pi) / 2),
          0.91,
          z + 0.088 * sin((j * pi) / 2),
          0.021,
          0.29,
          0.021,
          iron,
        );
      lights.add(x, 0.91, z, 1.25);
    }
  lights.add(12, 18.95, -40.45, 6);

  study({
    glow,
    scene,
    box,
    cyl,
    shape,
    ballGeo,
    timber,
    solid,
    block,
    zone,
    sign,
    lights,
    texture,
    visibility: visibilitySet,
    show,
    directory,
    items,
  });
  const lightSites = [
    [8.2, -20.18],
    [-18, -22],
    [-7, -20],
    [28, -25.6],
    [-6, -7],
    [6, -7],
    [0, 1],
    [0, -8.6],
    [0, -27.8],
    [0, -19.35],
    [-5, -3],
    [5, -3],
    [28, -20],
  ].map(([x, z]) => new V(x, 2.8, z));
  const lamps = Array.from({ length: 3 }, () => {
    const lamp = new T.PointLight(0xffb360, 0, 8);
    scene.add(lamp);
    return lamp;
  });
  headland({
    box,
    cyl,
    shape,
    leaf,
    tree,
    block,
    sign,
    solid,
    timber,
    brick,
    glow,
    ballGeo,
    teal,
    cream,
    iron,
    gold,
    brown,
    lights,
    rand,
    sprig,
    foliage,
    outerRock,
    oakLeaves,
    rocks,
  });
  lane({
    box,
    shape,
    sign,
    sprig,
    foliage,
    texture,
    timber,
    brick,
    glow,
    lights,
  });
  const models = collection(scene, ship, trees, oakLeaves, visibilitySet);
  const lesson = classroom(items),
    table = shiptable(models.flagship, () => ship.children[0], items);
  const demos = {
    2: "Try a 30-second challenge",
    6: "Annotate a sample text",
    13: "Command the miniature fleet",
    15: "Inspect the scout",
    21: "March the Royal Lions",
  };
  function preview(id) {
    panel.close();
    paul.collapse();
    goal = null;
    keys.clear();
    joy.x = joy.y = 0;
    drag = null;
    if (id === 2 || id === 6) {
      lesson(id);
      sound.inside(true);
      return;
    }
    if (id === 21) fort.open(0);
    else table.open(id);
    sound.inside(true);
  }
  $("fleetGame").onclick = () => {
    $("dock").close();
    preview(13);
  };
  const discovery = institute(items);
  const fort = strategy(items);
  const dock = dryDock(
    models.flagship,
    items.find((i) => i.id === "g-broadside"),
  );
  rooms(scene, visibilitySet, texture, block, zone, () => preview(6));
  sign(-4.37, 0.717, -9.19, "Analytica", 1.08);
  const warmth = contactShadows(
    walls,
    [timber, paving, brick],
    lights.pools,
    trees,
  );
  flush();
  // A separate sequence, so the fireflies never disturb the seeded scenery.
  let spark = 77;
  const updateFireflies = fireflies(
    scene,
    () => (spark = (spark * 16807) % 2147483647) / 2147483647,
    trees,
  );
  const panel = $("panel"),
    content = $("content"),
    keys = new Set(),
    joy = { x: 0, y: 0 };
  let yaw = 0,
    pitch = -0.055,
    seated = false,
    dusk = false,
    night = false,
    active = null,
    spin = false,
    goal = null,
    settle = null,
    lookHold = 0;
  let climb = null,
    scoping = false,
    autoStep = false;
  const p = cam.position;
  const pitchAt = (z) =>
    z === -36 ? 0.46 : z === -17.65 ? -0.104 : z === -36.94 ? 0.08 : -0.055;
  function arrive(x, z, a = 0) {
    climb = null;
    autoStep = false;
    scope(false);
    active = null;
    p.set(x, 1.65 + ridge(z), z);
    yaw = a;
    pitch = pitchAt(z);
    seated = false;
    goal = settle = null;
    panel.close();
  }
  arrive(0, cam.aspect < 0.85 ? 11.3 : 8);
  pitch = 0.036;
  function sit(x, z) {
    p.set(x, 1.24 + ridge(z), z + 0.58);
    yaw = pi;
    pitch = -0.12;
    goal = null;
    seated = true;
  }
  const places = [
    ["South jetty", 0, 8],
    ["Schoolhouse", -6, -4],
    ["Workshop", 6, -4],
    ["Shop", -7, -14],
    ["Shipyard", -18, -14],
    ["Inn", 28, -18],
    ["Institute", 0, -25],
    ["Old Fort", -14, -36.94],
    ["Orchard", -1, -37],
    ["Lighthouse", 12, -36],
    ["Paul’s Study", 9, -17.65],
  ];
  const shelves = {
    Schoolhouse: [0, 1, 2, 3, 4, 5, 6, 28, 29, 30],
    Institute: [7, 8, 9, 10, 11, 12],
    Shipyard: [13, 14, 15, 16, 17, 18, 19],
    "Old Fort": [20, 21],
    Inn: [22, 23, 24, 25],
    Workshop: [26, 27],
  };
  const stories = village({
    scene,
    texture,
    visibility: visibilitySet,
    zone,
    show,
    block,
    arrive,
    places,
    doors,
  });
  const paul = host({
    show,
    arrive,
    places,
    canvas,
    stick: $("stick"),
    items,
    shelves,
    demos,
    preview,
    detail,
    nearest: () =>
      places.reduce(
        (best, [, x, z], i) =>
          Math.hypot(x - p.x, z - p.z) <
          Math.hypot(places[best][1] - p.x, places[best][2] - p.z)
            ? i
            : best,
        0,
      ),
  });
  const voyage = crossing(
    scene,
    () => {
      arrive(0, 8);
      pitch = -0.086;
      keys.clear();
      joy.x = joy.y = 0;
      drag = null;
    },
    paul,
  );
  function placeGuide() {
    const stop = paul.stop();
    if (!stop) {
      Object.assign(guideZone, home);
      return;
    }
    const [, x, z] = places[stop];
    const offset = stop === 10 ? 1.5 : stop === 8 ? 1.65 : 2;
    const side = cam.aspect < 0.85 ? offset * 0.21 : stop === 9 ? 0.7 : 1;
    Object.assign(guideZone, {
      x: x + side,
      z: z - offset,
      y: ridge(z - offset),
      angle: -Math.atan2(side, offset),
      r: 1.15,
    });
  }
  function show(title, body) {
    paul.collapse();
    goal = null;
    keys.clear();
    content.innerHTML = "<small>The Nook</small><h2>" + title + "</h2>" + body;
    panel.showModal();
    panel.scrollTop = 0;
  }
  function directory(name = "All projects", ids = items.map((_, i) => i)) {
    const available = ids.filter((i) => demos[i]);
    show(
      name,
      '<input id="search" placeholder="Search projects" aria-label="Search projects">' +
        (available.length
          ? '<button id="sampleFilter" aria-pressed="false">Try here · ' +
            available.length +
            " previews</button>"
          : "") +
        '<div id="results"></div>',
    );
    let filtered = false;
    const filter = $("sampleFilter");
    if (filter)
      filter.onclick = () => {
        filtered = !filtered;
        filter.textContent = filtered
          ? "Show all projects"
          : "Try here · " + available.length + " previews";
        filter.setAttribute("aria-pressed", filtered);
        list();
      };
    function list() {
      let q = $("search").value.toLowerCase();
      $("results").innerHTML =
        (filtered ? available : ids)
          .filter((i) =>
            [items[i].title, items[i].tag].join(" ").toLowerCase().includes(q),
          )
          .map(
            (i) =>
              '<button data-id="' +
              i +
              '">' +
              items[i].title +
              "<small>" +
              items[i].tag +
              "</small></button>",
          )
          .join("") || "<p>No matching projects.</p>";
    }
    list();
    $("search").oninput = list;
    $("results").onclick = (e) => {
      let b = e.target.closest("button");
      if (b) {
        if (filtered) preview(+b.dataset.id);
        else detail(+b.dataset.id, () => directory(name, ids));
      }
    };
  }
  function detail(i, back = () => directory()) {
    let a = items[i];
    show(
      a.title,
      "<small>" +
        a.tag +
        "</small><p>" +
        a.desc +
        "</p>" +
        (demos[i] ? '<button id="try">' + demos[i] + "</button>" : "") +
        (a.url
          ? '<a target="_blank" rel="noopener" href="' +
            a.url +
            '">Open ' +
            a.title +
            " ↗</a>"
          : "<p>In development · Preview only</p>") +
        '<button id="back">Browse projects</button>',
    );
    if (demos[i]) $("try").onclick = () => preview(i);
    $("back").onclick = back;
  }
  $("close").onclick = () => panel.close();
  $("book").onclick = () => directory();
  $("travel").onclick = () => {
    show(
      "Village map",
      '<div id="plan"></div><div id="mode" role="group" aria-label="How to travel">' +
        [
          ["walk", "Walk me there"],
          ["jump", "Jump there"],
        ]
          .map(
            ([m, label]) =>
              '<button data-mode="' +
              m +
              '" aria-pressed="' +
              (m === travelMode) +
              '">' +
              label +
              "</button>",
          )
          .join("") +
        '</div><div id="stops">' +
        places
          .map(
            ([name], i) =>
              '<button aria-label="' +
              name +
              '" data-stop="' +
              i +
              '"><b>' +
              (i + 1) +
              "</b>" +
              name +
              "</button>",
          )
          .join("") +
        '</div><button id="express">Go straight to the balcony ↑</button><button id="post">' +
        stories.label() +
        '</button><button id="replay">Replay the boat arrival</button>',
    );
    $("replay").onclick = voyage.play;
    $("post").onclick = stories.journal;
    $("plan").append(islandMap(places, p, land, yaw));
    content
      .querySelectorAll("[data-stop]")
      .forEach((b) => (b.onclick = () => travelTo(+b.dataset.stop)));
    for (const b of content.querySelectorAll("[data-mode]"))
      b.onclick = () => {
        travelMode = b.dataset.mode;
        try {
          localStorage.setItem("nook.travel", travelMode);
        } catch {}
        for (const o of content.querySelectorAll("[data-mode]"))
          o.setAttribute("aria-pressed", o === b);
      };
    $("express").onclick = () => startClimb(1);
  };
  // Day, sunset and night. Changing phase blends every value over two
  // seconds, including the sun's direction and its static shadow map.
  const moods = [
    [
      [0.78, 0.49, 0.46],
      0xffe1ae,
      2.7,
      0xc8e5ff,
      0xfad6a2,
      1.23,
      0xffebd4,
      0.0075,
      0,
    ],
    [
      [0.83, 0.19, 0.63],
      0xffa15c,
      2.41,
      0xffddd0,
      0xe6af91,
      1.04,
      0xff9c66,
      0.009,
      0.31,
    ],
    [
      [-0.32, 0.475, -0.82],
      0x779aff,
      0.85,
      0x8399e0,
      0x625b81,
      0.74,
      0x12233e,
      0.013,
      0.97,
    ],
  ].map(
    ([
      at,
      sunColor,
      sunPower,
      above,
      below,
      skyPower,
      haze,
      density,
      glow,
    ]) => ({
      at: new V(...at).normalize(),
      colors: [sunColor, above, below, haze].map((c) => new T.Color(c)),
      values: [sunPower, skyPower, density, glow],
    }),
  );
  const mood = [0, 1, 0],
    before = [0, 1, 0],
    blended = [
      sun.color,
      skyLight.color,
      skyLight.groundColor,
      scene.fog.color,
    ],
    aim = new V();
  let shift = 1,
    shadowTick = 0;
  function applyLighting() {
    aim.set(0, 0, 0);
    blended.forEach((c) => c.setRGB(0, 0, 0));
    const values = [0, 0, 0, 0];
    moods.forEach((m, i) => {
      const w = mood[i];
      aim.addScaledVector(m.at, w);
      blended.forEach((c, j) => {
        c.r += m.colors[j].r * w;
        c.g += m.colors[j].g * w;
        c.b += m.colors[j].b * w;
      });
      m.values.forEach((v, j) => (values[j] += v * w));
    });
    if (aim.lengthSq() < 0.01) aim.set(0, 1, 0);
    // Keep the light above the rooftops while it swings across the sky.
    aim.y = Math.max(aim.y, 0.16);
    sun.position
      .copy(aim.normalize().multiplyScalar(48))
      .add(sun.target.position);
    [sun.intensity, skyLight.intensity, scene.fog.density, warmth.value] =
      values;
    const evening = mood[0] + mood[1] > 0 ? mood[1] / (mood[0] + mood[1]) : 1;
    sky.material.uniforms.dusk.value = sea.material.uniforms.dusk.value =
      evening;
    sky.material.uniforms.night.value = sea.material.uniforms.night.value =
      mood[2];
    renderer.shadowMap.needsUpdate = true;
  }
  function setLighting(phase, instant = calm) {
    dusk = phase === 1;
    night = phase === 2;
    before.splice(0, 3, ...mood);
    shift = instant ? 1 : 0;
    if (instant) {
      mood.fill(0);
      mood[phase] = 1;
      applyLighting();
    }
    $("light").textContent = night ? "☀" : dusk ? "☾" : "◒";
    $("light").title = $("light").ariaLabel = night
      ? "Switch to daylight"
      : dusk
        ? "Switch to night"
        : "Switch to sunset";
  }
  function blendLighting(dt) {
    if (shift >= 1) return;
    shift = Math.min(1, shift + dt / 2);
    const k = shift * shift * (3 - 2 * shift),
      phase = night ? 2 : dusk ? 1 : 0;
    for (let i = 0; i < 3; i++)
      mood[i] = before[i] + ((i === phase ? 1 : 0) - before[i]) * k;
    const shadows = renderer.shadowMap.needsUpdate;
    applyLighting();
    // Redrawing the shadow map every third frame keeps the change smooth.
    if (shift < 1 && shadowTick++ % 3) renderer.shadowMap.needsUpdate = shadows;
  }
  setLighting(1, true);
  $("light").onclick = () => setLighting(night ? 0 : dusk ? 2 : 1);
  for (let [name, x, z] of places) {
    if (name === "Institute") {
      zone(x, z - 1.1, "Enter the Institute", () => openRoom(discovery), 3.45);
      continue;
    }
    if (name === "Old Fort") {
      zone(x, z - 1.1, "Enter strategy room", inspectFort, 3.45);
      continue;
    }
    if (!shelves[name] || name === "Workshop") continue;
    zone(
      x,
      z - 1.1,
      name === "Shipyard" ? "Enter Broadside dry dock" : "Browse · " + name,
      name === "Shipyard" ? inspectDock : () => directory(name, shelves[name]),
      3.45,
    );
  }
  // Keep forward travel aligned with the treads while allowing free look.
  // The resting platform and telescope stay accessible without camera motion.
  const views = [
    ["Sea arch", 57, 4.3, -43],
    ["Ketch", 42, 4, 3],
    ["Fort", -14, 6.8, -41],
    ["Jetty", 0.7, 0.35, 9],
  ];
  let bearing = 1;
  function pointScope(index) {
    bearing = (index + views.length) % views.length;
    const [name, x, y, z] = views[bearing];
    const angle = Math.atan2(x - 12, z + 42);
    p.set(
      12 + 3.88 * sin(angle),
      top + ridge(-42) + 1.69,
      -42 + 3.88 * cos(angle),
    );
    yaw = Math.atan2(p.x - x, p.z - z);
    pitch = Math.atan2(y - p.y, Math.hypot(p.x - x, p.z - z));
    $("bearing").textContent = name;
  }
  $("prev").onclick = () => pointScope(bearing - 1);
  $("next").onclick = () => pointScope(bearing + 1);
  function scope(on) {
    if (on) pointScope(1);
    else if (scoping) {
      positionOnSteps(1);
      yaw = pi - 0.11;
      pitch = -0.48;
    }

    scoping = on;
    $("scope").hidden = !on;
    if (canvas.classList.toggle("zoom", on) !== (cam.fov === 29)) resize();
  }
  function positionOnSteps(t) {
    const point = spiral(t, 3.04 + 0.43 * T.MathUtils.smoothstep(t, 0.94, 1));
    p.set(point.x, point.y + ridge(point.z) + 1.62, point.z);
  }
  function startClimb(t) {
    arrive(12, -37.5);
    climb = t;
    positionOnSteps(t);
    yaw = t === 1 ? pi - 0.11 : pi / 2 + 0.12;
    pitch = t === 1 ? -0.48 : 0.14;
  }
  function lighthouse() {
    show(
      "The lighthouse",
      '<p>Two turns and 96 steps to the viewing gallery. Walk forwards to climb, backwards to descend, or tap the path to keep moving.</p><button id="stairs">Start the climb</button><button id="express">Go straight to the balcony</button>',
    );
    $("stairs").onclick = () => startClimb(0);
    $("express").onclick = () => startClimb(1);
  }
  function gallery() {
    show(
      "From the balcony",
      '<p>Look through the telescope, drag to explore, then close the lens to return to the balcony.</p><button id="lens">Use the telescope</button><button id="down">Walk down the stairs</button><button id="leave">Return to the footpath</button>',
    );
    $("lens").onclick = () => {
      panel.close();
      scope(true);
    };
    $("down").onclick = () => {
      panel.close();
      climb = 0.999;
      autoStep = -1;
      yaw = -pi / 2 - 0.22;
      pitch = -0.38;
    };
    $("leave").onclick = () => arrive(12, -37.5, pi);
  }
  function walkSpiral(dt) {
    const input =
      key("KeyW") + key("ArrowUp") - key("KeyS") - key("ArrowDown") - joy.y;
    if (Math.abs(input) > 0.08) autoStep = false;
    const direction = autoStep || input;
    if ((climb === 1 && direction >= 0) || scoping || !direction) return;
    const next = T.MathUtils.clamp(climb + direction * dt * 0.088, 0, 1);
    if (next === 0 && direction < 0) {
      arrive(12, -37.5, pi);
      return;
    }
    yaw -= (next - climb) * flights * 2 * pi;
    if (direction > 0) {
      const blend =
        T.MathUtils.smoothstep(next, 0.9, 1) -
        T.MathUtils.smoothstep(climb, 0.9, 1);
      yaw += blend * (pi / 2 - 0.23);
      pitch = T.MathUtils.clamp(pitch - 0.62 * blend, -1.24, 1.23);
    }
    climb = next;
    positionOnSteps(next);
    if (next === 1) {
      autoStep = false;
      drag = null;
    }
  }
  zone(12, -37.52, "Visit the lighthouse", lighthouse, 3.4);
  zone(
    -7,
    -15.7,
    "Shop · Featured projects",
    () => directory("Featured projects", [0, 2, 6, 8, 13, 30]),
    3.4,
  );
  zone(-4, -6.6, "Try Speakathon", () => preview(2), 2.25);
  zone(-8, -6.6, "Open Draft Lab", () => detail(0), 2.25);
  zone(-6, -10, "Read with Analytica", () => preview(6), 2.4);
  zone(
    6,
    -7.6,
    "Inspect the starship",
    () => {
      spin = !spin;
      show(
        "The workbench",
        '<p>Watch the model turn on its stand. Look for the brass planets on the bench at the back right. You can start, stop and reverse the gears there.</p><button id="rotate">' +
          (spin ? "Pause" : "Turn") +
          ' model</button><button id="wip">See projects in progress</button>',
      );
      $("rotate").onclick = () => {
        spin = !spin;
        $("rotate").textContent = spin ? "Pause model" : "Turn model";
      };
      $("wip").onclick = () => directory("Workshop", shelves.Workshop);
    },
    3.8,
  );
  function inspectDock() {
    openRoom(dock);
  }
  function inspectFort() {
    openRoom(fort);
  }
  function openRoom(room) {
    paul.collapse();
    goal = null;
    keys.clear();
    joy.x = joy.y = 0;
    drag = null;
    room.open();
    sound.inside(true);
  }
  zone(-18, -18.8, "Inspect Broadside", inspectDock, 3.35);
  function interact() {
    const a = active;
    active = null;
    a?.run();
  }
  $("action").onclick = interact;
  window.onkeydown = (e) => {
    if (
      dock.active ||
      fort.active ||
      discovery.active ||
      table.active ||
      $("lesson").open
    )
      return;
    if (e.code === "Escape" && scoping && !panel.open) scope(false);
    if (panel.open || e.target.tagName === "INPUT") return;
    if (scoping && e.code === "BracketLeft") pointScope(bearing - 1);
    if (scoping && e.code === "BracketRight") pointScope(bearing + 1);
    if (e.code === "KeyE" && !e.repeat) interact();
    if (e.code === "KeyM") $("travel").click();
    if (e.code === "KeyG") directory();
    keys.add(e.code);
  };
  window.onkeyup = (e) => keys.delete(e.code);
  window.onblur = () => {
    keys.clear();
    joy.x = joy.y = 0;
  };
  const stick = $("stick");
  function steer(e) {
    let b = stick.getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      y = e.clientY - b.top - b.height / 2,
      l = Math.max(34, Math.hypot(x, y));
    joy.x = x / l;
    joy.y = y / l;
    $("knob").style.transform =
      "translate(" + joy.x * 32 + "px," + joy.y * 32 + "px)";
  }
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId);
    steer(e);
  };
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) steer(e);
  };
  stick.onlostpointercapture = () => {
    joy.x = joy.y = 0;
    $("knob").style.transform = "";
  };
  let drag = null,
    lookSign = 1;
  try {
    if (localStorage.getItem("nook.look") === "pull") lookSign = -1;
  } catch {}
  canvas.onpointerdown = (e) => {
    if (voyage.active) {
      voyage.finish();
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, a: yaw, b: pitch };
    settle = null;
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6)
      lookHold = performance.now() + 2200;
    yaw = drag.a - (e.clientX - drag.x) * 0.005 * lookSign;
    pitch = T.MathUtils.clamp(
      drag.b - (e.clientY - drag.y) * 0.005 * lookSign,
      -1.24,
      1.23,
    );
  };
  canvas.onpointercancel = () => (drag = null);
  canvas.onpointerup = (e) => {
    if (
      climb !== null &&
      drag &&
      Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6
    ) {
      if (climb < 1) autoStep = autoStep ? false : 1;
      drag = null;
      return;
    }
    if (
      drag &&
      Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6 &&
      !seated
    ) {
      goal = null;
      const ray = new T.Raycaster();
      ray.setFromCamera(
        {
          x: (e.clientX / innerWidth) * 2 - 1,
          y: 1 - (e.clientY / innerHeight) * 2,
        },
        cam,
      );
      if (
        Math.abs(p.x + 18) < 4 &&
        p.z <= -13 &&
        p.z >= -27.6 &&
        ray.intersectObject(models.flagship(), true).length
      ) {
        inspectDock();
        return;
      }
      const keeper = models.guide();
      if (
        keeper.visible &&
        keeper.position.distanceToSquared(p) < 23 &&
        ray.intersectObject(keeper, true).length
      ) {
        drag = null;
        paul.greet();
        return;
      }
      if (locals.talk(ray, p)) {
        drag = null;
        return;
      }
      if (stories.click(ray, p)) {
        drag = null;
        return;
      }
      const v = ray.ray.direction.y < 0.1;
      const targets = [
        [0, 1.52, -28.8, 1.19, "Enter the Institute"],
        [-14, 3.08, -40.19, 1.03, "Enter strategy room"],
        [9, 1.15, -20.2, 0.52, "Read Paul’s notebook"],
        [6.88, 1.95, -22.34, 1.03, "Browse teaching tools"],
        [11.12, 1.95, -22.34, 1.03, "Browse creative tools"],
        [-4.37, 1.01, -9.7, 0.48, "Annotate the article"],
        [-4, 1.39, -6.74, 0.45, "Try Speakathon"],
        [-8, 1, -7, 0.65, "Open Draft Lab"],
        [6, 1.55, -7.6, 1.06, "Inspect the starship"],
        [-6, 2, -11.6, 1.35, "Read with Analytica"],
      ];
      for (const [x, y, z, r, label] of targets) {
        if (
          Math.hypot(p.x - x, p.z - z) < 4.7 &&
          ray.ray.intersectsSphere(new T.Sphere(new V(x, y, z), r))
        ) {
          zones.find((o) => o.label === label).run();
          drag = null;
          return;
        }
      }
      if (v) {
        // Intersect each height band in nearest-first order along the walking ray.
        const hit = new V();

        for (let i = 0.08; i <= 85; i += 0.08) {
          ray.ray.at(i, hit);
          if (hit.y <= ridge(hit.z)) {
            walkTo(hit.x, hit.z);
            break;
          }
        }
      }
    }
    drag = null;
  };
  const neighbours = [guideZone, stall.interaction, ...locals.walkers];
  // A map jump can place us alongside a walker. Always allow a step away.
  function clearOfPeople(x, z) {
    return neighbours.every(({ x: a, z: b }) => {
      const next = (x - a) ** 2 + (z - b) ** 2;
      return next > 0.45 ** 2 || next > (p.x - a) ** 2 + (p.z - b) ** 2;
    });
  }
  const grounded = (x, z) =>
    land.some(
      ([a, b, w, d]) => Math.abs(x - a) <= w / 2 && Math.abs(z - b) <= d / 2,
    ) &&
    !walls.some(([a, b, w, d]) => Math.abs(x - a) < w && Math.abs(z - b) < d);
  function safe(x, z) {
    return grounded(x, z) && clearOfPeople(x, z);
  }
  const routes = router((x, z) => !grounded(x, z));
  // Breadcrumbs and a destination ring for the current walk.
  const crumbs = new T.InstancedMesh(
    new T.CircleGeometry(0.075, 10).rotateX(-pi / 2),
    new T.MeshBasicMaterial({
      color: 0xffe7a3,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
    90,
  );
  crumbs.count = 0;
  crumbs.frustumCulled = false;
  const ring = new T.Mesh(
    new T.RingGeometry(0.26, 0.36, 28).rotateX(-pi / 2),
    crumbs.material,
  );
  ring.visible = false;
  scene.add(crumbs, ring);
  const crumb = new T.Matrix4();
  function drawRoute() {
    ring.visible = Boolean(goal);
    if (!goal) {
      crumbs.count = 0;
      return;
    }
    let n = 0,
      x = p.x,
      z = p.z,
      carry = 1.1;
    for (let i = goal.i; i < goal.pts.length && n < 90; i++) {
      const [u, v] = goal.pts[i],
        length = Math.hypot(u - x, v - z);
      for (; carry < length && n < 90; carry += 0.85) {
        const a = x + ((u - x) * carry) / length,
          b = z + ((v - z) * carry) / length;
        crumbs.setMatrixAt(n++, crumb.makeTranslation(a, ridge(b) + 0.05, b));
      }
      carry -= length;
      x = u;
      z = v;
    }
    crumbs.count = n;
    crumbs.instanceMatrix.needsUpdate = true;
    ring.position.set(x, ridge(z) + 0.055, z);
    ring.scale.setScalar(calm ? 1 : 1 + 0.12 * sin(performance.now() * 0.005));
  }
  function walkTo(x, z, extra) {
    const pts = routes.find(
      p.x,
      p.z,
      x,
      z,
      neighbours.map((o) => [o.x, o.z]),
    );
    goal = pts && { pts, i: 0, stuck: 0, ...extra };
    settle = null;
    return goal;
  }
  let travelMode = calm ? "jump" : "walk";
  try {
    travelMode = localStorage.getItem("nook.travel") || travelMode;
  } catch {}
  // Walk to a map destination when a route exists. Otherwise jump.
  function travelTo(i, mode = travelMode) {
    const [name, x, z, a = 0] = places[i];
    const near = Math.hypot(p.x - x, p.z - z) < 1.5;
    if (mode === "walk" && climb === null && !seated && !near) {
      panel.close();
      if (walkTo(x, z, { name, yaw: a, pitch: pitchAt(z), fast: true })) return;
    }
    arrive(x, z, a);
  }
  if (location.search.includes("debug"))
    window.nook = {
      safe,
      walls,
      land,
      zones,
      p,
      places,
      travelTo,
      walkTo,
      view(x, z, a = 0, b = -0.055) {
        arrive(x, z, a);
        pitch = b;
      },
      get state() {
        return { x: p.x, z: p.z, yaw, pitch, walking: Boolean(goal) };
      },
    };
  const key = (k) => Number(keys.has(k));
  const velocity = new T.Vector2();
  let stride = 0,
    sway = 0;
  function turnTo(angle, rate) {
    const d = Math.atan2(sin(angle - yaw), cos(angle - yaw));
    yaw += d * Math.min(1, rate);
    return Math.abs(d);
  }
  function move(dt) {
    if (seated || panel.open || $("lesson").open) {
      if (seated && !panel.open)
        yaw += (key("ArrowLeft") - key("ArrowRight")) * dt * 1.7;
      velocity.set(0, 0);
      return;
    }
    const turn = key("ArrowLeft") - key("ArrowRight");
    yaw += turn * dt * 1.7;
    if (climb !== null) {
      walkSpiral(dt);
      return;
    }
    let a = key("KeyD") - key("KeyA") + joy.x,
      b = key("KeyS") - key("KeyW") + key("ArrowDown") - key("ArrowUp") + joy.y;
    let x = a * cos(yaw) + b * sin(yaw),
      z = b * cos(yaw) - a * sin(yaw);
    if (a || b || turn) {
      goal = null;
      settle = null;
    }
    let pace = key("ShiftLeft") || key("ShiftRight") ? 6 : 3.4;
    if (goal) {
      let [u, v] = goal.pts[goal.i];
      while (
        goal.i < goal.pts.length - 1 &&
        Math.hypot(u - p.x, v - p.z) < 0.45
      )
        [u, v] = goal.pts[++goal.i];
      x = u - p.x;
      z = v - p.z;
      const left = Math.hypot(x, z),
        last = goal.i === goal.pts.length - 1;
      if (last && left < 0.12) {
        if (goal.name) settle = { yaw: goal.yaw, pitch: goal.pitch };
        goal = null;
        x = z = 0;
        velocity.set(0, 0);
      } else {
        if (goal.fast) pace = 5.4;
        if (last) pace *= Math.min(1, 0.3 + left / 1.2);
        x /= left;
        z /= left;
      }
    } else {
      const length = Math.hypot(x, z);
      if (length > 1) {
        x /= length;
        z /= length;
      }
    }
    // Ease in and out of each step instead of starting at full speed.
    velocity.lerp({ x: x * pace, y: z * pace }, 1 - Math.exp(-dt * 13));
    if (velocity.lengthSq() < 0.0004) velocity.set(0, 0);
    const u = p.x + velocity.x * dt,
      v = p.z + velocity.y * dt,
      fromX = p.x,
      fromZ = p.z;
    if (safe(u, p.z)) p.x = u;
    else velocity.x = 0;
    if (safe(p.x, v)) p.z = v;
    else velocity.y = 0;
    const moved = Math.hypot(p.x - fromX, p.z - fromZ);
    if (goal) {
      // A villager can step into the way. Plan again, then give up.
      goal.stuck = moved < pace * dt * 0.25 ? goal.stuck + dt : 0;
      if (goal.stuck > 0.45) {
        const [u, v] = goal.pts[goal.pts.length - 1];
        const { name, yaw: a, pitch: b, fast, tries = 0 } = goal;
        if (tries > 2) goal = null;
        else walkTo(u, v, { name, yaw: a, pitch: b, fast, tries: tries + 1 });
      }
      if (goal && !drag && performance.now() > lookHold && moved > 0) {
        turnTo(Math.atan2(-velocity.x, -velocity.y), dt * 3.2);
        if (goal.fast) pitch += (-0.05 - pitch) * Math.min(1, dt * 1.5);
      }
    } else if (settle && !drag) {
      pitch += (settle.pitch - pitch) * Math.min(1, dt * 4);
      if (
        turnTo(settle.yaw, dt * 4) < 0.01 &&
        Math.abs(settle.pitch - pitch) < 0.01
      )
        settle = null;
    }
    stride += moved * 1.75;
    sway += ((moved > 0.001 && !calm ? 1 : 0) - sway) * Math.min(1, dt * 8);
    p.y = 1.65 + ridge(p.z) + 0.022 * sway * sin(stride * 2);
  }
  const touch = matchMedia("(pointer:coarse)").matches || innerWidth < 720;
  const guidance = touch
    ? "Drag to look · Joystick to walk · Tap the ground to go there"
    : "WASD to walk  ·  Drag to look  ·  Click the ground to go there";
  $("hint").textContent = guidance;
  function configure() {
    coastQuality(quality.level);
    const config = quality.preset;
    resize();
    if (sun.shadow.map) {
      sun.shadow.map.dispose();
      sun.shadow.map = null;
    }
    sun.castShadow = renderer.shadowMap.enabled = config.shadow > 0;
    sun.shadow.mapSize.setScalar(config.shadow || 512);
    renderer.shadowMap.needsUpdate = true;
    for (const m of [sky, sea])
      m.material.uniforms.lean.value = quality.level === 0;
    for (const m of [brick, paving, timber, roof, rocks]) {
      m.bumpMap = quality.level === 0 ? null : m.map;
      m.needsUpdate = true;
    }
    // The glow pass needs lamps brighter than white walls to pick them out.
    post.configure(config.samples);
    glow.color.setScalar(post.active ? 2.6 : 1);
    lights.gain = post.active ? 0.5 : 1;
    $("graphics").title = "Graphics · " + config.name;
  }
  configure();
  $("graphics").onclick = () => {
    const notes = {
      auto: "Adjust to the measured frame rate.",
      light: "Lower resolution and simpler shading for older laptops.",
      balanced: "Soft shadows, lamp glow and gentle highlights.",
      high: "Sharper textures, longer sightlines and full glow.",
    };
    show(
      "Graphics & sound",
      `<div id="mixer">
      <button id="musicToggle"></button><label for="musicVolume">Discovery in the Deep · <output id="musicVolumeValue" for="musicVolume"></output></label>
      <input id="musicVolume" type="range" min="0" max="100">
      <button id="effectsToggle"></button><label for="volume">Village volume · <output id="volumeValue" for="volume"></output></label>
      <input type="range" min="0" max="100" id="volume">
      </div>` +
        '<button id="lookStyle"></button>' +
        "<p>Current detail · " +
        quality.preset.name +
        " · " +
        canvas.width +
        " × " +
        canvas.height +
        "</p>" +
        Object.keys(notes)
          .map(
            (m) =>
              '<button class="quality" aria-pressed="' +
              (m === quality.mode) +
              '" data-quality="' +
              m +
              '">' +
              (m === quality.mode ? "✓ " : "") +
              m[0].toUpperCase() +
              m.slice(1) +
              "<span>" +
              notes[m] +
              "</span></button>",
          )
          .join(""),
    );
    sound.settings();
    const style = $("lookStyle");
    const describe = () =>
      (style.innerHTML =
        "Dragging " +
        (lookSign > 0 ? "turns your head" : "pulls the scene") +
        "<span>Tap to switch how drag-to-look feels.</span>");
    describe();
    style.onclick = () => {
      lookSign = -lookSign;
      try {
        localStorage.setItem("nook.look", lookSign > 0 ? "turn" : "pull");
      } catch {}
      describe();
    };
    for (const b of content.querySelectorAll("[data-quality]"))
      b.onclick = () => {
        quality.choose(b.dataset.quality);
        configure();
        panel.close();
      };
  };
  let last = 0;
  function loop(t) {
    if (ended) return;
    if (quality.sample(t, panel.open || document.hidden)) configure();
    if ((panel.open || $("lesson").open) && t - last < 100) {
      requestAnimationFrame(loop);
      return;
    }
    const frameTime = Math.max(0, (t - last) / 1000);
    const dt = Math.min(0.05, frameTime);
    last = t;
    if (table.active) {
      table.render(view, dt);
      requestAnimationFrame(loop);
      return;
    }
    if (discovery.active) {
      discovery.render(view, Math.min(0.25, frameTime));
      requestAnimationFrame(loop);
      return;
    }
    if (fort.active) {
      fort.render(view, dt);
      requestAnimationFrame(loop);
      return;
    }
    if (dock.active) {
      dock.render(view, dt);
      requestAnimationFrame(loop);
      return;
    }
    sound.inside($("lesson").open);
    placeGuide();
    const oldX = p.x,
      oldZ = p.z,
      oldClimb = climb;
    const sailing = voyage.active;
    if (sailing) {
      const look = voyage.update(t, p);
      if (look) [yaw, pitch] = look;
    } else move(dt);
    // Only count displacement caused by walking, never map jumps or telescope changes.
    const travelled =
      sailing || (oldClimb !== null && climb === null)
        ? 0
        : Math.hypot(p.x - oldX, p.z - oldZ);

    blendLighting(Math.min(0.25, frameTime));
    lights.update(t, mood[1], mood[2], p.y > 10);
    if (!sailing || p.z < 9.1)
      models.update(panel.open ? 0 : dt, p, guideZone, Boolean(paul.stop()));
    else {
      models.guide().position.set(home.x, 0, home.z);
      models.guide().rotation.y = home.angle;
      models.guide().visible = true;
    }
    locals.update(panel.open ? 0 : dt, p, quality.level);
    life.update(dt, p);
    stall.update(panel.open ? 0 : dt, p);

    lightSites.sort((a, b) => a.distanceToSquared(p) - b.distanceToSquared(p));
    lamps.forEach((lamp, i) => {
      const site = lightSites[i];
      lamp.position.copy(site);
      lamp.intensity =
        (mood[2] * 32 + mood[1] * 18 + mood[0] * (site.z < -19 ? 9 : 2)) *
        (1 - T.MathUtils.smoothstep(site.distanceTo(p), 6, 14));
    });
    cam.rotation.set(pitch, yaw, 0, "YXZ");
    sky.position.copy(p);
    sea.material.uniforms.time.value = t * 0.0007;
    if (spin) ship.rotation.y += dt * 1.3;
    let closest = Infinity,
      place = "Square";
    active = null;
    for (let o of zones) {
      let d = Math.hypot(p.x - o.x, p.z - o.z);
      if (d < o.r && d < closest) {
        closest = d;
        active = o;
      }
    }
    if (climb !== null) {
      if (scoping)
        active = { label: "Close telescope", run: () => scope(false) };
      else if (climb === 1)
        active = { label: "Telescope & descent", run: gallery };
      else
        active = {
          label: Math.floor(climb * steps) + " / " + steps + " · Stair options",
          run: () => {
            autoStep = false;
            show(
              "The spiral stair",
              '<button id="up">Continue upwards</button><button id="express">Skip to the balcony</button><button id="leave">Return to the path</button>',
            );
            $("up").onclick = () => {
              panel.close();
              autoStep = 1;
            };
            $("express").onclick = () => startClimb(1);
            $("leave").onclick = () => arrive(12, -37.5, pi);
          },
        };
    } else if (seated)
      active = { label: "Stand up", run: () => arrive(p.x, p.z + 0.8, yaw) };
    closest = 7;
    for (let [name, x, z] of places) {
      let d = Math.hypot(p.x - x, p.z - z);
      if (d < closest) {
        closest = d;
        place = name;
      }
    }
    if (climb !== null)
      place = scoping ? "Telescope" : climb === 1 ? "Balcony" : "Spiral stair";
    if ($("place").textContent !== place) $("place").textContent = place;
    $("action").hidden = !active;
    $("hint").hidden = !!active;
    const advice = goal?.name
      ? "Walking to " +
        goal.name +
        "  ·  " +
        (touch ? "Tap" : "Click") +
        " or move to stop"
      : guidance;
    if ($("hint").textContent !== advice) $("hint").textContent = advice;
    drawRoute();
    if (active) {
      const label = active.label + (touch ? "" : "  ·  E");
      if ($("action").textContent !== label) $("action").textContent = label;
    }
    for (const m of scene.children)
      if (m.isSprite)
        m.visible =
          m.position.distanceToSquared(p) <
          (quality.level === 0 ? 16 : 38) ** 2;
    updateLandscape(t, p, quality.level);
    updateFireflies(t, 0.55 * mood[1] + mood[2], canvas.height);
    const running = stories.update(panel.open ? 0 : dt, p, quality.level);
    sound.update(
      p,
      yaw,
      travelled,
      climb !== null,
      night,
      panel.open ? 0 : stories.speed,
    );
    updateBay(panel.open ? 0 : dt, quality.level, night, cam, running);
    visibilitySet.refresh(p, quality.level, scoping);
    post.render(scene, cam);
    stories.finish(canvas);
    requestAnimationFrame(loop);
  }
  Promise.all([ready, models.ready])
    .then(() => {
      if (voyage.first()) voyage.play();
      loop(0);
      $("loading").remove();
    })
    .catch((error) => {
      console.error(error);
      sound.dispose();
      catalogue(
        items,
        "The 3D scene could not load. Browse the collection here.",
      );
    });
}
