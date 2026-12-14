import * as T from "three";
const { sin, cos, PI } = Math;

// The treads and the walking camera share this centreline. Leaving a gap
// in the outer deck gives the last flight enough overhead clearance.
export const flights = 2,
  steps = 96,
  top = 16.43;
export function spiral(t, radius = 3.04) {
  const a = -t * flights * 2 * PI;
  return { x: 12 + radius * sin(a), z: -42 + radius * cos(a), y: top * t, a };
}

export function headland({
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
}) {
  const angle = (2 * PI * flights) / steps;
  for (let j = 0; j < steps; j++) {
    let { x, y, z, a } = spiral((j + 0.5) / steps);
    const edge = spiral((j + 0.5) / steps, 3.73);
    box(x, y, z, 0.505, 0.135, 1.69, j % 3 ? 0x94613d : 0xbb8855, timber, 0, a);
    box(x, y - 0.096, z, 0.084, 0.145, 1.71, iron, solid, 0, a);
    if (j % 2 === 0) cyl(edge.x, y + 0.46, edge.z, 0.059, 1.09, 0.059, iron);
    box(
      edge.x,
      y + 1.03,
      edge.z,
      0.55,
      0.067,
      0.079,
      0xcc8a41,
      solid,
      -0.338,
      a,
    );
    box(edge.x, y + 0.48, edge.z, 0.55, 0.045, 0.045, iron, solid, -0.338, a);
    if (j % 12 === 4) {
      cyl(edge.x, y + 1.19, edge.z, 0.136, 0.25, 0.136, 0xffcc7e, glow);
      lights.add(edge.x, y + 2.64, edge.z, 1.2);
    }
  }
  // A stepped stone plinth and cast iron bands below the balcony
  for (let y of [0.25, 0.57, 4.25, 8.25, 12.25, 16.12])
    cyl(12, y, -42, 4.71, 0.17, 4.71, cream);
  for (let j = 0; j < 8; j++) {
    let a = (j * PI) / 4;
    box(
      12 + 2.26 * sin(a),
      15.65,
      -42 + 2.26 * cos(a),
      0.17,
      1.62,
      0.2,
      iron,
      solid,
      0,
      a,
    );
  }
  for (let i = 0; i < 48; i++) {
    // A deck that starts at the last step and ends before the rising flight
    let a = -(i + 0.5) * angle;
    if (i < 34)
      box(
        12 + 2.79 * sin(a),
        top - 0.11,
        -42 + 2.79 * cos(a),
        0.52,
        0.22,
        1.97,
        brown,
        timber,
        0,
        a,
      );
    for (let height of [0.5, 1]) {
      box(
        12 + 3.77 * sin(a),
        top + height,
        -42 + 3.77 * cos(a),
        0.52,
        0.06,
        0.065,
        height === 1 ? gold : iron,
        solid,
        0,
        a,
      );
    }
    if (i % 2 === 0)
      cyl(
        12 + 3.77 * sin(a),
        top + 0.49,
        -42 + 3.77 * cos(a),
        0.067,
        1.03,
        0.067,
        iron,
      );
  }
  // Brass spotting scope and tripod
  for (let j = 0; j < 3; j++)
    cyl(
      10.72 + 0.14 * cos((j * PI * 2) / 3),
      top + 0.58,
      -38.94 + 0.14 * sin((j * PI * 2) / 3),
      0.053,
      1.23,
      0.053,
      brown,
      solid,
      0.24,
      (-j * PI * 2) / 3,
    );
  shape(ballGeo, 10.72, top + 1.18, -38.94, 0.22, 0.22, 0.22, iron);
  for (let [d, r, l, c] of [
    [0, 0.18, 1.04, gold],
    [0.49, 0.215, 0.1, iron],
    [-0.55, 0.12, 0.23, iron],
    [0.18, 0.195, 0.05, brown],
  ]) {
    cyl(
      10.72 - d * 0.31,
      top + 1.29 - d * 0.25,
      -38.94 + d * 0.91,
      r,
      l,
      r,
      c,
      solid,
      0,
      -0.33,
      PI / 2 + 0.25,
    );
  }
  // Low orchard walls, planter beds, hedges and flowers
  for (const [x, z, w] of [
    [-6, -37.8, 6],
    [4.3, -37.8, 7],
    [-5, -46.6, 9],
    [4.4, -46.6, 9],
  ]) {
    box(x, 0.29, z, w, 0.58, 0.35, cream, brick);
    box(x, 0.63, z, w + 0.05, 0.1, 0.42, 0xdcc397);
    block(x, z, w, 0.38);
    for (let j = 0; j < 38; j++) {
      let u = x + (rand() - 0.5) * w;
      shape(
        sprig,
        u,
        0.69 + rand() * 0.31,
        z,
        0.9,
        0.82,
        1,
        j % 2 ? 0x97bd68 : 0xc5df91,
        oakLeaves,
        rand() * 2,
        rand() * 2,
      );
      for (let k = 0; k < 3; k++)
        leaf(
          u + rand() * 0.2,
          0.78 + rand() * 0.33,
          z + 0.24,
          0.11,
          0.16,
          0.1,
          j % 3 ? 0xbc89ec : 0xfff9bb,
          solid,
          rand(),
        );
    }
  }
  for (let [x, z] of [
    [-23, -16],
    [-13, -28],
    [-3, -21],
    [4.5, -24],
    [14.7, -26],
    [23, -25],
    [33.5, -23],
    // Kept to the edges so the passages north of the square stay open.
    [16.05, -34.6],
    [-25.9, -33.4],
  ]) {
    let h = 4.2 + rand() * 2;
    cyl(x, h * 0.23, z, 0.22, h * 0.45, 0.22, brown, timber);
    for (let i = 0; i < 7; i++) {
      let r = 1.6 - i * 0.15;
      leaf(
        x,
        h * (0.32 + 0.096 * i),
        z,
        r,
        2.1,
        r,
        i % 2 ? 0x37623a : 0x435932,
        solid,
        0.06,
        rand() * PI,
      );
      for (let k = 0; k < 4; k++)
        shape(
          sprig,
          x,
          h * (0.32 + 0.096 * i),
          z,
          r * 1.35,
          2.35,
          1,
          0x96b46b,
          oakLeaves,
          0.1,
          k * 0.81,
        );
    }
    block(x, z, 0.55, 0.55);
  }
  // Fractured bedding planes. One shared mesh for the entire cliff face.
  const ledge = new T.CylinderGeometry(0.46, 0.55, 1, 8, 1);
  const vertices = ledge.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i),
      y = vertices.getY(i),
      z = vertices.getZ(i);
    const split = 1 + 0.13 * sin(13 * x + 7 * z) + 0.08 * cos(12 * z);
    vertices.setXYZ(
      i,
      x * split + 0.085 * y,
      y + 0.13 * x - 0.08 * z,
      z * split,
    );
  }
  ledge.computeVertexNormals();
  for (let j = 0; j < 11; j++) {
    const x = (j - 5) * 3.3,
      z = -50.5 + cos(j * 1.7);
    for (let layer = 0; layer < 3; layer++) {
      shape(
        ledge,
        x + 0.23 * layer,
        -2.24 + 0.78 * layer + 0.21 * sin(j),
        z + 0.6 * layer,
        5.3 + cos(j + layer),
        1.12,
        4.6,
        [0x9d9686, 0xccba97, 0xeeddb7][layer],
        rocks,
        0.06 * sin(j),
        0.3 * sin(j * 3 + layer),
      );
    }
  }
  // Limestone outcrops stay clear of the summit path and the staircase.
  for (let i = 0; i < 48; i++) {
    const x = rand() * 34 - 17,
      z = -49 - rand() * 4;
    shape(
      outerRock,
      x,
      -2.45,
      z,
      2 + rand() * 4,
      1.8 + rand() * 3.2,
      3 + rand() * 2,
      cream,
      rocks,
      rand(),
      rand(),
    );
  }
  // A sea arch at the eastern edge of the bay, with two navigational buoys.
  for (let side of [-1, 1]) {
    for (let k = 0; k < 12; k++) {
      let a = ((k + 0.5) * PI) / 12;
      shape(
        outerRock,
        57 + 0.45 * side,
        3 + 3.85 * sin(a),
        -43 + 4.75 * cos(a),
        3.9,
        3.2,
        2.41,
        cream,
        rocks,
        0,
        rand() * 0.4,
        a,
      );
    }
  }
  for (let side of [-1, 1]) {
    for (let i = 0; i < 4; i++)
      shape(
        outerRock,
        57,
        1.1 * i,
        -43 + side * 4.93,
        5.5,
        3.46,
        3.9,
        cream,
        rocks,
        0.18 * i,
        rand() * 0.68,
      );
    cyl(
      48,
      -0.39,
      -43 + side * 1.72,
      0.79,
      1.1,
      0.79,
      side > 0 ? 0xc34227 : 0x277560,
    );
    cyl(48, 0.4, -43 + side * 1.72, 0.105, 0.58, 0.105, iron);
    cyl(48, 0.76, -43 + side * 1.72, 0.203, 0.21, 0.203, 0xffc86e, glow);
  }
  // Rebuilt gatehouse and a pair of stone watchtowers
  for (let x of [-16.5, -11.5]) {
    cyl(x, 5.92, -41, 3.3, 0.32, 3.3, cream, brick);
    for (let j = 0; j < 12; j++) {
      let a = (j * PI) / 6;
      box(
        x + 1.41 * sin(a),
        6.45,
        -41 + 1.41 * cos(a),
        0.48,
        0.82,
        0.48,
        cream,
        brick,
        0,
        a,
      );
      if (j % 3 === 0)
        box(
          x + 1.51 * sin(a),
          4.56,
          -41 + 1.51 * cos(a),
          0.16,
          1.06,
          0.095,
          iron,
          solid,
          0,
          a,
        );
    }
    cyl(x, 7.14, -41, 0.085, 3.18, 0.085, brown);
    for (let j = 0; j < 7; j++)
      box(
        x + 0.115 + j * 0.215,
        8.24 - 0.035 * j,
        -41 + 0.16 * sin(j),
        0.25,
        0.94 - j * 0.08,
        0.056,
        j === 4 ? gold : teal,
        solid,
        0,
        -0.54 * cos(j),
      );
  }
  box(-14, 1.48, -40.4, 2.05, 2.96, 0.24, brown, timber);
  for (let i = -3; i <= 3; i++)
    box(-14 + i * 0.276, 1.48, -40.245, 0.035, 2.9, 0.036, iron);
  for (let h of [0.41, 2.24]) box(-14, h, -40.22, 2.05, 0.12, 0.067, iron);
  box(-14, 2.13, -40.18, 0.11, 1.85, 0.1, iron);
  for (let j = 0; j < 14; j++) {
    let a = (Math.PI * (j + 0.5)) / 14;
    box(
      -14 + 1.17 * cos(a),
      2.68 + 0.77 * sin(a),
      -40.22,
      0.37,
      0.28,
      0.28,
      cream,
      brick,
      a,
    );
  }
  // Crooked coastal pines at either end of the western quay
  tree(-24.95, -25, 5.2);
  tree(33, -19, 4.7);
}

export function islandMap(places, position, land, yaw) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "-31 -51 70 67");
  svg.setAttribute("role", "img");
  svg.setAttribute(
    "aria-label",
    "Village map. The red arrow shows your location and direction.",
  );
  const draw = (type, atts) => {
    const e = document.createElementNS(ns, type);
    for (const [name, v] of Object.entries(atts)) e.setAttribute(name, v);
    svg.append(e);
    return e;
  };
  draw("rect", {
    x: -31,
    y: -51,
    width: 70,
    height: 67,
    fill: "#90c7c5",
    rx: 2,
  });
  for (let i = 3; i >= 0; i--)
    for (let [x, z, w, d] of land) {
      draw("rect", {
        x: x - w / 2 - i * 0.76,
        y: z - d / 2 - i * 0.76,
        width: w + i * 1.52,
        height: d + i * 1.52,
        rx: i * 0.9 + 0.42,
        fill: ["#f1dfb4", "#d4bc8e", "#c9e6d7", "#aed6cc"][i],
      });
    }
  draw("rect", {
    x: -9.5,
    y: -46.8,
    width: 19,
    height: 9.5,
    rx: 2,
    fill: "#99ac76",
  });
  for (let [x, z, w, d] of [
    [-6, -8.5, 8, 7],
    [6, -8.5, 8, 7],
    [-18, -23, 11, 10],
    [-7, -20, 7, 6],
    [9, -20, 7, 6],
    [28, -25, 9, 6],
    [0, -32, 10, 6],
    [-14, -41, 8, 4],
    [-19, -32, 6, 5],
    [-11, -32, 6, 5],
    [10, -32, 7, 5],
  ]) {
    draw("rect", {
      x: x - w / 2,
      y: z - d / 2,
      width: w,
      height: d,
      rx: 0.7,
      fill: "#bd7147",
    });
    draw("path", {
      d: "M" + (x - w / 2) + " " + z + "h" + w,
      stroke: "#85472e",
      "stroke-width": 0.32,
    });
  }
  draw("circle", {
    cx: 12,
    cy: -42,
    r: 3,
    fill: "#fffcda",
    stroke: "#a14836",
    "stroke-width": 1,
  });
  draw("path", {
    d: "M0 11V-14H-18 M0 -14V-25H-6V-36H12 M0 -25H5V-21H28 M-6 -36H-14",
    stroke: "#fff8de",
    "stroke-width": 1,
    "stroke-dasharray": "1 1",
    fill: "none",
  });
  for (let [i, [name, x, z]] of places.entries()) {
    let g = draw("g", { "data-stop": i, style: "cursor:pointer" });
    g.innerHTML =
      "<title>" +
      name +
      '</title><circle cx="' +
      x +
      '" cy="' +
      z +
      '" r="2.24" fill="#153f3d" stroke="#fff7e1" stroke-width=".32"/><text x="' +
      x +
      '" y="' +
      (z + 0.86) +
      '" fill="white" text-anchor="middle" font-size="2.52" font-weight="bold">' +
      (i + 1) +
      "</text>";
  }
  draw("path", {
    d: "M0 -3.1 L1.65 1.55 L0 .8 L-1.65 1.55Z",
    transform:
      "translate(" +
      position.x +
      " " +
      position.z +
      ") rotate(" +
      (-yaw * 180) / Math.PI +
      ")",
    fill: "#e4482d",
    stroke: "white",
    "stroke-width": 0.35,
    "pointer-events": "none",
  });
  return svg;
}

// A distant, layered coastline. Only the upper surface is visible from the
// village. Vertex colours separate the rock shelf from the green ridgeline.
export function distantCoast(scene, rand) {
  const geo = new T.PlaneGeometry(1, 1, 460, 15);
  const pos = geo.attributes.position,
    colors = [];
  for (let i = 0; i < pos.count; i++) {
    const a = pos.getX(i) * Math.PI * 2,
      t = pos.getY(i) + 0.5;
    const coastline =
      113 + 15 * sin(7 * a) + 8 * sin(11 * a) + 1.8 * sin(54 * a);
    const r = coastline + t * 46;
    const envelope =
      0.52 + 0.28 * sin(4 * a + 0.7) + 0.25 * sin(9 * a) + 0.14 * sin(18 * a);
    const line =
      2.9 * sin(26 * a + t) + 1.6 * sin(63 * a) + 0.8 * cos(142 * a + t * 8);
    const h =
      (31 * envelope + line) * Math.sin(t * Math.PI) ** 0.65 -
      1.6 +
      rand() * 1.2;
    pos.setXYZ(i, r * sin(a), h, r * cos(a) - 15);
    let c = new T.Color(h < 3 ? 0xc4a98a : h > 15 ? 0x56665c : 0x496352);
    c.multiplyScalar(0.72 + rand() * 0.37);
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  // Reuse the same sampled silhouette at every setting. A coarser
  // index grid cuts distant triangles without regenerating the landscape.
  const coast = new T.Mesh(
    geo,
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  );
  scene.add(coast);
  function simplify(step, rows) {
    const index = [];
    for (let k = 1; k < rows.length; k++)
      for (let i = 0; i < 460; i += step) {
        const a = rows[k - 1] * 461 + i,
          b = rows[k] * 461 + i;
        index.push(a, b, a + step, b, b + step, a + step);
      }
    const level = new T.BufferGeometry();
    for (const [key, attr] of Object.entries(geo.attributes))
      level.setAttribute(key, attr);
    level.setIndex(index);
    return level;
  }
  const lods = [
    simplify(2, [0, 3, 5, 7, 9, 12, 15]),
    simplify(1, [0, 2, 4, 6, 7, 8, 10, 12, 15]),
    geo,
  ];
  return (level) => (coast.geometry = lods[level]);
}

export function yacht({ box, cyl, shape, ballGeo, solid, teal, brown, cream }) {
  // Offshore ketch viewed from the lighthouse and the inn
  const x = 42,
    z = 3;
  shape(ballGeo, x, -0.73, z, 11, 2.1, 3.2, teal);
  shape(ballGeo, x, -0.32, z, 10.2, 1.4, 3.06, cream);
  box(x - 1, 0.52, z, 3.5, 0.7, 1.95, brown);
  box(x - 1, 0.91, z, 3.77, 0.17, 2.16, cream);
  cyl(x + 1, 5.1, z, 0.136, 10.3, 0.136, brown);
  cyl(x - 3, 3.52, z, 0.11, 7.11, 0.11, brown);
  const sail = new T.Shape();
  sail.moveTo(0, 0);
  sail.lineTo(-1, 0.02);
  sail.quadraticCurveTo(-0.32, 0.62, 0, 1);
  sail.closePath();
  const geo = new T.ShapeGeometry(sail);
  const fabric = new T.MeshStandardMaterial({ side: T.DoubleSide });
  shape(geo, x + 0.9, 1.6, z, 3.67, 8.4, 1, cream, fabric);
  shape(geo, x - 3.12, 1.15, z, 2.25, 5.36, 1, 0xffac71, fabric);
  shape(geo, x + 1.22, 0.65, z, 3.98, 8.7, 1, 0xffeecb, fabric, 0, PI);
  for (let a of [-2.1, -1.2, -0.3]) box(x + a, 0.56, z, 0.62, 0.32, 1.99, teal);
}
