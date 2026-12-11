import { describe, expect, it } from 'vitest';
import { buildConfession, makeFill, motivesFor } from '../src/engine/confession';
import { generate } from '../src/engine/generator';
import { AFTERMATH, APPROACHES, ATMOSPHERE, HERRINGS, MOTIVES, SLIPS, WITNESS } from '../src/engine/stories';
import { THEMES } from '../src/engine/themes';
import type { Puzzle } from '../src/engine/types';

type Person = Puzzle['people'][number];
const person = (name: string, role: string, pronoun: Person['pronoun']) => ({ name, role, pronoun }) as Person;
const PRONOUNS: Person['pronoun'][] = ['he', 'she', 'they'];

// every sentence the story can contain
const ALL = [
  ...MOTIVES.flatMap((m) => [...m.past, ...m.spark, ...m.quotes]),
  ...Object.values(ATMOSPHERE).flat(),
  ...APPROACHES,
  ...AFTERMATH,
  ...WITNESS,
  ...HERRINGS,
  ...SLIPS,
];

describe('story text', () => {
  it('has 30+ motives, and every setting gets its own on top of the general ones', () => {
    expect(MOTIVES.length).toBeGreaterThanOrEqual(30);
    const general = MOTIVES.filter((m) => !m.themes).length;
    for (const t of THEMES) {
      const own = new Set(motivesFor(t.id).map((m) => m.short));
      expect(own.size, t.id).toBeGreaterThan(general);
      expect(ATMOSPHERE[t.id]?.length, t.id).toBeGreaterThanOrEqual(3);
    }
    // setting-specific motives only name real settings
    const ids = new Set(THEMES.map((t) => t.id));
    for (const m of MOTIVES) for (const t of m.themes ?? []) expect(ids.has(t), `${m.short}: ${t}`).toBe(true);
    // enough choice inside each motive
    for (const m of MOTIVES) {
      expect(m.past.length, m.short).toBeGreaterThanOrEqual(m.themes ? 3 : 5);
      expect(m.spark.length, m.short).toBeGreaterThanOrEqual(m.themes ? 3 : 5);
      expect(m.quotes.length, m.short).toBeGreaterThanOrEqual(3);
    }
    expect(new Set(MOTIVES.map((m) => m.short)).size).toBe(MOTIVES.length);
  });

  it('every sentence fills cleanly for every combination of pronouns', () => {
    for (const a of PRONOUNS)
      for (const b of PRONOUNS)
        for (const c of PRONOUNS) {
          const fill = makeFill({ m: person('Agatha', 'Cook', a), v: person('Basil', 'Lady of the House', b), w: person('Cyril', 'Gardener', c), h: person('Dora', 'Maid', b) }, 'Drawing Room');
          for (const s of ALL) {
            const out = fill(s);
            expect(out, s).not.toMatch(/[{}]|undefined|\s\s|\bthey (was|has)\b/i);
            expect(out[0], s).toBe(out[0].toUpperCase());
            expect(out, s).toMatch(/[.!?"]$/);
          }
        }
  });

  it('never places anyone except the killer and the victim', () => {
    // witnesses and red herrings must not be put anywhere: the evidence cards decide that
    for (const s of [...WITNESS, ...HERRINGS]) expect(s, s).not.toMatch(/\{[wh]\} (was|stood|sat|waited) (in|at|beside|near)/);
  });
});

describe('confessions in real cases', () => {
  const cases: Puzzle[] = [];
  for (const [ti, t] of THEMES.entries()) for (let s = 0; s < 8; s++) cases.push(generate({ difficulty: s % 2 ? 'easy' : 'beginner', theme: t.id, seed: 7000 + s * 13 + ti * 101 }));

  it('names real people from the case, and the red herring was never with the victim', () => {
    for (const p of cases) {
      const c = buildConfession(p);
      const text = c.paragraphs.join(' ');
      expect(text).not.toMatch(/[{}]|undefined/);
      expect(text).toContain(p.people[p.murderer].name);
      expect(buildConfession(p)).toEqual(c); // fixed per case
      const vRoom = p.cells[p.solution[p.victim]].room;
      for (const [i, pr] of p.people.entries()) {
        if (i === p.murderer || i === p.victim || !text.includes(pr.name)) continue;
        expect(p.cells[p.solution[i]].room, `${p.code}: ${pr.name} shares the victim's room`).not.toBe(vRoom);
      }
    }
  });

  it('varies a lot from case to case', () => {
    const motives = new Set<string>(), stories = new Set<string>();
    for (const p of cases) {
      const c = buildConfession(p);
      motives.add(c.motive);
      const names = p.people.map((x) => x.name).join('|');
      stories.add(c.paragraphs.join(' ').replace(new RegExp(names, 'g'), '_'));
    }
    expect(motives.size).toBeGreaterThan(25);
    expect(stories.size).toBe(cases.length);
  });

  it('steers away from motives seen recently, and stays fixed for a given list', () => {
    for (const p of cases.slice(0, 40)) {
      const first = buildConfession(p).motive;
      const recent = [first, 'Blackmail', 'Money', 'Revenge'];
      const c = buildConfession(p, true, recent);
      expect(recent).not.toContain(c.motive);
      expect(buildConfession(p, true, recent)).toEqual(c);
    }
  });
});
