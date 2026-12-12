// Samples stay in the browser. Releasing a room also releases its microphone.
const questions = [
  [
    "Should a university replace one lecture a week with a discussion?",
    "How would someone who prefers lectures respond?",
  ],
  [
    "Should every student take a course outside their subject?",
    "Which student might find that particularly difficult?",
  ],
  [
    "Should group projects receive a shared mark?",
    "What would make the marking fair?",
  ],
];
const extracts = [
  [
    "In a survey of 80 students, 60 said they preferred recorded lectures.",
    "This measures preference. What evidence would tell you about learning?",
  ],
  [
    "Students who replayed a lecture scored higher on the final test.",
    "The groups may already have differed. Did the students who replayed lectures also spend longer studying?",
  ],
  [
    "The department concluded that replaying lectures improved understanding.",
    "The conclusion assumes a cause. The comparison alone cannot rule out motivation, prior knowledge or study time.",
  ],
];
export function classroom(items) {
  const panel = document.getElementById("lesson"),
    body = panel.querySelector("section"),
    get = (s) => body.querySelector(s);
  const dispose = () => {
    cleanup();
    cleanup = () => {};
  };
  let cleanup = () => {},
    question = 0;
  panel.onclose = () => {
    if (!panel.open) dispose();
  };
  window.addEventListener("pagehide", () => {
    dispose();
    panel.close();
  });
  panel.querySelector("button").onclick = () => panel.close();
  function speak() {
    body.innerHTML =
      '<small>Speaking challenge · 30 seconds</small><h2></h2><p id="cue">Take a position and give a specific example.</p><progress max="30" value="0"></progress><p role="status" id="timer"></p><button id="practice">Start without recording</button><button id="record">Record and listen back</button><button id="finish" hidden>Finish early</button><audio controls hidden></audio><button id="another">Another question</button><small>Optional recording stays on this device and is discarded when you leave.</small>';
    const title = get("h2"),
      cue = get("#cue"),
      timer = get("#timer"),
      bar = get("progress"),
      player = get("audio"),
      record = get("#record"),
      practice = get("#practice"),
      finish = get("#finish"),
      another = get("#another");
    let stream,
      recorder,
      interval,
      url,
      alive = true,
      attempt = 0;
    const supported = !!(
      navigator.mediaDevices?.getUserMedia && window.MediaRecorder
    );
    function clear() {
      clearInterval(interval);
      interval = null;
      if (recorder?.state === "recording") recorder.stop();
      stream?.getTracks().forEach((track) => track.stop());
      stream = recorder = null;
    }
    function discard() {
      if (url) {
        player.pause();
        player.removeAttribute("src");
        player.load();
        URL.revokeObjectURL(url);
        url = null;
      }
      player.hidden = true;
    }
    cleanup = () => {
      alive = false;
      clear();
      discard();
    };
    function reset() {
      attempt++;
      clear();
      discard();
      title.textContent = questions[question][0];
      bar.value = 0;
      cue.textContent = "Take a position and give a specific example.";
      timer.textContent = supported
        ? ""
        : "Recording is unavailable here. You can still practise aloud.";
      record.hidden = !supported;
      practice.hidden = another.hidden = false;
      finish.hidden = true;
    }
    function end() {
      if (!interval) return;
      clear();
      finish.hidden = true;
      practice.hidden = another.hidden = false;
      record.hidden = !supported;
      timer.textContent =
        "Did you give a concrete example? Try the same question again with one change.";
      cue.textContent = questions[question][1];
    }
    async function start(withMic) {
      const token = ++attempt;
      discard();
      practice.hidden = record.hidden = another.hidden = true;
      if (withMic) {
        practice.hidden = false;
        timer.textContent = "Waiting for microphone access…";
        try {
          const mic = await navigator.mediaDevices.getUserMedia({
            audio: true,
          });
          if (!alive || !panel.open || token !== attempt) {
            mic.getTracks().forEach((t) => t.stop());
            return;
          }
          practice.hidden = true;
          stream = mic;
          const chunks = [],
            session = (recorder = new MediaRecorder(mic));
          session.ondataavailable = (e) => {
            if (e.data.size) chunks.push(e.data);
          };
          session.onstop = () => {
            if (!alive || token !== attempt || !panel.open) return;
            if (!chunks.length) {
              timer.textContent =
                "No audio captured. Try again or practise without recording.";
              return;
            }
            url = URL.createObjectURL(
              new Blob(chunks, { type: session.mimeType || chunks[0].type }),
            );
            player.src = url;
            player.hidden = false;
          };
          session.start();
        } catch {
          if (!alive || token !== attempt) return;
          reset();
          timer.textContent =
            "Microphone unavailable. Start without recording to practise aloud.";
          return;
        }
      }
      const start = performance.now();
      finish.hidden = false;
      function tick() {
        const t = (performance.now() - start) / 1000;
        bar.value = t;
        timer.textContent =
          (withMic ? "Recording · " : "") +
          Math.max(0, Math.ceil(30 - t)) +
          " seconds left";
        cue.textContent =
          t < 17
            ? "Take a position and give a specific example."
            : questions[question][1];
        if (t >= 30) end();
      }
      interval = setInterval(tick, 200);
      tick();
    }
    practice.onclick = () => start(false);
    record.onclick = () => start(true);
    finish.onclick = end;
    another.onclick = () => {
      question = (question + 1) % questions.length;
      reset();
    };
    reset();
  }
  function read() {
    body.innerHTML =
      '<small>Reading desk · Fictional study</small><h2>Does replaying a lecture help?</h2><p>Select a sentence. What does the evidence allow you to claim?</p><div class="paper">' +
      extracts
        .map(([t], i) => '<button data-line="' + i + '">' + t + "</button>")
        .join(" ") +
      '</div><label for="thought">Your margin note</label><textarea id="thought" rows="2" maxlength="500" placeholder="What would you ask the researchers?"></textarea><button id="compare">Compare with the tutor</button><p id="response" aria-live="polite"></p>';
    let selected = 0;
    const notes = ["", "", ""],
      input = get("textarea"),
      lines = body.querySelectorAll("[data-line]");
    function select(i) {
      selected = i;
      input.value = notes[i];
      get("#response").textContent = "";
      lines.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    }
    input.oninput = () => (notes[selected] = input.value);
    lines.forEach((b, i) => (b.onclick = () => select(i)));
    get("#compare").onclick = () =>
      (get("#response").textContent = extracts[selected][1]);
    select(0);
  }
  return (id) => {
    dispose();
    const item = items[id];
    panel.querySelector("strong").textContent = item.title;
    const link = panel.querySelector("a");
    link.href = item.url;
    link.textContent = "Open " + item.title + " ↗";
    if (id === 2) speak();
    else read();
    panel.showModal();
    panel.scrollTop = 0;
  };
}
