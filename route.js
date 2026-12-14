// Walking routes across the village. The grid is built once from the static
// collision test, on the first request, and searched with A*. Cells close to
// a wall cost more, so routes prefer open streets to the narrow alleys.
const CELL = 0.25,
  X0 = -27.5,
  Z0 = -48,
  W = 256,
  H = 244,
  WIDE = 5;
export function router(solid) {
  let open, room;
  const at = (x, z) => [
    Math.round((x - X0) / CELL),
    Math.round((z - Z0) / CELL),
  ];
  const inside = (i, j) => i >= 0 && j >= 0 && i < W && j < H;
  function build() {
    open = new Uint8Array(W * H);
    room = new Uint8Array(W * H);
    const queue = new Int32Array(W * H);
    let head = 0,
      tail = 0;
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++)
        open[j * W + i] = solid(X0 + i * CELL, Z0 + j * CELL) ? 0 : 1;
    // Breadth-first distance from the nearest obstacle, capped at WIDE cells.
    for (let k = 0; k < W * H; k++) if (!open[k]) queue[tail++] = k;
    while (head < tail) {
      const k = queue[head++],
        i = k % W,
        j = (k - i) / W;
      if (room[k] >= WIDE) continue;
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const u = i + a,
          v = j + b,
          n = v * W + u;
        if (!inside(u, v) || !open[n] || room[n]) continue;
        room[n] = room[k] + 1;
        queue[tail++] = n;
      }
    }
  }
  // The visitor may stand against a wall, and a tap may land on a roof.
  function nearest(x, z, reach) {
    const [i, j] = at(x, z);
    let best = -1,
      score = Infinity;
    for (let b = -reach; b <= reach; b++)
      for (let a = -reach; a <= reach; a++) {
        const u = i + a,
          v = j + b;
        if (!inside(u, v) || !open[v * W + u]) continue;
        const d = a * a + b * b - Math.min(room[v * W + u], 2) * 0.5;
        if (d < score) {
          score = d;
          best = v * W + u;
        }
      }
    return best;
  }
  // People are not part of the grid because they move. Each search keeps
  // a metre clear of wherever they are standing at that moment.
  const crowded = (x, z, people) =>
    people.some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < 1);
  function clear(ax, az, bx, bz, margin, people) {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / (CELL * 0.5));
    for (let s = 0; s <= n; s++) {
      const x = ax + ((bx - ax) * s) / n,
        z = az + ((bz - az) * s) / n;
      const [i, j] = at(x, z);
      if (!inside(i, j) || room[j * W + i] < margin || crowded(x, z, people))
        return false;
    }
    return true;
  }
  return {
    // Returns a list of [x, z] waypoints ending at or beside the target.
    find(fromX, fromZ, toX, toZ, people = [], reach = 10) {
      if (!open) build();
      const start = nearest(fromX, fromZ, 4),
        end = nearest(toX, toZ, reach);
      if (start < 0 || end < 0) return null;
      if (start === end) return [[toX, toZ]];
      const ei = end % W,
        ej = (end - ei) / W;
      const cost = new Float32Array(W * H).fill(Infinity),
        from = new Int32Array(W * H).fill(-1),
        done = new Uint8Array(W * H);
      // A small binary heap keyed on the estimated total.
      const heap = [],
        rank = [];
      function push(k, f) {
        let n = heap.length;
        heap.push(k);
        rank.push(f);
        while (n) {
          const m = (n - 1) >> 1;
          if (rank[m] <= f) break;
          heap[n] = heap[m];
          rank[n] = rank[m];
          n = m;
        }
        heap[n] = k;
        rank[n] = f;
      }
      function pop() {
        const top = heap[0],
          k = heap.pop(),
          f = rank.pop();
        const size = heap.length;
        if (size) {
          let n = 0;
          for (;;) {
            let m = 2 * n + 1;
            if (m >= size) break;
            if (m + 1 < size && rank[m + 1] < rank[m]) m++;
            if (rank[m] >= f) break;
            heap[n] = heap[m];
            rank[n] = rank[m];
            n = m;
          }
          heap[n] = k;
          rank[n] = f;
        }
        return top;
      }
      cost[start] = 0;
      push(start, 0);
      while (heap.length) {
        const k = pop();
        if (k === end) break;
        if (done[k]) continue;
        done[k] = 1;
        const i = k % W,
          j = (k - i) / W;
        for (let b = -1; b <= 1; b++)
          for (let a = -1; a <= 1; a++) {
            if (!a && !b) continue;
            const u = i + a,
              v = j + b,
              n = v * W + u;
            if (!inside(u, v) || !open[n] || done[n]) continue;
            // Never cut a corner diagonally.
            if (a && b && (!open[j * W + u] || !open[v * W + i])) continue;
            const step =
              (a && b ? 1.4142 : 1) *
                (1 +
                  0.9 * (WIDE - room[n]) +
                  (crowded(X0 + u * CELL, Z0 + v * CELL, people) ? 40 : 0)) +
              cost[k];
            if (step >= cost[n]) continue;
            cost[n] = step;
            from[n] = k;
            push(n, step + Math.hypot(u - ei, v - ej));
          }
      }
      if (from[end] < 0) return null;
      const cells = [];
      for (let k = end; k >= 0; k = from[k]) cells.push(k);
      cells.reverse();
      const points = cells.map((k) => [
        X0 + (k % W) * CELL,
        Z0 + Math.floor(k / W) * CELL,
      ]);
      points[0] = [fromX, fromZ];
      // Pull the path taut wherever a straight line keeps clear of walls.
      const path = [];
      let a = 0;
      while (a < points.length - 1) {
        let b = points.length - 1;
        for (; b > a + 1; b--) {
          const margin = Math.min(2, room[cells[a]] || 1, room[cells[b]] || 1);
          if (clear(...points[a], ...points[b], margin, people)) break;
        }
        path.push(points[b]);
        a = b;
      }
      const last = path[path.length - 1];
      if (Math.hypot(last[0] - toX, last[1] - toZ) < CELL && !solid(toX, toZ))
        path[path.length - 1] = [toX, toZ];
      return path;
    },
  };
}
