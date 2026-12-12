// One practical starting point per catalogue entry, also used for comparisons.
const tips = [
  "Pick one sentence you’re unsure about. After the mini-lesson, change it yourself and explain what you changed.",
  "Bring a question from your own subject. Plan one paragraph, write it and give yourself time for a second attempt.",
  "Try giving the same answer twice. On the second attempt, make one change while the feedback is still fresh.",
  "Ask which words belong to the writer and which ideas come from the source. Where does the writer explain the connection?",
  "Start with a sentence you had to read twice. See if you can spot the same pattern further down the page.",
  "Highlight a passage, explain it in your own words, then ask for a hint about the bit that still doesn’t fit.",
  "Have everyone mark the weakest claim independently. Compare the marks in pairs before revealing the tutor’s notes.",
  "Make a prediction and explain it in words before you touch the numbers. Would a classmate give the same explanation?",
  "Take one investigation at a time. Try explaining what the equation tells you about the model.",
  "Follow the journey from the core to the cooling towers. At each stage ask where the energy goes next.",
  "Pick an event on the timeline and open its evidence. What can you actually infer about that place?",
  "Write down your first interpretation of a photograph. Once the background is revealed, see which details you missed.",
  "Walk through one zone with a question in mind. Choose the exhibit you’d use to explain your answer.",
  "Start at the dry dock. The fleet trial gives you three waves to get the hang of switching shields.",
  "Try plotting a move before you know what the other side has chosen. The fun is in the simultaneous reveal.",
  "Have a look at the scout here in the village. In the full game you’ll captain the ISS Lodestar and choose a route home.",
  "Watch how a decision you make early on comes back at the final trial. There are five ways the story can end.",
  "I’d pick this for a slower fleet campaign where you plan turns and roll dice.",
  "Try building a deck around one idea and see how far it takes the Resolute across the sector.",
  "Try this for a close-up view of commanding a single ship from above.",
  "Start with a skirmish to get a feel for how the formations move before committing to a campaign.",
  "Try moving the Royal Lions to the bridge here. In the full game you’re competing with three other houses for the kingdom.",
  "Give everyone a different feature to look out for in the essay. Afterwards, compare what slipped past the group.",
  "Ask each player to justify one decision about negligence before claiming a tile. See where the group disagrees.",
  "Each of you writes an opening. When the originals are revealed, discuss what made a passage sound published.",
  "Give everyone the same draft. After the blind vote, ask which specific edit persuaded each reader.",
  "Try keeping your company afloat for a few towns. The choices you make on the road carry into the next encounter.",
  "Pick one grammar point and do ten quick questions. See whether the same mistake turns up twice.",
  "Choose one moment from this week that didn’t quite go to plan. Leave with one thing to try next time.",
  "Bring an example from your own EAP teaching and see how the theory changes the way you’d explain it.",
  "Build one small room around a question. Hang three pictures and ask someone to walk you through the connections.",
];
const topics = [
  [
    /\b(eap|academic english|english for academic purposes)\b/,
    [6, 2, 29, 3, 0],
    4,
  ],
  [
    /\b(multiplayer|friends?|group[s]?|together|classmates|party|four|[234] players|team game|collaborat\w*)\b/,
    [22, 25, 24, 23],
  ],
  [
    /\b(speak\w*|spoken|conversation|debate|oral|talking|pronunciation|microphone)\b/,
    [2],
  ],
  [
    /\b(annotat\w*|critical reading|critical thinking|discussion|seminar|margin\w*)\b/,
    [6, 3, 11],
  ],
  [
    /\b(essay\w*|writ\w*|draft\w*|paragraphs?|revision|feedback)\b/,
    [0, 1, 25, 24, 22, 3],
  ],
  [/\b(sources?|cit\w*|evidence|references?|referencing)\b/, [3, 6, 22]],
  [/\b(read\w*|texts?|literacy)\b/, [6, 5, 4, 22]],
  [/\b(vocab\w*|words?|difficult sentences)\b/, [4]],
  [/\b(grammar|quiz\w*)\b/, [27]],
  [/\b(lct|legitimation|professional development|teacher training)\b/, [29]],
  [/\b(physics|nuclear|reactors?|electricity|science|energy)\b/, [9, 7, 8, 12]],
  [/\b(history|britain|roman\w*|historical|atlas)\b/, [10, 11]],
  [/\b(biology|health|medical|life science|cells?)\b/, [12]],
  [/\b(law|legal|negligence)\b/, [23]],
  [/\b(photos?|photographs?|media)\b/, [11]],
  [/\b(galler\w*|exhibition|create|build a|make a)\b/, [30, 12]],
  [/\b(coaching|reflect\w*|study skills)\b/, [28]],
  [
    /\b(space|sci fi|science fiction|spaceships?|ships?|starship[s]?|fleet\w*)\b/,
    [13, 15, 16, 14, 17, 18, 19],
  ],
  [/\b(story|stories|narrative|explor\w*|adventure)\b/, [16, 15, 26]],
  [/\b(cards?|deck\w*)\b/, [18]],
  [/\b(fantasy|medieval|kingdom|castle|risk)\b/, [21, 20, 26]],
  [
    /\b(strategy|tactics|tactical|turn based|board games?|tabletop)\b/,
    [21, 20, 17, 14, 26, 15],
  ],
  [
    /\b(teachers?|teaching|teach|tutors?|lecturer\w*|class\w*|students?|eap|academic|english|educat\w*|learning|university|lessons?)\b/,
    [6, 2, 29, 0, 3, 22, 25, 24, 1, 5, 4, 27, 30],
    2,
  ],
  [
    /\b(play\w*|games?|gaming|fun)\b/,
    [13, 21, 22, 15, 16, 20, 14, 17, 18, 19, 26, 24, 25, 23, 27],
    2,
  ],
  [
    /\b(quick\w*|minutes?|seconds?|short|preview\w*|demo\w*|try here|offline)\b/,
    [2, 13, 21, 6, 15],
    5,
  ],
];
const locations = [
  /jetty|boat|arrival/,
  /school|classroom/,
  /workshop/,
  /shop|market/,
  /shipyard|dry dock|harbour/,
  /\binn\b|pub|smuggler/,
  /institute|pendulum/,
  /\bfort\b|strategy room/,
  /orchard|resting|relax|unwind|quiet|sit down|bench/,
  /lighthouse|balcony|viewpoint|best view|telescope/,
  /^(your |pauls |where is (your |pauls )?|visit (your |pauls )?|take me to (your |pauls )?)?study$|notebook|office/,
];
const norm = (s) =>
  s
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const has = (q, t) => (" " + q + " ").includes(" " + t + " ");
export function adviser(items, places, shelves, stops) {
  let queue = [],
    index = 0,
    lastPlace,
    previous,
    interest = "";
  const home = (i) => places.findIndex(([name]) => shelves[name]?.includes(i));
  function visit(place, text) {
    queue = [];
    index = 0;
    previous = undefined;
    lastPlace = place;
    return {
      place,
      text:
        text ||
        stops.find((s) => s[0] === place)?.[2] ||
        (place === 0
          ? "The south jetty is where I meet visitors arriving by boat."
          : "Have a browse in the Curious Shop, just beyond the schoolhouse."),
      choices: ["What’s nearby?", "Surprise me"],
    };
  }
  function pick(i, mode = "pick") {
    lastPlace = home(i);
    const item = items[i],
      more = queue.length > 1;
    return {
      ids: [i],
      place: lastPlace,
      text:
        mode === "where"
          ? "You’ll find " +
            item.title +
            " at the " +
            places[lastPlace][0] +
            ". " +
            tips[i]
          : mode === "why"
            ? "I picked " +
              item.title +
              " for " +
              item.tag.toLowerCase().replace(" · ", ", ") +
              ". " +
              item.desc
            : mode === "info"
              ? item.desc
              : mode === "how"
                ? tips[i]
                : "I’d try " + item.title + ". " + tips[i],
      choices: [
        mode === "info" ? "How do I use it?" : "Tell me more",
        ...(more
          ? ["Another option", "Compare the two"]
          : ["Something similar"]),
      ],
    };
  }
  function ask(input, near) {
    let q = norm(input);
    const current = queue[index];
    const named = items
      .map((item, i) => [i, norm(item.title)])
      .filter(([, title]) => has(q, title))
      .sort((a, b) => b[1].length - a[1].length);
    const ids = named
      .filter(
        ([, name], i) => !named.slice(0, i).some(([, long]) => has(long, name)),
      )
      .map(([i]) => i);
    const compare =
      ids.length > 1 ||
      /compare|difference|versus|\bvs\b|which is better/.test(q);
    if (ids.length) {
      if (compare && ids.length === 1 && current != null && ids[0] !== current)
        ids.unshift(current);
      queue = ids;
      index = 0;
      previous = undefined;
      interest = "";
    }
    if (compare && queue.length > 1) {
      const a = previous ?? queue[index],
        b = previous != null ? queue[index] : queue[(index + 1) % queue.length];
      return {
        ids: [a, b],
        text:
          items[a].title +
          " — " +
          tips[a] +
          "\n\n" +
          items[b].title +
          " — " +
          tips[b],
        choices: [items[a].title, items[b].title],
      };
    }
    const where =
      /\b(where|find|go to|take me|visit|show me there|directions)\b/.test(q);
    if (ids.length)
      return pick(
        queue[0],
        where ? "where" : /how (do|can|would|should)/.test(q) ? "how" : "info",
      );
    if (
      /(what|how|why).*\b(ai|artificial intelligence)\b/.test(q) &&
      /teach|education|think|feel|approach|believe/.test(q)
    )
      return visit(
        1,
        "I’d use AI to give students more time to practise before they meet. Try a short conversation in Speakathon, bring one point you struggled to explain, then see whether a partner can follow your second attempt.",
      );
    if (
      /your (games|apps|projects|tools)|what have you (made|built)/.test(q) &&
      !topics.some(([re]) => re.test(q))
    )
      q = "recommend something";
    if (
      /who (are you|is paul)|about (you|paul|yourself)\b|what do you (do|teach)\b|tell me about paul|who are u|your background/.test(
        q,
      )
    )
      return visit(
        10,
        "I’m Paul Hendrie. I teach academic English at university and make games in my spare time. In my study you’ll find a notebook about how those two interests come together.",
      );
    if (
      /why (did you|the nook)|what is this place|whats the nook|your approach|your philosophy|how do you teach|about the nook|what is the nook|how did you (make|build)/.test(
        q,
      )
    )
      return visit(
        10,
        "I wanted you to be able to walk through the things I’ve made with AI. One idea behind the teaching tools is a second attempt. If you’ve just had feedback on an answer, can you try again while it’s still fresh? That’s where Speakathon comes in.",
      );
    if (
      /nearby|near me|where am i|around here|what (can i|is there to) do here/.test(
        q,
      )
    )
      return visit(
        near,
        "You’re closest to the " +
          places[near][0] +
          ". " +
          (stops.find((s) => s[0] === near)?.[2] ||
            (near === 0
              ? "From the jetty, head into the square. The schoolhouse is on the left and the workshop is on the right."
              : "Take a look inside the Curious Shop.")),
      );
    const loc = locations.findIndex((re) => re.test(q));
    if (loc >= 0 && (where || !topics.some(([re]) => re.test(q)) || loc === 9))
      return visit(loc);
    if (current != null) {
      if (
        /^(why|why that one|why this|why this one|why do you recommend it|why do you recommend that)$/.test(
          q,
        )
      )
        return pick(current, "why");
      if (
        /^(can i (play|try) (it|that)( here)?|is there a preview|lets try it|try it)$/.test(
          q,
        )
      ) {
        const r = pick(current, "how");
        r.text =
          ([2, 6, 13, 15, 21].includes(current)
            ? "You can try a short preview here. "
            : "Open the project details to see the full experience. ") + r.text;
        return r;
      }
      if (
        /^(how do i use it|how would i use it|how do i start|how do i play|what should i do|how would you use it in class)$/.test(
          q,
        )
      )
        return pick(current, "how");
      if (
        /^(more|tell me more.*|what is it|how does it work|what does it do|explain it|what about that one)$/.test(
          q,
        )
      )
        return pick(current, "info");
      if (
        /^(another( one| option)?|next( one)?|what else|something (else|similar)|anything else|no thanks)$/.test(
          q,
        )
      ) {
        if (queue.length === 1) {
          queue = [
            current,
            ...shelves[places[home(current)][0]].filter((i) => i !== current),
          ];
          index = 0;
        }
        previous = current;
        index = (index + 1) % queue.length;
        return pick(queue[index]);
      }
    }
    if (where && lastPlace != null && /\b(it|there|that)\b/.test(q))
      return current != null && home(current) === lastPlace
        ? pick(current, "where")
        : visit(lastPlace);
    const alone =
      /\b(solo|alone|on my own|by myself|single player|no friends)\b/;
    const together =
      /\b(with friends|multiplayer|four of us|group of|[234] players|four students|4 students)\b/;
    const short = /\b(offline|preview|try here)\b/;
    if (
      interest &&
      /^(what about |how about |and |but |can i play )?(on my own|alone|by myself|solo|with friends|with my friends|in a group|multiplayer|offline|something quicker|something shorter)$/.test(
        q,
      )
    ) {
      q =
        interest +
        " " +
        q
          .replace("with my friends", "with friends")
          .replace("in a group", "with friends")
          .replace("something shorter", "quick");
    }
    let scores = items.map(() => 0);
    for (const [re, list, weight = 10] of topics)
      if (re.test(q))
        list.forEach(
          (id, n) => (scores[id] += weight * (1 - n / (list.length * 3))),
        );
    const words = q
      .split(" ")
      .filter(
        (w) =>
          w.length >= 4 &&
          !/^(what|want|have|need|some|something|with|would|like|about|show|your|that|which|where|there|could|please|tell|from|more|make|into|give|recommend|looking|they|their|this|here|help|take|just|best|does|other|than|know|much|when|first|time|play|also|only|good|should|start|interested)$/.test(
            w,
          ),
      );
    items.forEach((item, i) => {
      for (const word of new Set(words)) {
        if (has(norm(item.title), word)) scores[i] += 12;
        else if (has(norm(item.tag), word)) scores[i] += 3;
        else if (has(norm(item.desc), word)) scores[i] += 0.4;
      }
    });
    let ranked = scores
      .map((_, i) => i)
      .filter((i) => scores[i] >= 1)
      .sort((a, b) => scores[b] - scores[a]);
    if (
      /surprise|recommend something|where should i start|what do you recommend|show me something|suggest something|your favourite|what can i do/.test(
        q,
      ) &&
      !ranked.length
    )
      ranked = [13, 6, 21, 2, 15, 30].filter((i) => i !== current);
    if (alone.test(q)) ranked = ranked.filter((i) => !shelves.Inn.includes(i));
    else if (together.test(q))
      ranked = ranked.filter((i) => shelves.Inn.includes(i));
    if (short.test(q))
      ranked = ranked.filter((i) => [2, 6, 13, 15, 21].includes(i));
    if (ranked.length) {
      if (scores[ranked[0]] > 0)
        ranked = ranked.filter((i) => scores[i] >= scores[ranked[0]] * 0.35);
      interest = q
        .replace(
          /\b(with (my )?friends|multiplayer|four of us|group of|[234] players|four students|4 students|solo|alone|on my own|by myself|single player|no friends|offline|preview|try here)\b/g,
          " ",
        )
        .trim()
        .slice(-240);
      previous = undefined;
      queue = ranked;
      index = 0;
      return pick(queue[0]);
    }
    return {
      text: /^(hi|hello|hey|hi paul|hello paul)$/.test(q)
        ? "Hello! What brings you to the village today?"
        : "I’m best at finding things in The Nook. Tell me what you’d like to practise, who you’re with or what you enjoy playing.",
      choices: [
        "I’m teaching a class",
        "A game with friends",
        "Somewhere quiet",
      ],
    };
  }
  return ask;
}
