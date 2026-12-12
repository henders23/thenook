import * as T from "three";
import items from "./items.json";
const $ = (id) => document.getElementById(id),
  canvas = $("world"),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(65, 1, 0.06, 270);
let renderer;
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true });
} catch {
  $("loading").textContent =
    "The Nook needs WebGL 2. Please enable hardware acceleration.";
  throw Error("WebGL unavailable");
}
const pi = Math.PI,
  V = T.Vector3,
  sin = Math.sin,
  cos = Math.cos;
let seed = 521;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  pick = (a) => a[Math.floor(rand() * a.length)];
function resize() {
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      1.5,
      Math.sqrt(2200000 / (innerWidth * innerHeight)),
    ),
  );
  renderer.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.fov = cam.aspect < 1 ? 82 : 65;
  cam.updateProjectionMatrix();
}
window.onresize = resize;
resize();
scene.fog = new T.FogExp2(0xffebd4, 0.009);
const sun = new T.DirectionalLight(0xffe4bc, 2.35),
  skyLight = new T.HemisphereLight(0xfffaff, 0xe7b589, 1.6);
sun.position.set(27, 32, 14);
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
  new T.SphereGeometry(215, 32, 18),
  new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: { night: { value: 0 } },
    vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 v;uniform float night;void main(){vec3 p=normalize(v);float h=smoothstep(-.03,.56,p.y);vec3 c=mix(vec3(1.,.86,.63),vec3(.09,.45,.9),pow(h,.45));float s=fract(sin(dot(floor(p.xy*420.),vec2(45.3,12.2)))*4122.);gl_FragColor=vec4(mix(c,vec3(.012,.024,.075)+step(.998,s)*h,night),1.);
#include <colorspace_fragment>
}`,
  }),
);
scene.add(sky);
const sea = new T.Mesh(
  new T.PlaneGeometry(360, 360),
  new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, night: { value: 0 } },
    vertexShader: `varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
    fragmentShader: `varying vec3 v;uniform float time,night;
void main(){vec2 p=v.xz;float t=time;float a=sin(p.y*9.+sin(p.x*3.+t)+t)+sin(p.x*5.+p.y*14.-t)+cos(33.*p.y+6.*sin(p.x*2.-t));float d=length(v-cameraPosition);float f=smoothstep(5.,80.,d);vec3 c=mix(vec3(.012,.32,.35),vec3(.01,.18,.38),smoothstep(2.,32.,d));c+=a*.018+smoothstep(2.64,2.95,a)*.44;c=mix(c,vec3(.43,.67,.84),f);gl_FragColor=vec4(c*mix(1.,.095,night),1.);
#include <colorspace_fragment>
}`,
  }),
);
sea.rotation.x = -pi / 2;
sea.position.y = -0.83;
scene.add(sea);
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
const stone = texture((g) => {
  g.fillStyle = "#a39280";
  g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 12; j++)
    for (let i = -1; i < 6; i++) {
      g.fillStyle = pick(["#e8d9c0", "#ede1c9", "#d6c4ab", "#e4d0b7"]);
      g.beginPath();
      g.roundRect(((i + (j % 2) * 0.5) * 512) / 6, (j * 512) / 12, 83, 40, 4);
      g.fill();
    }
  for (let i = 0; i < 35000; i++) {
    g.fillStyle = pick(["#63371514", "#ffffff33"]);
    g.fillRect(rand() * 512, rand() * 512, 3, 2);
  }
});
const wood = texture((g) => {
  g.fillStyle = "#e8d5bb";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = pick(["#49271217", "#fff3"]);
    g.fillRect(rand() * 512, rand() * 512, rand() * 230, rand() * 5);
  }
});
const boxGeo = new T.BoxGeometry(),
  roundGeo = new T.CylinderGeometry(0.5, 0.5, 1, 16),
  leafGeo = new T.IcosahedronGeometry(0.57),
  coneGeo = new T.ConeGeometry(0.5, 1, 12),
  ballGeo = new T.SphereGeometry(0.5, 24, 16);
const groups = new Map(),
  solid = new T.MeshStandardMaterial(),
  timber = new T.MeshStandardMaterial({ map: wood }),
  brick = new T.MeshStandardMaterial({ map: stone }),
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
  let o = new T.Mesh(geo, mat);
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz, "YXZ");
  o.scale.set(w, h, d);
  if (root !== scene) {
    o.material = mat.clone();
    o.material.color.set(col);
    root.add(o);
    return o;
  }
  o.updateMatrix();
  let key = geo.uuid + mat.uuid;
  if (!groups.has(key)) groups.set(key, { geo, mat, list: [] });
  groups.get(key).list.push([o.matrix, col]);
  return o;
}
const box = (...a) => shape(boxGeo, ...a),
  cyl = (...a) => shape(roundGeo, ...a),
  leaf = (...a) => shape(leafGeo, ...a);
function flush() {
  for (const { geo, mat, list } of groups.values()) {
    let m = new T.InstancedMesh(geo, mat, list.length);
    m.castShadow = m.receiveShadow = mat !== glow;
    list.forEach(([tr, c], i) => {
      m.setMatrixAt(i, tr);
      m.setColorAt(i, new T.Color(c));
    });
    scene.add(m);
  }
}
function sign(x, y, z, title, w = 2) {
  let map = texture((g) => {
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
  m.position.set(x, y, z);
  scene.add(m);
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
  const geo = new T.BoxGeometry(w, 1.5, d),
    uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(
      i,
      (uv.getX(i) * w) / 4,
      (uv.getY(i) * (i >= 8 && i < 16 ? d : 1.5)) / 4,
    );
  const m = new T.Mesh(geo, brick);
  m.position.set(x, -0.75, z);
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
    pick([0xba8964, 0xd6a576, 0xbf926c]),
    timber,
  );
for (let s of [-1, 1]) {
  for (let z = 0; z <= 12; z += 3) {
    cyl(1.78 * s, -0.15, z, 0.28, 1.8, 0.28, brown, timber);
    for (let j = 0; j < 4; j++)
      cyl(1.78 * s, 0.38 + 0.055 * j, z, 0.33, 0.047, 0.33, 0xd3ad73);
  }
  for (let j = 0; j < 7; j++)
    cyl(16 + j, 0, -21 + s * 1.7, 0.13, 2, 0.13, brown);
  box(19, 0.94, -21 + s * 1.7, 6, 0.12, 0.12, brown);
  block(19, -21 + s * 1.7, 6, 0.12);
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
      leaf(
        a,
        -0.92,
        b,
        1 + rand() * 2,
        1 + rand() * 1.15,
        2,
        pick([0xb3a189, 0xe3d5ba, 0x88796b]),
        solid,
        rand() * 0.4,
        rand() * 3,
      );
    }
for (let i = 0; i < 50; i++) {
  let a = rand() * pi * 2;
  leaf(125 * sin(a), -5, 125 * cos(a), 45, 12 + rand() * 20, 28, 0x698689);
}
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
function tree(x, z, h = 5) {
  block(x, z, 0.65, 0.65);
  cyl(x, h * 0.28, z, 0.58, h * 0.65, 0.58, brown, timber, 0.08);
  for (let i = 0; i < 7; i++) {
    let a = (i * pi * 2) / 7,
      u = x + cos(a) * h * 0.27,
      v = z + sin(a) * h * 0.27;
    cyl(
      (x + u) / 2,
      h * 0.59,
      (z + v) / 2,
      0.27,
      h * 0.48,
      0.28,
      brown,
      timber,
      -0.69,
      -a,
    );
    for (let j = 0; j < 12; j++) {
      let r = rand() * h * 0.31,
        b = rand() * pi * 2;
      leaf(
        u + cos(b) * r,
        h * (0.79 + rand() * 0.29) - r * 0.32,
        v + sin(b) * r,
        h * 0.34,
        h * 0.25,
        h * 0.33,
        pick([0x52682e, 0x89932d, 0x42633a, 0x698735, 0xabb046]),
        solid,
        rand(),
        rand() * 4,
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
function house(x, f, w, d, h, name, open = false, col = cream) {
  const z = f - d / 2;
  if (open) {
    box(x, h / 2, f - d, w, h, 0.24, col, brick);
    block(x, f - d, w, 0.24);
    for (let s of [-1, 1]) {
      box(x + s * (w / 2 - 0.12), h / 2, z, 0.24, h, d, col, brick);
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
      0xbd5934,
      timber,
      -s * slope,
    );
    for (let j = 0; j <= w * 1.5; j++)
      box(
        x + (s * j) / 3,
        h + w * 0.235 - j * 0.157 + 0.12,
        z,
        0.105,
        0.09,
        d + 0.94,
        0xdf8451,
        solid,
        -s * slope,
      );
    for (let j = 0; j <= d * 3 + 2; j++)
      box(
        x + (s * w) / 4,
        h + w * 0.117 + 0.11,
        f + 0.36 - j / 3,
        w * 0.58 + 0.3,
        0.075,
        0.087,
        pick([0xc55f32, 0xde7342, 0xb04929]),
        solid,
        -s * slope,
      );
    box(x + s * w * 0.5, h - 0.1, z, 0.22, 0.25, d + 0.6, brown);
  }
  for (let j = 0; j < 18; j++)
    box(x, h + j * w * 0.013, z, w * (1 - j / 18), w * 0.0132, d, col, solid);
  if (open) {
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
      box(x + s * 1.6, 1.64, f + 0.18, 0.155, 3.3, 0.25, brown, timber);
      cyl(x + s * 1.95, 2.5, f + 0.58, 0.08, 0.63, 0.08, iron);
      shape(coneGeo, x + s * 1.95, 2.28, f + 0.58, 0.41, 0.24, 0.41, iron);
      cyl(x + s * 1.95, 2.05, f + 0.58, 0.24, 0.29, 0.24, 0xffdc85, glow);
      box(x + s * 1.95, 2.81, f + 0.4, 0.08, 0.09, 0.46, iron);
    }
    for (let j = 0; j < 15; j++)
      box(
        x,
        0.016,
        z - 3.26 + j * 0.46,
        w - 0.52,
        0.025,
        0.45,
        pick([0xad7854, 0xc29165, 0xc18559]),
        timber,
      );
  }
  box(x, h - 0.03, f + 0.18, w + 0.32, 0.21, 0.26, brown, timber);
  if (name) sign(x, h - 0.49, f + 0.29, name, Math.min(w * 0.55, 3));
  for (let j = 0; j < 55; j++) {
    let t = rand(),
      u = x - w * 0.48 + w * 0.25 * t;
    leaf(
      u,
      h - 0.24 - rand() * (1.9 - 1.75 * t),
      f + 0.4,
      0.48,
      0.42,
      0.41,
      pick([0x576323, 0x934246, 0xe32c6c, 0xf96094, 0x456632]),
      solid,
      rand(),
    );
  }
  pot(x + w * 0.5 - 0.4, f + 0.6);
}
house(-6, -5, 8, 7, 4.2, "Schoolhouse", true);
house(6, -5, 8, 7, 4.2, "Workshop", true);
for (let s of [-1, 1])
  box(-6 + 0.53 * s, 6.65, -5, 0.32, 1.66, 0.52, cream, brick);
box(-6, 7.52, -5, 1.65, 0.25, 0.95, 0xa6482a);
cyl(-6, 6.78, -5, 0.55, 0.61, 0.55, gold);
cyl(-6, 6.48, -5, 0.75, 0.12, 0.75, gold);
box(-6, 2.1, -11.78, 5, 2.4, 0.1, brown);
box(-6, 2.1, -11.69, 4.8, 2.2, 0.1, 0x214237);
function desk(x, z) {
  box(x, 0.84, z, 1.85, 0.14, 0.97, 0xcc884a, timber);
  block(x, z, 1.85, 0.97);
  for (let i of [-0.8, 0.8])
    for (let j of [-0.37, 0.37]) box(x + i, 0.43, z + j, 0.1, 0.86, 0.1, brown);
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
root = ship;
shape(ballGeo, 0, 0, 0, 2.12, 0.32, 0.5, 0xe6e3d9);
for (let s of [-1, 1]) {
  box(-0.2, 0, 0.42 * s, 0.55, 0.084, 0.82, 0xe58033, solid, 0, 0.44 * s);
  cyl(-0.45, 0, 0.64 * s, 0.21, 0.93, 0.21, 0xd4dad9, solid, pi / 2);
  cyl(-0.87, 0, 0.64 * s, 0.24, 0.24, 0.24, iron, solid, pi / 2);
  cyl(-1, 0, 0.64 * s, 0.16, 0.03, 0.16, 0x43f5ff, glow, pi / 2);
}
shape(ballGeo, 0.42, 0.11, 0, 0.54, 0.22, 0.29, 0x194861);
root = scene;
cyl(6, 1.13, -7.6, 0.06, 0.49, 0.06, gold);
sign(6, 0.71, -7.09, "Prototype", 1.32);
house(-18, -18, 11, 10, 5.5, "Shipyard");
house(-7, -17, 7, 6, 5.8, "Curious Shop", false, 0xffdb9e);
house(9, -17, 7, 6, 5.7, "", false, 0xffb793);
house(28, -22, 9, 6, 6, "Smuggler’s Rest");
house(0, -29, 10, 6, 5, "Institute");
shape(ballGeo, 0, 6, -32, 8, 7, 8, 0x4e9286);
cyl(0, 9.6, -32, 0.77, 1.25, 0.77, gold);
for (let x of [-19, -11, 10]) house(x, -30, 7, 5, 4.4, "");
for (let i of [-1, 1]) cyl(-14 + i * 2.5, 3, -41, 3, 6, 3, cream, brick);
box(-14, 1.9, -41, 4, 3.8, 1, cream, brick);
block(-14, -41, 8, 3);
for (let i = -4; i <= 4; i++) box(-14 + i, 4, -41, 0.57, 1, 0.97, cream, brick);
cyl(12, 6, -42, 4.5, 12, 4.5, 0xfff8e3);
block(12, -42, 4.5, 4.5);
for (let y of [9, 11.8]) cyl(12, y, -42, 4.75, 0.6, 4.75, 0xb84323);
cyl(12, 12.25, -42, 5.4, 0.36, 5.4, iron);
cyl(12, 13.5, -42, 3, 2.3, 3, 0xffd572, glow);
for (let j = 0; j < 8; j++)
  cyl(
    12 + 1.52 * cos((j * pi) / 4),
    13.5,
    -42 + 1.52 * sin((j * pi) / 4),
    0.15,
    2.3,
    0.15,
    iron,
  );
shape(coneGeo, 12, 15.3, -42, 4.4, 1.7, 4.4, iron);
function bench(x, z) {
  for (let j = 0; j < 4; j++)
    box(x, 0.52, z + j * 0.16, 2.6, 0.1, 0.14, brown, timber);
  for (let j = 0; j < 3; j++)
    box(x, 0.77 + j * 0.2, z, 2.6, 0.15, 0.11, brown, timber);
  for (let s of [-1, 1]) box(x + s, 0.29, z + 0.2, 0.14, 0.58, 0.5, iron);
  block(x, z + 0.2, 2.6, 0.62);
  zone(x, z + 1, "Sit on the bench", () => sit(x, z));
}
tree(-9.7, -2.6, 5.1);
bench(-7.8, -1.6);
for (let [x, z] of [
  [-12, -17],
  [4, -15],
  [13, -20],
  [24, -18],
  [-20, -29],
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
// A garden path along the ridge, with an open aisle to the bench
for (let [x, z, w, d] of [
  [-5.85, -41, 7.5, 11],
  [4.9, -41, 9.6, 11],
  [-1, -45, 2.2, 3],
]) {
  box(x, 0.004, z, w, 0.026, d, 0x849144);
  for (let i = 0; i < 160; i++) {
    let u = x + (rand() - 0.5) * w,
      v = z + (rand() - 0.5) * d;
    leaf(
      u,
      0.035,
      v,
      0.35 + rand() * 0.35,
      0.12,
      0.35,
      pick([0x758330, 0xa4a847, 0x6a793d]),
    );
    if (i % 4 === 0)
      leaf(u, 0.17, v, 0.13, 0.21, 0.13, pick([0xffd754, 0xffe8ec, 0xbd75f2]));
  }
}
for (let x = -7; x <= 5; x += 4)
  for (let z of [-38, -45])
    for (let i = 0; i < 19; i++) {
      let a = rand() * pi * 2;
      cyl(
        x + 1.58 * cos(a),
        2.64 + rand() * 0.68,
        z + 1.58 * sin(a),
        0.145,
        0.17,
        0.145,
        0xff9019,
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
for (let x of [-15, -13]) {
  desk(x, -39.4);
  for (let k = 0; k < 18; k++)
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
const lamps = [
  [-6, -7],
  [6, -7],
  [0, 1],
  [28, -20],
].map(([x, z]) => {
  const lamp = new T.PointLight(0xffa445, 0, 9);
  lamp.position.set(x, 2.8, z);
  scene.add(lamp);
  return lamp;
});
flush();
const panel = $("panel"),
  content = $("content"),
  keys = new Set(),
  joy = { x: 0, y: 0 };
let yaw = 0,
  pitch = -0.055,
  seated = false,
  night = false,
  active = null,
  spin = false,
  goal = null;
const p = cam.position;
function arrive(x, z, a = 0) {
  active = null;
  p.set(x, 1.65, z);
  yaw = a;
  pitch = -0.055;
  seated = false;
  goal = null;
  panel.close();
}
arrive(0, cam.aspect < 0.85 ? 11.3 : 8);
pitch = 0.036;
function sit(x, z) {
  p.set(x, 1.24, z + 0.58);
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
  ["Old Fort", -14, -37],
  ["Orchard", -1, -37],
  ["Lighthouse", 12, -36],
];
const shelves = {
  Schoolhouse: [0, 1, 2, 3, 4, 5, 6, 28, 29, 30],
  Institute: [7, 8, 9, 10, 11, 12],
  Shipyard: [13, 14, 15, 16, 17, 18, 19],
  "Old Fort": [20, 21],
  Inn: [22, 23, 24, 25],
  Workshop: [26, 27],
};
function show(title, body) {
  goal = null;
  keys.clear();
  content.innerHTML = "<small>The Nook</small><h2>" + title + "</h2>" + body;
  panel.showModal();
  panel.scrollTop = 0;
}
function directory(name = "All projects", ids = items.map((_, i) => i)) {
  show(
    name,
    '<input id="search" placeholder="Search projects" aria-label="Search projects"><div id="results"></div>',
  );
  function list() {
    let q = $("search").value.toLowerCase();
    $("results").innerHTML =
      ids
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
    if (b) detail(+b.dataset.id, () => directory(name, ids));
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
      (a.url
        ? '<a target="_blank" rel="noopener" href="' +
          a.url +
          '">Open ' +
          a.title +
          " ↗</a>"
        : "<p>In development · Preview only</p>") +
      '<button id="back">Browse projects</button>',
  );
  $("back").onclick = back;
}
$("close").onclick = () => panel.close();
$("book").onclick = () => directory();
$("travel").onclick = () => {
  show(
    "Places",
    places
      .map(([name], i) => '<button data-stop="' + i + '">' + name + "</button>")
      .join(""),
  );
  content
    .querySelectorAll("[data-stop]")
    .forEach(
      (b) => (b.onclick = () => arrive(...places[b.dataset.stop].slice(1))),
    );
};
$("light").onclick = () => {
  night = !night;
  lamps.forEach((l) => (l.intensity = night ? 23 : 0));
  sky.material.uniforms.night.value = sea.material.uniforms.night.value =
    +night;
  sun.intensity = night ? 0.36 : 2.35;
  sun.color.set(night ? 0x779aff : 0xffe4bc);
  skyLight.intensity = night ? 0.29 : 1.6;
  scene.fog.color.set(night ? 0x12233e : 0xffebd4);
  $("light").textContent = night ? "☀" : "☾";
};
for (let [name, x, z] of places) {
  if (!shelves[name] || name === "Workshop") continue;
  zone(
    x,
    z - 1.1,
    "Browse · " + name,
    () => directory(name, shelves[name]),
    3.45,
  );
}
zone(
  12,
  -38.5,
  "Go up to the lighthouse gallery",
  () => {
    arrive(12, 13.95, -39.86, pi);
    pitch = -0.42;
    seated = true;
  },
  3.6,
);
zone(
  -7,
  -15.7,
  "Shop · Featured projects",
  () => directory("Featured projects", [0, 2, 6, 8, 13, 30]),
  3.4,
);
zone(-4, -6.6, "Try Speakathon", () => detail(2), 2.25);
zone(-8, -6.6, "Open Draft Lab", () => detail(0), 2.25);
zone(-6, -10, "Read with Analytica", () => detail(6), 2.4);
zone(
  6,
  -7.6,
  "Inspect the starship",
  () => {
    spin = !spin;
    show(
      "The workbench",
      '<p>Watch the model turn on its stand. Two games are still taking shape here.</p><button id="rotate">' +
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
function interact() {
  const a = active;
  active = null;
  a?.run();
}
$("action").onclick = interact;
window.onkeydown = (e) => {
  if (panel.open || e.target.tagName === "INPUT") return;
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
let drag = null;
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, a: yaw, b: pitch };
  goal = null;
};
canvas.onpointermove = (e) => {
  if (!drag) return;
  yaw = drag.a - (e.clientX - drag.x) * 0.005;
  pitch = T.MathUtils.clamp(drag.b - (e.clientY - drag.y) * 0.005, -1.24, 1.23);
};
canvas.onpointercancel = () => (drag = null);
canvas.onpointerup = (e) => {
  if (
    drag &&
    Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6 &&
    !seated
  ) {
    const ray = new T.Raycaster();
    ray.setFromCamera(
      {
        x: (e.clientX / innerWidth) * 2 - 1,
        y: 1 - (e.clientY / innerHeight) * 2,
      },
      cam,
    );
    const v = ray.ray.intersectPlane(new T.Plane(new V(0, 1, 0), 0), new V());
    const targets = [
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
    if (v) goal = v;
  }
  drag = null;
};
function safe(x, z) {
  return (
    land.some(
      ([a, b, w, d]) => Math.abs(x - a) <= w / 2 && Math.abs(z - b) <= d / 2,
    ) &&
    !walls.some(([a, b, w, d]) => Math.abs(x - a) < w && Math.abs(z - b) < d)
  );
}
const key = (k) => Number(keys.has(k));
function move(dt) {
  if (seated || panel.open) {
    if (seated && !panel.open)
      yaw += (key("ArrowLeft") - key("ArrowRight")) * dt * 1.7;
    return;
  }
  yaw += (key("ArrowLeft") - key("ArrowRight")) * dt * 1.7;
  let a = key("KeyD") - key("KeyA") + joy.x,
    b = key("KeyS") - key("KeyW") + key("ArrowDown") - key("ArrowUp") + joy.y;
  let x = a * cos(yaw) + b * sin(yaw),
    z = b * cos(yaw) - a * sin(yaw);
  if (a || b) goal = null;
  if (goal) {
    x = goal.x - p.x;
    z = goal.z - p.z;
    if (Math.hypot(x, z) < 0.15) {
      goal = null;
      return;
    }
  }
  let speed =
    (dt * (key("ShiftLeft") ? 6 : 3.4)) /
    Math.max(goal ? 0.01 : 1, Math.hypot(x, z));
  let u = p.x + x * speed,
    v = p.z + z * speed;
  if (safe(u, p.z)) p.x = u;
  if (safe(p.x, v)) p.z = v;
  if (goal && (p.x !== u || p.z !== v)) goal = null;
}
const touch = matchMedia("(pointer:coarse)").matches || innerWidth < 720;
$("hint").textContent = touch
  ? "Drag to look · Joystick to walk"
  : "WASD to walk  ·  Drag to look  ·  Tap the ground to move";
let last = 0;
function loop(t) {
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  move(dt);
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
  if (seated && p.y > 5)
    active = { label: "Return to the path", run: () => arrive(12, -38, pi) };
  else if (seated)
    active = { label: "Stand up", run: () => arrive(p.x, p.z + 0.8, yaw) };
  closest = 7;
  for (let [name, x, z] of places) {
    let d = Math.hypot(p.x - x, p.z - z);
    if (d < closest) {
      closest = d;
      place = name;
    }
  }
  if ($("place").textContent !== place) $("place").textContent = place;
  $("action").hidden = !active;
  $("hint").hidden = !!active;
  if (active) {
    const label = active.label + (touch ? "" : "  ·  E");
    if ($("action").textContent !== label) $("action").textContent = label;
  }
  renderer.render(scene, cam);
  requestAnimationFrame(loop);
}
loop(0);
$("loading").remove();
