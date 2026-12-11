import { describe, expect, it } from 'vitest';
import { generate } from '../src/engine/generator';
import { computeHint, modelOf } from '../src/engine/hints';
import { cellName, unaryHolds, isUnary } from '../src/engine/model';
import type { Difficulty } from '../src/engine/types';

describe('visual hints', () => {
  it('follow the solver, circle only squares that really fit, and keep the answer for stage 3', () => {
    let steps = 0;
    for (const [d, n] of [['beginner', 6], ['easy', 5], ['medium', 4], ['hard', 2]] as [Difficulty, number][]) {
      for (let s = 0; s < n; s++) {
        const p = generate({ difficulty: d, theme: ['victorian', 'pirate', 'hotel', 'space'][s % 4], seed: 300 + s });
        const m = modelOf(p);
        const pl = p.people.map(() => -1);
        for (let guard = 0; guard < 40; guard++) {
          const h = computeHint(p, pl);
          if (h.kind !== 'step') break;
          steps++;
          expect(h.cell).toBe(p.solution[h.person]);
          expect(h.cands).toContain(h.cell);
          for (const c of h.cands) for (const a of p.cards[h.person].atoms) if (isUnary(a)) expect(unaryHolds(m, a, c)).toBe(true);
          expect(h.stage1.includes(cellName(p.cols, h.cell))).toBe(false);
          expect(h.stage2.includes(cellName(p.cols, h.cell))).toBe(false);
          expect(h.stage2.length).toBeLessThan(520);
          pl[h.person] = h.cell;
        }
        expect(computeHint(p, pl).kind).toBe('done');
      }
    }
    expect(steps).toBeGreaterThan(60);
  }, 120000);

  it('explains visible contradictions on the player board before anything else', () => {
    const p = generate({ difficulty: 'easy', theme: 'casino', seed: 42 });
    const pl = p.people.map(() => -1);
    const C = p.cols;
    // put two people in the same row
    const a = 0, b = 1;
    pl[a] = p.solution[a];
    const row = Math.floor(p.solution[a] / C);
    const free = [...Array(C).keys()].map((c) => row * C + c).find((c) => c !== pl[a] && modelOf(p).free[c])!;
    pl[b] = free;
    const h = computeHint(p, pl);
    expect(h.kind).toBe('mistake');
    expect(h.stage2).toMatch(/share a row/);
    expect(h.focusPeople.sort()).toEqual([a, b].sort());
  });
});
