// One home for every project. The directory, map, guide, signposts and
// building plaques all read this list, so a project is found in the same
// place however the visitor looks for it. Order here is the display order:
// districts in walking order from the jetty, projects by skill within each.
export const districts = [
  {
    place: "Schoolhouse",
    theme: "Academic writing, reading and speaking",
    plaque: "Write · Read · Speak",
    hue: "#2f6a63",
    projects: [
      "draft-lab",
      "writeathon",
      "sauce-code",
      "wordhoard",
      "bookz",
      "analytica",
      "speakathon",
      "momentz",
    ],
  },
  {
    place: "Workshop",
    theme: "Prototypes still in development",
    plaque: "In development",
    hue: "#7a5a33",
    projects: ["g-iron-price", "g-quickfire"],
  },
  {
    place: "Paul’s Study",
    theme: "Tools for tutors and teachers",
    plaque: "For tutors & teachers",
    hue: "#8a4a3c",
    projects: ["wavelength", "gallery-builder"],
  },
  {
    place: "Shipyard",
    theme: "Space games",
    plaque: "Space games",
    hue: "#3a5873",
    projects: [
      "g-broadside",
      "g-valkyrie",
      "g-gunline",
      "g-vanguard",
      "g-blackstar-verge",
      "g-starship-explorer",
      "g-ithaca",
    ],
  },
  {
    place: "Institute",
    theme: "Subject learning in science, history and health",
    plaque: "Science · History · Health",
    hue: "#4d7a5b",
    projects: [
      "physics-reasoning",
      "core-reactor",
      "reactor",
      "uk-atlas",
      "loupe",
      "health-life-gallery",
    ],
  },
  {
    place: "Inn",
    theme: "Multiplayer classroom games",
    plaque: "Multiplayer games",
    hue: "#a0672c",
    projects: [
      "g-feature-creep",
      "g-imposter",
      "g-upgrade",
      "g-liability-grid",
    ],
  },
  {
    place: "Old Fort",
    theme: "Strategy and fantasy games",
    plaque: "Strategy games",
    hue: "#6b5a7a",
    projects: ["g-banners-of-caldris", "g-fantasy-battle"],
  },
];

// The shop window is a sampler. Its picks keep their real home.
export const featured = [
  "draft-lab",
  "speakathon",
  "analytica",
  "core-reactor",
  "g-broadside",
  "gallery-builder",
];

export function organise(items) {
  const index = (id) => {
    const i = items.findIndex((item) => item.id === id);
    if (i < 0) throw new Error("Unknown project in districts.js: " + id);
    return i;
  };
  const shelves = {},
    home = [],
    order = [];
  for (const district of districts) {
    const ids = district.projects.map(index);
    shelves[district.place] = ids;
    for (const i of ids) {
      if (home[i]) throw new Error(items[i].id + " has two homes");
      home[i] = district;
      order.push(i);
    }
  }
  items.forEach((item, i) => {
    if (!home[i]) throw new Error(item.id + " has no home in districts.js");
  });
  return { shelves, home, order, featured: featured.map(index) };
}
