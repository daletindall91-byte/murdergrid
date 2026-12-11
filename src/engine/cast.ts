import { clearerName } from './names';
import { Rng } from './rng';
import type { Theme } from './themes';
import type { Person, PortraitLook, Pronoun } from './types';

export const HAIR_MASC = [0, 1, 2, 3, 4, 5, 6];
export const HAIR_FEM = [7, 8, 9, 10, 11, 12, 13, 2, 4];
export const HAIR_COLORS = ['#1c1410', '#3b2417', '#5e3a22', '#7a3b1e', '#c9a063', '#a8572c', '#8f8a86', '#dcd8d2'];
export const SKINS = ['#f3d3bd', '#e9bd9a', '#d9a37f', '#c18760', '#a36b47', '#875233', '#6b3f27', '#4e2d1c'];
const ACCENTS = ['#b8893b', '#8a2f2f', '#2f5d8a', '#3f7a4a', '#6b3f8a', '#c8a85a', '#2a2a2a', '#d8d0c0'];
const MODERN = new Set(['hotel', 'space', 'arctic', 'island', 'casino']);

export function makeCast(rng: Rng, th: Theme, N: number): Person[] {
  const roles = rng.shuffle([...th.roles]);
  const usedInitials = new Set<string>();
  const usedNames = new Set<string>();
  const people: Person[] = [];
  for (let i = 0; i < N; i++) {
    const role = roles[i % roles.length];
    let fem = role.fem ?? rng.chance(0.5);
    let pronoun: Pronoun = fem ? 'she' : 'he';
    if (role.fem === null && MODERN.has(th.id) && rng.chance(0.08)) pronoun = 'they';
    // choose a name with an unused initial, preferring the matching name pool
    const primary = fem ? th.names.f : th.names.m;
    const secondary = fem ? th.names.m : th.names.f;
    const pickFrom = (pool: string[]) => rng.shuffle(pool.filter((n) => !usedNames.has(n) && !usedInitials.has(n[0])));
    let name = pickFrom(primary)[0];
    if (!name && role.fem === null) {
      name = pickFrom(secondary)[0];
      if (name) {
        fem = !fem;
        if (pronoun !== 'they') pronoun = fem ? 'she' : 'he';
      }
    }
    if (!name) name = rng.shuffle(primary.filter((n) => !usedNames.has(n)))[0] ?? `${primary[0]} ${i}`;
    usedNames.add(name);
    let initial = name[0];
    if (usedInitials.has(initial)) initial = name.slice(0, 2);
    usedInitials.add(name[0]);
    const age = rng.weighted([0, 1, 2], (a) => (a === 1 ? 3 : 1.2));
    const hairPool = fem ? HAIR_FEM : HAIR_MASC;
    let hairColor = rng.int(0, 5);
    if (age === 2) hairColor = rng.chance(0.6) ? 6 : 7;
    const look: PortraitLook = {
      skin: rng.int(0, SKINS.length - 1),
      hair: rng.pick(hairPool),
      hairColor,
      facialHair: !fem && rng.chance(age === 0 ? 0.2 : 0.5) ? rng.int(1, 5) : 0,
      eyes: rng.int(0, 3),
      brows: rng.int(0, 2),
      mouth: rng.int(0, 3),
      outfit: role.outfit,
      outfitColor: rng.pick(role.colors),
      accentColor: rng.pick(ACCENTS),
      headwear: rng.pick(role.head),
      accessory: role.acc && rng.chance(0.75) ? rng.pick(role.acc) : rng.chance(0.12) ? rng.pick(['glasses', 'earrings', 'none']) : 'none',
      age,
      feminine: fem,
    };
    if (look.accessory === 'earrings' && !fem && rng.chance(0.7)) look.accessory = 'none';
    people.push({ id: i, name, pronoun, role: role.role, look, victim: false, initial });
  }
  // Make everyone easy to tell apart: no two people share hair style + colour,
  // or headwear + outfit colour. Uses no randomness, so puzzles never change.
  const seenHair = new Set<string>();
  const seenDress = new Set<string>();
  const hairPoolOf = (pl: (typeof people)[number]) => (pl.look.feminine ? HAIR_FEM : HAIR_MASC);
  people.forEach((pl, i) => {
    const L = pl.look;
    for (let k = 0; k < 12 && seenHair.has(`${L.hair}|${L.hairColor}`); k++) {
      if (L.age === 2) L.hairColor = L.hairColor === 6 ? 7 : 6;
      else L.hairColor = (L.hairColor + 1) % 6;
      if (k % 2 === 1) {
        const pool = hairPoolOf(pl);
        L.hair = pool[(pool.indexOf(L.hair) + 1 + i) % pool.length];
      }
    }
    seenHair.add(`${L.hair}|${L.hairColor}`);
    for (let k = 0; k < 6 && seenDress.has(`${L.headwear}|${L.outfitColor}`); k++) L.accentColor = ACCENTS[(ACCENTS.indexOf(L.accentColor) + 1) % ACCENTS.length];
    if (seenDress.has(`${L.headwear}|${L.outfitColor}`)) L.outfitColor = shiftColor(L.outfitColor, i % 2 ? 0.22 : -0.22);
    seenDress.add(`${L.headwear}|${L.outfitColor}`);
  });
  // book-style ordering: alphabetical
  people.sort((a, b) => a.name.localeCompare(b.name));
  people.forEach((p, i) => (p.id = i));
  // Swap hard-to-read or ambiguous names for clear ones with the same first
  // letter: no randomness, so initials, order and the puzzle are unchanged.
  for (const pl of people) pl.name = clearerName(th.id, pl.name);
  return people;
}

function shiftColor(hex: string, amt: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  if (Number.isNaN(n) || hex.length !== 7) return hex;
  const f = (v: number) => Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}
