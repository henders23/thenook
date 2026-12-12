import { test } from "node:test";
import assert from "node:assert/strict";
import { soundscape, surface } from "./sound.js";

// Record the Web Audio scheduling decisions without requiring a speaker.
function scene() {
  const starts = [];
  function control() {
    return {
      value: 0,
      setTargetAtTime(value) {
        this.value = value;
      },
    };
  }
  const ctx = {
    currentTime: 0,
    createBuffer(_, length, rate) {
      const samples = new Float32Array(length);
      return { duration: length / rate, getChannelData: () => samples };
    },
    createGain() {
      return {
        gain: control(),
        connect(node) {
          return (this.next = node);
        },
      };
    },
    createStereoPanner() {
      return { pan: control(), connect() {} };
    },
    createBufferSource() {
      return {
        playbackRate: control(),
        connect(node) {
          this.bus = node;
        },
        start() {
          starts.push(this);
        },
      };
    },
  };
  const update = soundscape(ctx, {});
  function visit(x, z, { yaw = 0, night = false, speed = 0, walk = 0 } = {}) {
    ctx.currentTime += 0.1;
    update({ x, z }, yaw, walk, false, night, speed);
  }
  return { visit, starts };
}

test("the jetty and spiral staircase use timber footsteps", () => {
  assert.equal(surface({ x: 0, z: 5 }, false), "wood");
  assert.equal(surface({ x: 12, z: -39 }, true), "wood");
  assert.equal(surface({ x: -2, z: -39 }, false), "grass");
  assert.equal(surface({ x: -6, z: -4 }, false), "stone");
});
test("night suppresses gulls and bells, and map jumps do not count as steps", () => {
  const { visit, starts } = scene();
  assert.equal(starts.length, 4);
  visit(0, 8, { night: true });
  visit(-6, -4, { night: true });
  visit(-1, -38, { night: true });
  assert.equal(starts.length, 4);
  visit(-1, -38, { night: true, walk: 0.35 });
  assert.equal(starts.length, 5);
});
test("a bell rings once on approach and changes sides when turning", () => {
  const { visit, starts } = scene();
  // The waterfront gull may also call within range of the school.
  const bells = () => starts.filter((source) => source.buffer.duration === 4.8);
  visit(-3, -5);
  assert.equal(bells().length, 1);
  const bell = bells()[0];
  const pan = bell.bus.next.pan;
  assert.ok(pan.value < 0);
  visit(-3, -5, { yaw: Math.PI });
  assert.ok(pan.value > 0);
  visit(8, -11);
  visit(-3, -5);
  assert.equal(bells().length, 1);
});
test("a stopped orrery stays quiet, and double speed shortens the interval", () => {
  const { visit, starts } = scene();
  const tick = (speed) => visit(8, -10, { speed });
  tick(0);
  assert.equal(starts.length, 4);
  tick(2);
  tick(2);
  tick(2);
  tick(2);
  assert.equal(starts.length, 6);
  for (let i = 0; i < 10; i++) tick(0);
  assert.equal(starts.length, 6);
  tick(-1);
  tick(-1);
  tick(-1);
  tick(-1);
  assert.equal(starts.length, 7);
});
