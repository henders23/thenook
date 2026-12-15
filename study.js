import * as T from "three";
import portrait from "./art/paul-wave.webp";

export function study({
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
  visibility,
  show,
  directory,
  items,
  shelves,
}) {
  const oak = 0x78462e,
    brass = 0xdba852,
    ink = 0x133f3b,
    linen = 0xffedc4;
  const palette = [
    0x80352a, 0x2a4f52, 0x385570, 0xcb8546, 0x973831, 0x536044, 0x543748,
  ];
  function frame(map, x, y, z, w, h) {
    const art = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map }),
    );
    art.position.set(x, y, z);
    scene.add(art);
    visibility.prop(art, 13);
    return art;
  }
  // The same illustrated host appears in the gilt portrait and the introduction.
  const painting = texture((g) => {
    const sky = g.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, "#19504e");
    sky.addColorStop(1, "#c19052");
    g.fillStyle = sky;
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#ebbe73";
    g.beginPath();
    g.arc(245, 200, 147, 0, Math.PI * 2);
    g.fill();
  });
  const img = new Image();
  img.onload = () => {
    painting.image.getContext("2d").drawImage(img, -14, 45, 565, 521);
    painting.needsUpdate = true;
  };
  img.src = portrait;
  box(9, 2.44, -22.77, 2.07, 2.07, 0.145, oak, timber);
  box(9, 2.44, -22.677, 1.933, 1.933, 0.06, brass);
  frame(painting, 9, 2.44, -22.64, 1.82, 1.82);
  sign(9, 3.769, -22.6, "Paul Hendrie", 1.86);
  // Two collections, with individually bound spines and foil bands
  for (const s of [-1, 1]) {
    const x = 9 + s * 2.12;
    block(x, -22.457, 1.79, 0.64);
    box(x, 1.91, -22.706, 1.81, 3.81, 0.16, 0x35211d);
    for (const d of [-1, 1])
      box(x + d * 0.866, 1.9, -22.417, 0.115, 3.81, 0.62, oak, timber);
    for (let j = 0; j <= 7; j++) {
      const y = 0.14 + j * 0.511;
      box(x, y, -22.4, 1.87, 0.08, 0.61, oak, timber);
      if (j === 7) break;
      for (let i = 0; i < 13; i++) {
        const u = x + (i - 6) * 0.122,
          h = 0.315 + 0.103 * Math.sin(i * 43 + j * 9 + s) ** 2;
        box(
          u,
          y + 0.04 + h / 2,
          -22.39,
          0.114,
          h,
          0.397,
          palette[(i * 17 + j * 3 + s + 1) % 7],
        );
        box(u, y + 0.115, -22.185, 0.104, 0.016, 0.019, brass);
      }
    }
    // The left case holds this building's own projects. The right case is
    // the index to every other building.
    sign(x, 2.178, -22.061, s < 0 ? "For tutors" : "Whole collection", 1.36);
    zone(
      x,
      -21.79,
      s < 0 ? "Browse tools for tutors" : "Open the village index",
      () =>
        s < 0
          ? directory("For tutors and teachers", shelves["Paul’s Study"])
          : directory(),
      1.85,
    );
  }
  // Inlaid rug, oak desk and leather chair
  box(9, 0.036, -19.95, 4.12, 0.012, 3.89, 0x8f332c);
  for (const s of [-1, 1]) {
    for (const offset of [0, 0.099]) {
      box(9 + s * (1.94 - offset), 0.047, -19.95, 0.036, 0.008, 3.68, brass);
      box(9, 0.047, -19.95 + s * (1.82 - offset), 3.88, 0.008, 0.037, brass);
    }
    for (let i = -9; i <= 9; i++)
      box(
        9 + i * 0.177,
        0.049,
        -19.95 + s * 1.565,
        0.079,
        0.01,
        0.079,
        linen,
        solid,
        0,
        0.785,
      );
    box(9 + s * 0.867, 0.481, -20.32, 0.556, 0.886, 1.09, oak, timber);
    for (let j = 0; j < 3; j++) {
      box(
        9 + s * 0.867,
        0.237 + j * 0.248,
        -19.748,
        0.495,
        0.222,
        0.067,
        0x905637,
        timber,
      );
      box(9 + s * 0.867, 0.24 + j * 0.248, -19.691, 0.124, 0.046, 0.06, brass);
    }
  }
  box(9, 0.964, -20.32, 2.65, 0.132, 1.29, oak, timber);
  block(9, -20.32, 2.65, 1.29);
  box(9, 1.044, -20.32, 1.31, 0.024, 0.868, ink);
  box(9, 0.625, -21.47, 0.92, 0.242, 0.866, ink);
  box(9, 1.13, -21.811, 0.92, 1.095, 0.177, ink);
  block(9, -21.53, 0.92, 0.82);
  for (let j = 0; j < 4; j++)
    box(
      9.861,
      1.081 + j * 0.091,
      -20.28,
      0.412,
      0.089,
      0.538,
      palette[j],
      solid,
      0,
      j * 0.16,
    );
  for (const s of [-1, 1]) {
    box(
      9 + 0.229 * s,
      1.102,
      -20.19,
      0.456,
      0.084,
      0.633,
      linen,
      solid,
      s * 0.08,
    );
    for (let j = 0; j < 7; j++)
      box(
        9 + 0.229 * s,
        1.151,
        -20.4 + j * 0.064,
        0.295,
        0.008,
        0.009,
        0x725037,
        solid,
        s * 0.08,
      );
  }
  cyl(8.11, 1.077, -20.38, 0.364, 0.08, 0.364, brass);
  cyl(8.11, 1.422, -20.38, 0.049, 0.712, 0.049, brass);
  shape(ballGeo, 8.11, 1.79, -20.38, 0.59, 0.315, 0.392, ink);
  cyl(8.11, 1.688, -20.38, 0.416, 0.032, 0.265, 0xffe3a5, glow);
  lights.add(8.11, 1.66, -20.28, 1.18);
  // Sash window facing the inn
  for (let i = -2; i <= 2; i++)
    box(12.365, 2, -20 + i * 0.82, 0.27, 2.01, 0.064, oak, timber);
  for (let y of [1, 2.29, 3])
    box(12.365, y, -20, 0.366, 0.079, 3.313, oak, timber);
  const notes = [
    [
      "A second attempt",
      "In my work teaching academic English, I’m interested in the moment just after feedback. Can a student try their answer again while the idea is still fresh? Speakathon gives them a place to practise speaking.",
      2,
    ],
    [
      "Building a gallery",
      "I like the idea of walking through a collection. In Gallery Builder you can arrange a room, hang pictures and export the exhibition as a web page.",
      30,
    ],
    [
      "From the classroom to the shipyard",
      "I also make games. Broadside puts you in command of a fleet. You can inspect the ship in the village shipyard before heading out into space.",
      13,
    ],
  ];
  function read(i) {
    const [title, text, id] = notes[i],
      project = items[id];
    show(
      title,
      "<small>Paul’s notebook · " +
        (i + 1) +
        " of " +
        notes.length +
        "</small><p>" +
        text +
        '</p><a href="' +
        project.url +
        '" target="_blank" rel="noopener">Open ' +
        project.title +
        ' ↗</a><button id="turnPage">' +
        (i === 2 ? "Back to the first page" : "Next page →") +
        '</button><button id="browseStudy">Browse the whole collection</button>',
    );
    document.getElementById("turnPage").onclick = () =>
      read((i + 1) % notes.length);
    document.getElementById("browseStudy").onclick = () => directory();
  }
  zone(9, -19.64, "Read Paul’s notebook", () => read(0), 2.67);
}
