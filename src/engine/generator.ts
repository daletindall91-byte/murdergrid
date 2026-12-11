import { KINDS } from './catalog';
import { clueRefProblems } from './clues';
import { makeCast } from './cast';
import { deduce, DState, type DeduceResult } from './deducer';
import { furnish } from './furnish';
import { makeLayout } from './layout';
import { binaryHolds, buildBoard, modelFromAtoms, unaryHolds, type Board } from './model';
import { hash32, Rng } from './rng';
import { solve } from './solver';
import { PLACE_NAMES, THEMES, theme as getTheme, type Theme } from './themes';
import { CURRENT_RULES, type Atom, type ClueCard, type Difficulty, type Puzzle, type RulesVersion, type Story } from './types';

export const ENGINE_VERSION = 3;
export const FAIL: Record<string, number> = {};
const fail = (why: string): null => {
  FAIL[why] = (FAIL[why] ?? 0) + 1;
  return null;
};

interface DiffSpec {
  n: [number, number];
  extraR: [number, number];
  extraC: [number, number];
  rooms: [number, number];
  minLevel: number;
  maxLevel: number;
  minScore: number;
  w: Record<string, number>;
  strong: number; // >0 favours strong clues, <0 favours weak clues
  notes: boolean;
}

export const SPECS: Record<Difficulty, DiffSpec> = {
  beginner: {
    n: [4, 5], extraR: [0, 0], extraC: [0, 0], rooms: [3, 4], minLevel: 1, maxLevel: 1, minScore: 0, strong: 2, notes: false,
    w: { on: 6, onlyOn: 4, inRoom: 5, beside: 4, corner: 3, window: 3, alone: 1.5, standing: 0.3, edge: 1, inTag: 1, notInRoom: 0.3, notBeside: 0.2, dir: 0.8, sameRoom: 0.4, diffRoom: 0, diag: 0.3 },
  },
  easy: {
    n: [6, 7], extraR: [0, 0], extraC: [0, 0], rooms: [4, 5], minLevel: 1, maxLevel: 2, minScore: 0, strong: 1, notes: false,
    w: { on: 5, onlyOn: 3, inRoom: 4, beside: 4, corner: 3, window: 2.5, alone: 2, standing: 0.6, edge: 1.5, inTag: 1.5, notInRoom: 0.6, notBeside: 0.5, dir: 2.2, sameRoom: 1, diffRoom: 0.3, diag: 0.6 },
  },
  medium: {
    n: [8, 9], extraR: [0, 1], extraC: [0, 0], rooms: [5, 6], minLevel: 2, maxLevel: 3, minScore: 0, strong: 0, notes: true,
    w: { on: 3, onlyOn: 2, inRoom: 2.5, beside: 3, corner: 2, window: 2, alone: 2, standing: 1, edge: 1.5, inTag: 2, notInRoom: 1.2, notBeside: 1, dir: 3.5, sameRoom: 2, diffRoom: 0.8, diag: 1.5, rowGap: 0.5 },
  },
  hard: {
    n: [10, 12], extraR: [0, 1], extraC: [0, 0], rooms: [6, 8], minLevel: 3, maxLevel: 4, minScore: 0, strong: -0.5, notes: true,
    w: { on: 2, onlyOn: 1.5, inRoom: 1.5, beside: 2.5, corner: 2, window: 1.5, alone: 2, standing: 1.2, edge: 1.5, inTag: 2.5, notInRoom: 2, notBeside: 1.5, dir: 4, sameRoom: 2.5, diffRoom: 1.5, diag: 2.5, rowGap: 1.2 },
  },
  expert: {
    n: [12, 16], extraR: [1, 2], extraC: [0, 0], rooms: [7, 10], minLevel: 4, maxLevel: 5, minScore: 0, strong: -1, notes: true,
    w: { on: 1.5, onlyOn: 1, inRoom: 1, beside: 2, corner: 1.5, window: 1, alone: 2, standing: 1.2, edge: 1.2, inTag: 2.5, notInRoom: 2.5, notBeside: 2, dir: 4, sameRoom: 2.5, diffRoom: 2, diag: 3, rowGap: 1.6 },
  },
};

const DIFF_LETTER: Record<Difficulty, string> = { beginner: 'B', easy: 'E', medium: 'M', hard: 'H', expert: 'X' };
const LETTER_DIFF: Record<string, Difficulty> = { B: 'beginner', E: 'easy', M: 'medium', H: 'hard', X: 'expert' };

/**
 * Case codes. Rules 1 cases keep their original form "B3-ABC"; later rule
 * sets add a suffix ("B3-ABC-2") so a shared code always rebuilds the same
 * case under the rules it was made with.
 */
export function encodeCode(d: Difficulty, themeId: string, seed: number, rules: RulesVersion = 1): string {
  const ti = THEMES.findIndex((t) => t.id === themeId);
  const base = `${DIFF_LETTER[d]}${ti.toString(36).toUpperCase().padStart(1, '0')}-${(seed >>> 0).toString(36).toUpperCase()}`;
  return rules === 1 ? base : `${base}-${rules}`;
}

export function decodeCode(code: string): { difficulty: Difficulty; theme: string; seed: number; rules: RulesVersion } | null {
  const m = /^([BEMHX])([0-9A-Z])-([0-9A-Z]{1,7})(?:-([0-9]))?$/i.exec(code.trim().toUpperCase().replace(/^MG-/, ''));
  if (!m) return null;
  const ti = parseInt(m[2], 36);
  if (!THEMES[ti]) return null;
  const seed = parseInt(m[3], 36);
  if (!Number.isFinite(seed) || seed > 0xffffffff) return null;
  const rules = m[4] ? Number(m[4]) : 1;
  if (rules !== 1 && rules !== 2) return null;
  return { difficulty: LETTER_DIFF[m[1]], theme: THEMES[ti].id, seed, rules };
}

export interface GenOptions {
  difficulty: Difficulty;
  theme: string;
  seed: number;
  /** Rule set; defaults to the current one. */
  rules?: RulesVersion;
}

export interface GenStats {
  attempts: number;
  uniqIters: number;
  ms: number;
  inBand: boolean;
}

// ---------------------------------------------------------------------------

interface Cand {
  atom: Atom;
  dom: number; // remaining fraction of squares (unary) or estimate
}

function atomKey(a: Atom): string {
  return JSON.stringify(a);
}

/** All true statements about person p in the hidden solution. */
function candidatesFor(b: Board, sol: number[], p: number, victim: number, freeCount: number): Cand[] {
  const out: Cand[] = [];
  const cell = sol[p];
  const rm = b.room[cell];
  const domOf = (a: Atom) => {
    let n = 0;
    for (let c = 0; c < b.cellCount; c++) if (b.free[c] && unaryHolds(b, a, c)) n++;
    return n / freeCount;
  };
  const push = (a: Atom) => out.push({ atom: a, dom: domOf(a) });
  push({ t: 'inRoom', p, room: rm });
  for (let r = 0; r < b.roomCells.length; r++) if (r !== rm) push({ t: 'notInRoom', p, room: r });
  const allTags = new Set(b.roomTags.flat());
  for (const tag of b.roomTags[rm]) {
    const universal = b.roomTags.every((t) => t.includes(tag));
    if (!universal && allTags.has(tag)) push({ t: 'inTag', p, tag });
  }
  const k = b.kindAt[cell];
  if (k) {
    push({ t: 'on', p, kind: k });
    let others = false;
    for (let q = 0; q < sol.length; q++) if (q !== p && b.kindAt[sol[q]] === k) others = true;
    if (!others) push({ t: 'onlyOn', p, kind: k });
  } else if (b.objAt.some((o, i) => o >= 0 && b.free[i])) push({ t: 'standing', p });
  for (const nk of b.near[cell]) push({ t: 'beside', p, kind: nk });
  const kindsPresent = new Set<string>();
  for (const kk of b.kindAt) if (kk) kindsPresent.add(kk);
  for (const kk of kindsPresent) if (!b.near[cell].has(kk)) push({ t: 'notBeside', p, kind: kk });
  if (b.window[cell]) push({ t: 'window', p });
  if (b.corner[cell]) push({ t: 'corner', p });
  if (b.edge[cell]) push({ t: 'edge', p });
  let inRoom = 0;
  for (let q = 0; q < sol.length; q++) if (b.room[sol[q]] === rm) inRoom++;
  if (inRoom === 1) out.push({ atom: { t: 'alone', p }, dom: 0.5 });
  const C = b.C;
  for (let q = 0; q < sol.length; q++) {
    if (q === p || q === victim) continue;
    const rp = (cell / C) | 0,
      rq = (sol[q] / C) | 0,
      xp = cell % C,
      xq = sol[q] % C;
    out.push({ atom: { t: 'dir', p, q, dir: rp < rq ? 'N' : 'S' }, dom: 0.5 });
    out.push({ atom: { t: 'dir', p, q, dir: xp < xq ? 'W' : 'E' }, dom: 0.5 });
    if (Math.abs(rp - rq) === 1 && Math.abs(xp - xq) === 1) out.push({ atom: { t: 'diag', p, q }, dom: 0.08 });
    if (rq - rp >= 1 && rq - rp <= 3) out.push({ atom: { t: 'rowGap', p, q, k: rq - rp }, dom: 0.1 });
    if (b.room[sol[q]] === rm) out.push({ atom: { t: 'sameRoom', p, q }, dom: 0.25 });
    else out.push({ atom: { t: 'diffRoom', p, q }, dom: 0.8 });
  }
  return out;
}

function candWeight(spec: DiffSpec, c: Cand): number {
  const base = spec.w[c.atom.t] ?? 0;
  if (base <= 0) return 0;
  const d = Math.max(0.01, c.dom);
  if (spec.strong > 0) return base * Math.pow(1 - d + 0.05, 1 + spec.strong);
  if (spec.strong < 0) return base * Math.pow(d + 0.15, -spec.strong * 0.6);
  return base;
}

export function truthUnder(b: Board, a: Atom, assign: number[]): boolean {
  switch (a.t) {
    case 'dir':
    case 'rowGap':
    case 'sameRoom':
    case 'diffRoom':
    case 'diag':
      return binaryHolds(b, a, assign[a.p], assign[a.q]);
    case 'alone': {
      const rm = b.room[assign[a.p]];
      return assign.filter((c) => b.room[c] === rm).length === 1;
    }
    case 'onlyOn':
      return b.kindAt[assign[a.p]] === a.kind && assign.every((c, q) => q === a.p || b.kindAt[c] !== a.kind);
    case 'roomCount':
      return assign.filter((c) => b.room[c] === a.room).length === a.k;
    case 'victim':
      return true;
    default:
      return unaryHolds(b, a, assign[(a as { p: number }).p]);
  }
}

function placeSolution(rng: Rng, b: Board, N: number): number[] | null {
  const { R, C } = b;
  const rows = rng.shuffle([...Array(R).keys()]).slice(0, N);
  const cols = rng.shuffle([...Array(C).keys()]).slice(0, N);
  const used = new Set<number>();
  const out: number[] = [];
  const weightOf = (cell: number) => (b.kindAt[cell] && b.free[cell] ? 3 : b.near[cell].size ? 1.6 : 1);
  const rec = (i: number): boolean => {
    if (i === rows.length) return true;
    const r = rows[i];
    const opts = cols.filter((c) => !used.has(c) && b.free[r * C + c]);
    // weighted shuffle
    const ordered: number[] = [];
    const pool = [...opts];
    while (pool.length) {
      const c = rng.weighted(pool, (x) => weightOf(r * C + x));
      ordered.push(c);
      pool.splice(pool.indexOf(c), 1);
    }
    for (const c of ordered) {
      used.add(c);
      out.push(r * C + c);
      if (rec(i + 1)) return true;
      out.pop();
      used.delete(c);
    }
    return false;
  };
  return rec(0) ? out : null;
}

function makeStory(rng: Rng, th: Theme, victimName: string, victimRole: string): Story {
  const fill = (s: string) =>
    s.replace(/\{(house|ship|town|village|station|isle|villa)\}/g, (_, k: keyof typeof PLACE_NAMES) => rng.pick(PLACE_NAMES[k]));
  const placeFill = (s: string, seeded: Record<string, string>) => s.replace(/\{(\w+)\}/g, (m, k) => seeded[k] ?? m);
  const keys = Object.keys(PLACE_NAMES) as (keyof typeof PLACE_NAMES)[];
  const seeded: Record<string, string> = {};
  for (const k of keys) seeded[k] = rng.pick(PLACE_NAMES[k]);
  const title = placeFill(rng.pick(th.titles), { ...seeded, room: '' })
    .replace(/\s+/g, ' ')
    .replace(/the\s*$/i, '')
    .trim()
    // a title whose room name was left out would end on a dangling word ("The Curse of")
    .replace(/\s(of|at|in|on|aboard|from|under)$/i, (m0) => `${m0} the ${th.short}`);
  const intro = placeFill(rng.pick(th.intros), seeded);
  const states = ['lying lifeless', 'motionless and cold', 'slumped and utterly still', 'beyond all help'];
  const times = ['just after midnight', 'shortly before dawn', 'as the clock struck one', 'soon after supper', 'when the candles burned low', 'at first light'];
  const st = rng.pick(states), tm = rng.pick(times);
  // Sentence shape is chosen from a hash of the name, not the RNG, so existing case codes still produce the same puzzle.
  let h = 7;
  for (const ch of victimName + victimRole) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const role = victimRole.toLowerCase();
  const shapes = [
    `${victimName}, the ${role}, was found ${st} ${tm}. Nobody admits to seeing a thing.`,
    `They found ${victimName} ${tm}, ${st}. Everyone swears they were somewhere else, and at least one of those alibis won't survive the evidence.`,
    `${tm[0].toUpperCase() + tm.slice(1)}, someone went looking for ${victimName}, the ${role}. They wish they hadn't.`,
    `${victimName} never turned up for breakfast. The ${role} was found ${st}, and the guests have suddenly gone very quiet.`,
    `Nobody heard a thing, which is odd, because ${victimName} was found ${st} ${tm}.`,
    `Ask anyone and they were nowhere near ${victimName} ${tm}. The evidence says otherwise for one of them.`,
  ];
  const discovery = shapes[h % shapes.length];
  void fill;
  return { title: title || th.name, intro, discovery, closing: '' };
}

export function fingerprintOf(p: Pick<Puzzle, 'rows' | 'cols' | 'cells' | 'objects' | 'solution' | 'cards' | 'rules'>): string {
  const parts: unknown[] = [p.rows, p.cols, p.cells.map((c) => c.room), p.objects.map((o) => [o.kind, o.r, o.c]), p.solution, p.cards.map((c) => c.atoms)];
  if ((p.rules ?? 1) > 1) parts.push(p.rules);
  const s = JSON.stringify(parts);
  return hash32(s).toString(16).padStart(8, '0') + hash32('x' + s).toString(16).padStart(8, '0');
}

export function layoutSignature(p: Pick<Puzzle, 'rows' | 'cols' | 'cells'>): string {
  return hash32(JSON.stringify([p.rows, p.cols, p.cells.map((c) => c.room)])).toString(36);
}

interface Attempt {
  puzzle: Puzzle;
  band: boolean;
  dist: number;
}

export function generate(opts: GenOptions, stats?: GenStats): Puzzle {
  const t0 = Date.now();
  const spec = SPECS[opts.difficulty];
  const th = getTheme(opts.theme);
  const rng = new Rng(hash32(`${opts.difficulty}|${opts.theme}|${opts.seed}|v${ENGINE_VERSION}`));
  let best: Attempt | null = null;
  let attempts = 0;
  let uniqIters = 0;
  for (attempts = 1; attempts <= 14; attempts++) {
    const res = attempt(rng.fork(attempts), spec, th, opts, (n) => (uniqIters += n));
    if (!res) continue;
    if (!best || (res.band && !best.band) || (!best.band && res.dist < best.dist)) best = res;
    if (res.band) break;
  }
  if (!best) throw new Error('generation failed');
  if (stats) {
    stats.attempts = attempts;
    stats.uniqIters = uniqIters;
    stats.ms = Date.now() - t0;
    stats.inBand = best.band;
  }
  return best.puzzle;
}

function attempt(rng: Rng, spec: DiffSpec, th: Theme, opts: GenOptions, countIters: (n: number) => void): Attempt | null {
  const N = rng.int(spec.n[0], spec.n[1]);
  const R = N + rng.int(spec.extraR[0], spec.extraR[1]);
  const C = N + rng.int(spec.extraC[0], spec.extraC[1]);
  const K = Math.min(rng.int(spec.rooms[0], spec.rooms[1]), Math.floor((R * C) / 4));
  const grid = makeLayout(rng, R, C, K);
  const f = furnish(rng, th, grid, R, C, K);
  const cells = Array.from(grid, (room, i) => ({ room, obj: f.cellObj[i] }));
  const rules: RulesVersion = opts.rules ?? CURRENT_RULES;
  const base = { rows: R, cols: C, cells, rooms: f.rooms, objects: f.objects, windows: f.windows, rules };
  const board = buildBoard(base);
  let freeCount = 0;
  for (let i = 0; i < board.cellCount; i++) freeCount += board.free[i];

  // ---- hidden solution with a valid victim ----
  let sol: number[] | null = null;
  let victim = -1,
    murderer = -1;
  for (let t = 0; t < 80 && victim < 0; t++) {
    const cellsSol = placeSolution(rng, board, N);
    if (!cellsSol) return fail('place');
    rng.shuffle(cellsSol);
    const byRoom = new Map<number, number[]>();
    cellsSol.forEach((c, p) => {
      const rm = board.room[c];
      if (!byRoom.has(rm)) byRoom.set(rm, []);
      byRoom.get(rm)!.push(p);
    });
    const pairs = [...byRoom.values()].filter((v) => v.length === 2);
    if (!pairs.length) continue;
    // the victim's square must be fixed once everyone else is placed: no
    // alternative square in an empty row/column of the same area
    const usedR = new Set(cellsSol.map((c) => (c / C) | 0));
    const usedC = new Set(cellsSol.map((c) => c % C));
    const okVictim = (p: number) => {
      const vc = cellsSol[p];
      const vr = (vc / C) | 0,
        vx = vc % C,
        rm = board.room[vc];
      for (let r = 0; r < R; r++) if (!usedR.has(r) && board.free[r * C + vx] && board.room[r * C + vx] === rm) return false;
      for (let x = 0; x < C; x++) if (!usedC.has(x) && board.free[vr * C + x] && board.room[vr * C + x] === rm) return false;
      return true;
    };
    const options = rng.shuffle(pairs.flatMap((pr) => [[pr[0], pr[1]], [pr[1], pr[0]]])).filter(([v]) => okVictim(v));
    if (!options.length) continue;
    sol = cellsSol;
    victim = options[0][0];
    murderer = options[0][1];
  }
  if (!sol || victim < 0) return fail('victim');

  // ---- cast: people are sorted alphabetically, so remap solution indices ----
  const cast = makeCast(rng, th, N);
  // cast[i] corresponds to solution slot i after sorting; slots are random anyway
  const people = cast;
  people[victim].victim = true;

  // ---- clue selection ----
  const cands: Cand[][] = people.map((_, p) => (p === victim ? [] : candidatesFor(board, sol!, p, victim, freeCount)));
  const cards: ClueCard[] = people.map((_, p) => ({ person: p, atoms: [] }));
  const notes: Atom[] = [];
  const has = new Set<string>();
  const rebuildHas = () => {
    has.clear();
    for (const a of allAtoms()) has.add(atomKey(a));
  };
  const add = (a: Atom, p: number | null) => {
    has.add(atomKey(a));
    if (p === null) notes.push(a);
    else cards[p].atoms.push(a);
  };
  for (let p = 0; p < N; p++) {
    if (p === victim) continue;
    const list = cands[p].filter((c) => candWeight(spec, c) > 0 && c.dom < 0.97);
    const c = rng.weighted(list, (x) => candWeight(spec, x));
    add(c.atom, p);
  }
  cards[victim].atoms.push({ t: 'victim', p: victim });
  const maxAtoms = 2;
  const relational = spec.maxLevel >= 3;

  function allAtoms(): Atom[] {
    return [...cards.flatMap((c) => c.atoms), ...notes];
  }
  const model = () => modelFromAtoms(board, N, victim, allAtoms());

  const noteCands = (): Atom[] => {
    const out: Atom[] = [];
    const vr = board.room[sol![victim]];
    for (let r = 0; r < board.roomCells.length; r++) {
      if (r === vr) continue;
      const k = sol!.filter((c) => board.room[c] === r).length;
      out.push({ t: 'roomCount', room: r, k });
    }
    return out;
  };

  // ---- build up clues until the (sound) deducer solves it within the cap.
  // A full logical solve proves the solution is unique. Candidate statements
  // are sampled by a cheap heuristic, then evaluated with the deducer itself
  // (lookahead) so each added statement makes real logical progress. ----
  let buildCap = Math.min(spec.maxLevel, 4);
  let ded: DeduceResult = deduce(model(), { maxLevel: buildCap });
  const progressOf = (d: DeduceResult) => {
    let t = 0;
    for (let p = 0; p < N; p++) t += d.state.placed[p] >= 0 ? 0 : d.state.cnt[p] + 30;
    return t;
  };
  let iters = 0;
  for (; iters < 90 && !ded.solved; iters++) {
    if (ded.contradiction) throw new Error('internal: deducer contradiction on a consistent puzzle');
    const st = ded.state;
    const opts: { a: Atom; p: number; w: number }[] = [];
    for (let p = 0; p < N; p++) {
      if (p === victim || st.placed[p] >= 0) continue;
      const pc = st.cellsOf(p);
      for (const c of cands[p]) {
        if (has.has(atomKey(c.atom))) continue;
        let el = 0;
        const a = c.atom;
        if ('q' in a) {
          const qPlaced = st.placed[a.q] >= 0;
          if (!relational && !qPlaced) continue;
          const qc = st.cellsOf(a.q);
          for (const cell of pc) if (!qc.some((o) => o !== cell && binaryHolds(board, a, cell, o))) el++;
          if (relational) for (const o of qc) if (!pc.some((cell) => cell !== o && binaryHolds(board, a, cell, o))) el++;
        } else if (a.t === 'alone') {
          for (const cell of pc) if (sol!.some((o, q) => q !== p && st.placed[q] >= 0 && board.room[o] === board.room[cell])) el++;
          if (relational) el += 0.3;
        } else {
          for (const cell of pc) if (!unaryHolds(board, a, cell)) el++;
        }
        if (el <= 0) continue;
        const n = cards[p].atoms.length;
        const w = candWeight(spec, c) * (0.2 + Math.min(1, el / Math.max(1, pc.length))) * (n >= maxAtoms + 2 ? 0.01 : n >= maxAtoms ? 0.12 : n === 0 ? 3 : 1);
        if (w > 0) opts.push({ a, p, w });
      }
    }
    if (!opts.length && spec.notes) for (const a of noteCands()) if (!has.has(atomKey(a))) opts.push({ a, p: -1, w: 1 });
    if (!opts.length) {
      if ((globalThis as any).__DEBUG_GEN) console.error('noOptions', { un: st.unplaced(), victim, N, R, C });
      return fail('noOptions');
    }
    // lookahead on a weighted sample
    const sample: typeof opts = [];
    const pool = [...opts];
    const K = Math.min(pool.length, N >= 10 ? 7 : 5);
    while (sample.length < K && pool.length) {
      const o = rng.weighted(pool, (x) => x.w);
      sample.push(o);
      pool.splice(pool.indexOf(o), 1);
    }
    const before = progressOf(ded);
    let bestO = sample[0],
      bestScore = -Infinity,
      bestDed: DeduceResult | null = null;
    const evalOpt = (o: (typeof opts)[number]) => {
      add(o.a, o.p < 0 ? null : o.p);
      const m2 = model();
      const d2 = deduce(m2, { maxLevel: buildCap, state: DState.resume(m2, ded.state) });
      const gain = before - progressOf(d2) + (d2.solved ? 1000 : 0);
      const score = gain <= 0 ? -1 : gain * Math.pow(o.w, 0.35) * (0.85 + rng.next() * 0.3);
      if (score > bestScore) {
        bestScore = score;
        bestO = o;
        bestDed = d2;
      }
      if (o.p < 0) notes.pop();
      else cards[o.p].atoms.pop();
      has.delete(atomKey(o.a));
    };
    for (const o of sample) evalOpt(o);
    if (bestScore <= 0) {
      // widen the search before giving up
      const rest = rng.shuffle(pool).slice(0, 60);
      for (const o of rest) {
        evalOpt(o);
        if (bestScore > 0) break;
      }
    }
    if (bestScore <= 0 && buildCap < spec.maxLevel) {
      buildCap = spec.maxLevel;
      ded = deduce(model(), { maxLevel: buildCap });
      if (ded.solved) break;
      iters--;
      continue;
    }
    if (bestScore <= 0) return fail('noProgress');
    add(bestO.a, bestO.p < 0 ? null : bestO.p);
    ded = bestDed!;
    if ((globalThis as any).__DEBUG_GEN2) console.error('add', JSON.stringify(bestO.a), 'score', bestScore.toFixed(1), 'unplaced', ded.state.unplaced().length);
  }
  countIters(iters);
  if (!ded.solved) return fail('logicUnsolved');
  if (buildCap !== spec.maxLevel) ded = deduce(model(), { maxLevel: spec.maxLevel });

  // ---- tune: trim surplus statements and weaken clues to reach the target
  // difficulty, keeping the puzzle logically solvable within the cap ----
  // minimisation: drop every statement that is not needed (people keep at least one)
  {
    const order: { p: number | null; a: Atom }[] = rng.shuffle([
      ...cards.flatMap((c) => (c.person === victim ? [] : c.atoms.map((a) => ({ p: c.person as number | null, a })))),
      ...notes.map((a) => ({ p: null as number | null, a })),
    ]);
    for (const it of order) {
      const list = it.p === null ? notes : cards[it.p].atoms;
      if (it.p !== null && list.length <= 1) continue;
      const idx = list.indexOf(it.a);
      if (idx < 0) continue;
      list.splice(idx, 1);
      const d2 = deduce(model(), { maxLevel: spec.maxLevel });
      if (d2.solved) ded = d2;
      else list.splice(idx, 0, it.a);
    }
    rebuildHas();
  }
  const levelOK = (d: DeduceResult) => d.maxLevel >= spec.minLevel && d.score >= spec.minScore;
  const maxTries = opts.difficulty === 'expert' ? 30 : opts.difficulty === 'hard' ? 26 : 18;
  for (let tries = 0; tries < maxTries; tries++) {
    const needHarder = !levelOK(ded);
    const multi = cards.filter((c) => c.person !== victim && c.atoms.length > 1);
    if (!needHarder && !multi.length && notes.length <= 2) break;
    const backupCards = cards.map((c) => c.atoms.slice());
    const backupNotes = notes.slice();
    if (!needHarder && !multi.length) {
      notes.splice(rng.int(0, notes.length - 1), 1);
    } else {
      const card = needHarder ? rng.pick(cards.filter((c) => c.person !== victim)) : rng.pick(multi);
      const p = card.person;
      if (card.atoms.length > 1 && (rng.chance(0.65) || !needHarder)) {
        card.atoms.splice(rng.int(0, card.atoms.length - 1), 1);
      } else {
        const idx = rng.int(0, card.atoms.length - 1);
        const cur = cands[p].find((c) => atomKey(c.atom) === atomKey(card.atoms[idx]));
        const curDom = cur ? cur.dom : 0.3;
        const weaker = cands[p].filter((c) => !has.has(atomKey(c.atom)) && c.dom > curDom && candWeight(spec, c) > 0 && c.dom < 0.97 && (relational || !('q' in c.atom)));
        if (!weaker.length) continue;
        card.atoms[idx] = rng.weighted(weaker, (x) => candWeight(spec, x)).atom;
      }
    }
    const d2 = deduce(model(), { maxLevel: spec.maxLevel });
    let accept = false;
    if (d2.solved) accept = needHarder ? d2.maxLevel > ded.maxLevel || (d2.maxLevel === ded.maxLevel && d2.score >= ded.score) : true;
    if (accept) ded = d2;
    else {
      cards.forEach((c, i) => (c.atoms = backupCards[i]));
      notes.length = 0;
      notes.push(...backupNotes);
    }
    rebuildHas();
  }

  // final verification with the independent solver
  const finalModel = model();
  const fin = solve(finalModel, 2);
  if (fin.aborted) return fail('solverAborted');
  if (fin.count !== 1) throw new Error('internal: independent solver found ' + fin.count + ' solutions for a logically solved puzzle');
  if (fin.solutions[0].some((c, i) => c !== sol![i])) throw new Error('internal: solver disagrees with hidden solution');
  const full = deduce(finalModel, { maxLevel: 5 });
  if (!full.solved) return fail('fullUnsolved');

  const code = encodeCode(opts.difficulty, opts.theme, opts.seed, rules);
  const story = makeStory(rng, th, people[victim].name, people[victim].role);
  const puzzle: Puzzle = {
    version: ENGINE_VERSION,
    code,
    seed: opts.seed,
    difficulty: opts.difficulty,
    theme: opts.theme,
    ...base,
    people,
    victim,
    murderer,
    cards,
    notes,
    solution: sol,
    story,
    rating: { score: ded.score, maxLevel: ded.maxLevel, steps: ded.steps.length, levelCounts: ded.levelCounts },
    fingerprint: '',
    emptyRows: R - N,
    emptyCols: C - N,
  };
  puzzle.fingerprint = fingerprintOf(puzzle);
  if (clueRefProblems(puzzle).length) return fail('badRefs');
  const band = ded.maxLevel >= spec.minLevel && ded.maxLevel <= spec.maxLevel;
  const dist = Math.abs(spec.minLevel - ded.maxLevel);
  return { puzzle, band, dist };
}

export function kindsUsed(p: Puzzle): string[] {
  return [...new Set(p.objects.map((o) => o.kind))].filter((k) => KINDS[k]);
}
