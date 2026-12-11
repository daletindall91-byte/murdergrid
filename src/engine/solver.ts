import { binaryHolds, unaryHolds, verify, type Model } from './model';

/**
 * Independent exact solver used to certify that a puzzle has exactly one
 * solution. It shares only the rule predicates with the rest of the engine:
 * a classic CSP search over bitset domains with forward checking, unit
 * propagation and minimum-remaining-values branching. Every complete
 * assignment it finds is re-verified from scratch by `verify`.
 */
export interface SolveResult {
  count: number;
  solutions: number[][];
  nodes: number;
  aborted: boolean;
}

export const PERF = { solveMs: 0, solveN: 0, nodes: 0, dedMs: 0, dedN: 0, maxSolveMs: 0, maxDedMs: 0 };

export function initialDomains(m: Model): number[][] {
  const doms: number[][] = [];
  for (let p = 0; p < m.N; p++) {
    const d: number[] = [];
    for (let c = 0; c < m.cellCount; c++) {
      if (!m.free[c]) continue;
      let ok = true;
      for (const a of m.unary) {
        if ((a as { p: number }).p === p && !unaryHolds(m, a, c)) {
          ok = false;
          break;
        }
      }
      if (ok)
        for (const o of m.onlyOn) {
          if (o.p !== p && m.kindAt[c] === o.kind) {
            ok = false;
            break;
          }
        }
      if (ok) d.push(c);
    }
    doms.push(d);
  }
  return doms;
}

function popcnt(x: number): number {
  x = x - ((x >>> 1) & 0x55555555);
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

export function solve(m: Model, limit = 2, nodeLimit = 1_500_000): SolveResult {
  const t0 = performance.now();
  const r = solveInner(m, limit, nodeLimit);
  const dt = performance.now() - t0;
  PERF.solveMs += dt;
  PERF.solveN++;
  PERF.nodes += r.nodes;
  PERF.maxSolveMs = Math.max(PERF.maxSolveMs, dt);
  return r;
}

function solveInner(m: Model, limit: number, nodeLimit: number): SolveResult {
  const N = m.N,
    C = m.C,
    R = m.R,
    n = m.cellCount;
  const W = (n + 31) >>> 5;
  const K = m.roomCells.length;
  const res: SolveResult = { count: 0, solutions: [], nodes: 0, aborted: false };

  const mk = () => new Uint32Array(W);
  const set = (b: Uint32Array, c: number) => (b[c >>> 5] |= 1 << (c & 31));
  const rowMask = Array.from({ length: R }, mk);
  const colMask = Array.from({ length: C }, mk);
  const roomMask = Array.from({ length: K }, mk);
  for (let c = 0; c < n; c++) {
    set(rowMask[(c / C) | 0], c);
    set(colMask[c % C], c);
    set(roomMask[m.room[c]], c);
  }
  // binary compatibility tables
  const bins = m.binary.map((a) => {
    const fwd = new Uint32Array(n * W); // p at x -> allowed q cells
    const rev = new Uint32Array(n * W); // q at y -> allowed p cells
    for (let x = 0; x < n; x++) {
      if (!m.free[x]) continue;
      for (let y = 0; y < n; y++) {
        if (!m.free[y] || x === y) continue;
        if (binaryHolds(m, a, x, y)) {
          fwd[x * W + (y >>> 5)] |= 1 << (y & 31);
          rev[y * W + (x >>> 5)] |= 1 << (x & 31);
        }
      }
    }
    return { a, fwd, rev };
  });
  const binOf: { b: number; other: number; isP: boolean }[][] = Array.from({ length: N }, () => []);
  bins.forEach((b, i) => {
    binOf[b.a.p].push({ b: i, other: b.a.q, isP: true });
    binOf[b.a.q].push({ b: i, other: b.a.p, isP: false });
  });
  const isAlone = new Uint8Array(N);
  for (const p of m.alone) isAlone[p] = 1;
  const countLimit = new Int32Array(K).fill(1 << 20);
  for (const c of m.counts) countLimit[c.room] = Math.min(countLimit[c.room], c.k);
  const victim = m.hasVictimRule ? m.victim : -1;
  const mustRows = R === N,
    mustCols = C === N;

  interface S {
    dom: Uint32Array; // N*W
    asg: Int32Array;
    cnt: Int32Array; // room counts
  }
  const init: S = { dom: new Uint32Array(N * W), asg: new Int32Array(N).fill(-1), cnt: new Int32Array(K) };
  const doms = initialDomains(m);
  for (let p = 0; p < N; p++) for (const c of doms[p]) init.dom[p * W + (c >>> 5)] |= 1 << (c & 31);

  const andNot = (s: S, q: number, mask: Uint32Array) => {
    const o = q * W;
    for (let w = 0; w < W; w++) s.dom[o + w] &= ~mask[w];
  };
  const andWith = (s: S, q: number, tbl: Uint32Array, off: number) => {
    const o = q * W;
    for (let w = 0; w < W; w++) s.dom[o + w] &= tbl[off + w];
  };
  const size = (s: S, q: number) => {
    let t = 0;
    const o = q * W;
    for (let w = 0; w < W; w++) if (s.dom[o + w]) t += popcnt(s.dom[o + w]);
    return t;
  };
  const firstCell = (s: S, q: number) => {
    const o = q * W;
    for (let w = 0; w < W; w++) {
      const v = s.dom[o + w];
      if (v) return (w << 5) + (31 - Math.clz32(v & -v));
    }
    return -1;
  };
  const intersects = (s: S, q: number, mask: Uint32Array) => {
    const o = q * W;
    for (let w = 0; w < W; w++) if (s.dom[o + w] & mask[w]) return true;
    return false;
  };

  const assign = (s: S, p: number, c: number): boolean => {
    const r = (c / C) | 0,
      x = c % C,
      rm = m.room[c];
    s.asg[p] = c;
    const o = p * W;
    for (let w = 0; w < W; w++) s.dom[o + w] = 0;
    s.dom[o + (c >>> 5)] = 1 << (c & 31);
    s.cnt[rm]++;
    if (s.cnt[rm] > countLimit[rm]) return false;
    if (isAlone[p] && s.cnt[rm] > 1) return false;
    for (let q = 0; q < N; q++) {
      if (q === p) continue;
      if (s.asg[q] >= 0) {
        if (isAlone[q] && m.room[s.asg[q]] === rm) return false;
        continue;
      }
      andNot(s, q, rowMask[r]);
      andNot(s, q, colMask[x]);
      if (isAlone[p] || isAlone[q]) andNot(s, q, roomMask[rm]);
      if (s.cnt[rm] >= countLimit[rm]) andNot(s, q, roomMask[rm]);
    }
    for (const bo of binOf[p]) {
      const b = bins[bo.b];
      if (s.asg[bo.other] >= 0) {
        const ok = bo.isP ? binaryHolds(m, b.a, c, s.asg[bo.other]) : binaryHolds(m, b.a, s.asg[bo.other], c);
        if (!ok) return false;
      } else andWith(s, bo.other, bo.isP ? b.fwd : b.rev, c * W);
    }
    if (victim >= 0) {
      const va = s.asg[victim];
      if (p === victim) {
        if (s.cnt[rm] > 2) return false;
        if (s.cnt[rm] === 2) for (let q = 0; q < N; q++) if (s.asg[q] < 0) andNot(s, q, roomMask[rm]);
      } else if (va >= 0 && m.room[va] === rm) {
        if (s.cnt[rm] > 2) return false;
        if (s.cnt[rm] === 2) for (let q = 0; q < N; q++) if (s.asg[q] < 0) andNot(s, q, roomMask[rm]);
      } else if (va < 0 && s.cnt[rm] >= 2) andNot(s, victim, roomMask[rm]);
    }
    return true;
  };

  /** Remove values of `t` without support in `o` for binary constraint b. */
  const revise = (s: S, t: number, o: number, tbl: Uint32Array): boolean => {
    let changed = false;
    const ot = t * W,
      oo = o * W;
    for (let w = 0; w < W; w++) {
      let v = s.dom[ot + w];
      while (v) {
        const bit = v & -v;
        v ^= bit;
        const x = (w << 5) + (31 - Math.clz32(bit));
        let sup = false;
        const base = x * W;
        for (let k = 0; k < W; k++)
          if (tbl[base + k] & s.dom[oo + k]) {
            sup = true;
            break;
          }
        if (!sup) {
          s.dom[ot + w] &= ~bit;
          changed = true;
        }
      }
    }
    return changed;
  };

  /** Restrict the single person able to fill a must-fill line to that line. */
  const hiddenLines = (s: S, masks: Uint32Array[], isRow: boolean): number => {
    let changed = 0;
    for (let l = 0; l < masks.length; l++) {
      let who = -1,
        n2 = 0,
        taken = false;
      for (let q = 0; q < N; q++) {
        if (s.asg[q] >= 0) {
          if ((isRow ? (s.asg[q] / C) | 0 : s.asg[q] % C) === l) taken = true;
          continue;
        }
        if (intersects(s, q, masks[l])) {
          who = q;
          n2++;
        }
      }
      if (taken) continue;
      if (n2 === 0) return -1;
      if (n2 === 1) {
        const o = who * W;
        let diff = false;
        for (let w = 0; w < W; w++) {
          const nv = s.dom[o + w] & masks[l][w];
          if (nv !== s.dom[o + w]) diff = true;
          s.dom[o + w] = nv;
        }
        if (diff) changed++;
      }
    }
    return changed;
  };

  /** Unit propagation and feasibility checks. Returns false on a dead end. */
  const propagate = (s: S): boolean => {
    for (let guard = 0; guard < 4 * N + 8; guard++) {
      let changed = false;
      for (let q = 0; q < N; q++) {
        if (s.asg[q] >= 0) continue;
        const sz = size(s, q);
        if (sz === 0) return false;
        if (sz === 1) {
          if (!assign(s, q, firstCell(s, q))) return false;
          changed = true;
        }
      }
      if (changed) continue;
      for (const b of bins) {
        const p = b.a.p,
          q = b.a.q;
        if (s.asg[p] >= 0 || s.asg[q] >= 0) continue;
        if (revise(s, p, q, b.fwd)) changed = true;
        if (revise(s, q, p, b.rev)) changed = true;
      }
      if (mustRows) {
        const h = hiddenLines(s, rowMask, true);
        if (h < 0) return false;
        if (h > 0) changed = true;
      }
      if (mustCols) {
        const h = hiddenLines(s, colMask, false);
        if (h < 0) return false;
        if (h > 0) changed = true;
      }
      if (!changed) break;
    }
    if (mustRows)
      for (let r = 0; r < R; r++) {
        let taken = false,
          cover = false;
        for (let q = 0; q < N && !taken && !cover; q++) {
          if (s.asg[q] >= 0) {
            if (((s.asg[q] / C) | 0) === r) taken = true;
          } else if (intersects(s, q, rowMask[r])) cover = true;
        }
        if (!taken && !cover) return false;
      }
    if (mustCols)
      for (let x = 0; x < C; x++) {
        let taken = false,
          cover = false;
        for (let q = 0; q < N && !taken && !cover; q++) {
          if (s.asg[q] >= 0) {
            if (s.asg[q] % C === x) taken = true;
          } else if (intersects(s, q, colMask[x])) cover = true;
        }
        if (!taken && !cover) return false;
      }
    if (victim >= 0 && s.asg[victim] >= 0) {
      const rm = m.room[s.asg[victim]];
      if (s.cnt[rm] === 1) {
        let any = false;
        for (let q = 0; q < N && !any; q++) if (s.asg[q] < 0 && intersects(s, q, roomMask[rm])) any = true;
        if (!any) return false;
      }
    }
    for (const ct of m.counts) {
      let possible = s.cnt[ct.room];
      if (possible >= ct.k) continue;
      for (let q = 0; q < N; q++) if (s.asg[q] < 0 && intersects(s, q, roomMask[ct.room])) possible++;
      if (possible < ct.k) return false;
    }
    return true;
  };

  const clone = (s: S): S => ({ dom: s.dom.slice(), asg: s.asg.slice(), cnt: s.cnt.slice() });

  const rec = (s: S): void => {
    if (res.aborted || res.count >= limit) return;
    if (++res.nodes > nodeLimit) {
      res.aborted = true;
      return;
    }
    let best = -1,
      bestSz = 1 << 30;
    for (let q = 0; q < N; q++) {
      if (s.asg[q] >= 0) continue;
      const sz = size(s, q);
      if (sz < bestSz) {
        bestSz = sz;
        best = q;
      }
    }
    if (best < 0) {
      if (verify(m, s.asg)) {
        res.count++;
        res.solutions.push(Array.from(s.asg));
      }
      return;
    }
    const o = best * W;
    for (let w = 0; w < W; w++) {
      let v = s.dom[o + w];
      while (v) {
        const bit = v & -v;
        v ^= bit;
        const c = (w << 5) + (31 - Math.clz32(bit));
        const s2 = clone(s);
        if (assign(s2, best, c) && propagate(s2)) rec(s2);
        if (res.aborted || res.count >= limit) return;
      }
    }
  };

  const s0 = clone(init);
  if (propagate(s0)) rec(s0);
  return res;
}
