import { describe, expect, it } from 'vitest';
import { defaultProfile, rankOf, recordSolve, xpFor, liveStreak, dayKey } from '../src/state/progress';
import { reviewBoard, atomStatus } from '../src/state/check';
import { generate } from '../src/engine/generator';
import { buildModel } from '../src/engine/model';

describe('progression', () => {
  it('ranks rise with XP', () => {
    expect(rankOf(0).name).toBe('Rookie');
    expect(rankOf(400).name).toBe('Investigator');
    expect(rankOf(1200).name).toBe('Detective');
    expect(rankOf(2800).name).toBe('Inspector');
    expect(rankOf(5500).name).toBe('Chief Inspector');
    expect(rankOf(99999).name).toBe('Master Detective');
  });

  it('hints and mistakes reduce XP but never below 10', () => {
    const clean = xpFor('hard', 0, 0, false).total;
    expect(xpFor('hard', 3, 0, false).total).toBeLessThan(clean);
    expect(xpFor('hard', 0, 2, false).total).toBeLessThan(clean);
    expect(xpFor('beginner', 50, 50, false).total).toBeGreaterThanOrEqual(10);
    expect(xpFor('hard', 0, 0, true).total).toBeGreaterThan(clean);
  });

  it('records solves, streaks and achievements', () => {
    const p = defaultProfile();
    const base = { code: 'E1-ABC', title: 'T', theme: 'castle', difficulty: 'easy' as const, ms: 100000, hints: 0, mistakes: 0, daily: null, murderer: 'A', victim: 'B' };
    const d1 = new Date(2026, 0, 10, 12),
      d2 = new Date(2026, 0, 11, 12),
      d3 = new Date(2026, 0, 12, 12);
    const r1 = recordSolve(p, base, d1);
    expect(r1.unlocked.map((a) => a.id)).toContain('first');
    expect(r1.unlocked.map((a) => a.id)).toContain('quick');
    recordSolve(p, { ...base, theme: 'casino' }, d2);
    const r3 = recordSolve(p, { ...base, theme: 'space', daily: dayKey(d3) }, d3);
    expect(p.streak.current).toBe(3);
    expect(r3.unlocked.map((a) => a.id)).toEqual(expect.arrayContaining(['streak3', 'daily']));
    expect(liveStreak(p.streak, dayKey(d3))).toBe(3);
    expect(liveStreak(p.streak, dayKey(new Date(2026, 0, 20)))).toBe(0);
    expect(p.history.length).toBe(3);
    expect(p.stats.easy.solved).toBe(3);
  });
});

describe('accusation review of the player board', () => {
  it('reports clashes and broken cards without using the solution', () => {
    const pz = generate({ difficulty: 'easy', theme: 'western', seed: 12 });
    const m = buildModel(pz);
    const clean = reviewBoard(m, pz, pz.solution);
    expect(clean.unplaced).toEqual([]);
    expect(clean.clashes).toEqual([]);
    expect(clean.brokenCards).toEqual([]);
    expect(clean.brokenNotes).toEqual([]);
    const pl = pz.solution.slice();
    [pl[0], pl[1]] = [pl[1], pl[0]];
    const bad = reviewBoard(m, pz, pl);
    // swapping two people keeps rows/cols distinct; clues usually break
    expect(bad.unplaced).toEqual([]);
    const allOk = pz.cards.every((c) => c.atoms.every((a) => atomStatus(m, pz, a, pl) !== 'broken'));
    expect(allOk && bad.brokenNotes.length === 0).toBe(false);
  });
});
