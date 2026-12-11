import { describe, expect, it } from 'vitest';
import { generate } from '../src/engine/generator';
import { buildEnding } from '../src/engine/noir';
import { THEMES } from '../src/engine/themes';

describe("what the others were hiding", () => {
  it('varies widely, never repeats within a case, and places people where they really were', () => {
    const seen = new Set<string>();
    let total = 0;
    for (const t of THEMES) {
      for (let s = 0; s < 8; s++) {
        const p = generate({ difficulty: s % 2 ? 'easy' : 'medium', theme: t.id, seed: 5150 + s });
        const e = buildEnding(p);
        const firsts = e.secrets.map((x) => x.text.split('. ')[0]);
        expect(new Set(firsts).size).toBe(firsts.length);
        for (const x of e.secrets) {
          total++;
          seen.add(x.text);
          expect(x.text).not.toMatch(/[{}]/);
          expect(x.text).not.toMatch(/\bthe The\b/);
          expect(x.person).not.toBe(p.murderer);
          expect(x.person).not.toBe(p.victim);
          // the room named for this person is the one they were really in
          const here = p.rooms[p.cells[p.solution[x.person]].room].name;
          expect(x.text.includes(here), `${p.code} ${x.text}`).toBe(true);
          // someone said to be "with" this person really shared the room
          const m = x.text.match(/ with ([A-Z][a-z]+), which neither/);
          if (m) {
            const k = p.people.findIndex((q) => q.name === m[1]);
            expect(p.cells[p.solution[k]].room).toBe(p.cells[p.solution[x.person]].room);
          }
        }
      }
    }
    expect(seen.size).toBe(total);
  }, 300000);
});
