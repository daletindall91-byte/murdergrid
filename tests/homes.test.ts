import { describe, expect, it } from 'vitest';
import { generate } from '../src/engine/generator';
import { HOMES, homes, OWNER_COLOURS } from '../src/engine/homes';
import { THEMES } from '../src/engine/themes';

describe('room owners', () => {
  it('only names jobs and rooms that exist in each setting', () => {
    for (const t of THEMES) {
      const table = HOMES[t.id];
      expect(table, t.id).toBeTruthy();
      const roles = new Set(t.roles.map((r) => r.role));
      const rooms = new Set(t.rooms.map((r) => r.id));
      for (const [role, types] of Object.entries(table)) {
        expect(roles.has(role), `${t.id} role ${role}`).toBe(true);
        for (const ty of types) expect(rooms.has(ty), `${t.id} room ${ty}`).toBe(true);
      }
    }
  });

  it('gives distinct colours, skips the victim, and ignores the solution', () => {
    let owned = 0, plain = 0;
    for (const t of THEMES) {
      for (const d of ['beginner', 'medium', 'expert'] as const) {
        const p = generate({ difficulty: d, theme: t.id, seed: 4242 + t.id.length });
        const h = homes(p);
        const names = h.colour.filter(Boolean).map((c) => c!.name);
        expect(new Set(names).size).toBe(names.length);
        expect(h.colour[p.victim]).toBeNull();
        h.home.forEach((room, k) => {
          if (room >= 0) {
            expect(h.roomOwner[room]).toBe(k);
            expect(h.colour[k]).not.toBeNull();
            owned++;
          } else {
            expect(h.colour[k]).toBeNull();
            plain++;
          }
        });
        // same people and rooms with a different solution give the same owners
        const moved = { ...p, solution: [...p.solution].reverse() };
        expect(homes(moved).home).toEqual(h.home);
        expect(names.every((n) => OWNER_COLOURS.some((c) => c.name === n))).toBe(true);
      }
    }
    expect(owned).toBeGreaterThan(50);
    expect(plain).toBeGreaterThan(20);
  });
});
