import * as T from "three";

export function waterfront({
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
}) {
  // The arch is open through the tower. A revolved bell hangs from its yoke.
  function arch(x, y, z, r, w, d, color, mat, steps = 19) {
    for (let j = 0; j < steps; j++) {
      const a = ((j + 0.5) * Math.PI) / steps;
      box(
        x + r * Math.cos(a),
        y + r * Math.sin(a),
        z,
        w,
        (Math.PI * (r + w * 0.35)) / steps,
        d,
        color,
        mat,
        a,
      );
    }
  }
  for (let side of [-1, 1]) {
    box(-6 + 0.64 * side, 6.34, -5, 0.33, 1.56, 0.66, 0xfff9ed, brick);
    box(-6 + 0.64 * side, 6.99, -5, 0.45, 0.17, 0.8, cream);
    box(-6 + 0.64 * side, 5.99, -5, 0.46, 0.23, 0.85, cream);
  }
  arch(-6, 7, -5, 0.64, 0.34, 0.66, 0xfff6e4, brick);
  arch(-6, 7, -5, 0.83, 0.11, 0.78, 0xa65032, solid);
  box(-6, 7.06, -5, 1.18, 0.13, 0.19, brown, timber);
  const profile = [
    [0.01, 0],
    [0.14, 0],
    [0.17, -0.08],
    [0.2, -0.37],
    [0.26, -0.5],
    [0.36, -0.58],
    [0.36, -0.63],
    [0.29, -0.63],
    [0.26, -0.58],
    [0.17, -0.45],
  ];
  const bell = new T.LatheGeometry(
    profile.map(([a, b]) => new T.Vector2(a, b)),
    32,
  );
  shape(
    bell,
    -6,
    7,
    -5,
    1,
    1,
    1,
    0xb77b35,
    new T.MeshStandardMaterial({
      side: T.DoubleSide,
      metalness: 0.35,
      roughness: 0.42,
    }),
  );
  shape(ballGeo, -6, 6.33, -5, 0.17, 0.18, 0.17, brown);
  // Arched fanlight above each entrance to the school
  const half = new T.CircleGeometry(1, 32, 0, Math.PI);
  shape(half, -6, 4.24, -4.82, 1.38, 1.08, 1, 0x25454e);
  for (let j = 0; j < 7; j++) {
    const a = (j * Math.PI) / 6;
    box(
      -6 + 0.66 * Math.cos(a),
      4.24 + 0.53 * Math.sin(a),
      -4.72,
      Math.hypot(1.36 * Math.cos(a), 1.06 * Math.sin(a)),
      0.057,
      0.09,
      cream,
      solid,
      Math.atan2(1.06 * Math.sin(a), 1.36 * Math.cos(a)),
    );
  }
  for (let i = 0; i < 25; i++) {
    let a = ((i + 0.5) * Math.PI) / 25;
    box(
      -6 + 1.43 * Math.cos(a),
      4.24 + 1.12 * Math.sin(a),
      -4.7,
      0.15,
      0.19,
      0.18,
      cream,
      solid,
      a,
    );
  }
  for (let side of [-1, 1]) {
    let x = -6 + side * 2.89;
    box(x, 1.96, -4.64, 1.15, 1.97, 0.1, 0x244858);
    for (let j = -1; j <= 1; j++)
      box(x + j * 0.565, 1.96, -4.57, 0.056, 2.03, 0.09, cream);
    for (let j = 0; j < 4; j++)
      box(x, 1 + j * 0.65, -4.57, 1.2, 0.055, 0.09, cream);
    box(x, 0.89, -4.51, 1.34, 0.15, 0.37, cream);
  }
  // Workshop awning, split doors, decorative ship's wheel and coils of rope
  for (let side of [-1, 1]) {
    const x = 6 + side * 2.73;
    box(x, 1.84, -3.98, 0.21, 3.68, 0.21, brown, timber);
    box(x, 3.19, -3.94, 1.29, 0.17, 0.2, brown, timber, -side * 0.83);
    box(x, 1.52, -3.98, 0.24, 0.13, 0.24, iron);
    box(x, 0.23, -3.98, 0.31, 0.46, 0.31, cream, brick);
    box(
      6 + side * 1.58,
      5.28,
      -4.6,
      3.7,
      0.19,
      0.2,
      brown,
      timber,
      -side * 0.42,
    );
    box(6 + side * 1.44, 5.09, -4.68, 0.13, 1, 0.15, brown, timber);
  }
  box(6, 3.54, -3.97, 6.18, 0.22, 0.29, brown, timber);
  box(6, 3.79, -4.28, 6.41, 0.12, 1.72, 0x26625b, timber, 0, 0, 0.21);
  for (let j = -8; j <= 8; j++)
    box(6 + j * 0.38, 3.55, -3.46, 0.374, 0.24, 0.08, j % 2 ? 0x23645a : cream);
  const wheel = new T.TorusGeometry(0.56, 0.054, 8, 40);
  shape(wheel, 6, 5.42, -4.4, 1, 1, 1, 0x8d4f24, timber);
  for (let i = 0; i < 4; i++)
    box(
      6,
      5.42,
      -4.38,
      1.48,
      0.056,
      0.075,
      0x7c4521,
      timber,
      (i * Math.PI) / 4,
    );
  cyl(6, 5.42, -4.32, 0.27, 0.19, 0.27, gold, solid, 0, 0, Math.PI / 2);
  for (let i = 0; i < 6; i++)
    shape(
      wheel,
      8.73 + 0.015 * i,
      1.92,
      -3.8 + 0.026 * i,
      0.45 + i * 0.019,
      0.74 + i * 0.019,
      0.8,
      0xd1a566,
      timber,
    );
  // Trailing bougainvillea and clusters of bracts on both sides of the square
  for (let [x, y, z, dir] of [
    [-9.7, 4.18, -4.35, 1],
    [-2.37, 4.27, -4.35, -1],
    [9.68, 4.75, -4.33, -1],
  ]) {
    for (let j = 0; j < 85; j++) {
      let u = rand(),
        v = rand(),
        a = x + dir * (u * 2.68 + 0.14 * Math.sin(9 * v)),
        b = y + u * 0.8 - v * v * 2.8 * (1 - u),
        c = z + rand() * 0.28;
      shape(
        sprig,
        a,
        b,
        c,
        0.63,
        0.62,
        1,
        rand() > 0.5 ? 0x537528 : 0x799639,
        foliage,
        rand() * 3,
        rand() - 0.5,
      );
      if (rand() < 0.8)
        for (let k = 0; k < 5; k++)
          leaf(
            a + rand() * 0.29 - 0.15,
            b + rand() * 0.23 - 0.11,
            c + 0.18,
            0.11,
            0.12,
            0.095,
            rand() < 0.3 ? 0xff6794 : 0xde125a,
            solid,
            rand() * 3,
          );
    }
  }
}
