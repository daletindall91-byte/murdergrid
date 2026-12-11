import { KINDS } from './catalog';
import { atomSentence, predicate, segText, tagPhrase } from './clues';
import { binaryHolds, cellName, unaryHolds, type Model } from './model';
import type { Atom, Puzzle } from './types';
import { PERF } from './solver';

/**
 * Human-style logical deducer. It applies techniques in strict order of
 * difficulty and records every deduction as a Step with a plain-English
 * explanation. It is used for difficulty grading, hints and the case summary.
 *
 * Levels: 1 direct clue / singles, 2 hidden singles & pointing,
 * 3 relational reasoning between unplaced characters, 4 locked sets,
 * 5 hypothesis (assume and find a contradiction).
 */
export interface Step {
  level: number;
  tech: string;
  focus: number[];
  clues: number[];
  elims: [number, number][];
  place?: [number, number];
  text: string;
}

export type Ctx = Pick<Puzzle, 'people' | 'rooms' | 'theme'>;

interface Why {
  clue: boolean;
  text: string;
}

export const LEVEL_NAMES = ['', 'Direct evidence', 'Elimination', 'Cross-referencing', 'Locked sets', 'Hypothesis testing'];

export class DState {
  cand: Uint8Array[];
  cnt: Int32Array;
  placed: Int32Array;
  applied: Uint8Array;
  why: (Why | undefined)[][];
  explain: boolean;
  constructor(
    public m: Model,
    public ctx: Ctx | null,
    explain: boolean,
  ) {
    this.explain = explain && !!ctx;
    this.cand = [];
    this.cnt = new Int32Array(m.N);
    this.placed = new Int32Array(m.N).fill(-1);
    this.applied = new Uint8Array(m.unary.length + m.onlyOn.length);
    this.why = [];
    for (let p = 0; p < m.N; p++) {
      const a = new Uint8Array(m.cellCount);
      let n = 0;
      for (let c = 0; c < m.cellCount; c++)
        if (m.free[c]) {
          a[c] = 1;
          n++;
        }
      this.cand.push(a);
      this.cnt[p] = n;
      this.why.push(this.explain ? new Array(m.cellCount) : []);
    }
  }
  /** Continue from another state's knowledge under a (stronger) model. */
  static resume(m: Model, from: DState): DState {
    const s = new DState(m, from.ctx, false);
    for (let p = 0; p < m.N; p++) {
      s.cand[p].set(from.cand[p]);
      s.cnt[p] = from.cnt[p];
      s.placed[p] = from.placed[p];
    }
    return s;
  }
  clone(explain = false): DState {
    const s = Object.create(DState.prototype) as DState;
    s.m = this.m;
    s.ctx = this.ctx;
    s.explain = explain;
    s.cand = this.cand.map((a) => a.slice());
    s.cnt = this.cnt.slice();
    s.placed = this.placed.slice();
    s.applied = this.applied.slice();
    s.why = explain ? this.why.map((w) => w.slice()) : this.cand.map(() => []);
    return s;
  }
  name(p: number): string {
    return this.ctx ? this.ctx.people[p].name : `#${p}`;
  }
  cn(c: number): string {
    return cellName(this.m.C, c);
  }
  room(c: number): string {
    return this.ctx ? this.ctx.rooms[this.m.room[c]].name : `room ${this.m.room[c]}`;
  }
  roomById(r: number): string {
    return this.ctx ? this.ctx.rooms[r].name : `room ${r}`;
  }
  elim(p: number, c: number, out: [number, number][], why?: Why): void {
    if (!this.cand[p][c]) return;
    this.cand[p][c] = 0;
    this.cnt[p]--;
    out.push([p, c]);
    if (this.explain && why) this.why[p][c] = why;
  }
  cellsOf(p: number): number[] {
    const out: number[] = [];
    const a = this.cand[p];
    for (let c = 0; c < a.length; c++) if (a[c]) out.push(c);
    return out;
  }
  unplaced(): number[] {
    const out: number[] = [];
    for (let p = 0; p < this.m.N; p++) if (this.placed[p] < 0) out.push(p);
    return out;
  }
  solved(): boolean {
    for (let p = 0; p < this.m.N; p++) if (this.placed[p] < 0) return false;
    return true;
  }

  /** Place p at c and apply every immediate consequence of the rules. */
  place(p: number, c: number, out: [number, number][]): void {
    const m = this.m,
      C = m.C;
    const r = (c / C) | 0,
      x = c % C,
      rm = m.room[c];
    this.placed[p] = c;
    for (let o = 0; o < m.cellCount; o++) if (o !== c) this.elim(p, o, out, { clue: false, text: `${this.name(p)} is at ${this.cn(c)}` });
    const ex = this.explain;
    const rowWhy = ex ? { clue: false, text: `row ${r + 1} is taken by ${this.name(p)}` } : undefined;
    const colWhy = ex ? { clue: false, text: `column ${x + 1} is taken by ${this.name(p)}` } : undefined;
    const isAlone = m.alone.includes(p);
    for (let q = 0; q < m.N; q++) {
      if (q === p || this.placed[q] >= 0) continue;
      for (let cc = 0; cc < C; cc++) this.elim(q, r * C + cc, out, rowWhy);
      for (let rr = 0; rr < m.R; rr++) this.elim(q, rr * C + x, out, colWhy);
      if (isAlone) for (const o of m.roomCells[rm]) this.elim(q, o, out, ex ? { clue: false, text: `${this.name(p)} was alone in the ${this.room(c)}` } : undefined);
      if (m.alone.includes(q)) for (const o of m.roomCells[rm]) this.elim(q, o, out, ex ? { clue: false, text: `${this.name(q)} was alone, but ${this.name(p)} is in the ${this.room(c)}` } : undefined);
    }
    this.roomFullCheck(rm, out);
  }

  placedIn(rm: number, exceptVictim = false): number {
    let n = 0;
    for (let q = 0; q < this.m.N; q++) {
      if (this.placed[q] < 0) continue;
      if (exceptVictim && q === this.m.victim) continue;
      if (this.m.room[this.placed[q]] === rm) n++;
    }
    return n;
  }

  roomFullCheck(rm: number, out: [number, number][]): void {
    const m = this.m;
    for (const ct of m.counts) {
      if (ct.room !== rm) continue;
      if (this.placedIn(rm) >= ct.k)
        for (let q = 0; q < m.N; q++)
          if (this.placed[q] < 0) for (const o of m.roomCells[rm]) this.elim(q, o, out, this.explain ? { clue: false, text: `the ${this.roomById(rm)} already holds ${ct.k}` } : undefined);
    }
    if (m.hasVictimRule) {
      const v = m.victim;
      if (this.placed[v] >= 0 && m.room[this.placed[v]] === rm && this.placedIn(rm) >= 2)
        for (let q = 0; q < m.N; q++)
          if (this.placed[q] < 0)
            for (const o of m.roomCells[rm])
              this.elim(q, o, out, this.explain ? { clue: false, text: `the victim was alone with one person in the ${this.roomById(rm)}` } : undefined);
    }
  }

  contradiction(): string | null {
    const m = this.m;
    for (let p = 0; p < m.N; p++) if (this.placed[p] < 0 && this.cnt[p] === 0) return `${this.name(p)} would have nowhere to go`;
    if (m.R === m.N)
      for (let r = 0; r < m.R; r++) {
        let any = false;
        for (let p = 0; p < m.N && !any; p++) for (let x = 0; x < m.C; x++) if (this.cand[p][r * m.C + x]) { any = true; break; }
        if (!any) return `nobody could fill row ${r + 1}`;
      }
    if (m.C === m.N)
      for (let x = 0; x < m.C; x++) {
        let any = false;
        for (let p = 0; p < m.N && !any; p++) for (let r = 0; r < m.R; r++) if (this.cand[p][r * m.C + x]) { any = true; break; }
        if (!any) return `nobody could fill column ${x + 1}`;
      }
    for (const ct of m.counts) {
      const inR = this.placedIn(ct.room);
      if (inR > ct.k) return `too many people would be in the ${this.roomById(ct.room)}`;
      let possible = inR;
      for (let q = 0; q < m.N; q++) if (this.placed[q] < 0 && m.roomCells[ct.room].some((o) => this.cand[q][o])) possible++;
      if (possible < ct.k) return `not enough people could be in the ${this.roomById(ct.room)}`;
    }
    if (m.hasVictimRule && this.placed[m.victim] >= 0) {
      const rm = m.room[this.placed[m.victim]];
      const others = this.placedIn(rm, true);
      if (others > 1) return `the victim would not be alone with just one person`;
      if (others === 0) {
        let any = false;
        for (let q = 0; q < m.N && !any; q++) if (q !== m.victim && this.placed[q] < 0 && m.roomCells[rm].some((o) => this.cand[q][o])) any = true;
        if (!any) return `nobody could be with the victim in the ${this.roomById(rm)}`;
      }
    }
    for (const p of m.alone) {
      if (this.placed[p] < 0) continue;
      const rm = m.room[this.placed[p]];
      if (this.placedIn(rm) > 1) return `${this.name(p)} would not be alone`;
    }
    for (const a of m.binary) {
      if (this.placed[a.p] >= 0 && this.placed[a.q] >= 0 && !binaryHolds(m, a, this.placed[a.p], this.placed[a.q])) return `${this.name(a.p)}'s clue would be broken`;
    }
    return null;
  }
}

// ---------------------------------------------------------------------------
// Helpers for explanations
// ---------------------------------------------------------------------------

function listCells(st: DState, cells: number[], max = 5): string {
  const names = cells.slice(0, max).map((c) => st.cn(c));
  if (cells.length > max) names.push(`${cells.length - max} more`);
  if (names.length <= 1) return names.join('');
  return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
}

function listNames(st: DState, ps: number[]): string {
  const n = ps.map((p) => st.name(p));
  if (n.length <= 1) return n.join('');
  return n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1];
}

function sentence(st: DState, a: Atom): string {
  return st.ctx ? atomSentence(st.ctx, a) : a.t;
}

export function explainPlacement(st: DState, p: number, c: number, lead: string): string {
  if (!st.explain) return '';
  const reasons = new Map<string, number[]>();
  for (let o = 0; o < st.m.cellCount; o++) {
    const w = st.why[p][o];
    if (!w || w.clue || o === c) continue;
    if (!reasons.has(w.text)) reasons.set(w.text, []);
    reasons.get(w.text)!.push(o);
  }
  const parts: string[] = [];
  for (const [t, cells] of reasons) {
    if (parts.length >= 4) {
      parts.push('other squares are ruled out the same way');
      break;
    }
    parts.push(`${listCells(st, cells, 3)} ${cells.length > 1 ? 'are' : 'is'} out because ${t}`);
  }
  if (!parts.length) return `${lead}${lead ? ' ' : ''}Only one square fits everything ${st.name(p)}'s own evidence says: ${st.cn(c)}, so ${st.name(p)} must be there.`.trim();
  const body = ` Of the squares ${st.name(p)}'s clues allow, ${parts.join('; ')}.`;
  return `${lead}${body} That leaves only ${st.cn(c)}, so ${st.name(p)} must be there.`;
}

// ---------------------------------------------------------------------------
// Techniques. Each returns a Step (already applied to the state) or null.
// ---------------------------------------------------------------------------

type Tech = (st: DState) => Step | null;

const clueStep: Tech = (st) => {
  const m = st.m;
  for (let i = 0; i < m.unary.length; i++) {
    if (st.applied[i]) continue;
    st.applied[i] = 1;
    const a = m.unary[i] as Atom & { p: number };
    const p = a.p;
    if (st.placed[p] >= 0) continue;
    const elims: [number, number][] = [];
    for (let c = 0; c < m.cellCount; c++) if (st.cand[p][c] && !unaryHolds(m, a, c)) st.elim(p, c, elims, { clue: true, text: 'clue' });
    if (!elims.length) continue;
    let text = '';
    if (st.explain) {
      const left = st.cellsOf(p);
      text = `${sentence(st, a)}. ${left.length === 0 ? 'No square fits.' : left.length <= 4 ? `Only ${listCells(st, left)} ${left.length === 1 ? 'fits' : 'fit'}.` : `That leaves ${left.length} possible squares.`}`;
    }
    return { level: 1, tech: 'clue', focus: [p], clues: [p], elims, text };
  }
  for (let j = 0; j < m.onlyOn.length; j++) {
    const idx = m.unary.length + j;
    if (st.applied[idx]) continue;
    st.applied[idx] = 1;
    const o = m.onlyOn[j];
    const elims: [number, number][] = [];
    for (let q = 0; q < m.N; q++) {
      if (q === o.p || st.placed[q] >= 0) continue;
      for (let c = 0; c < m.cellCount; c++) if (st.cand[q][c] && m.kindAt[c] === o.kind) st.elim(q, c, elims, { clue: false, text: `${st.name(o.p)} was the only one ${KINDS[o.kind].verb} ${KINDS[o.kind].article} ${KINDS[o.kind].name}` });
    }
    if (!elims.length) continue;
    const k = KINDS[o.kind];
    return {
      level: 1,
      tech: 'onlyOn',
      focus: [o.p],
      clues: [o.p],
      elims,
      text: st.explain ? `${st.name(o.p)} was the only person ${k.verb} ${k.article} ${k.name}, so nobody else can be on any ${k.name} square.` : '',
    };
  }
  return null;
};

const nakedSingle: Tech = (st) => {
  for (let p = 0; p < st.m.N; p++) {
    if (st.placed[p] >= 0 || st.cnt[p] !== 1) continue;
    const c = st.cellsOf(p)[0];
    const text = explainPlacement(st, p, c, '');
    const elims: [number, number][] = [];
    st.place(p, c, elims);
    return { level: 1, tech: 'single', focus: [p], clues: [p], elims, place: [p, c], text: text.trim() };
  }
  return null;
};

function binText(st: DState, a: Atom & { p: number; q: number }, target: number, cells: number[]): string {
  if (!st.explain) return '';
  const other = target === a.p ? a.q : a.p;
  return `${sentence(st, a)}. ${st.name(other)} ${st.placed[other] >= 0 ? `is at ${st.cn(st.placed[other])}` : 'can only be in certain squares'}, so ${st.name(target)} cannot be at ${listCells(st, cells, 4)}.`;
}

const relPlaced: Tech = (st) => {
  const m = st.m;
  for (const a of m.binary) {
    for (const side of [0, 1]) {
      const target = side === 0 ? a.p : a.q;
      const other = side === 0 ? a.q : a.p;
      if (st.placed[target] >= 0 || st.placed[other] < 0) continue;
      const oc = st.placed[other];
      const elims: [number, number][] = [];
      for (let c = 0; c < m.cellCount; c++) {
        if (!st.cand[target][c]) continue;
        const ok = side === 0 ? binaryHolds(m, a, c, oc) : binaryHolds(m, a, oc, c);
        if (!ok) st.elim(target, c, elims, { clue: false, text: `of the clue linking ${st.name(a.p)} and ${st.name(a.q)}` });
      }
      if (elims.length) return { level: 1, tech: 'relation', focus: [target], clues: [a.p], elims, text: binText(st, a, target, elims.map((e) => e[1])) };
    }
  }
  return null;
};

const victimFinal: Tech = (st) => {
  const m = st.m;
  if (!m.hasVictimRule || st.placed[m.victim] >= 0) return null;
  for (let q = 0; q < m.N; q++) if (q !== m.victim && st.placed[q] < 0) return null;
  const v = m.victim;
  const elims: [number, number][] = [];
  for (let c = 0; c < m.cellCount; c++) {
    if (!st.cand[v][c]) continue;
    if (st.placedIn(m.room[c], true) !== 1) st.elim(v, c, elims, { clue: false, text: `the victim must share an area with exactly one other person` });
  }
  if (!elims.length) return null;
  return {
    level: 1,
    tech: 'victim',
    focus: [v],
    clues: [v],
    elims,
    text: st.explain ? `Everyone but ${st.name(v)} is placed. The victim was alone with the murderer, so ${st.name(v)} must be in an area that holds exactly one other person, and that rules out ${listCells(st, elims.map((e) => e[1]), 4)}.` : '',
  };
};

const hiddenSingle: Tech = (st) => {
  const m = st.m;
  const C = m.C;
  if (m.R === m.N) {
    for (let r = 0; r < m.R; r++) {
      let who = -1,
        n = 0,
        filled = false;
      for (let p = 0; p < m.N; p++) {
        if (st.placed[p] >= 0) {
          if (((st.placed[p] / C) | 0) === r) filled = true;
          continue;
        }
        for (let x = 0; x < C; x++)
          if (st.cand[p][r * C + x]) {
            who = p;
            n++;
            break;
          }
      }
      if (filled || n !== 1) continue;
      const elims: [number, number][] = [];
      for (let c = 0; c < m.cellCount; c++) if (st.cand[who][c] && ((c / C) | 0) !== r) st.elim(who, c, elims, { clue: false, text: `${st.name(who)} is the only one who can fill row ${r + 1}` });
      if (elims.length) return { level: 2, tech: 'hiddenRow', focus: [who], clues: [], elims, text: st.explain ? `Every row holds exactly one person. Nobody but ${st.name(who)} can still be in row ${r + 1}, so ${st.name(who)} must be in row ${r + 1}.` : '' };
    }
  }
  if (m.C === m.N) {
    for (let x = 0; x < C; x++) {
      let who = -1,
        n = 0,
        filled = false;
      for (let p = 0; p < m.N; p++) {
        if (st.placed[p] >= 0) {
          if (st.placed[p] % C === x) filled = true;
          continue;
        }
        for (let r = 0; r < m.R; r++)
          if (st.cand[p][r * C + x]) {
            who = p;
            n++;
            break;
          }
      }
      if (filled || n !== 1) continue;
      const elims: [number, number][] = [];
      for (let c = 0; c < m.cellCount; c++) if (st.cand[who][c] && c % C !== x) st.elim(who, c, elims, { clue: false, text: `${st.name(who)} is the only one who can fill column ${x + 1}` });
      if (elims.length) return { level: 2, tech: 'hiddenCol', focus: [who], clues: [], elims, text: st.explain ? `Every column holds exactly one person. Nobody but ${st.name(who)} can still be in column ${x + 1}, so ${st.name(who)} must be in column ${x + 1}.` : '' };
    }
  }
  return null;
};

const pointing: Tech = (st) => {
  const m = st.m,
    C = m.C;
  for (const p of st.unplaced()) {
    const cells = st.cellsOf(p);
    if (cells.length < 2) continue;
    const r0 = (cells[0] / C) | 0,
      x0 = cells[0] % C;
    const sameRow = cells.every((c) => ((c / C) | 0) === r0);
    const sameCol = cells.every((c) => c % C === x0);
    for (const kind of ['row', 'col'] as const) {
      if (kind === 'row' && !sameRow) continue;
      if (kind === 'col' && !sameCol) continue;
      const elims: [number, number][] = [];
      for (const q of st.unplaced()) {
        if (q === p) continue;
        for (let i = 0; i < (kind === 'row' ? C : m.R); i++) {
          const c = kind === 'row' ? r0 * C + i : i * C + x0;
          st.elim(q, c, elims, { clue: false, text: `${st.name(p)} must be in ${kind === 'row' ? 'row ' + (r0 + 1) : 'column ' + (x0 + 1)}` });
        }
      }
      if (elims.length) {
        const lbl = kind === 'row' ? `row ${r0 + 1}` : `column ${x0 + 1}`;
        return { level: 2, tech: 'pointing', focus: [p], clues: [], elims, text: st.explain ? `All of ${st.name(p)}'s possible squares are in ${lbl}, so nobody else can be in ${lbl}.` : '' };
      }
    }
    if (m.alone.includes(p)) {
      const rm = m.room[cells[0]];
      if (cells.every((c) => m.room[c] === rm)) {
        const elims: [number, number][] = [];
        for (const q of st.unplaced()) if (q !== p) for (const o of m.roomCells[rm]) st.elim(q, o, elims, { clue: false, text: `${st.name(p)} must be alone in the ${st.roomById(rm)}` });
        if (elims.length) return { level: 2, tech: 'alonePoint', focus: [p], clues: [p], elims, text: st.explain ? `${st.name(p)} must be in the ${st.roomById(rm)} and was alone there, so nobody else was in the ${st.roomById(rm)}.` : '' };
      }
    }
  }
  return null;
};

const relBounds: Tech = (st) => {
  const m = st.m,
    C = m.C;
  for (const a of m.binary) {
    if (st.placed[a.p] >= 0 || st.placed[a.q] >= 0) continue;
    for (const side of [0, 1]) {
      const target = side === 0 ? a.p : a.q;
      const other = side === 0 ? a.q : a.p;
      const oCells = st.cellsOf(other);
      const elims: [number, number][] = [];
      for (const c of st.cellsOf(target)) {
        const r = (c / C) | 0,
          x = c % C;
        let sup = false;
        for (const o of oCells) {
          if (((o / C) | 0) === r || o % C === x) continue;
          if (side === 0 ? binaryHolds(m, a, c, o) : binaryHolds(m, a, o, c)) {
            sup = true;
            break;
          }
        }
        if (!sup) st.elim(target, c, elims, { clue: false, text: `no square for ${st.name(other)} would then fit the clue linking ${st.name(a.p)} and ${st.name(a.q)}` });
      }
      if (elims.length)
        return {
          level: 3,
          tech: 'relBounds',
          focus: [target],
          clues: [a.p],
          elims,
          text: st.explain ? `${sentence(st, a)}. Comparing their possible squares, ${st.name(target)} cannot be at ${listCells(st, elims.map((e) => e[1]), 4)}: no square left for ${st.name(other)} would fit with it.` : '',
        };
    }
  }
  return null;
};

const roomLogic: Tech = (st) => {
  const m = st.m;
  // alone: another person is forced into a room => alone person can't be there
  for (const p of m.alone) {
    if (st.placed[p] >= 0) continue;
    for (const q of st.unplaced()) {
      if (q === p) continue;
      const cells = st.cellsOf(q);
      if (!cells.length) continue;
      const rm = m.room[cells[0]];
      if (!cells.every((c) => m.room[c] === rm)) continue;
      const elims: [number, number][] = [];
      for (const o of m.roomCells[rm]) st.elim(p, o, elims, { clue: false, text: `${st.name(q)} must be in the ${st.roomById(rm)} and ${st.name(p)} was alone` });
      if (elims.length) return { level: 3, tech: 'aloneBounds', focus: [p], clues: [p], elims, text: st.explain ? `${st.name(q)} can only be in the ${st.roomById(rm)}, and ${st.name(p)} was alone in ${st.ctx ? (st.ctx.people[p].pronoun === 'he' ? 'his' : st.ctx.people[p].pronoun === 'she' ? 'her' : 'their') : 'their'} area, so ${st.name(p)} was not in the ${st.roomById(rm)}.` : '' };
    }
  }
  // room counts: if the people who can be in a room are exactly the number required, they must be there
  for (const ct of m.counts) {
    const inR = st.placedIn(ct.room);
    const can: number[] = [];
    for (const q of st.unplaced()) if (m.roomCells[ct.room].some((o) => st.cand[q][o])) can.push(q);
    if (inR < ct.k && inR + can.length === ct.k) {
      const elims: [number, number][] = [];
      for (const q of can) for (let c = 0; c < m.cellCount; c++) if (st.cand[q][c] && m.room[c] !== ct.room) st.elim(q, c, elims, { clue: false, text: `${st.name(q)} is needed in the ${st.roomById(ct.room)}` });
      if (elims.length) return { level: 3, tech: 'countFill', focus: can, clues: [], elims, text: st.explain ? `Exactly ${ct.k} ${ct.k === 1 ? 'person was' : 'people were'} in the ${st.roomById(ct.room)}, and only ${listNames(st, can)} can still get there, so they must all be in it.` : '' };
    }
  }
  // victim: rooms that cannot host exactly one other person
  if (m.hasVictimRule && st.placed[m.victim] < 0) {
    const v = m.victim;
    const elims: [number, number][] = [];
    const reasonOf = new Map<number, string>();
    for (const c of st.cellsOf(v)) {
      const rm = m.room[c];
      const inR = st.placedIn(rm, true);
      let why = '';
      if (inR >= 2) why = `the ${st.roomById(rm)} already holds two people`;
      else if (inR === 0) {
        let any = false;
        for (const q of st.unplaced()) if (q !== v && m.roomCells[rm].some((o) => o !== c && st.cand[q][o] && ((o / m.C) | 0) !== ((c / m.C) | 0) && o % m.C !== c % m.C)) { any = true; break; }
        if (!any) why = `nobody else could be with the victim in the ${st.roomById(rm)}`;
      }
      if (why) {
        st.elim(v, c, elims, { clue: false, text: why });
        reasonOf.set(c, why);
      }
    }
    if (elims.length) {
      const first = reasonOf.get(elims[0][1])!;
      return { level: 3, tech: 'victimMid', focus: [v], clues: [v], elims, text: st.explain ? `The victim was alone with exactly one other person. ${listCells(st, elims.map((e) => e[1]), 4)} ${elims.length > 1 ? 'are' : 'is'} ruled out for ${st.name(v)} (for example, ${first}).` : '' };
    }
  }
  return null;
};

function combos(n: number, k: number, cb: (idx: number[]) => boolean): void {
  const idx: number[] = [];
  const rec = (start: number): boolean => {
    if (idx.length === k) return cb(idx);
    for (let i = start; i < n; i++) {
      idx.push(i);
      if (rec(i + 1)) return true;
      idx.pop();
    }
    return false;
  };
  rec(0);
}

const lockedSets: Tech = (st) => {
  const m = st.m,
    C = m.C;
  const un = st.unplaced();
  const lineMask = (p: number, kind: 'row' | 'col') => {
    let mask = 0;
    const a = st.cand[p];
    for (let c = 0; c < a.length; c++) if (a[c]) mask |= 1 << (kind === 'row' ? (c / C) | 0 : c % C);
    return mask;
  };
  const bits = (x: number) => {
    let n = 0;
    while (x) {
      x &= x - 1;
      n++;
    }
    return n;
  };
  const lines = (mask: number) => {
    const out: number[] = [];
    for (let i = 0; i < 31; i++) if (mask & (1 << i)) out.push(i + 1);
    return out;
  };
  for (const kind of ['row', 'col'] as const) {
    const masks = un.map((p) => lineMask(p, kind));
    for (let k = 2; k <= 3; k++) {
      let found: Step | null = null;
      combos(un.length, k, (idx) => {
        let u = 0;
        for (const i of idx) u |= masks[i];
        if (bits(u) !== k) return false;
        const set = idx.map((i) => un[i]);
        const elims: [number, number][] = [];
        const lbl = (kind === 'row' ? 'rows ' : 'columns ') + lines(u).join(', ');
        for (const q of un) {
          if (set.includes(q)) continue;
          for (let c = 0; c < m.cellCount; c++) {
            if (!st.cand[q][c]) continue;
            const line = kind === 'row' ? (c / C) | 0 : c % C;
            if (u & (1 << line)) st.elim(q, c, elims, { clue: false, text: `${listNames(st, set)} must fill ${lbl}` });
          }
        }
        if (!elims.length) return false;
        found = { level: 4, tech: 'locked', focus: set, clues: [], elims, text: st.explain ? `${listNames(st, set)} can only be in ${lbl}. With ${k} people for ${k} ${kind === 'row' ? 'rows' : 'columns'}, they fill them between them, so nobody else can be in ${lbl}.` : '' };
        return true;
      });
      if (found) return found;
    }
    // dual: k lines that must be filled, only k people can reach them
    const full = kind === 'row' ? m.R === m.N : m.C === m.N;
    if (!full) continue;
    const L = kind === 'row' ? m.R : m.C;
    const openLines: number[] = [];
    for (let l = 0; l < L; l++) {
      let taken = false;
      for (let p = 0; p < m.N; p++) if (st.placed[p] >= 0 && (kind === 'row' ? (st.placed[p] / C) | 0 : st.placed[p] % C) === l) taken = true;
      if (!taken) openLines.push(l);
    }
    const who = openLines.map((l) => {
      let mask = 0;
      un.forEach((p, i) => {
        if (masks[i] & (1 << l)) mask |= 1 << i;
      });
      return mask;
    });
    for (let k = 2; k <= 3; k++) {
      let found: Step | null = null;
      combos(openLines.length, k, (idx) => {
        let u = 0;
        for (const i of idx) u |= who[i];
        if (bits(u) !== k) return false;
        const set = un.filter((_, i) => u & (1 << i));
        const ls = idx.map((i) => openLines[i]);
        const lbl = (kind === 'row' ? 'rows ' : 'columns ') + ls.map((l) => l + 1).join(', ');
        const elims: [number, number][] = [];
        for (const q of set)
          for (let c = 0; c < m.cellCount; c++) {
            if (!st.cand[q][c]) continue;
            const line = kind === 'row' ? (c / C) | 0 : c % C;
            if (!ls.includes(line)) st.elim(q, c, elims, { clue: false, text: `${listNames(st, set)} are needed to fill ${lbl}` });
          }
        if (!elims.length) return false;
        found = { level: 4, tech: 'lockedDual', focus: set, clues: [], elims, text: st.explain ? `${lbl[0].toUpperCase() + lbl.slice(1)} must each hold someone, and only ${listNames(st, set)} can reach them, so those people must be in ${lbl}.` : '' };
        return true;
      });
      if (found) return found;
    }
  }
  return null;
};

const BASIC: Tech[] = [clueStep, nakedSingle, relPlaced, victimFinal];
const LEVEL2: Tech[] = [hiddenSingle, pointing];
const LEVEL3: Tech[] = [relBounds, roomLogic];
const LEVEL4: Tech[] = [lockedSets];

function techsUpTo(level: number): Tech[] {
  const t = [...BASIC];
  if (level >= 2) t.push(...LEVEL2);
  if (level >= 3) t.push(...LEVEL3);
  if (level >= 4) t.push(...LEVEL4);
  return t;
}

/** Run cheap propagation to a fixpoint. Returns contradiction text, or null. */
function propagate(st: DState, maxLevel: number, trace?: string[]): string | null {
  const techs = techsUpTo(Math.min(maxLevel, 4));
  for (let guard = 0; guard < 400; guard++) {
    const bad = st.contradiction();
    if (bad) return bad;
    let step: Step | null = null;
    for (const t of techs) {
      step = t(st);
      if (step) break;
    }
    if (!step) return null;
    if (trace && step.place && trace.length < 3) trace.push(`${st.name(step.place[0])} would be at ${st.cn(step.place[1])}`);
  }
  return null;
}

const trial: Tech = (st) => {
  // Hypothesis testing: assume a placement, follow the simpler techniques,
  // and rule it out if that leads to a contradiction. Restricted to people
  // with only a few options, as a human solver would.
  const order = st.unplaced().sort((a, b) => st.cnt[a] - st.cnt[b]);
  let budget = 220;
  for (const p of order) {
    if (st.cnt[p] < 2 || st.cnt[p] > 6) continue;
    for (const c of st.cellsOf(p)) {
      if (budget-- <= 0) return null;
      const s2 = st.clone(false);
      s2.ctx = st.ctx;
      const tmp: [number, number][] = [];
      s2.place(p, c, tmp);
      const trace: string[] = [];
      const bad = propagate(s2, 3, st.explain ? trace : undefined);
      if (bad) {
        const elims: [number, number][] = [];
        st.elim(p, c, elims, { clue: false, text: `assuming ${st.name(p)} is there leads to a contradiction` });
        const chain = trace.length ? ` Following the clues, ${trace.join(', then ')}, and then ${bad}.` : ` Then ${bad}.`;
        return { level: 5, tech: 'trial', focus: [p], clues: [p], elims, text: st.explain ? `Suppose ${st.name(p)} were at ${st.cn(c)}.${chain} So ${st.name(p)} cannot be at ${st.cn(c)}.` : '' };
      }
    }
  }
  return null;
};

export interface DeduceResult {
  steps: Step[];
  solved: boolean;
  stuck: boolean;
  contradiction: string | null;
  state: DState;
  maxLevel: number;
  levelCounts: number[];
  score: number;
}

const WEIGHT = [0, 1, 3, 7, 14, 30];

export interface DeduceOpts {
  maxLevel?: number;
  explain?: boolean;
  ctx?: Ctx | null;
  state?: DState;
  /** stop as soon as a step places someone (used by the hint engine) */
  stopOnPlacement?: boolean;
  maxSteps?: number;
}

export function deduce(m: Model, opts: DeduceOpts = {}): DeduceResult {
  const t0 = performance.now();
  const r = deduceInner(m, opts);
  const dt = performance.now() - t0;
  PERF.dedMs += dt;
  PERF.dedN++;
  PERF.maxDedMs = Math.max(PERF.maxDedMs, dt);
  return r;
}

function deduceInner(m: Model, opts: DeduceOpts): DeduceResult {
  const maxLevel = opts.maxLevel ?? 5;
  const st = opts.state ?? new DState(m, opts.ctx ?? null, opts.explain ?? false);
  const techs = techsUpTo(maxLevel);
  if (maxLevel >= 5) techs.push(trial);
  const steps: Step[] = [];
  const levelCounts = [0, 0, 0, 0, 0, 0];
  let contradiction: string | null = null;
  const maxSteps = opts.maxSteps ?? 5000;
  while (!st.solved() && steps.length < maxSteps) {
    contradiction = st.contradiction();
    if (contradiction) break;
    let step: Step | null = null;
    for (const t of techs) {
      step = t(st);
      if (step) break;
    }
    if (!step) break;
    steps.push(step);
    levelCounts[step.level]++;
    if (opts.stopOnPlacement && step.place) break;
  }
  if (!contradiction) contradiction = st.contradiction();
  let maxL = 0,
    score = 0;
  for (const s of steps) {
    if (s.level > maxL) maxL = s.level;
    score += WEIGHT[s.level];
  }
  return { steps, solved: st.solved() && !contradiction, stuck: !st.solved(), contradiction, state: st, maxLevel: maxL, levelCounts, score };
}

/** Utility for explanations elsewhere. */
export function describeAtom(ctx: Ctx, a: Atom): string {
  if (a.t === 'inTag') return tagPhrase(ctx.theme, a.tag);
  const who = ctx.people[(a as { p: number }).p];
  return segText(predicate(ctx, a, who));
}
