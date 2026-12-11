import { describe, expect, it } from 'vitest';
import { assistanceOf, defaultProfile, migrateProfile, recordSolve, TUTORIAL_XP, xpFor } from '../src/state/progress';

const base = { code: 'M1-ABC-2', title: 'T', theme: 'castle', difficulty: 'medium' as const, ms: 100000, hints: 0, mistakes: 0, daily: null, murderer: 'A', victim: 'B' };

describe('assistance scoring', () => {
  it('tutorial completions get a labelled fixed reward and no unaided bonuses', () => {
    const p = defaultProfile();
    const r = recordSolve(p, { ...base, difficulty: 'beginner', assist: 'tutorial' });
    expect(r.assist).toBe('tutorial');
    expect(r.xp.total).toBe(TUTORIAL_XP);
    expect(r.xp.parts.map((x) => x.label).join()).toMatch(/Tutorial/);
    expect(r.xp.parts.some((x) => /no hints|unaided|No mistakes/i.test(x.label))).toBe(false);
    expect(r.unlocked.map((a) => a.id)).toEqual(['graduate']);
    expect(p.stats.beginner.solved).toBe(0);
    expect(p.stats.beginner.noHint).toBe(0);
    expect(p.streak.current).toBe(0);
    expect(p.history[0].assist).toBe('tutorial');
  });

  it('hinted solves get no unaided bonus or unaided achievements', () => {
    const p = defaultProfile();
    const r = recordSolve(p, { ...base, hints: 2, assist: 'hinted' });
    expect(r.xp.parts.some((x) => /Unaided/.test(x.label))).toBe(false);
    expect(r.unlocked.map((a) => a.id)).not.toContain('nohint');
    expect(p.stats.medium.noHint).toBe(0);
  });

  it('mistake checking blocks unaided achievements too', () => {
    const p = defaultProfile();
    const r = recordSolve(p, { ...base, difficulty: 'hard', assist: 'checked' });
    expect(r.unlocked.map((a) => a.id)).not.toEqual(expect.arrayContaining(['nohint']));
    expect(r.unlocked.map((a) => a.id)).not.toContain('flawless');
    expect(p.stats.hard.noHint).toBe(0);
  });

  it('unaided solves keep the bonus and achievements', () => {
    const p = defaultProfile();
    const r = recordSolve(p, { ...base, difficulty: 'hard', assist: 'unassisted' });
    expect(r.xp.parts.some((x) => /Unaided/.test(x.label))).toBe(true);
    expect(r.unlocked.map((a) => a.id)).toEqual(expect.arrayContaining(['nohint', 'flawless']));
    expect(p.stats.hard.noHint).toBe(1);
    expect(xpFor('hard', 0, 0, false, 'unassisted').total).toBeGreaterThan(xpFor('hard', 0, 0, false, 'checked').total);
  });

  it('migrates an old saved profile without losing progress', () => {
    const old = {
      xp: 1234,
      started: 9,
      achievements: { first: '2026-01-01T00:00:00Z' },
      history: [
        { ...base, code: 'E1-X', xp: 120, date: '2026-01-01T00:00:00Z', hints: 0 },
        { ...base, code: 'E1-Y', xp: 80, date: '2026-01-02T00:00:00Z', hints: 3 },
      ],
      stats: { medium: { solved: 2, bestMs: 5, totalMs: 10, noHint: 1 } },
      streak: { current: 2, best: 4, lastDay: '2026-01-02' },
    };
    const m = migrateProfile(old as never);
    expect(m.schema).toBe(2);
    expect(m.xp).toBe(1234);
    expect(m.started).toBe(9);
    expect(m.achievements.first).toBe('2026-01-01T00:00:00Z');
    expect(m.stats.medium.solved).toBe(2);
    expect(m.stats.expert.solved).toBe(0);
    expect(m.streak.best).toBe(4);
    expect(m.history.map((h) => h.assist)).toEqual(['unassisted', 'hinted']);
    expect(m.history[1].xp).toBe(80);
    expect(assistanceOf({ hints: 0 })).toBe('unassisted');
  });
});
