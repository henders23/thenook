import * as T from "three";
import { assemble } from "./life.js";

const oak = 0x824929,
  ink = 0x193c40,
  linen = 0xffe9bd,
  brass = 0xe9ad56,
  red = 0x91392e,
  iron = 0x303e46;
const { sin, cos, PI } = Math;

// Each room's small fittings share a single draw call, culled as a group.
export function rooms(scene, visibility, texture, block, zone, read) {
  function batch(make, range = 13) {
    const b = assemble(scene);
    make(b);
    visibility.prop(b.finish(), range);
  }
  function torus(b, x, y, z, r, t, c, rx = 0, ry = 0) {
    b.add(new T.TorusGeometry(r, t, 5, 28), x, y, z, 1, 1, 1, c, 0, rx, ry);
  }
  function print(x, y, z, w, h, rx, ry, draw) {
    const artwork = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: texture(draw) }),
    );
    artwork.position.set(x, y, z);
    artwork.rotation.set(rx, ry, 0);
    scene.add(artwork);
    visibility.prop(artwork, 12);
  }
  function paper(g) {
    g.fillStyle = "#ffedc9";
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#8e352d";
    g.font = "bold 56px Georgia";
    g.fillText("Analytica", 30, 80);
    g.fillStyle = "#284241";
    g.font = "italic 32px Georgia";
    g.fillText("Evidence or assumption?", 30, 132);
    for (let j = 0; j < 9; j++) {
      if (j === 3 || j === 6) {
        g.fillStyle = "#efc464";
        g.fillRect(29, 171 + j * 35, 306, 26);
      }
      g.fillStyle = "#716557";
      g.fillRect(32, 179 + j * 35, j % 3 === 2 ? 235 : 345, 8);
    }
    g.strokeStyle = "#be4e37";
    g.lineWidth = 7;
    for (const y of [290, 394]) {
      g.beginPath();
      g.moveTo(400, y);
      g.lineTo(415, y + 15);
      g.lineTo(454, y - 23);
      g.stroke();
    }
  }
  batch((b) => {
    // Central aisle and a marked-up article on the rear desk.
    b.plank(-6, 0.026, -8.39, 1.68, 0.014, 5.28, ink);
    for (const s of [-1, 1])
      for (const dx of [0.69, 0.77])
        b.plank(-6 + s * dx, 0.037, -8.39, 0.024, 0.007, 5.23, brass);
    for (let i = 0; i < 7; i++)
      b.plank(
        -6,
        0.04,
        -6.27 - i * 0.705,
        0.19,
        0.008,
        0.19,
        brass,
        0,
        0,
        PI / 4,
      );
    for (const x of [-4, -8])
      for (const z of [-7, -9.7]) {
        b.drum(x - 0.72, 1.01, z - 0.23, 0.126, 0.21, 0.126, ink);
        for (let i = -1; i <= 1; i++)
          b.plank(
            x - 0.72 + i * 0.044,
            1.18,
            z - 0.23,
            0.022,
            0.29,
            0.022,
            i ? brass : red,
            -i * 0.14,
          );
      }
    b.plank(-4.37, 0.952, -9.7, 0.71, 0.044, 0.784, red);
    b.plank(-4.37, 0.984, -9.7, 0.68, 0.031, 0.742, linen);
    // Brass meridian and a small globe.
    b.drum(-8.1, 0.957, -9.68, 0.384, 0.082, 0.384, oak);
    b.drum(-8.1, 1.195, -9.68, 0.044, 0.427, 0.044, brass);
    b.ball(-8.1, 1.533, -9.68, 0.755, 0.755, 0.755, 0x2a7589);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.39,
        u = 0.68 * sin(i * 2),
        r = 0.348 * Math.sqrt(1 - u * u);
      b.oval(
        -8.1 + r * sin(a),
        1.533 + 0.35 * u,
        -9.68 + r * cos(a),
        0.22,
        0.25,
        0.136,
        0xb9af66,
        i,
        0.1,
        a,
      );
    }
    torus(b, -8.1, 1.533, -9.68, 0.457, 0.018, brass, 0.08, 0.42);
    torus(b, -8.1, 1.533, -9.68, 0.389, 0.009, brass, PI / 2);
  });
  print(-4.37, 1.002, -9.7, 0.66, 0.728, -PI / 2, 0, paper);
  zone(-4.37, -9.12, "Annotate the article", read, 1.56);

  batch((b) => {
    // Workshop tool wall and architect's bench, on the left as you enter.
    b.plank(3.84, 2.06, -11.34, 2.86, 2.17, 0.135, oak);
    b.plank(3.84, 2.05, -11.254, 2.73, 2.04, 0.044, iron);
    for (let i = 0; i < 8; i++) {
      const x = 2.72 + i * 0.32;
      b.plank(x, 2.48, -11.18, 0.045, 0.45 + 0.22 * cos(i), 0.05, 0xb2b9ba);
      b.plank(x, 2.181, -11.18, 0.088, 0.267, 0.09, i % 2 ? red : brass);
    }
    for (const r of [0.29, 0.21, 0.134])
      torus(b, 3.17, 1.53, -11.15, r, 0.028, brass);
    for (let i = 0; i < 4; i++)
      b.plank(
        4.31,
        1.321 + i * 0.155,
        -11.18,
        1.06,
        0.079,
        0.071,
        i % 2 ? oak : linen,
      );
    b.plank(3.94, 0.943, -10.59, 2.71, 0.122, 1.04, oak);
    for (const s of [-1, 1]) {
      b.plank(3.94 + s * 1.09, 0.47, -10.59, 0.156, 0.94, 0.81, ink);
      b.drum(3.94 + s * 0.79, 1.062, -10.59, 0.128, 0.94, 0.128, linen, PI / 2);
    }
    for (let i = 0; i < 6; i++) {
      const x = 2.45 + i * 0.153;
      b.plank(x, 1.003, -10.59, 0.023, 0.013, 0.79, brass);
    }
    for (let i = 0; i < 9; i++)
      b.plank(
        4.92,
        0.042,
        -6.48 - i * 0.261,
        0.294,
        0.016,
        0.084,
        0xe8aa37,
        0,
        0,
        -0.46,
      );
  });
  block(3.94, -10.59, 2.71, 1.04);
  print(3.94, 1.014, -10.59, 1.51, 0.914, -PI / 2, 0, (g) => {
    g.fillStyle = "#12476a";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "#43728a";
    g.lineWidth = 1;
    for (let i = 0; i < 512; i += 24) {
      g.strokeRect(i, 0, 1, 512);
      g.strokeRect(0, i, 512, 1);
    }
    g.fillStyle = "#dcfcff";
    g.font = "32px monospace";
    g.fillText("MISTRAL   /   07", 25, 54);
    g.strokeStyle = "#dfeddf";
    g.lineWidth = 4;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(50, 255);
      for (const [x, y] of [
        [50, 42],
        [163, 53],
        [147, 120],
        [49, 120],
        [49, 177],
        [212, 177],
        [261, 134],
        [203, 122],
        [238, 52],
        [408, 23],
        [482, 0],
      ])
        g.lineTo(x, 255 + s * y);
      g.stroke();
    }
  });
  // Gantry, lifting cables and striped inspection pit.
  batch((b) => {
    for (const s of [-1, 1]) {
      const x = -18 + s * 2.91;
      b.plank(x, 4.92, -23, 0.23, 0.32, 8.6, iron);
      for (let j = 0; j < 8; j++) {
        b.plank(x, 4.81, -19.45 - j, 0.26, 0.161, 0.462, brass);
        b.plank(
          -18 + s * 1.94,
          0.041,
          -19.67 - j * 0.965,
          0.18,
          0.015,
          0.53,
          0xdca24b,
          0,
          0,
          s * 0.57,
        );
      }
      for (const z of [-20.9, -25.35]) {
        b.plank(-18, 4.81, z, 6.12, 0.24, 0.189, brass);
        b.plank(x, 4.72, z, 0.42, 0.5, 0.55, iron);
        b.drum(x, 3.92, z, 0.043, 1.27, 0.043, iron);
        torus(b, x, 3.14, z, 0.162, 0.041, brass);
      }
    }
    b.plank(-18, 0.024, -23, 4.44, 0.021, 8.07, iron);
    for (let j = 0; j < 12; j++)
      b.plank(-18, 0.037, -19.38 - j * 0.66, 3.38, 0.006, 0.028, 0x74878a);
  }, 18);
  batch((b) => {
    // A writing chair, tea, ink and correspondence beside the open notebook.
    b.drum(9.89, 1.047, -19.896, 0.312, 0.034, 0.312, linen);
    b.drum(9.89, 1.14, -19.896, 0.19, 0.161, 0.19, linen);
    b.drum(9.89, 1.223, -19.896, 0.159, 0.006, 0.159, 0x4d2815);
    torus(b, 10.001, 1.15, -19.896, 0.057, 0.014, linen);
    b.drum(8.409, 1.132, -20.02, 0.135, 0.179, 0.135, ink);
    b.oval(8.351, 1.372, -20.02, 0.06, 0.402, 0.02, linen, 0.36);
    for (let j = 0; j < 4; j++)
      b.plank(
        8.18,
        1.049 + j * 0.012,
        -19.929,
        0.34,
        0.011,
        0.22,
        j % 2 ? linen : brass,
        0,
        0,
        j * 0.15,
      );
    b.drum(8.18, 1.104, -19.929, 0.065, 0.016, 0.065, red);
    for (const s of [-1, 1]) {
      b.plank(9 + s * 0.483, 0.892, -21.43, 0.112, 0.11, 0.768, oak);
      b.plank(9 + s * 0.483, 0.65, -21.115, 0.101, 0.484, 0.11, oak);
      for (let i = 0; i < 5; i++)
        b.oval(
          9 + s * 0.378,
          0.845 + i * 0.142,
          -21.708,
          0.051,
          0.051,
          0.051,
          brass,
        );
    }
    b.plank(9, 1.16, -21.73, 0.814, 0.869, 0.067, 0x275652);
  });
  batch((b) => {
    // The inn's iron candle wheel, drinks, barrels and hearth stones.
    torus(b, 28, 3.19, -24.44, 1.275, 0.068, iron, PI / 2);
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5,
        x = 28 + cos(a) * 1.27,
        z = -24.44 + sin(a) * 1.27;
      b.drum(x, 3.31, z, 0.107, 0.287, 0.107, linen);
      b.oval(x, 3.519, z, 0.071, 0.156, 0.071, 0xffb43b);
      if (i % 2 === 0) b.drum(x, 3.893, z, 0.027, 1.46, 0.027, iron);
    }
    for (const side of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const x = 28 + side * (2.32 + 0.387 * j);
        b.drum(x, 1.333, -24.93, 0.191, 0.234, 0.191, 0xc3854a);
        b.drum(x, 1.453, -24.93, 0.204, 0.038, 0.204, linen);
        torus(b, x + 0.127, 1.34, -24.93, 0.067, 0.018, brass);
      }
      for (let j = 0; j < 6; j++)
        b.plank(
          28 + side * 1.134,
          0.161 + j * 0.279,
          -26.965,
          0.333,
          0.247,
          0.26,
          j % 2 ? oak : 0x9e6741,
        );
      for (let j = 0; j < 2; j++) {
        const x = 28 + side * (2.49 + j);
        b.drum(x, 0.513, -26.557, 0.942, 1.026, 0.942, oak);
        for (const y of [0.158, 0.881])
          b.drum(x, y, -26.557, 0.96, 0.093, 0.96, iron);
      }
    }
    b.plank(28, 0.023, -24.343, 3.04, 0.013, 3.05, red);
    for (const s of [-1, 1]) {
      b.plank(28 + s * 1.412, 0.034, -24.343, 0.043, 0.009, 2.89, brass);
      b.plank(28, 0.034, -24.343 + s * 1.426, 2.86, 0.009, 0.046, brass);
    }
    for (let i = 0; i < 5; i++)
      b.plank(
        28,
        0.039,
        -24.343,
        0.661,
        0.008,
        0.66,
        i % 2 ? red : brass,
        0,
        0,
        i * 0.31,
      );
  });
  for (const side of [-1, 1]) block(28 + side * 2.99, -26.557, 1.96, 0.96);
}
