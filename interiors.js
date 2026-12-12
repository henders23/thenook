// Keep the space in front of each exhibit clear for keyboard and tap navigation.
export function furnish({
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
}) {
  const iron = 0x243a40,
    oak = 0x8f5533,
    brass = 0xc89142,
    ivory = 0xffebca,
    blue = 0x44dfed;
  const hues = [0xad3e26, 0x2a6263, 0xb4874a, 0x253940, 0x647244];
  const bookcase = (x, z, w, rows) => {
    box(x, rows * 0.24, z, w, rows * 0.48, 0.27, oak, timber);
    for (let j = 0; j < rows; j++) {
      box(x, 0.12 + 0.48 * j, z + 0.12, w + 0.08, 0.075, 0.41, oak, timber);
      for (let i = 0; i < w * 7 - 1; i++) {
        let h = 0.22 + rand() * 0.18;
        box(
          x - w / 2 + 0.13 + i / 7,
          0.16 + 0.48 * j + h / 2,
          z + 0.18,
          0.125,
          h,
          0.23,
          hues[Math.floor(rand() * 5)],
        );
        box(
          x - w / 2 + 0.13 + i / 7,
          0.24 + 0.48 * j,
          z + 0.302,
          0.098,
          0.016,
          0.008,
          brass,
        );
      }
    }
    block(x, z, w, 0.55);
  };
  bookcase(-7, -22.54, 5.9, 7);
  for (let x of [-9.04, -2.96]) bookcase(x, -11.5, 1.35, 6);
  for (let [x, z, id] of [
    [-9, -19, 0],
    [-5, -19, 2],
    [-9, -21.15, 8],
    [-5, -21.15, 30],
  ]) {
    box(x, 0.53, z, 1.06, 1.06, 0.82, 0x275954, timber);
    box(x, 1.11, z, 1.21, 0.12, 0.96, oak, timber);
    block(x, z, 1.2, 0.96);
    for (let j = 0; j < 3; j++) {
      box(
        x,
        1.21 + j * 0.115,
        z,
        0.68,
        0.104,
        0.5,
        hues[(j + id) % 5],
        solid,
        0,
        -j * 0.11,
      );
      box(
        x,
        1.22 + j * 0.115,
        z,
        0.64,
        0.068,
        0.51,
        ivory,
        solid,
        0,
        -j * 0.11,
      );
    }
    sign(x, 0.8, z + 0.43, items[id].title, 1);
    zone(x, z, items[id].title, () => detail(id), 2.03);
  }
  zone(
    -7,
    -21.34,
    "Explore the bookshelves",
    () => directory("Featured projects", [0, 2, 6, 8, 13, 30]),
    1.8,
  );
  // Inn fireplace, tiled hearth, wine rack and serving counter
  box(28, 2.35, -27.42, 2.6, 4.7, 0.78, ivory, brick);
  box(28, 0.81, -26.99, 1.89, 1.62, 0.12, 0x251411);
  box(28, 0.1, -26.65, 2.67, 0.2, 1.12, iron);
  box(28, 1.79, -26.85, 2.95, 0.2, 0.64, oak, timber);
  sign(28, 2.54, -26.98, "Smuggler’s Rest", 2.1);
  for (let i = 0; i < 18; i++) {
    let h = 0.34 + rand() * 0.69;
    shape(
      coneGeo,
      27.24 + rand() * 1.5,
      0.26 + h * 0.5,
      -26.67 + rand() * 0.34,
      0.29,
      h,
      0.32,
      i % 2 ? 0xff9329 : 0xffcc5f,
      glow,
      rand() * 0.6 - 0.3,
    );
  }
  block(28, -26.9, 2.67, 1.55);
  for (let s of [-1, 1]) {
    let x = 28 + s * 2.95;
    box(x, 0.55, -25, 1.96, 1.1, 0.78, oak, timber);
    block(x, -25, 2, 0.87);
    box(x, 1.15, -25, 2.14, 0.14, 0.96, iron);
    for (let j = 0; j < 4; j++) {
      box(x, 0.59 + j * 0.55, -27.52, 2.35, 0.08, 0.45, oak, timber);
      for (let i = -4; i <= 4; i++) {
        let c = i % 3 ? 0x305544 : 0x793522;
        cyl(x + i * 0.236, 0.76 + j * 0.55, -27.51, 0.157, 0.27, 0.157, c);
        cyl(x + i * 0.236, 0.94 + j * 0.55, -27.51, 0.07, 0.1, 0.07, c);
      }
    }
  }
  zone(
    28,
    -24.5,
    "Choose a table",
    () => directory("At the inn", [22, 23, 24, 25]),
    3.1,
  );
  // Suspended model and a row of seven individual collection stands
  for (let x of [-20, -16]) {
    for (let j of [-1, 1])
      cyl(x, 4.96, -23 + j * 0.67, 0.033, 2.77, 0.033, iron);
    box(x, 3.53, -23, 0.17, 0.12, 1.65, brass);
  }
  const hull = 0x405364;
  // Stepped keel, paired outriggers and a narrow observation deck.
  box(-18, 3.52, -23, 7.45, 0.28, 0.49, iron);
  for (let s of [-1, 1]) {
    box(
      -16.2,
      3.62,
      -23 + s * 0.32,
      3.98,
      0.21,
      0.21,
      ivory,
      solid,
      0,
      s * 0.066,
    );
    box(
      -16.2,
      3.5,
      -23 + s * 0.32,
      3.98,
      0.04,
      0.22,
      brass,
      solid,
      0,
      s * 0.066,
    );
    for (let i = 0; i < 22; i++) {
      box(
        -20.6 + i * 0.29,
        3.22 + i * 0.008,
        -23 + s * (0.55 - i * 0.015),
        0.19,
        0.052,
        0.06,
        i % 4 ? blue : brass,
        glow,
      );
    }
    box(-19.17, 4.35, -23 + s * 0.36, 1.65, 0.07, 0.12, blue, glow);
    for (let j = 0; j < 6; j++)
      box(-20.6 + j * 0.27, 3.49, -23 + s * 1.31, 0.08, 0.49, 0.16, ivory);
    for (let j = 0; j < 3; j++) {
      cyl(
        -20 + j * 0.46,
        4.53,
        -23 + s * 0.15,
        0.04,
        1.04 - j * 0.17,
        0.04,
        iron,
      );
      cyl(
        -20 + j * 0.46,
        5.05 - j * 0.085,
        -23 + s * 0.15,
        0.063,
        0.075,
        0.063,
        0xff9129,
        glow,
      );
    }
  }
  // Exposed trusses frame the suspended display.
  for (let z of [-19, -22, -25, -27]) {
    box(-18, 5.72, z, 10.8, 0.21, 0.2, oak, timber);
    for (let side of [-1, 1]) {
      box(
        -18 + side * 4.51,
        4.92,
        z,
        2.17,
        0.18,
        0.19,
        oak,
        timber,
        -side * 0.78,
      );
      box(-18 + side * 5.13, 2.87, z, 0.24, 5.75, 0.26, oak, timber);
      cyl(-18 + side * 3.24, 5.3, z, 0.066, 0.86, 0.066, iron);
      shape(coneGeo, -18 + side * 3.24, 4.88, z, 0.61, 0.28, 0.61, brass);
      cyl(-18 + side * 3.24, 4.74, z, 0.42, 0.097, 0.42, 0xffdd91, glow);
    }
  }
  for (let j = 0; j < 12; j++) {
    let x = -21.28 + j * 0.51,
      w = 1.57 - j * 0.065;
    box(x, 3.65, -23, 0.468, 0.82 - j * 0.026, w, j % 2 ? 0x6b7a83 : hull);
    for (let s of [-1, 1]) {
      box(
        x,
        3.66,
        -23 + s * w * 0.51,
        0.36,
        0.07,
        0.07,
        j % 4 ? blue : 0xffc679,
        glow,
      );
      box(x, 3.44, -23 + s * w * 0.52, 0.44, 0.12, 0.12, iron);
    }
  }
  for (let s of [-1, 1]) {
    box(-19.61, 3.55, -23 + s * 0.98, 2.8, 0.37, 0.55, iron);
    for (let j = 0; j < 4; j++)
      box(-20.61 + j * 0.55, 3.55, -23 + s * 1.27, 0.42, 0.23, 0.15, brass);
    for (let j of [0, 0.76]) {
      cyl(-21.44, 3.6, -23 + s * j, 0.53, 0.74, 0.53, iron, solid, Math.PI / 2);
      cyl(-21.83, 3.6, -23 + s * j, 0.45, 0.06, 0.45, blue, glow, Math.PI / 2);
    }
  }
  for (let i = 0; i < 4; i++)
    box(
      -19.2,
      4.11 + 0.17 * i,
      -23,
      2.04 - i * 0.36,
      0.18,
      0.74 - i * 0.1,
      i === 3 ? brass : hull,
    );
  for (let s of [-1, 1])
    for (let j = 0; j < 4; j++) {
      const x = -18 + s * 4.27,
        z = -19.7 - j * 2.1;
      if (s === 1 && j === 3) continue;
      const id = 13 + j + (s > 0 ? 4 : 0);
      cyl(x, 0.54, z, 1.14, 1.08, 1.14, iron);
      block(x, z, 1.14, 1.14);
      cyl(x, 1.12, z, 1.19, 0.088, 1.19, brass);
      cyl(x, 1.3, z, 0.075, 0.36, 0.075, brass);
      shape(ballGeo, x, 1.54, z, 1.09, 0.18, 0.31, hues[id % 5]);
      for (let wing of [-1, 1])
        box(
          x - 0.11,
          1.55,
          z + wing * 0.23,
          0.29,
          0.066,
          0.48,
          ivory,
          solid,
          0,
          wing * (id - 14) * 0.27,
        );
      sign(x, 0.87, z + 0.61, items[id].title.split(" —")[0], 1.37);
      zone(x, z, items[id].title, () => detail(id), 2.02);
    }
  zone(
    -18,
    -23,
    "Browse the fleet",
    () => directory("Shipyard", [13, 14, 15, 16, 17, 18, 19]),
    3.4,
  );
  for (let j = -3; j <= 3; j++) {
    box(-18 + j * 1.39, 2.55, -27.79, 1.21, 3.9, 0.055, 0x527982);
    for (let y of [1, 2, 3, 4])
      box(-18 + j * 1.39, y, -27.72, 1.23, 0.068, 0.12, ivory);
  }
}
