import { Rng } from './rng';

interface Rect {
  r: number;
  c: number;
  h: number;
  w: number;
}

/**
 * Partition an R x C grid into K connected rooms.
 * 1. Binary space partition into K + m rectangles.
 * 2. Merge m adjacent pairs, producing L / T / stepped shapes.
 * 3. Jitter room boundaries cell by cell (keeping rooms connected) so walls
 *    step organically like a hand-drawn floor plan.
 */
export function makeLayout(rng: Rng, R: number, C: number, K: number): Int16Array {
  for (let attempt = 0; attempt < 50; attempt++) {
    const res = tryLayout(rng, R, C, K);
    if (res) return res;
  }
  // fallback: vertical stripes
  const out = new Int16Array(R * C);
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) out[r * C + c] = Math.min(K - 1, Math.floor((c * K) / C));
  return out;
}

function tryLayout(rng: Rng, R: number, C: number, K: number): Int16Array | null {
  const merges = Math.min(Math.floor(K * rng.next() * 0.7), K - 1);
  const target = K + merges;
  const rects: Rect[] = [{ r: 0, c: 0, h: R, w: C }];
  const minSide = R * C >= 64 ? 2 : 2;
  let guard = 0;
  while (rects.length < target && guard++ < 500) {
    const splittable = rects.filter((x) => x.h >= minSide * 2 || x.w >= minSide * 2);
    if (!splittable.length) return null;
    const rect = rng.weighted(splittable, (x) => (x.h * x.w) ** 1.6);
    const canH = rect.h >= minSide * 2;
    const canW = rect.w >= minSide * 2;
    let horiz: boolean;
    if (canH && canW) horiz = rect.h > rect.w ? rng.chance(0.75) : rect.w > rect.h ? rng.chance(0.25) : rng.chance(0.5);
    else horiz = canH;
    const len = horiz ? rect.h : rect.w;
    const cut = rng.int(minSide, len - minSide);
    rects.splice(rects.indexOf(rect), 1);
    if (horiz) {
      rects.push({ r: rect.r, c: rect.c, h: cut, w: rect.w }, { r: rect.r + cut, c: rect.c, h: rect.h - cut, w: rect.w });
    } else {
      rects.push({ r: rect.r, c: rect.c, h: rect.h, w: cut }, { r: rect.r, c: rect.c + cut, h: rect.h, w: rect.w - cut });
    }
  }
  if (rects.length !== target) return null;
  const grid = new Int16Array(R * C);
  rects.forEach((x, i) => {
    for (let r = x.r; r < x.r + x.h; r++) for (let c = x.c; c < x.c + x.w; c++) grid[r * C + c] = i;
  });
  // merge adjacent rectangles
  let regions = target;
  let mg = 0;
  while (regions > K && mg++ < 200) {
    const pairs = adjacentPairs(grid, R, C);
    if (!pairs.length) return null;
    // prefer merges that create non-rectangular shapes and keep sizes balanced
    const [a, b] = rng.weighted(pairs, ([a, b]) => {
      const sa = count(grid, a),
        sb = count(grid, b);
      const total = sa + sb;
      const avg = (R * C) / K;
      return total > avg * 2.2 ? 0.05 : 1 / (1 + Math.abs(total - avg * 1.3));
    });
    for (let i = 0; i < grid.length; i++) if (grid[i] === b) grid[i] = a;
    regions--;
  }
  relabel(grid);
  jitter(rng, grid, R, C, K);
  // validate
  const sizes = new Array(K).fill(0);
  for (const v of grid) sizes[v]++;
  if (sizes.some((s) => s < 3)) return null;
  for (let k = 0; k < K; k++) if (!connected(grid, R, C, k)) return null;
  return grid;
}

function count(g: Int16Array, v: number): number {
  let n = 0;
  for (const x of g) if (x === v) n++;
  return n;
}

function relabel(g: Int16Array): void {
  const map = new Map<number, number>();
  for (let i = 0; i < g.length; i++) {
    if (!map.has(g[i])) map.set(g[i], map.size);
    g[i] = map.get(g[i])!;
  }
}

function adjacentPairs(g: Int16Array, R: number, C: number): [number, number][] {
  const set = new Set<string>();
  const out: [number, number][] = [];
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++) {
      const a = g[r * C + c];
      for (const [rr, cc] of [
        [r + 1, c],
        [r, c + 1],
      ]) {
        if (rr >= R || cc >= C) continue;
        const b = g[rr * C + cc];
        if (a === b) continue;
        const key = a < b ? `${a},${b}` : `${b},${a}`;
        if (!set.has(key)) {
          set.add(key);
          out.push(a < b ? [a, b] : [b, a]);
        }
      }
    }
  return out;
}

export function connected(g: Int16Array, R: number, C: number, v: number, skip = -1): boolean {
  let start = -1,
    total = 0;
  for (let i = 0; i < g.length; i++)
    if (g[i] === v && i !== skip) {
      total++;
      if (start < 0) start = i;
    }
  if (start < 0) return false;
  const seen = new Uint8Array(g.length);
  const stack = [start];
  seen[start] = 1;
  let n = 0;
  while (stack.length) {
    const i = stack.pop()!;
    n++;
    const r = (i / C) | 0,
      c = i % C;
    const nb = [r > 0 ? i - C : -1, r < R - 1 ? i + C : -1, c > 0 ? i - 1 : -1, c < C - 1 ? i + 1 : -1];
    for (const j of nb) {
      if (j < 0 || seen[j] || g[j] !== v || j === skip) continue;
      seen[j] = 1;
      stack.push(j);
    }
  }
  return n === total;
}

function jitter(rng: Rng, g: Int16Array, R: number, C: number, K: number): void {
  const moves = Math.floor(R * C * (0.15 + rng.next() * 0.25));
  const sizes = new Array(K).fill(0);
  for (const v of g) sizes[v]++;
  const avg = (R * C) / K;
  let done = 0;
  for (let t = 0; t < moves * 8 && done < moves; t++) {
    const i = rng.int(0, R * C - 1);
    const r = (i / C) | 0,
      c = i % C;
    const from = g[i];
    const nbs = [r > 0 ? i - C : -1, r < R - 1 ? i + C : -1, c > 0 ? i - 1 : -1, c < C - 1 ? i + 1 : -1].filter((j) => j >= 0);
    const others = nbs.map((j) => g[j]).filter((v) => v !== from);
    if (!others.length) continue;
    const to = rng.pick(others);
    // the cell must touch the target room on at least two sides to avoid spikes
    const touching = nbs.filter((j) => g[j] === to).length;
    if (touching < 2 && rng.next() < 0.85) continue;
    if (sizes[from] <= Math.max(3, avg * 0.55)) continue;
    if (sizes[to] >= avg * 1.8) continue;
    if (!connected(g, R, C, from, i)) continue;
    g[i] = to;
    done++;
    sizes[from]--;
    sizes[to]++;
  }
}
