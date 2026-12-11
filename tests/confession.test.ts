import { describe, expect, it } from 'vitest';
import { buildConfession } from '../src/engine/confession';
import { generate } from '../src/engine/generator';
import { THEMES } from '../src/engine/themes';

describe('confession', () => {
  it('reads cleanly for every theme and is stable per case', () => {
    const quotes = new Set<string>(), openings = new Set<string>(), stories = new Set<string>();
    for (const [ti, th] of THEMES.entries()) {
      for (let s = 0; s < 6; s++) {
        const p = generate({ difficulty: 'beginner', theme: th.id, seed: 500 + s + ti * 37 });
        const c = buildConfession(p);
        const mild = buildConfession(p, false);
        expect(mild.quote).toBe(c.quote);
        expect(c.paragraphs[1].length).toBeGreaterThan(mild.paragraphs[1].length);
        const all = [c.weapon, c.motive, c.quote, ...c.paragraphs].join(' ');
        expect(all).not.toMatch(/[{}]|undefined|\s\s/);
        expect(all).toContain(p.people[p.murderer].name);
        expect(buildConfession(p)).toEqual(c);
        quotes.add(c.quote);
        openings.add(c.paragraphs[0].replace(new RegExp(`${p.people[p.murderer].name}|${p.people[p.victim].name}`, 'g'), '_'));
        stories.add(c.paragraphs.slice(0, 2).join(' ').replace(new RegExp(`${p.people[p.murderer].name}|${p.people[p.victim].name}|${c.weapon}`, 'g'), '_'));
      }
    }
    // the killer's line changes from case to case
    expect(quotes.size).toBeGreaterThan(50);
    // backstories and how the night unfolded vary too (90 cases)
    expect(openings.size).toBeGreaterThan(30);
    expect(stories.size).toBeGreaterThan(80);
  });
});
