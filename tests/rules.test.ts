import { describe, expect, it } from 'vitest';
import { decodeCode, generate } from '../src/engine/generator';
import { buildBoard, buildModel, unaryHolds } from '../src/engine/model';
import { deduce } from '../src/engine/deducer';
import { solve } from '../src/engine/solver';
import { computeHint } from '../src/engine/hints';
import { dailyParams } from '../src/state/gen';
import fixture from './fixtures/v1-fingerprints.json';

const V1 = fixture as Record<string, string>;

describe('rule versions', () => {
  it('old case codes rebuild exactly the case they were (rules 1)', () => {
    const codes = Object.keys(V1);
    expect(codes.length).toBeGreaterThan(60);
    for (const code of codes) {
      const d = decodeCode(code)!;
      expect(d.rules).toBe(1);
      const p = generate(d);
      expect(p.code).toBe(code);
      expect(p.fingerprint).toBe(V1[code]);
    }
  }, 120000);

  it('saved cases with no rules field are read as rules 1', () => {
    const d = decodeCode(Object.keys(V1)[3])!;
    const p = generate(d);
    const legacy = { ...p } as Partial<typeof p>;
    delete legacy.rules;
    expect(buildBoard(legacy as typeof p).rules).toBe(1);
  });

  it('rules 2: "beside" never reaches through a wall, never diagonally', () => {
    let checked = 0;
    for (let s = 0; s < 30; s++) {
      const p = generate({ difficulty: (['beginner', 'easy', 'medium'] as const)[s % 3], theme: ['victorian', 'pirate', 'space', 'casino', 'roman'][s % 5], seed: 7000 + s });
      expect(p.rules).toBe(2);
      const b = buildBoard(p);
      const C = p.cols;
      for (let i = 0; i < b.cellCount; i++) {
        const r = Math.floor(i / C), c = i % C;
        const expected = new Set<string>();
        for (const [rr, cc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
          if (rr < 0 || cc < 0 || rr >= p.rows || cc >= C) continue;
          const j = rr * C + cc;
          if (p.cells[j].room !== p.cells[i].room) continue; // wall between
          const o = p.cells[j].obj;
          if (o >= 0 && o !== p.cells[i].obj) expected.add(p.objects[o].kind);
        }
        expect([...b.near[i]].sort()).toEqual([...expected].sort());
        checked++;
      }
      // every beside clue is true of the hidden solution under the same rule
      for (const card of p.cards) for (const a of card.atoms) if (a.t === 'beside' || a.t === 'notBeside') expect(unaryHolds(b, a, p.solution[a.p])).toBe(true);
    }
    expect(checked).toBeGreaterThan(1000);
  });

  it('rules 2 cases: generator, solver, deducer and hints agree', () => {
    for (let s = 0; s < 8; s++) {
      const p = generate({ difficulty: s % 2 ? 'easy' : 'medium', theme: 'hotel', seed: 900 + s });
      const m = buildModel(p);
      const r = solve(m, 2);
      expect(r.count).toBe(1);
      expect(r.solutions[0]).toEqual(p.solution);
      const d = deduce(m, { maxLevel: 5 });
      expect(d.solved).toBe(true);
      // hint placement from an empty board always agrees with the solution
      const h = computeHint(p, p.people.map(() => -1));
      if (h && h.cell !== undefined && h.person !== undefined && h.cell >= 0) expect(p.solution[h.person]).toBe(h.cell);
    }
  });

  it('daily cases switch to rules 2 only from 12 Dec 2026', () => {
    expect(dailyParams(new Date(2026, 11, 11)).rules).toBe(1);
    expect(dailyParams(new Date(2026, 11, 11)).code.endsWith('-2')).toBe(false);
    expect(dailyParams(new Date(2026, 11, 12)).rules).toBe(2);
    expect(dailyParams(new Date(2027, 0, 1)).code.endsWith('-2')).toBe(true);
  });
});
