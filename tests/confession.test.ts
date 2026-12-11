import { describe, expect, it } from 'vitest';
import { buildConfession } from '../src/engine/confession';
import { generate } from '../src/engine/generator';
import { THEMES } from '../src/engine/themes';

describe('confession', () => {
  it('reads cleanly for every theme and is stable per case', () => {
    const quotes = new Set<string>();
    for (const th of THEMES) {
      for (let s = 0; s < 6; s++) {
        const p = generate({ difficulty: 'beginner', theme: th.id, seed: 500 + s });
        const c = buildConfession(p);
        const mild = buildConfession(p, false);
        expect(mild.quote).toBe(c.quote);
        expect(c.paragraphs[1].length).toBeGreaterThan(mild.paragraphs[1].length);
        const all = [c.weapon, c.motive, c.quote, ...c.paragraphs].join(' ');
        expect(all).not.toMatch(/[{}]|undefined|\s\s/);
        expect(all).toContain(p.people[p.murderer].name);
        expect(buildConfession(p)).toEqual(c);
        quotes.add(c.quote);
      }
    }
    // the killer's line changes from case to case
    expect(quotes.size).toBeGreaterThan(50);
  });
});
