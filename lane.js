import * as T from "three";
// Detail the cobbled walk between the school and workshop without introducing
// new collision walls. Reuse the street's instanced batches and material atlas.
export function lane({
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
}) {
  const { sin, cos, PI } = Math;
  const cream = 0xffebc3,
    ink = 0x233e41,
    oak = 0x774634;
  let seed = 371;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // An airy cutout keeps the individual leaves readable against lit glass.
  const greenery = foliage.clone();
  greenery.map = texture((g) => {
    g.canvas.width = g.canvas.height = 256;
    g.translate(128, 226);
    for (let i = 0; i < 35; i++) {
      const u = rand() - 0.5,
        v = rand(),
        x = u * (146 + v * 50),
        y = -v * (193 - 65 * u * u);
      g.strokeStyle = "#767664";
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(x * 0.28, y * 0.7, x, y);
      g.stroke();
      g.save();
      g.translate(x, y);
      g.rotate(u * 2.48);
      g.fillStyle = "hsl(54 24% " + (47 + rand() * 50) + "%)";
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(-23, -17, 0, -40);
      g.quadraticCurveTo(22, -17, 0, 0);
      g.fill();
      g.restore();
    }
  });
  function spray(x, y, z, size, angle, tint) {
    shape(
      sprig,
      x,
      y,
      z,
      size,
      size * 0.86,
      1,
      tint,
      greenery,
      (rand() - 0.5) * 0.9,
      angle,
      rand() * 0.5,
    );
  }
  for (const s of [-1, 1]) {
    const shutter = s < 0 ? 0x247576 : 0x984332;
    for (const z of [-6.94, -10.13]) {
      box(s * 1.963, 1.99, z, 0.131, 2.23, 1.67, cream);
      box(s * 1.886, 2.02, z, 0.06, 1.98, 1.4, 0x314552);
      box(s * 1.84, 2.02, z, 0.048, 1.97, 0.056, cream);
      for (let j = -1; j <= 1; j++)
        box(s * 1.836, 2 + j * 0.49, z, 0.049, 0.05, 1.42, cream);
      for (const d of [-1, 1]) {
        box(s * 1.922, 2, z + d * 1.09, 0.098, 2, 0.457, shutter, timber);
        for (const y of [1.28, 2.74])
          box(s * 1.854, y, z + d * 1.09, 0.055, 0.075, 0.43, ink);
      }
      box(s * 1.827, 0.98, z, 0.385, 0.14, 1.87, cream, brick);
      box(s * 1.776, 1.137, z, 0.333, 0.229, 1.515, 0xb85d39);
      for (let i = 0; i < 13; i++) {
        const u = z - 0.663 + i * 0.11;
        spray(s * 1.68, 1.32 + rand() * 0.07, u, 0.429, PI / 2, 0x638238);
        spray(
          s * 1.553,
          1.36 + rand() * 0.16,
          u,
          0.228,
          PI / 2,
          i % 4 ? 0xfe4165 : cream,
        );
        if (i % 3 === 0) spray(s * 1.537, 1.07, u, 0.383, PI / 2, 0x527237);
      }
    }
    // Carved quoins and a timber gallery above the lane
    for (let i = 0; i < 12; i++) {
      box(
        s * 2.129,
        0.17 + 0.343 * i,
        -5.096,
        0.49,
        0.32,
        i % 2 ? 0.5 : 0.69,
        cream,
        brick,
      );
      box(
        s * 2.126,
        0.17 + 0.343 * i,
        -11.87,
        0.48,
        0.32,
        i % 2 ? 0.57 : 0.74,
        cream,
        brick,
      );
    }
    box(s * 1.72, 3.285, -8.52, 0.82, 0.154, 6.72, oak, timber);
    for (let i = 0; i < 24; i++) {
      box(s * 1.353, 3.686, -5.37 - i * 0.276, 0.046, 0.701, 0.048, ink);
      if (i % 4 === 0)
        box(
          s * 1.725,
          3.08,
          -5.44 - i * 0.276,
          0.644,
          0.103,
          0.123,
          oak,
          timber,
          s * 0.695,
        );
    }
    box(s * 1.353, 4.046, -8.52, 0.083, 0.086, 6.632, oak, timber);
    for (let i = 0; i < 42; i++) {
      let z = -5.41 - i * 0.15;
      const drop = 0.31 + 0.31 * cos(i * 0.51);
      spray(s * 1.425, 3.635, z, 0.791, PI / 2, i % 3 ? 0x547327 : 0x829e44);
      spray(
        s * 1.252,
        3.48 - drop * 0.63,
        z,
        0.52,
        PI / 2,
        i % 5 ? 0x668431 : 0xed5c69,
      );
    }
    // Glazed lamps with brass details visible looking up the lane
    for (const z of [-5.4, -11.69]) {
      box(s * 1.683, 2.96, z, 0.668, 0.061, 0.071, ink);
      box(s * 1.422, 2.82, z, 0.049, 0.28, 0.05, ink);
      box(s * 1.422, 2.499, z, 0.215, 0.34, 0.201, 0xffd483, glow);
      for (const y of [2.301, 2.705])
        box(s * 1.422, y, z, 0.312, 0.071, 0.31, ink);
      for (const a of [-1, 1])
        box(s * 1.422 + a * 0.111, 2.506, z + 0.109, 0.028, 0.39, 0.033, ink);
      lights.add(s * 1.422, 2.5, z + 0.23, 1.42);
    }
    // Individual pale setts and low growth along the worn paving edges
    for (let i = 0; i < 33; i++) {
      const z = -0.225 - i * 0.446;
      box(
        s * (1.515 + 0.061 * sin(i * 0.34)),
        0.009,
        z,
        0.284,
        0.032,
        0.429,
        i % 3 ? 0xdac298 : 0xbfa77c,
        brick,
        0,
        0.084 * rand(),
      );
      if (i > 10 && i < 27) {
        for (let j = 0; j < 3; j++)
          spray(
            s * (1.715 + rand() * 0.181),
            0.083,
            z + 0.192 * rand(),
            0.257 + rand() * 0.18,
            rand() * PI,
            j === 1 ? 0x98a344 : 0x596e27,
          );
      }
    }
    // Low cap stones break up the straight waterline.
    for (let i = 0; i < 16; i++) {
      box(
        s * (2.11 + i * 0.595),
        -0.081,
        -0.054,
        0.574,
        0.238 + rand() * 0.029,
        0.356,
        i % 2 ? 0xe3c297 : 0xd3b38c,
        brick,
        0,
        0.023 * sin(i),
      );
    }
  }
  // Flowers spilling over the balconies of the upper houses
  for (const [x, z] of [
    [9, -17],
    [-19, -30],
    [-11, -30],
    [10, -30],
  ]) {
    const y = x === 9 ? 3.48 : 3.09;
    box(x, y, z + 0.35, 4.87, 0.153, 0.83, oak, timber);
    box(x, y + 0.811, z + 0.735, 4.84, 0.082, 0.087, oak, timber);
    for (let i = -9; i <= 9; i++) {
      box(x + i * 0.259, y + 0.433, z + 0.723, 0.047, 0.764, 0.046, ink);
      if (Math.abs(i) < 3) continue;
      spray(x + i * 0.241, y + 0.38, z + 0.682, 0.687, 0, 0x56732f);
      spray(
        x + i * 0.241,
        y + 0.294,
        z + 0.819,
        0.434,
        0,
        i % 2 ? 0xea3660 : 0xff8972,
      );
    }
  }
  // Bronze guide lights echo the overhead cradle in the full-size hall.
  for (const s of [-1, 1])
    for (let j = 0; j < 8; j++) {
      box(
        -18 + s * 2.12,
        0.039,
        -19.32 - j * 1.047,
        0.065,
        0.016,
        0.63,
        0xffbc67,
        glow,
      );
    }
  // Mark the exhibition from the approach to the shipyard.
  sign(-18, 4.94, -17.72, "B R O A D S I D E", 3.65);
  for (const s of [-1, 1]) {
    box(-18 + s * 2.571, 4.94, -17.745, 1.267, 0.049, 0.054, 0xffcf73, glow);
    box(-18 + s * 3.44, 4.4, -17.746, 0.099, 1.514, 0.087, 0xb47931);
  }
}
