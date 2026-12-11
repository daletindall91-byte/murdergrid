import { describe, expect, it } from 'vitest';
import { buildConfession, caseWeapon } from '../src/engine/confession';
import { generate } from '../src/engine/generator';
import { buildEnding, buildScene, soften } from '../src/engine/noir';
import { THEMES } from '../src/engine/themes';
import type { Puzzle } from '../src/engine/types';

const cases: Puzzle[] = [];
for (const [ti, t] of THEMES.entries())
  for (let s = 0; s < 6; s++) cases.push(generate({ difficulty: (['beginner', 'easy', 'medium'] as const)[s % 3], theme: t.id, seed: 9100 + s * 17 + ti * 211 }));

const word = (s: string, w: string) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(s);
const clean = (s: string) => {
  expect(s).not.toMatch(/[{}]|undefined|NaN|\s{2}/);
  expect(s).not.toMatch(/\bthey (was|has|is)\b/i);
  expect(s.trim()).toMatch(/[.!?"”)]$/);
};

describe('18+ crime scene and statements', () => {
  it('never give away the room, weapon or murderer before the case is solved', () => {
    for (const p of cases) {
      const s = buildScene(p);
      const room = p.rooms[p.cells[p.solution[p.victim]].room].name;
      const m = p.people[p.murderer].name;
      const weapon = caseWeapon(p).name;
      const sceneText = [s.scene, ...s.forensics, s.messageHow, ...s.belongings].join(' ');
      expect(word(sceneText, room), `${p.code} room ${room}`).toBe(false);
      expect(word(sceneText, m), `${p.code} murderer`).toBe(false);
      expect(sceneText.toLowerCase()).not.toContain(weapon.toLowerCase());
      for (const t of [s.scene, ...s.forensics]) clean(t);
      // statements: one per living person, no room names, no blanks
      expect(s.statements.map((x) => x.person).sort((a, b) => a - b)).toEqual(p.people.map((_, i) => i).filter((i) => i !== p.victim));
      for (const st of s.statements) {
        clean(st.text);
        for (const r of p.rooms) expect(word(st.text, r.name), `${p.code} ${st.text}`).toBe(false);
      }
    }
  });

  it('is the same every time for a case code, and varies between cases', () => {
    const a = buildScene(cases[3]);
    expect(buildScene(cases[3])).toEqual(a);
    expect(new Set(cases.map((p) => buildScene(p).scene)).size).toBeGreaterThan(cases.length * 0.8);
  });

  it('mild mode drops the gore and the swearing', () => {
    const rude = /\b(fuck\w*|shit|bastard|bitch)\b/i;
    for (const p of cases) {
      const s = buildScene(p, false);
      for (const t of [s.scene, ...s.forensics, ...s.statements.map((x) => x.text)]) expect(t).not.toMatch(rude);
      const c = buildConfession(p, false);
      for (const t of [...c.paragraphs, c.quote]) expect(t).not.toMatch(rude);
      const e = buildEnding(p, false);
      for (const t of [e.victimSecret, e.ending, ...e.secrets.map((x) => x.text)]) expect(t).not.toMatch(rude);
    }
    expect(soften('What a fucking joke, you piece of shit.')).toBe('What a bloody joke, you piece of work.');
  });
});

describe('18+ endings', () => {
  it('explain the solution truthfully and hide secrets only for the other suspects', () => {
    const tones = new Set<string>();
    for (const p of cases) {
      const e = buildEnding(p);
      const room = p.rooms[p.cells[p.solution[p.victim]].room].name;
      const m = p.people[p.murderer].name;
      expect(e.connects.join(' ')).toContain(room);
      expect(e.connects.join(' ')).toContain(m);
      // the room really holds just the two of them
      const inRoom = p.solution.filter((c) => p.cells[c].room === p.cells[p.solution[p.victim]].room);
      expect(inRoom.length).toBe(2);
      for (const s of e.secrets) {
        expect(s.person).not.toBe(p.murderer);
        expect(s.person).not.toBe(p.victim);
        expect(s.text).toContain(p.people[s.person].name);
        clean(s.text);
      }
      expect(new Set(e.secrets.map((s) => s.person)).size).toBe(e.secrets.length);
      clean(e.victimSecret);
      clean(e.ending);
      tones.add(e.tone);
    }
    expect(tones.size).toBeGreaterThanOrEqual(4);
  });
});
