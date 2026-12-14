import test from "node:test";
import assert from "node:assert/strict";
import { router } from "./route.js";

// A walled yard with one gap. The route has to find the gap.
const solid = (x, z) =>
  Math.abs(x) > 8 ||
  Math.abs(z + 10) > 8 ||
  (Math.abs(z + 10) < 0.4 && Math.abs(x - 5) > 1);

test("routes pass through the only gap", () => {
  const path = router(solid).find(-5, -4, -5, -16);
  assert.ok(path);
  assert.ok(path.some(([x, z]) => Math.abs(x - 5) < 1 && Math.abs(z + 10) < 1));
  assert.deepEqual(path.at(-1), [-5, -16]);
});

test("routes keep clear of people", () => {
  const path = [[-5, -2], ...router(solid).find(-5, -2, 5, -2, [[0, -2]])];
  for (let i = 1; i < path.length; i++)
    for (let s = 0; s <= 10; s++) {
      const x = path[i - 1][0] + ((path[i][0] - path[i - 1][0]) * s) / 10,
        z = path[i - 1][1] + ((path[i][1] - path[i - 1][1]) * s) / 10;
      assert.ok(Math.hypot(x, z + 2) > 0.9);
    }
});

test("a blocked target moves to the nearest open ground", () => {
  const path = router(solid).find(0, -4, 0, -1.6);
  assert.ok(path);
  assert.ok(!solid(...path.at(-1)));
});
