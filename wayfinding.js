import * as T from "three";
import { districts } from "./districts.js";

// Painted fingerposts at each junction and a village board at the landing.
// Every arm shares one atlas and one merged mesh, so the whole set costs a
// single draw call. Arms point along the walking route, not through walls.
const posts = [
  // x, z, [label, plaque key, toward x, toward z]
  [
    -2.3,
    -2.45,
    [
      ["Schoolhouse", "Schoolhouse", -6, -2.45],
      ["Workshop", "Workshop", 8, -2.45],
      ["Shop", "Shop", -2.3, -14],
      ["Paul’s Study", "Paul’s Study", -2.3, -14],
      ["Institute", "Institute", -2.3, -14],
    ],
  ],
  [
    -1.95,
    -14.1,
    [
      ["Shipyard", "Shipyard", -18, -14.1],
      ["Shop", "Shop", -7, -17],
      ["Paul’s Study", "Paul’s Study", 9, -17],
      ["Institute", "Institute", -1.95, -25],
      ["Inn", "Inn", 16, -14.1],
      ["Jetty", "", -1.95, 0],
    ],
  ],
  [
    -3.35,
    -24.3,
    [
      ["Institute", "Institute", 0, -29],
      ["Old Fort", "Old Fort", -8, -36],
      ["Orchard", "", -5.6, -36],
      ["Lighthouse", "", -4.4, -36],
      ["Inn", "Inn", 16, -22.6],
      ["Square & jetty", "", -3.35, -12],
    ],
  ],
  [
    -4.85,
    -34.55,
    [
      ["Old Fort", "Old Fort", -14, -38],
      ["Orchard", "", -1, -40],
      ["Lighthouse", "", 12, -37.5],
      ["Institute & square", "", -4.85, -25],
    ],
  ],
  [
    22.35,
    -19.45,
    [
      ["Inn", "Inn", 28, -22],
      ["Village square", "", 15, -21],
    ],
  ],
];
const W = 512,
  H = 80,
  COLS = 2,
  ROWS = 12;

export function wayfinding({
  scene,
  cyl,
  box,
  shape,
  ballGeo,
  block,
  zone,
  ridge,
  places,
  land,
  timber,
  openMap,
}) {
  const district = (name) => districts.find((d) => d.place === name);
  const canvas = document.createElement("canvas");
  canvas.width = W * COLS;
  canvas.height = 1024;
  const g = canvas.getContext("2d");
  g.fillStyle = "#e9e4d6";
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.textBaseline = "middle";
  let slot = 0;
  const cell = (i) => [(i % COLS) * W, Math.floor(i / COLS) * H];
  const position = [],
    uv = [],
    normal = [];
  const tipUV = [
    (W * (COLS - 0.5)) / canvas.width,
    1 - (H * (ROWS - 0.5)) / 1024,
  ];
  function quad(a, b, c, d, n, uvs) {
    for (const i of [0, 1, 2, 0, 2, 3]) {
      position.push(...[a, b, c, d][i]);
      uv.push(...uvs[i]);
      normal.push(...n);
    }
  }
  for (const [px, pz, arms] of posts) {
    const base = ridge(pz),
      height = 2.5 + arms.length * 0.31;
    cyl(px, height / 2, pz, 0.11, height, 0.11, 0x2b2f2e);
    cyl(px, 0.09, pz, 0.34, 0.18, 0.34, 0x2b2f2e);
    cyl(px, height + 0.02, pz, 0.2, 0.05, 0.2, 0x2b2f2e);
    shape(ballGeo, px, height + 0.14, pz, 0.2, 0.2, 0.2, 0x2b2f2e);
    block(px, pz, 0.2, 0.2);
    arms.forEach(([label, key, tx, tz], k) => {
      const d = district(key);
      const [cx, cy] = cell(slot++);
      // Painted board with a colour band that matches the map pin.
      g.fillStyle = "#e9e4d6";
      g.fillRect(cx, cy, W, H);
      g.fillStyle = d ? d.hue : "#3b4443";
      g.fillRect(cx, cy + H - 9, W, 9);
      g.fillStyle = "#1d2423";
      g.textAlign = "center";
      g.font = "bold " + (d ? 38 : 42) + "px Georgia";
      g.fillText(label, cx + W / 2, cy + (d ? 26 : 36), W - 36);
      if (d) {
        g.font = "600 20px system-ui, sans-serif";
        g.fillStyle = "#39413f";
        g.fillText(d.plaque, cx + W / 2, cy + 56, W - 36);
      }
      const a = Math.atan2(tx - px, tz - pz),
        dx = Math.sin(a),
        dz = Math.cos(a);
      const y1 = base + height - 0.12 - k * 0.31,
        y0 = y1 - 0.27,
        near = 0.1,
        far = 1.72,
        tip = far + 0.17;
      const u0 = cx / canvas.width,
        u1 = (cx + W) / canvas.width,
        v1 = 1 - cy / 1024,
        v0 = 1 - (cy + H) / 1024;
      for (const side of [1, -1]) {
        const n = [dz * side, 0, -dx * side],
          ox = n[0] * 0.016,
          oz = n[2] * 0.016;
        const at = (r, y) => [px + dx * r + ox, y, pz + dz * r + oz];
        // Seen from this face the arm runs toward the viewer's left when
        // side is 1, so the texture is laid from tip to pole.
        const [left, right] = side === 1 ? [far, near] : [near, far];
        quad(at(left, y0), at(right, y0), at(right, y1), at(left, y1), n, [
          [u0, v0],
          [u1, v0],
          [u1, v1],
          [u0, v1],
        ]);
        const mid = (y0 + y1) / 2;
        const tri =
          side === 1
            ? [at(tip, mid), at(far, y0), at(far, y1), at(tip, mid)]
            : [at(far, y0), at(tip, mid), at(tip, mid), at(far, y1)];
        quad(...tri, n, [tipUV, tipUV, tipUV, tipUV]);
      }
    });
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
  const arms = new T.Mesh(
    geo,
    new T.MeshLambertMaterial({ map, side: T.DoubleSide }),
  );
  scene.add(arms);

  // Village board beside the landing: a plan of the island and what each
  // building holds. Faces arrivals from the jetty.
  const bx = 4.75,
    bz = -1.35,
    turn = -0.5;
  const face = document.createElement("canvas");
  face.width = 1024;
  face.height = 720;
  const c = face.getContext("2d");
  c.fillStyle = "#ece5d2";
  c.fillRect(0, 0, 1024, 720);
  c.fillStyle = "#1d3b38";
  c.fillRect(0, 0, 1024, 84);
  c.fillStyle = "#f4ead0";
  c.font = "bold 46px Georgia";
  c.textBaseline = "middle";
  c.fillText("The Nook", 30, 44);
  c.font = "600 25px system-ui, sans-serif";
  c.textAlign = "right";
  c.fillText("Where to find things", 994, 46);
  c.textAlign = "left";
  // Plan: 8 px per metre, north at the top.
  const s = 8,
    ox = 28 + 31 * s,
    oy = 104 + 50 * s;
  c.fillStyle = "#a9c3c4";
  c.fillRect(28, 104, 70 * s, 75 * s);
  c.fillStyle = "#d9cba6";
  for (const [x, z, w, d] of land)
    c.fillRect(ox + (x - w / 2) * s, oy + (z - d / 2) * s, w * s, d * s);
  c.fillStyle = "#8f8474";
  for (const [x, z, w, d] of [
    [-6, -8.5, 8, 7],
    [6, -8.5, 8, 7],
    [-18, -23, 11, 10],
    [-7, -20, 7, 6],
    [9, -20, 7, 6],
    [28, -25, 9, 6],
    [0, -32, 10, 6],
    [-14, -41, 8, 4],
  ])
    c.fillRect(ox + (x - w / 2) * s, oy + (z - d / 2) * s, w * s, d * s);
  c.beginPath();
  c.arc(ox + 12 * s, oy - 42 * s, 3 * s, 0, 7);
  c.fill();
  c.strokeStyle = "#fffaf0";
  c.lineWidth = 4;
  c.setLineDash([8, 8]);
  c.beginPath();
  for (const [x, z, move] of [
    [0, 11, 1],
    [0, -25],
    [-6, -25],
    [-6, -36],
    [12, -36],
    [0, -14, 1],
    [-18, -14],
    [0, -25, 1],
    [5, -25],
    [5, -21],
    [28, -21],
    [-6, -36, 1],
    [-14, -36],
  ])
    c[move ? "moveTo" : "lineTo"](ox + x * s, oy + z * s);
  c.stroke();
  c.setLineDash([]);
  c.textAlign = "center";
  places.forEach(([name, x, z], i) => {
    const d = district(name);
    c.fillStyle = d ? d.hue : "#28302f";
    c.beginPath();
    c.arc(ox + x * s, oy + z * s, 19, 0, 7);
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = "#fffaf0";
    c.stroke();
    c.fillStyle = "#fff";
    c.font = "bold 22px system-ui, sans-serif";
    c.fillText(i + 1, ox + x * s, oy + z * s + 1);
    // Legend
    const y = 124 + i * 53;
    c.fillStyle = d ? d.hue : "#28302f";
    c.beginPath();
    c.arc(630, y, 19, 0, 7);
    c.fill();
    c.fillStyle = "#fff";
    c.fillText(i + 1, 630, y + 1);
    c.textAlign = "left";
    c.fillStyle = "#1d2423";
    c.font = "bold 27px Georgia";
    c.fillText(name, 662, d || name === "Shop" ? y - 10 : y);
    c.font = "500 19px system-ui, sans-serif";
    c.fillStyle = "#454d4a";
    if (d) c.fillText(d.plaque, 662, y + 15);
    else if (name === "Shop")
      c.fillText("Paul’s picks · start here", 662, y + 15);
    c.textAlign = "center";
  });
  // You are here
  c.fillStyle = "#c43d25";
  c.beginPath();
  c.arc(ox + bx * s, oy + bz * s, 9, 0, 7);
  c.fill();
  c.font = "bold 19px system-ui, sans-serif";
  c.textAlign = "left";
  c.fillText("You are here", ox + bx * s + 15, oy + bz * s + 1);
  const boardMap = new T.CanvasTexture(face);
  boardMap.colorSpace = T.SRGBColorSpace;
  boardMap.anisotropy = 8;
  const board = new T.Mesh(
    new T.PlaneGeometry(2.56, 1.8),
    new T.MeshLambertMaterial({ map: boardMap }),
  );
  const nx = Math.sin(turn),
    nz = Math.cos(turn);
  board.position.set(bx + nx * 0.065, 1.72, bz + nz * 0.065);
  board.rotation.y = turn;
  scene.add(board);
  const oak = 0x5b4634;
  box(bx, 1.72, bz, 2.72, 1.96, 0.1, oak, timber, 0, turn);
  for (const side of [-1, 1]) {
    const px = bx + Math.cos(turn) * side * 1.31,
      pz = bz - Math.sin(turn) * side * 1.31;
    box(px, 1.42, pz, 0.14, 2.84, 0.14, oak, timber, 0, turn);
    block(px, pz, 0.2, 0.2);
  }
  box(bx, 2.86, bz, 3.1, 0.07, 0.62, 0x4a4f4e, timber, 0, turn, 0.28);
  block(bx, bz, 1.5, 0.5);
  zone(bx + nx * 1.3, bz + nz * 1.3, "Read the village board", openMap, 2.1);
  return { arms, board };
}
