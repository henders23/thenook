// Create the small mono sample bank on first use. No downloads or per-frame
// synthesis. All rates below are seconds and Hz, independent of the audio device.
const PI = Math.PI,
  rate = 22050,
  tau = 2 * Math.PI;
const { sin, cos, exp, random } = Math;
const noise = () => 2 * random() - 1;

function samples(context) {
  function clip(seconds, write) {
    const buffer = context.createBuffer(1, Math.ceil(seconds * rate), rate);
    const data = buffer.getChannelData(0);
    write(data);
    let peak = 0.001;
    for (let i = 0; i < data.length; i++) {
      data[i] *= Math.min(1, i / 40, (data.length - 1 - i) / 180);
      peak = Math.max(peak, Math.abs(data[i]));
    }
    for (let i = 0; i < data.length; i++) data[i] /= peak;
    return buffer;
  }
  function wash(fire) {
    return clip(fire ? 6.4 : 5.6, (data) => {
      let bass = 0,
        mid = 0,
        air = 0,
        crackle = 0;
      for (let i = 0; i < data.length; i++) {
        const n = noise();
        bass += 0.041 * (n - bass);
        mid += 0.24 * (n - mid);
        air += 0.76 * (n - air);
        if (fire) {
          if (random() < 0.00062) crackle = 0.12 + random() ** 3 * 1.15;
          data[i] = bass * 0.85 + mid * 0.12 + (air - mid) * crackle;
          crackle *= 0.989;
        } else {
          const phase = (tau * i) / data.length;
          const crest = (0.5 + 0.5 * sin(phase + 0.5 * sin(phase))) ** 2;
          data[i] = 0.62 * bass + 0.32 * mid + 0.12 * crest * (air - mid);
        }
      }
    });
  }
  function step(wood, grass) {
    return clip(0.31, (data) => {
      let low = 0,
        rough = 0;
      for (let i = 0; i < data.length; i++) {
        const t = i / rate,
          n = noise();
        low += 0.076 * (n - low);
        rough += 0.42 * (n - rough);
        // A firm heel, then a lighter scuff as the weight rolls forward.
        const heel = exp(-t * 39),
          toe = t < 0.076 ? 0 : exp(-35 * (t - 0.076));
        const grit = (rough - low) * (0.4 * heel + 0.27 * toe);
        data[i] =
          (low * 1.5 + sin(tau * 86 * t) * 0.26) * (heel + 0.54 * toe) + grit;
        if (wood)
          data[i] +=
            (0.42 * sin(tau * 158 * t) +
              0.22 * sin(tau * 322 * t) +
              0.13 * sin(tau * 612 * t)) *
            exp(-24 * t);
        else if (grass)
          data[i] =
            0.36 * data[i] +
            (rough - 0.4 * low) * sin((PI * t) / 0.31) ** 2 * 0.36;
        else
          data[i] +=
            (0.43 * n + 0.27 * sin(tau * 1580 * t)) * exp(-128 * t) +
            0.2 * toe * n;
      }
    });
  }
  const bell = clip(4.8, (data) => {
    // Slightly split partials give the bronze a slow beating tail.
    for (const [hz, amp, decay] of [
      [298, 0.37, 1.35],
      [596, 0.68, 1.12],
      [597.1, 0.23, 1.3],
      [714, 0.29, 0.83],
      [891, 0.19, 0.68],
      [1204, 0.39, 0.62],
      [1592, 0.12, 0.36],
      [2380, 0.12, 0.19],
    ]) {
      // Recurrence avoids evaluating a sine for every sample of every partial.
      const phase = (tau * hz) / rate,
        fade = exp(-1 / (rate * decay)),
        k = 2 * fade * cos(phase);
      let last = 0,
        value = amp * sin(phase) * fade;
      for (let i = 1; i < data.length; i++) {
        data[i] += value;
        const next = k * value - fade * fade * last;
        last = value;
        value = next;
      }
    }
    for (let i = 0; i < 900; i++) data[i] += noise() * 0.2 * exp(-i / 120);
  });
  const gull = clip(1.8, (data) => {
    for (const [start, duration, pitch] of [
      [0, 0.77, 1],
      [0.87, 0.39, 0.91],
      [1.4, 0.26, 0.82],
    ]) {
      let phase = 0;
      for (let i = 0; i < duration * rate; i++) {
        const t = i / rate,
          u = t / duration;
        phase +=
          (tau *
            pitch *
            (585 +
              470 * sin(PI * u ** 0.58) +
              18 * sin(90 * t) +
              noise() * 29)) /
          rate;
        data[Math.floor(start * rate) + i] =
          sin(PI * u) ** 1.4 *
          (sin(phase) +
            0.43 * sin(phase * 2) +
            0.16 * sin(phase * 3) +
            0.09 * noise());
      }
    }
  });
  // Intentionally wordless room tone. Each speaker has a changing pitch
  // contour and two vowel resonances, with gaps between phrases.
  const voices = clip(8.7, (data) => {
    for (const pitch of [108, 137, 173, 214]) {
      let phase = 0;
      for (let start = random(); start < 8.6; start += 1.1 + random() * 1.7) {
        const count = 3 + Math.floor(random() * 5);
        let at = start;
        for (let j = 0; j < count; j++) {
          const duration = 0.09 + random() * 0.16;
          const f1 = 290 + random() * 425,
            f2 = 970 + random() * 980;
          const k1 = 1.93 * cos((tau * f1) / rate),
            k2 = 1.89 * cos((tau * f2) / rate);
          const tone = pitch * (1 + 0.19 * noise()),
            volume = 0.45 + random() * 0.55;
          let a = 0,
            b = 0,
            c = 0,
            d = 0;
          const offset = Math.floor(at * rate);
          for (
            let i = 0;
            i < duration * rate && i + offset < data.length;
            i++
          ) {
            const u = i / (duration * rate);
            phase += (tone * (1 - 0.09 * u + 0.05 * sin(5 * u))) / rate;
            const pulse = (phase >= 1 ? 1 : 0) + 0.014 * noise();
            if (phase >= 1) phase--;
            const first = pulse + k1 * a - 0.94 * b,
              second = pulse + k2 * c - 0.91 * d;
            b = a;
            a = first;
            d = c;
            c = second;
            data[i + offset] += volume * sin(PI * u) * (first + 0.61 * second);
          }
          at += duration + 0.012;
        }
      }
    }
    for (let i = 0; i < data.length; i++) {
      data[i] *= Math.min(1, (data.length - i) / 4400, i / 4400);
      if (i > 934) data[i] += 0.26 * data[i - 934];
    }
  });
  const tick = clip(0.1, (data) => {
    for (let i = 0; i < data.length; i++)
      data[i] = (noise() + sin((tau * 1160 * i) / rate)) * exp(-i / 180);
  });
  return {
    sea: wash(false),
    fire: wash(true),
    stone: step(false, false),
    wood: step(true, false),
    grass: step(false, true),
    bell,
    gull,
    voices,
    tick,
  };
}
export function surface(p, onSteps) {
  if (onSteps || (p.z >= 0 && Math.abs(p.x) <= 1.8)) return "wood";
  if (p.z < -37 && p.x > -8 && p.x < 6) return "grass";
  return "stone";
}

export function soundscape(context, output) {
  const bank = samples(context);
  function bus() {
    const gain = context.createGain(),
      stereo = context.createStereoPanner();
    gain.gain.value = 0;
    gain.connect(stereo).connect(output);
    return {
      input: gain,
      set(volume, pan, time) {
        gain.gain.setTargetAtTime(volume * 1.4, time, 0.065);
        stereo.pan.setTargetAtTime(pan, time, 0.09);
      },
    };
  }
  const sea = bus(),
    fire = bus(),
    inn = bus(),
    cart = bus(),
    bell = bus(),
    gull = bus(),
    gear = bus();
  function play(name, destination, speed = 1, loop = false, offset = 0) {
    const node = context.createBufferSource();
    node.buffer = bank[name];
    node.loop = loop;
    node.playbackRate.value = speed;
    node.connect(destination.input);
    node.start(0, offset);
  }
  play("sea", sea, 1, true);
  play("fire", fire, 1, true);
  play("voices", inn, 1, true);
  play("voices", cart, 0.92, true, 3.8);
  const feet = [bus(), bus()];
  let stride = 0,
    foot = 0,
    lastWalk = -1,
    lastStep = -1,
    lastMix = -1,
    nextGull = 0,
    nextTick = 0,
    tock = false;
  let lastBell = -60,
    bySchool = false,
    quarter = Math.floor(Date.now() / 900000);
  let gullX = 6,
    gullZ = 11;
  return (p, yaw, distance, onSteps, night, drive) => {
    const now = context.currentTime;
    if (distance > 0) {
      if (now - lastWalk > 0.45) stride = 0.85;
      lastWalk = now;
      stride += distance / (onSteps ? 1.43 : 1.56);
      if (stride >= 1 && now - lastStep > 0.17) {
        stride = 0;
        lastStep = now;
        foot = 1 - foot;
        const ground = surface(p, onSteps);
        feet[foot].set(
          ground === "grass" ? 0.094 : 0.135,
          foot ? 0.14 : -0.14,
          now,
        );
        play(ground, feet[foot], 0.91 + random() * 0.17);
      }
    }
    if (now - lastMix < 0.05) return;
    lastMix = now;
    const rightX = cos(yaw),
      rightZ = -sin(yaw);
    function place(bus, x, z, range, volume) {
      const dx = x - p.x,
        dz = z - p.z,
        d = Math.hypot(dx, dz);
      bus.set(
        volume * Math.max(0, 1 - d / range) ** 1.45,
        (0.82 * (dx * rightX + dz * rightZ)) / Math.max(1.5, d),
        now,
      );
      return d;
    }
    // The nearest coast may be across the inlet, or behind the lighthouse.
    const inlet = Math.abs(p.x - 19),
      north = Math.abs(p.z + 47),
      south = Math.max(0, -p.z);
    const shore = Math.min(inlet, north, south);
    const waterPan =
      shore === south
        ? rightZ
        : shore === north
          ? -rightZ
          : Math.sign(19 - p.x) * rightX;
    sea.set(
      (0.112 + 0.031 * sin(now * 1.1) + 0.012 * sin(now * 2.5)) /
        (1 + 0.26 * shore),
      waterPan * 0.48,
      now,
    );
    place(fire, 28, -26.65, 8, 0.27);
    place(inn, 29.6, -23.5, 8.5, night ? 0.125 : 0.088);
    place(cart, -4.5, -0.85, 6.4, night ? 0.017 : 0.058);
    const school = place(bell, -6, -5, 26, 0.185);
    const current = Math.floor(Date.now() / 900000);
    if (
      !night &&
      school < 24 &&
      now - lastBell > 40 &&
      ((!bySchool && school < 5.4) || quarter !== current)
    ) {
      play("bell", bell);
      lastBell = now;
    }
    if (school < 5.4 && !night) bySchool = true;
    if (school > 10) bySchool = false;
    quarter = current;
    if (!night && shore < 8 && now >= nextGull) {
      gullX = p.x + noise() * 9;
      gullZ = p.z + (shore === north ? -7 : 7);
      play("gull", gull, 0.82 + random() * 0.24);
      nextGull = now + 10 + random() * 14;
    }
    place(gull, gullX, gullZ, 32, night ? 0 : 0.041);
    const workshop = place(gear, 8, -10.7, 5.6, 0.135);
    if (drive && workshop < 5.6 && now >= nextTick) {
      tock = !tock;
      play("tick", gear, tock ? 1 : 0.74);
      nextTick = now + 0.43 / Math.abs(drive);
    }
  };
}

// Restore preferences on the first gesture so playback never relies on autoplay.
export function ambience(effectsButton, musicButton) {
  let context,
    master,
    mix,
    track,
    away = false,
    room = false,
    ready = false,
    request = 0;
  function read(key) {
    try {
      return localStorage.getItem("nook." + key);
    } catch {
      return null;
    }
  }
  function save(key, value) {
    try {
      localStorage.setItem("nook." + key, value);
    } catch {}
  }
  function channel(button, name, key, level, initial) {
    const saved = read(level);
    const c = {
      button,
      name,
      key,
      level,
      enabled: read(key) === "on",
      volume: saved !== null && +saved >= 0 && +saved <= 1 ? +saved : initial,
    };
    button.onclick = () => {
      c.enabled = !c.enabled;
      save(key, c.enabled ? "on" : "off");
      ready = true;
      sync();
    };
    return c;
  }
  const effects = channel(
      effectsButton,
      "Village sounds",
      "effects",
      "volume",
      0.65,
    ),
    music = channel(musicButton, "Music", "music", "musicVolume", 0.22);
  function display(c) {
    const title = (c.enabled ? "Mute " : "Enable ") + c.name.toLowerCase();
    c.button.title = title;
    c.button.setAttribute("aria-pressed", String(c.enabled));
    const toggle = document.getElementById(c.key + "Toggle");
    if (toggle) {
      toggle.textContent = c.name + (c.enabled ? " on" : " off");
      toggle.setAttribute("aria-pressed", String(c.enabled));
    }
  }
  function failed(c) {
    c.enabled = false;
    display(c);
    c.button.title = c.name + " unavailable. Click to retry.";
  }
  function sync() {
    display(effects);
    display(music);
    const audible = ready && !away && !document.hidden;
    if (audible && effects.enabled && !room) {
      try {
        if (!context) {
          context = new AudioContext();
          master = context.createGain();
          master.gain.value = 0;
          master.connect(context.destination);
          mix = soundscape(context, master);
        }
        master.gain.setTargetAtTime(effects.volume, context.currentTime, 0.024);
        context.resume().catch(() => failed(effects));
      } catch {
        context?.close().catch(() => {});
        context = null;
        failed(effects);
      }
    } else context?.suspend().catch(() => {});

    // Let the score continue in the galleries, but keep speaking practice quiet.
    if (!audible || !music.enabled || document.getElementById("lesson").open) {
      request++;
      track?.pause();
    } else if (!track || track.paused) {
      const id = ++request;
      try {
        if (!track) {
          track = new Audio();
          track.loop = true;
          track.src = musicButton.dataset.track;
        }
        track.volume = music.volume;
        track.play().catch(() => {
          if (id !== request) return;
          track = null;
          failed(music);
        });
      } catch {
        failed(music);
      }
    }
  }
  function unlock(e) {
    if (
      ready ||
      e.target.closest?.("#audio,#music,#musicToggle,#effectsToggle") ||
      e.key === "Tab"
    )
      return;
    ready = true;
    sync();
  }
  function hide() {
    away = true;
    sync();
  }
  function reveal() {
    away = false;
    sync();
  }
  const events = [
    [document, "visibilitychange", sync],
    [window, "pagehide", hide],
    [window, "pageshow", reveal],
    [document, "click", unlock],
    [document, "keydown", unlock],
  ];
  for (const [target, event, handler] of events)
    target.addEventListener(event, handler, true);
  sync();
  return {
    settings() {
      for (const c of [music, effects]) {
        const input = document.getElementById(c.level),
          label = document.getElementById(c.level + "Value");
        document.getElementById(c.key + "Toggle").onclick = c.button.onclick;
        display(c);
        input.value = String(Math.round(c.volume * 100));
        label.textContent = input.value + "%";
        input.oninput = () => {
          c.volume = input.valueAsNumber / 100;
          label.textContent = input.value + "%";
          if (c === music && track) track.volume = c.volume;
          if (c === effects && context)
            master.gain.setTargetAtTime(c.volume, context.currentTime, 0.024);
          save(c.level, String(c.volume));
        };
      }
    },
    inside(value) {
      if (room !== value) {
        room = value;
        sync();
      }
    },
    update(p, yaw, distance, onSteps, night, drive) {
      if (
        effects.enabled &&
        context?.state === "running" &&
        !document.hidden &&
        !away &&
        !room
      )
        mix(p, yaw, distance, onSteps, night, drive);
    },
    dispose() {
      for (const [target, event, handler] of events)
        target.removeEventListener(event, handler, true);
      effectsButton.onclick = musicButton.onclick = null;
      request++;
      track?.pause();
      context?.close().catch(() => {});
    },
  };
}
