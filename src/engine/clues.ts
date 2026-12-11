import { KINDS } from './catalog';
import { theme } from './themes';
import type { Atom, Person, Pronoun, Puzzle } from './types';

/** What a clue term refers to on the map. Uses the same ids as the board. */
export type Ref =
  | { k: 'room'; room: number }
  | { k: 'kind'; kind: string }
  | { k: 'person'; p: number }
  | { k: 'tag'; tag: string }
  | { k: 'window' }
  | { k: 'corner' }
  | { k: 'edge' };

export interface Seg {
  t: string;
  b?: boolean;
  ref?: Ref;
}

type Ctx = Pick<Puzzle, 'people' | 'rooms' | 'theme'>;

const DIRW: Record<string, string> = { N: 'north', S: 'south', E: 'east', W: 'west' };

export function subj(p: Pronoun): string {
  return p === 'he' ? 'He' : p === 'she' ? 'She' : 'They';
}
export function be(p: Pronoun): string {
  return p === 'they' ? 'were' : 'was';
}
export function poss(p: Pronoun): string {
  return p === 'he' ? 'his' : p === 'she' ? 'her' : 'their';
}
export function obj(p: Pronoun): string {
  return p === 'he' ? 'him' : p === 'she' ? 'her' : 'them';
}

export function tagPhrase(themeId: string, tag: string): string {
  const raw = theme(themeId).tagNames[tag] ?? tag;
  return /^(a|an|the) /.test(raw) ? 'in ' + raw : raw;
}

function roomName(ctx: Ctx, id: number): string {
  return ctx.rooms[id].name;
}

/** Predicate segments (without subject), e.g. [was ][sitting in a ][chair]. */
export function predicate(ctx: Ctx, a: Atom, who: Person): Seg[] {
  const v = be(who.pronoun);
  const name = (i: number) => ctx.people[i].name;
  switch (a.t) {
    case 'inRoom':
      return [{ t: `${v} in the ` }, { t: roomName(ctx, a.room), b: true, ref: { k: 'room', room: a.room } }];
    case 'notInRoom':
      return [{ t: `${v} ` }, { t: 'not', b: true }, { t: ' in the ' }, { t: roomName(ctx, a.room), b: true, ref: { k: 'room', room: a.room } }];
    case 'inTag':
      return [{ t: `${v} ` }, { t: tagPhrase(ctx.theme, a.tag), b: true, ref: { k: 'tag', tag: a.tag } }];
    case 'on': {
      const k = KINDS[a.kind];
      return [{ t: `${v} ${k.verb} ${k.article} ` }, { t: k.name, b: true, ref: { k: 'kind', kind: a.kind } }];
    }
    case 'onlyOn': {
      const k = KINDS[a.kind];
      return [{ t: `${v} the ` }, { t: 'only', b: true }, { t: ` person ${k.verb} ${k.article} ` }, { t: k.name, b: true, ref: { k: 'kind', kind: a.kind } }];
    }
    case 'standing':
      return [{ t: `${v} in an ` }, { t: 'empty square', b: true }];
    case 'beside': {
      const k = KINDS[a.kind];
      return [{ t: `${v} ` }, { t: 'beside', b: true }, { t: ` ${k.article} ` }, { t: k.name, b: true, ref: { k: 'kind', kind: a.kind } }];
    }
    case 'notBeside': {
      const k = KINDS[a.kind];
      return [{ t: `${v} ` }, { t: 'not beside', b: true }, { t: ' any ' }, { t: k.plural, b: true, ref: { k: 'kind', kind: a.kind } }];
    }
    case 'window':
      return [{ t: `${v} ` }, { t: 'beside', b: true }, { t: ' a ' }, { t: 'window', b: true, ref: { k: 'window' } }];
    case 'corner':
      return [{ t: `${v} in a ` }, { t: 'corner', b: true, ref: { k: 'corner' } }, { t: ` of ${poss(who.pronoun)} ` }, { t: 'area', b: true }];
    case 'edge':
      return [{ t: `${v} ` }, { t: theme(ctx.theme).edgeWord, b: true, ref: { k: 'edge' } }];
    case 'alone':
      return [{ t: `${v} ` }, { t: 'alone', b: true }, { t: ` in ${poss(who.pronoun)} area` }];
    case 'dir':
      return [{ t: `${v} ` }, { t: DIRW[a.dir], b: true }, { t: ' of ' }, { t: name(a.q), b: true, ref: { k: 'person', p: a.q } }];
    case 'rowGap':
      return [{ t: `${v} exactly ` }, { t: `${a.k} row${a.k > 1 ? 's' : ''} north`, b: true }, { t: ' of ' }, { t: name(a.q), b: true, ref: { k: 'person', p: a.q } }];
    case 'sameRoom':
      return [{ t: `${v} in the ` }, { t: 'same area', b: true }, { t: ' as ' }, { t: name(a.q), b: true, ref: { k: 'person', p: a.q } }];
    case 'diffRoom':
      return [{ t: `${v} ` }, { t: 'not', b: true }, { t: ' in the same area as ' }, { t: name(a.q), b: true, ref: { k: 'person', p: a.q } }];
    case 'diag':
      return [{ t: `${v} ` }, { t: 'diagonally next to', b: true }, { t: ' ' }, { t: name(a.q), b: true, ref: { k: 'person', p: a.q } }];
    case 'victim':
      return [{ t: `${v} ` }, { t: 'alone with the murderer', b: true }];
    case 'roomCount':
      return noteSegs(ctx, a);
  }
}

export function noteSegs(ctx: Ctx, a: Atom): Seg[] {
  if (a.t !== 'roomCount') return [];
  const rn = roomName(ctx, a.room);
  const ref: Ref = { k: 'room', room: a.room };
  if (a.k === 0) return [{ t: 'Nobody', b: true }, { t: ' was in the ' }, { t: rn, b: true, ref }, { t: '.' }];
  if (a.k === 1) return [{ t: 'Exactly one person', b: true }, { t: ' was in the ' }, { t: rn, b: true, ref }, { t: '.' }];
  return [{ t: `Exactly ${a.k} people`, b: true }, { t: ' were in the ' }, { t: rn, b: true, ref }, { t: '.' }];
}

/** The meaning of "beside" for a case's rule set. */
export function besideRule(rules: number | undefined): string {
  return (rules ?? 1) >= 2
    ? 'Beside means the square directly above, below, left or right, with no wall between the two squares. Diagonals never count.'
    : 'This case uses the original rules: beside means the square directly above, below, left or right, even through a wall. Diagonals never count.';
}

export const WINDOW_RULE = "Beside a window means the person's own square has a window set into its wall.";

/** Full card sentence: "She was in the Library and was beside a bookshelf." */
export function cardSegs(ctx: Ctx, person: Person, atoms: Atom[]): Seg[] {
  const out: Seg[] = [{ t: subj(person.pronoun) + ' ' }];
  atoms.forEach((a, i) => {
    if (i > 0) out.push({ t: i === atoms.length - 1 ? ' and ' : ', ' });
    out.push(...predicate(ctx, a, person));
  });
  out.push({ t: '.' });
  return out;
}

export function segText(s: Seg[]): string {
  return s.map((x) => x.t).join('');
}

/** Plain sentence with the person's name as subject. */
export function atomSentence(ctx: Ctx, a: Atom): string {
  if (a.t === 'roomCount') return segText(noteSegs(ctx, a));
  const who = ctx.people[(a as { p: number }).p];
  return `${who.name} ${segText(predicate(ctx, a, who))}`;
}

/** Squares a clue reference points at (room squares, object squares, windows…). */
export function refCells(p: Pick<Puzzle, 'rows' | 'cols' | 'cells' | 'rooms' | 'objects' | 'windows'>, r: Ref): number[] {
  const out: number[] = [];
  const n = p.rows * p.cols;
  for (let i = 0; i < n; i++) {
    const ci = p.cells[i];
    if (r.k === 'room' && ci.room === r.room) out.push(i);
    else if (r.k === 'kind' && ci.obj >= 0 && p.objects[ci.obj].kind === r.kind) out.push(i);
    else if (r.k === 'tag' && p.rooms[ci.room].tags.includes(r.tag)) out.push(i);
  }
  if (r.k === 'window') for (const w of p.windows) out.push(w.r * p.cols + w.c);
  return out;
}

/**
 * Every room, object kind, tag and person a case's clues mention must exist
 * on its map. Returns a list of problems (empty when the case is sound).
 */
export function clueRefProblems(p: Puzzle): string[] {
  const bad: string[] = [];
  const kinds = new Set(p.objects.map((o) => o.kind));
  const tags = new Set(p.rooms.flatMap((r) => r.tags));
  const atoms = [...p.cards.flatMap((c) => c.atoms), ...p.notes];
  for (const a of atoms) {
    if ('room' in a && (a.room < 0 || a.room >= p.rooms.length || !p.cells.some((c) => c.room === a.room))) bad.push(`missing room ${a.room} in ${a.t}`);
    if ('kind' in a && (!KINDS[a.kind] || !kinds.has(a.kind))) bad.push(`missing object ${a.kind} in ${a.t}`);
    if (a.t === 'inTag' && !tags.has(a.tag)) bad.push(`missing area type ${a.tag}`);
    if (a.t === 'window' && !p.windows.length) bad.push('window clue on a map with no windows');
    if ('p' in a && (a.p < 0 || a.p >= p.people.length)) bad.push(`missing person ${a.p}`);
    if ('q' in a && (a.q < 0 || a.q >= p.people.length)) bad.push(`missing person ${a.q}`);
  }
  for (const card of p.cards) for (const seg of cardSegs(p, p.people[card.person], card.atoms)) if (/undefined|NaN/.test(seg.t)) bad.push('broken clue text');
  return bad;
}
