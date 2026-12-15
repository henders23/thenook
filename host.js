import { adviser } from "./adviser.js";
import wave from "./art/paul-wave.webp";
import point from "./art/paul-point.webp";

export function host({
  show,
  arrive,
  places,
  canvas,
  stick,
  items,
  shelves,
  demos,
  preview,
  detail,
  nearest,
}) {
  const stops = [
    [
      10,
      "Paul’s Study",
      "Come in and open the notebook on my desk. The left bookcase holds my tools for tutors and teachers. The right one is an index to everything in the village.",
    ],
    [
      1,
      "Schoolhouse",
      "I teach academic English. Try a 30-second speaking challenge at the microphone or annotate a passage at the blackboard.",
    ],
    [
      2,
      "Workshop",
      "This is where I keep work in progress. Walk up to the model starship and give it a spin.",
    ],
    [
      6,
      "Institute of Discovery",
      "Step through the doors and try a science exhibit. I like starting with the pendulum. What happens when you double its length?",
    ],
    [
      4,
      "Shipyard",
      "Tap the suspended ship to visit Broadside’s dry dock. Try the fleet trial, then look for Starship Explorer on the third plinth on the left.",
    ],
    [
      5,
      "Smuggler’s Rest",
      "Playing with friends? Pick a table outside or head into the inn to browse my multiplayer games.",
    ],
    [
      7,
      "Old Fort",
      "Choose the castle and march the Royal Lions across the bridge. Can you capture the frontier?",
    ],
    [
      8,
      "Orchard",
      "Take a seat under the trees. Try switching the light to sunset before we head up the hill.",
    ],
    [
      9,
      "Lighthouse",
      "For my favourite view, climb the stairs or skip straight to the balcony. The telescope looks back across the village.",
    ],
  ];
  const card = document.getElementById("welcome"),
    badge = document.getElementById("askPaul");
  let current = -1;
  function collapse() {
    card.hidden = true;
    badge.hidden = false;
    badge.querySelector("span").textContent =
      current < 0 ? "Ask Paul" : "Tour · " + (current + 1) + "/" + stops.length;
  }
  function present() {
    card.hidden = false;
    badge.hidden = true;
    const intro = current < 0;
    const [, title, copy] = intro
      ? [
          0,
          "Hi, I’m Paul Hendrie.",
          "Welcome to The Nook. I built this village for my games, teaching tools and experiments with AI.",
        ]
      : stops[current];
    card.innerHTML =
      '<div class="portrait" aria-hidden="true">' +
      (intro
        ? '<img class="base" src="' +
          wave +
          '"><img class="arm" src="' +
          wave +
          '">'
        : '<img src="' + point + '">') +
      '</div><div class="note"><small>' +
      (intro
        ? "Your host"
        : "Paul’s tour · " + (current + 1) + " of " + stops.length) +
      "</small><strong>" +
      title +
      "</strong><p>" +
      copy +
      '</p><button id="lead">' +
      (intro
        ? "Show me around"
        : current === stops.length - 1
          ? "Finish tour"
          : "Next stop →") +
      '</button><button id="wander">' +
      (intro ? "Explore on my own" : "Look around") +
      "</button>" +
      (intro ? '<button id="talk">Ask Paul</button>' : "") +
      "</div>";
    if (intro) document.getElementById("talk").onclick = menu;
    document.getElementById("lead").onclick = advance;
    document.getElementById("wander").onclick = collapse;
  }
  function advance() {
    if (++current === stops.length) {
      current = -1;
      collapse();
      return;
    }
    arrive(...places[stops[current][0]].slice(1));
    present();
  }
  let ask = adviser(items, places, shelves, stops),
    history = [];
  function menu() {
    collapse();
    show(
      "Ask Paul",
      '<div id="chat"><section id="dialogue" aria-live="polite" aria-relevant="additions"></section><div id="suggestions"></div><form id="question"><input autocomplete="off" aria-label="Ask Paul about the village" placeholder="What would you like to do?" maxlength="240" required><button>Ask</button></form><div class="privacy">Local guide · This visit only<button id="forget">Start over</button></div></div><details id="routes"><summary>Tour &amp; village shortcuts</summary><button id="tour">' +
        (current < 0
          ? "Take my nine-stop tour"
          : "Resume my tour · " + stops[current][1]) +
        "</button>" +
        [
          ["Visit my study", 10],
          ["Study · Schoolhouse", 1],
          ["Strategy room · Old Fort", 7],
          ["Play · Shipyard", 4],
          ["Meet friends · Inn", 5],
          ["Unwind · Orchard", 8],
        ]
          .map(
            ([title, i]) =>
              '<button data-visit="' + i + '">' + title + "</button>",
          )
          .join("") +
        (current >= 0 ? '<button id="endTour">End tour</button>' : "") +
        "</details>",
    );
    const routes = document.getElementById("routes");
    routes.open = current >= 0;
    const log = document.getElementById("dialogue"),
      options = document.getElementById("suggestions"),
      form = document.getElementById("question"),
      input = form.querySelector("input");
    function button(parent, text, action) {
      const b = document.createElement("button");
      b.textContent = text;
      b.onclick = action;
      parent.append(b);
    }
    function answer(q) {
      if (!q.trim()) return;
      routes.open = false;
      history.push({ q, response: ask(q, nearest()) });
      history = history.slice(-8);
      input.value = "";
      draw();
    }
    function draw() {
      log.replaceChildren();
      options.replaceChildren();
      const turns = history.length
        ? history
        : [
            {
              response: {
                text: "I’m Paul Hendrie. Tell me a little about what you’re after and I’ll help you find a place to start.",
                choices: [
                  "I teach EAP",
                  "A game with friends",
                  "What’s nearby?",
                  "About Paul",
                ],
              },
            },
          ];
      for (const { q, response } of turns) {
        if (q) {
          const user = document.createElement("p");
          user.className = "guest";
          user.textContent = q;
          log.append(user);
        }
        const row = document.createElement("div");
        row.className = "reply";
        const face = new Image();
        face.alt = "Paul";
        face.src = point;
        const message = document.createElement("p");
        message.textContent = response.text;
        row.append(face, message);
        log.append(row);
      }
      const r = turns.at(-1).response;
      const actions = document.createElement("div");
      actions.className = "actions";
      log.append(actions);
      for (const id of r.ids || []) {
        if (demos[id] && r.ids.length === 1)
          button(actions, demos[id], () => preview(id));
        button(actions, items[id].title + " →", () => {
          detail(id, menu);
          document.getElementById("back").textContent = "← Ask Paul";
        });
      }
      if (r.place != null)
        button(actions, "Visit " + places[r.place][0], () => {
          current = -1;
          collapse();
          arrive(...places[r.place].slice(1));
        });
      for (const choice of r.choices)
        button(options, choice, () => answer(choice));
      const latest = actions.previousElementSibling;
      log.scrollTop = Math.min(
        log.scrollHeight,
        latest.getBoundingClientRect().top - log.getBoundingClientRect().top,
      );
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      answer(input.value);
    };
    document.getElementById("forget").onclick = () => {
      history = [];
      ask = adviser(items, places, shelves, stops);
      input.value = "";
      draw();
    };
    draw();
    document.getElementById("tour").onclick = () => {
      if (current < 0) advance();
      else {
        arrive(...places[stops[current][0]].slice(1));
        present();
      }
    };
    document.querySelectorAll("[data-visit]").forEach(
      (b) =>
        (b.onclick = () => {
          current = -1;
          collapse();
          arrive(...places[+b.dataset.visit].slice(1));
        }),
    );
    const end = document.getElementById("endTour");
    if (end)
      end.onclick = () => {
        current = -1;
        collapse();
        document.getElementById("panel").close();
      };
  }
  badge.onclick = menu;
  badge.querySelector("img").src = wave;
  for (const target of [canvas, stick])
    target.addEventListener("pointerdown", collapse);
  window.addEventListener("keydown", (e) => {
    if (/^(Key[WASDEMG]|Arrow.*|Escape)$/.test(e.code) && !card.hidden)
      collapse();
  });
  document.querySelector("nav").addEventListener("click", collapse);
  present();
  return {
    menu,
    present,
    reset() {
      current = -1;
      collapse();
    },
    collapse,
    stop: () => stops[current]?.[0],
    greet: () => (current < 0 ? menu() : present()),
  };
}
