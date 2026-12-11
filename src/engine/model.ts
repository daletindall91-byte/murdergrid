import { KINDS } from './catalog';
import type { Atom, Puzzle } from './types';

/**
 * Precomputed static facts about a board, shared by the exact solver,
 * the logical deducer, the hint engine and the clue generator.
 */
export interface Board {
  R: number;
  C: number;
  cellCount: number;
  free: Uint8Array; // 1 if a character may stand here
  room: Int16Array;
  roomCells: number[][];
  roomTags: string[][];
  kindAt: (string | null)[]; // object kind in the square (occupiable or blocking)
  objAt: Int32Array;
  near: Set<string>[]; // kinds orthogonally adjacent (other object instances only)
  window: Uint8Array;
  corner: Uint8Array;
  edge: Uint8Array;
  /** 1 or 2, see RulesVersion */
  rules: number;
}

export interface Model extends Board {
  N: number;
  victim: number;
  atoms: Atom[];
  unary: Atom[];
  binary: Extract<Atom, { q: number }>[];
  alone: number[];
  onlyOn: { p: number; kind: string }[];
  counts: { room: number; k: number }[];
  hasVictimRule: boolean;
}

type BoardSrc = Pick<Puzzle, 'rows' | 'cols' | 'cells' | 'rooms' | 'objects' | 'windows'> & { rules?: number };

/** The rule set of a case: cases from before versioning are rules 1. */
export const rulesOf = (p: { rules?: number }): number => p.rules ?? 1;

export function buildBoard(p: BoardSrc): Board {
  const R = p.rows,
    C = p.cols,
    n = R * C;
  const free = new Uint8Array(n);
  const room = new Int16Array(n);
  const objAt = new Int32Array(n);
  const kindAt: (string | null)[] = new Array(n).fill(null);
  for (let i = 0; i < n; i++) {
    const ci = p.cells[i];
    room[i] = ci.room;
    objAt[i] = ci.obj;
    if (ci.obj >= 0) {
      const k = p.objects[ci.obj].kind;
      kindAt[i] = k;
      free[i] = KINDS[k].occupiable ? 1 : 0;
    } else free[i] = 1;
  }
  const near: Set<string>[] = [];
  const rules = rulesOf(p);
  const corner = new Uint8Array(n);
  const edge = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const r = (i / C) | 0,
      c = i % C;
    const s = new Set<string>();
    const nb = [
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ];
    for (const [rr, cc] of nb) {
      if (rr < 0 || cc < 0 || rr >= R || cc >= C) continue;
      const j = rr * C + cc;
      // rules 2: no wall between the two squares (same room)
      if (rules >= 2 && room[j] !== room[i]) continue;
      if (objAt[j] >= 0 && objAt[j] !== objAt[i]) s.add(kindAt[j]!);
    }
    near.push(s);
    const same = (rr: number, cc: number) => rr >= 0 && cc >= 0 && rr < R && cc < C && room[rr * C + cc] === room[i];
    const bN = !same(r - 1, c),
      bS = !same(r + 1, c),
      bW = !same(r, c - 1),
      bE = !same(r, c + 1);
    corner[i] = (bN || bS) && (bE || bW) ? 1 : 0;
    edge[i] = r === 0 || c === 0 || r === R - 1 || c === C - 1 ? 1 : 0;
  }
  const window = new Uint8Array(n);
  for (const w of p.windows) window[w.r * C + w.c] = 1;
  const roomCells: number[][] = p.rooms.map(() => []);
  for (let i = 0; i < n; i++) roomCells[room[i]].push(i);
  return { R, C, cellCount: n, free, room, roomCells, roomTags: p.rooms.map((r) => r.tags), kindAt, objAt, near, window, corner, edge, rules };
}

export function buildModel(p: BoardSrc & Pick<Puzzle, 'people' | 'victim' | 'cards' | 'notes'>, board?: Board): Model {
  const b = board ?? buildBoard(p);
  const atoms: Atom[] = [];
  for (const card of p.cards) atoms.push(...card.atoms);
  atoms.push(...p.notes);
  return modelFromAtoms(b, p.people.length, p.victim, atoms);
}

export function modelFromAtoms(b: Board, N: number, victim: number, atoms: Atom[]): Model {
  const unary: Atom[] = [];
  const binary: Extract<Atom, { q: number }>[] = [];
  const alone: number[] = [];
  const onlyOn: { p: number; kind: string }[] = [];
  const counts: { room: number; k: number }[] = [];
  let hasVictimRule = false;
  for (const a of atoms) {
    switch (a.t) {
      case 'dir':
      case 'rowGap':
      case 'sameRoom':
      case 'diffRoom':
      case 'diag':
        binary.push(a);
        break;
      case 'alone':
        alone.push(a.p);
        break;
      case 'onlyOn':
        onlyOn.push({ p: a.p, kind: a.kind });
        unary.push(a);
        break;
      case 'roomCount':
        counts.push({ room: a.room, k: a.k });
        break;
      case 'victim':
        hasVictimRule = true;
        break;
      default:
        unary.push(a);
    }
  }
  return { ...b, N, victim, atoms, unary, binary, alone, onlyOn, counts, hasVictimRule };
}

export function isUnary(a: Atom): boolean {
  return !('q' in a) && a.t !== 'alone' && a.t !== 'roomCount' && a.t !== 'victim';
}

/** Does a single-person atom hold if its subject stands in `cell`? */
export function unaryHolds(b: Board, a: Atom, cell: number): boolean {
  switch (a.t) {
    case 'inRoom':
      return b.room[cell] === a.room;
    case 'notInRoom':
      return b.room[cell] !== a.room;
    case 'inTag':
      return b.roomTags[b.room[cell]].includes(a.tag);
    case 'on':
    case 'onlyOn':
      return b.kindAt[cell] === a.kind;
    case 'standing':
      return b.objAt[cell] < 0;
    case 'beside':
      return b.near[cell].has(a.kind);
    case 'notBeside':
      return !b.near[cell].has(a.kind);
    case 'window':
      return b.window[cell] === 1;
    case 'corner':
      return b.corner[cell] === 1;
    case 'edge':
      return b.edge[cell] === 1;
    default:
      return true;
  }
}

export function binaryHolds(b: Board, a: Atom, cp: number, cq: number): boolean {
  const C = b.C;
  const rp = (cp / C) | 0,
    rq = (cq / C) | 0,
    xp = cp % C,
    xq = cq % C;
  switch (a.t) {
    case 'dir':
      return a.dir === 'N' ? rp < rq : a.dir === 'S' ? rp > rq : a.dir === 'E' ? xp > xq : xp < xq;
    case 'rowGap':
      return rq - rp === a.k;
    case 'sameRoom':
      return b.room[cp] === b.room[cq];
    case 'diffRoom':
      return b.room[cp] !== b.room[cq];
    case 'diag':
      return Math.abs(rp - rq) === 1 && Math.abs(xp - xq) === 1;
    default:
      return true;
  }
}

/** Full verification of a complete assignment against every rule and clue. */
export function verify(m: Model, assign: ArrayLike<number>): boolean {
  const rows = new Set<number>(),
    cols = new Set<number>();
  for (let p = 0; p < m.N; p++) {
    const c = assign[p];
    if (c < 0 || !m.free[c]) return false;
    const r = (c / m.C) | 0,
      x = c % m.C;
    if (rows.has(r) || cols.has(x)) return false;
    rows.add(r);
    cols.add(x);
  }
  const cnt = new Array(m.roomCells.length).fill(0);
  for (let p = 0; p < m.N; p++) cnt[m.room[assign[p]]]++;
  for (const a of m.unary) if (!unaryHolds(m, a, assign[(a as { p: number }).p])) return false;
  for (const o of m.onlyOn)
    for (let q = 0; q < m.N; q++) if (q !== o.p && m.kindAt[assign[q]] === o.kind) return false;
  for (const a of m.binary) if (!binaryHolds(m, a, assign[a.p], assign[a.q])) return false;
  for (const p of m.alone) if (cnt[m.room[assign[p]]] !== 1) return false;
  for (const c of m.counts) if (cnt[c.room] !== c.k) return false;
  if (m.hasVictimRule && cnt[m.room[assign[m.victim]]] !== 2) return false;
  return true;
}

export function rc(C: number, cell: number): [number, number] {
  return [(cell / C) | 0, cell % C];
}

export function cellName(C: number, cell: number): string {
  return `R${((cell / C) | 0) + 1} C${(cell % C) + 1}`;
}
