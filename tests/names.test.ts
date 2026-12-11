import { describe, expect, it } from 'vitest';
import { generate } from '../src/engine/generator';
import { CLEARER, clearerName } from '../src/engine/names';
import { THEMES } from '../src/engine/themes';

describe('clearer names', () => {
  it('keep the first letter and never clash within a setting', () => {
    for (const t of THEMES) {
      for (const [from, to] of Object.entries(CLEARER[t.id] ?? {})) {
        expect(to[0], `${t.id} ${from}`).toBe(from[0]);
        expect(t.names.m.includes(from) || t.names.f.includes(from), `${t.id} ${from} exists`).toBe(true);
      }
      const m = t.names.m.map((n) => clearerName(t.id, n));
      const f = t.names.f.map((n) => clearerName(t.id, n));
      expect(new Set(m).size, `${t.id} men`).toBe(m.length);
      expect(new Set(f).size, `${t.id} women`).toBe(f.length);
      expect(m.filter((n) => f.includes(n)), `${t.id} shared`).toEqual([]);
    }
  });

  it('give every generated person a unique name that matches their face', () => {
    for (const t of THEMES) {
      const m = new Set(t.names.m.map((n) => clearerName(t.id, n)));
      const f = new Set(t.names.f.map((n) => clearerName(t.id, n)));
      for (let s = 0; s < 4; s++) {
        const p = generate({ difficulty: s % 2 ? 'hard' : 'easy', theme: t.id, seed: 777 + s });
        const names = p.people.map((x) => x.name);
        expect(new Set(names).size).toBe(names.length);
        for (const pr of p.people) expect((pr.look.feminine ? f : m).has(pr.name), `${t.id} ${pr.name}`).toBe(true);
      }
    }
  }, 300000);
});
