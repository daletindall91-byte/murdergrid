import { describe, expect, it } from 'vitest';
import { decodeCode, encodeCode, fingerprintOf, generate } from '../src/engine/generator';
import { buildModel, verify, unaryHolds } from '../src/engine/model';
import { solve } from '../src/engine/solver';
import { deduce } from '../src/engine/deducer';
import { computeHint } from '../src/engine/hints';
import { KINDS } from '../src/engine/catalog';
import { THEMES } from '../src/engine/themes';
import { DIFFICULTIES, type Difficulty } from '../src/engine/types';
import { connected } from '../src/engine/layout';

const SAMPLES: [Difficulty, number][] = [
  ['beginner', 12],
  ['easy', 10],
  ['medium', 6],
  ['hard', 3],
];

describe('generator', () => {
  it('has 15 themes', () => {
    expect(THEMES.length).toBeGreaterThanOrEqual(15);
  });

  for (const [d, n] of SAMPLES) {
    it(`${d}: every puzzle has exactly one solution equal to the hidden one`, () => {
      for (let i = 0; i < n; i++) {
        const theme = THEMES[(i * 7) % THEMES.length].id;
        const p = generate({ difficulty: d, theme, seed: 1000 + i });
        const m = buildModel(p);
        expect(verify(m, p.solution)).toBe(true);
        const r = solve(m, 2);
        expect(r.count).toBe(1);
        expect(r.aborted).toBe(false);
        expect(r.solutions[0]).toEqual(p.solution);
      }
    });
  }

  it('is deterministic for a seed and round-trips its case code', () => {
    const a = generate({ difficulty: 'easy', theme: 'casino', seed: 424242 });
    const b = generate({ difficulty: 'easy', theme: 'casino', seed: 424242 });
    expect(fingerprintOf(a)).toBe(fingerprintOf(b));
    expect(a.code).toBe(encodeCode('easy', 'casino', 424242, 2));
    expect(a.code.endsWith('-2')).toBe(true);
    expect(decodeCode(a.code)).toEqual({ difficulty: 'easy', theme: 'casino', seed: 424242, rules: 2 });
    expect(decodeCode(encodeCode('easy', 'casino', 424242))).toEqual({ difficulty: 'easy', theme: 'casino', seed: 424242, rules: 1 });
    expect(decodeCode('B3-ABC-7')).toBeNull();
    expect(decodeCode('not a code')).toBeNull();
  });

  it('different seeds give different cases', () => {
    const fps = new Set<string>();
    for (let s = 0; s < 20; s++) fps.add(generate({ difficulty: 'beginner', theme: 'victorian', seed: s }).fingerprint);
    expect(fps.size).toBe(20);
  });

  it('respects the rules of the board', () => {
    for (const d of ['beginner', 'easy', 'medium'] as Difficulty[]) {
      const p = generate({ difficulty: d, theme: 'castle', seed: 77 });
      const C = p.cols;
      const rows = new Set(p.solution.map((c) => Math.floor(c / C)));
      const cols = new Set(p.solution.map((c) => c % C));
      expect(rows.size).toBe(p.people.length);
      expect(cols.size).toBe(p.people.length);
      for (const c of p.solution) {
        const o = p.cells[c].obj;
        if (o >= 0) expect(KINDS[p.objects[o].kind].occupiable).toBe(true);
      }
      // rooms are connected
      const grid = new Int16Array(p.cells.map((c) => c.room));
      for (const r of p.rooms) expect(connected(grid, p.rows, p.cols, r.id, -1)).toBe(true);
      // victim was alone with exactly the murderer
      const vRoom = p.cells[p.solution[p.victim]].room;
      const inRoom = p.solution.map((c, i) => (p.cells[c].room === vRoom ? i : -1)).filter((i) => i >= 0);
      expect(inRoom.sort()).toEqual([p.victim, p.murderer].sort());
    }
  });

  it('every clue is true of the hidden solution', () => {
    const p = generate({ difficulty: 'medium', theme: 'hotel', seed: 9 });
    const m = buildModel(p);
    for (const a of m.unary) expect(unaryHolds(m, a, p.solution[(a as { p: number }).p])).toBe(true);
  });

  it('beginner and easy cases are solvable without hypothesis testing', () => {
    for (const d of ['beginner', 'easy'] as Difficulty[])
      for (let i = 0; i < 6; i++) {
        const p = generate({ difficulty: d, theme: THEMES[i].id, seed: 500 + i });
        const res = deduce(buildModel(p), { maxLevel: d === 'beginner' ? 1 : 2 });
        expect(res.solved).toBe(true);
      }
  });
});

describe('hints', () => {
  it('hint-driven play reaches the unique solution, every hint agreeing with the solver', () => {
    for (const d of DIFFICULTIES.slice(0, 3)) {
      const p = generate({ difficulty: d, theme: 'pirate', seed: 31 });
      const pl = p.people.map(() => -1);
      for (let guard = 0; guard < 40 && pl.some((c) => c < 0); guard++) {
        const h = computeHint(p, pl);
        expect(h.kind).toBe('step');
        expect(h.cell).toBe(p.solution[h.person]);
        expect(h.stage1.length).toBeGreaterThan(10);
        expect(h.stage2.length).toBeGreaterThan(10);
        pl[h.person] = h.cell;
      }
      expect(pl).toEqual(p.solution);
      expect(computeHint(p, pl).kind).toBe('done');
    }
  });

  it('detects a wrong placement and offers to remove it', () => {
    const p = generate({ difficulty: 'easy', theme: 'roman', seed: 5 });
    const pl = p.people.map(() => -1);
    const wrongCell = p.cells.findIndex((c, i) => c.obj < 0 && i !== p.solution[0]);
    pl[0] = wrongCell;
    const h = computeHint(p, pl);
    expect(h.kind).toBe('mistake');
    expect(h.action).toBe('remove');
    expect(h.person).toBe(0);
  });
});
