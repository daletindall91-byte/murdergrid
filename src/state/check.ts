import { binaryHolds, isUnary, unaryHolds, type Model } from '../engine/model';
import type { Atom, Puzzle } from '../engine/types';

/**
 * Checks the player's own board against the written evidence. Used for
 * accusation feedback: it only ever reports on the player's placements,
 * never on the hidden solution.
 */
export type AtomStatus = 'ok' | 'broken' | 'open';

export function atomStatus(m: Model, p: Puzzle, a: Atom, pl: number[]): AtomStatus {
  const roomOf = (c: number) => m.room[c];
  const placedAll = pl.every((c) => c >= 0);
  const peopleIn = (room: number) => pl.filter((c) => c >= 0 && roomOf(c) === room).length;
  switch (a.t) {
    case 'victim': {
      const v = pl[a.p];
      if (v < 0) return 'open';
      const n = peopleIn(roomOf(v));
      if (n > 2) return 'broken';
      return placedAll ? (n === 2 ? 'ok' : 'broken') : n === 2 ? 'ok' : 'open';
    }
    case 'alone': {
      const c = pl[a.p];
      if (c < 0) return 'open';
      const n = peopleIn(roomOf(c));
      return n > 1 ? 'broken' : placedAll ? 'ok' : 'open';
    }
    case 'roomCount': {
      const n = peopleIn(a.room);
      if (n > a.k) return 'broken';
      return placedAll ? (n === a.k ? 'ok' : 'broken') : n === a.k ? 'ok' : 'open';
    }
    case 'onlyOn': {
      const c = pl[a.p];
      const others = pl.some((q, i) => i !== a.p && q >= 0 && m.kindAt[q] === a.kind);
      if (others) return 'broken';
      if (c < 0) return 'open';
      return unaryHolds(m, a, c) ? (placedAll ? 'ok' : 'open') : 'broken';
    }
    default:
      if ('q' in a) {
        const cp = pl[a.p],
          cq = pl[a.q];
        if (cp < 0 || cq < 0) return 'open';
        return binaryHolds(m, a, cp, cq) ? 'ok' : 'broken';
      }
      if (isUnary(a)) {
        const c = pl[(a as { p: number }).p];
        if (c < 0) return 'open';
        return unaryHolds(m, a, c) ? 'ok' : 'broken';
      }
      return 'open';
  }
}

export interface BoardReview {
  unplaced: number[];
  blocked: number[];
  clashes: [number, number][];
  brokenCards: number[]; // card indices (person ids)
  brokenNotes: number[];
}

export function reviewBoard(m: Model, p: Puzzle, pl: number[]): BoardReview {
  const C = p.cols;
  const unplaced = pl.map((c, i) => (c < 0 ? i : -1)).filter((i) => i >= 0);
  const blocked = pl.map((c, i) => (c >= 0 && !m.free[c] ? i : -1)).filter((i) => i >= 0);
  const clashes: [number, number][] = [];
  for (let i = 0; i < pl.length; i++)
    for (let j = i + 1; j < pl.length; j++) {
      if (pl[i] < 0 || pl[j] < 0) continue;
      if (((pl[i] / C) | 0) === ((pl[j] / C) | 0) || pl[i] % C === pl[j] % C) clashes.push([i, j]);
    }
  const brokenCards = p.cards.filter((card) => card.atoms.some((a) => atomStatus(m, p, a, pl) === 'broken')).map((c) => c.person);
  const brokenNotes = p.notes.map((a, i) => (atomStatus(m, p, a, pl) === 'broken' ? i : -1)).filter((i) => i >= 0);
  return { unplaced, blocked, clashes, brokenCards, brokenNotes };
}
