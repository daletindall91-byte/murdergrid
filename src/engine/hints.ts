import { reviewBoard, atomStatus } from '../state/check';
import { atomSentence, obj, refCells, type Ref } from './clues';
import { deduce, DState, type Step } from './deducer';
import { binaryHolds, buildModel, unaryHolds, type Model } from './model';
import type { Puzzle } from './types';

/**
 * Three-stage hint engine. Hints are computed by the logical deducer from the
 * player's current board (their correct placements), never invented.
 *   stage 1: point at the relevant clue / idea
 *   stage 2: explain the deduction
 *   stage 3: perform the placement (or remove a wrong piece)
 */
export interface Hint {
  kind: 'mistake' | 'step' | 'done' | 'stuck';
  person: number;
  cell: number;
  stage1: string;
  stage2: string;
  action: 'place' | 'remove' | 'none';
  focusPeople: number[];
  /** Stage 3 squares: the exact placement (or the piece to remove). */
  cells: number[];
  /** Whose evidence card stage 1 points at. */
  clueOf: number;
  /** Map squares the relevant clue talks about (rooms, furniture), shown from stage 1. */
  evidence: number[];
  /** Stage 2: squares still possible for the person (see candLabel). */
  cands: number[];
  /** Honest description of what `cands` are. */
  candLabel: string;
}

const modelCache = new WeakMap<Puzzle, Model>();
export function modelOf(p: Puzzle): Model {
  let m = modelCache.get(p);
  if (!m) {
    m = buildModel(p);
    modelCache.set(p, m);
  }
  return m;
}

/** Map squares a person's clue mentions (rooms, furniture, windows). */
export function evidenceCells(p: Puzzle, person: number): number[] {
  const out = new Set<number>();
  for (const a of p.cards[person]?.atoms ?? []) {
    let ref: Ref | null = null;
    if (a.t === 'inRoom' || a.t === 'notInRoom') ref = { k: 'room', room: a.room };
    else if (a.t === 'on' || a.t === 'onlyOn' || a.t === 'beside' || a.t === 'notBeside') ref = { k: 'kind', kind: a.kind };
    else if (a.t === 'inTag') ref = { k: 'tag', tag: a.tag };
    else if (a.t === 'window') ref = { k: 'window' };
    if (ref) for (const c of refCells(p, ref)) out.add(c);
  }
  return [...out];
}

/**
 * Squares still possible for a person given the player's (correct) placements:
 * free, in an untaken row and column, and satisfying every part of the
 * person's clue that can be checked right now.
 */
export function openSquares(p: Puzzle, m: Model, placements: number[], who: number): { cells: number[]; label: string } {
  const C = p.cols;
  const takenR = new Set<number>(), takenC = new Set<number>();
  placements.forEach((c, i) => {
    if (c >= 0 && i !== who) {
      takenR.add((c / C) | 0);
      takenC.add(c % C);
    }
  });
  const atoms = p.cards[who]?.atoms ?? [];
  let allChecked = true;
  const checks: ((c: number) => boolean)[] = [];
  for (const a of atoms) {
    if (a.t === 'victim' || a.t === 'alone') { allChecked = false; continue; }
    if (a.t === 'onlyOn') { checks.push((c) => unaryHolds(m, a, c)); allChecked = false; continue; }
    if ('q' in a) {
      const cq = placements[a.q];
      if (cq >= 0) checks.push((c) => binaryHolds(m, a, c, cq));
      else allChecked = false;
      continue;
    }
    checks.push((c) => unaryHolds(m, a, c));
  }
  const cells: number[] = [];
  for (let c = 0; c < m.cellCount; c++) {
    if (!m.free[c] || takenR.has((c / C) | 0) || takenC.has(c % C)) continue;
    if (placements.includes(c)) continue;
    if (checks.every((f) => f(c))) cells.push(c);
  }
  const name = p.people[who].name;
  const label = checks.length && allChecked ? `Circled: every square that fits ${name}'s clue in a row and column nobody has taken.` : `Circled: the squares still open to ${name} (free, in an untaken row and column${checks.length ? ', and fitting the parts of the clue that can be checked now' : ''}).`;
  return { cells, label };
}

/** Keep explanations short and never give the final square away before stage 3. */
function tidy(text: string): string {
  return text
    .split(/(?<=\.)\s+/)
    .filter((sn) => !/^Of the squares/.test(sn))
    .join(' ')
    .replace(/: R\d+ C\d+, so [^.]*must be there\./g, '.')
    .replace(/That leaves only R\d+ C\d+, so [^.]*\./g, 'That leaves only one square.')
    .replace(/ must be (at|in) R\d+ C\d+/g, ' has only one square left')
    .replace(/(R\d+ C\d+(, | and )){2,}(R\d+ C\d+|\d+ more)/g, 'several squares')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstSentences(text: string, n: number): string {
  return text.split(/(?<=\.)\s+/).slice(0, n).join(' ');
}

function stage1For(p: Puzzle, steps: Step[], target: number): string {
  const name = p.people[target].name;
  const key = [...steps].reverse().find((s) => s.tech !== 'single') ?? steps[steps.length - 1];
  switch (key?.tech) {
    case 'hiddenRow':
      return `Look along the rows: one row can only be filled by one person. Think about ${name}.`;
    case 'hiddenCol':
      return `Look down the columns: one column can only be filled by one person. Think about ${name}.`;
    case 'pointing':
      return `Someone's options all sit in a single row or column. That affects ${name}.`;
    case 'locked':
    case 'lockedDual':
      return `A small group of people are confined to the same few rows or columns. That narrows down ${name}.`;
    case 'relation':
    case 'relBounds': {
      const other = key.clues[0];
      return `Re-read the clue linking ${p.people[other]?.name ?? name} to someone else. It pins down ${name}.`;
    }
    case 'victim':
    case 'victimMid':
      return `Remember: the victim shared their room with exactly one other person. Where could ${name} be?`;
    case 'trial':
      return `Try a "what if": assume one of ${name}'s possible squares and follow the consequences.`;
    case 'onlyOn':
      return `Someone was the only person on a particular object. What does that rule out for ${name}?`;
    case 'aloneBounds':
    case 'alonePoint':
      return `Someone was alone in their area. What does that mean for ${name}?`;
    case 'countFill':
      return `Check the Chief's notes about how many people were in an area. Think about ${name}.`;
    default:
      return `Look closely at ${name}'s clue (highlighted) and the squares still open to ${obj(p.people[target].pronoun)}.`;
  }
}

/** A contradiction visible on the player's own board, explained without the hidden solution. */
function boardContradiction(p: Puzzle, m: Model, placements: number[]): Hint | null {
  const rv = reviewBoard(m, p, placements);
  const base = { action: 'remove' as const, evidence: [] as number[], cands: [] as number[], candLabel: '' };
  const pickWrong = (ids: number[]) => ids.find((i) => placements[i] !== p.solution[i]) ?? ids[0];
  if (rv.clashes.length) {
    const [a, b] = rv.clashes[0];
    const C = p.cols;
    const sameRow = ((placements[a] / C) | 0) === ((placements[b] / C) | 0);
    const who = pickWrong([a, b]);
    return {
      ...base,
      kind: 'mistake',
      person: who,
      cell: placements[who],
      clueOf: who,
      stage1: 'Your map breaks the row and column rule.',
      stage2: `${p.people[a].name} and ${p.people[b].name} share ${sameRow ? 'a row' : 'a column'}. Nobody may share a row or a column, so one of them has to move.`,
      focusPeople: [a, b],
      cells: [placements[a], placements[b]],
    };
  }
  if (rv.blocked.length) {
    const who = rv.blocked[0];
    return { ...base, kind: 'mistake', person: who, cell: placements[who], clueOf: who, stage1: 'Someone is standing on solid furniture.', stage2: `${p.people[who].name} is on a square blocked by furniture. Nobody can stand there.`, focusPeople: [who], cells: [placements[who]] };
  }
  for (const who of rv.brokenCards) {
    const a = p.cards[who].atoms.find((x) => atomStatus(m, p, x, placements) === 'broken');
    if (!a) continue;
    // The people whose removal would stop this statement being broken (works for "only", "alone", pairs…).
    let involved = placements.map((c, i) => i).filter((i) => {
      if (placements[i] < 0) return false;
      const without = placements.slice(); without[i] = -1;
      return atomStatus(m, p, a, without) !== 'broken';
    });
    if (!involved.length) involved = placements.map((c, i) => i).filter((i) => placements[i] >= 0);
    const culprit = pickWrong(involved);
    const sentence = a.t === 'victim' ? 'the victim shared their room with exactly one other person' : atomSentence(p, a);
    return {
      ...base,
      kind: 'mistake',
      person: culprit,
      cell: placements[culprit],
      clueOf: who,
      stage1: `Your map contradicts ${p.people[who].name}'s evidence. Check that card against the board.`,
      stage2: `On your map this isn't true: "${sentence}". ${involved.length === 1 ? `${p.people[involved[0]].name} is in the wrong square.` : `At least one of ${involved.map((i) => p.people[i].name).join(' and ')} is in the wrong square.`}`,
      focusPeople: involved,
      evidence: evidenceCells(p, who),
      cells: involved.map((i) => placements[i]).filter((c) => c >= 0),
    };
  }
  if (rv.brokenNotes.length) {
    const a = p.notes[rv.brokenNotes[0]];
    const room = a.t === 'roomCount' ? a.room : -1;
    const inRoom = placements.map((c, i) => (c >= 0 && m.room[c] === room ? i : -1)).filter((i) => i >= 0);
    const who = pickWrong(inRoom.length ? inRoom : [0]);
    return { ...base, kind: 'mistake', person: who, cell: placements[who], clueOf: who, stage1: "Your map contradicts one of the Chief's notes.", stage2: `The note says: "${atomSentence(p, a)}" Your map doesn't match that yet.`, focusPeople: inRoom, evidence: room >= 0 ? refCells(p, { k: 'room', room }) : [], cells: inRoom.map((i) => placements[i]) };
  }
  return null;
}

export function computeHint(p: Puzzle, placements: number[]): Hint {
  const m = modelOf(p);
  // 1. contradictions the player can see on their own board come first
  const visible = boardContradiction(p, m, placements);
  if (visible) return visible;
  // 2. a placement that fits the clues so far but cannot be part of the answer
  const wrong = placements.findIndex((c, i) => c >= 0 && c !== p.solution[i]);
  if (wrong >= 0) {
    const name = p.people[wrong].name;
    return {
      kind: 'mistake',
      person: wrong,
      cell: placements[wrong],
      clueOf: wrong,
      stage1: 'Nothing on your map breaks a rule yet, but one placement leads nowhere. Re-check your most recent guesses.',
      stage2: `${name} fits the clues where ${p.people[wrong].pronoun === 'they' ? 'they are' : p.people[wrong].pronoun === 'he' ? 'he is' : 'she is'} now, but following the evidence on from there, someone ends up with no square left. ${name} must be somewhere else.`,
      action: 'remove',
      focusPeople: [wrong],
      evidence: evidenceCells(p, wrong),
      cands: [],
      candLabel: '',
      cells: [placements[wrong]],
    };
  }
  if (placements.every((c) => c >= 0)) {
    const vRoom = m.room[placements[p.victim]];
    return {
      kind: 'done',
      person: p.victim,
      cell: placements[p.victim],
      clueOf: p.victim,
      stage1: 'Everyone is placed. Look at the victim: who shared their room?',
      stage2: `The victim shared their room with exactly one other person. That person is the murderer. Find the other person in ${p.people[p.victim].name}'s room and accuse them.`,
      action: 'none',
      focusPeople: [p.victim],
      evidence: refCells(p, { k: 'room', room: vRoom }),
      cands: [],
      candLabel: '',
      cells: [placements[p.victim]],
    };
  }
  const st = new DState(m, p, true);
  const sink: [number, number][] = [];
  placements.forEach((c, i) => {
    if (c >= 0) st.place(i, c, sink);
  });
  const res = deduce(m, { state: st, explain: true, stopOnPlacement: true, maxLevel: 5 });
  const last = res.steps[res.steps.length - 1];
  if (!last || !last.place) {
    return { kind: 'stuck', person: -1, cell: -1, clueOf: -1, stage1: 'Re-read the clues one by one.', stage2: 'No further deduction was found from this position.', action: 'none', focusPeople: [], evidence: [], cands: [], candLabel: '', cells: [] };
  }
  const [target, cell] = last.place;
  const relevant = res.steps.filter((s) => s !== last && (s.focus.includes(target) || s.elims.some((e) => e[0] === target)) && s.level >= 2);
  const key = [...relevant, last].reverse().find((s) => s.tech !== 'single') ?? last;
  const clueOf = key.clues.find((c) => c >= 0 && c < p.people.length) ?? target;
  const lead = relevant.slice(-2).map((s) => firstSentences(tidy(s.text), 2)).filter(Boolean);
  const open = openSquares(p, m, placements, target);
  const name = p.people[target].name;
  const closing = open.cells.length > 1 ? `That pins down ${name}: only one of the circled squares survives.` : `That leaves ${name} just one circled square.`;
  const body = tidy(last.text);
  const said = firstSentences(body, 2);
  const stage2 = [...lead, said, /only one square/i.test(said) ? '' : closing].filter(Boolean).join(' ');
  return {
    kind: 'step',
    person: target,
    cell,
    clueOf,
    stage1: stage1For(p, [...relevant, last], target),
    stage2,
    action: 'place',
    focusPeople: [target],
    evidence: evidenceCells(p, clueOf),
    cands: open.cells,
    candLabel: open.label,
    cells: [cell],
  };
}

/** Step-by-step reconstruction used on the case-closed screen. */
export function caseExplanation(p: Puzzle): { text: string; person: number | null; cell: number | null; level: number }[] {
  const m = modelOf(p);
  const res = deduce(m, { explain: true, ctx: p, maxLevel: 5 });
  const out: { text: string; person: number | null; cell: number | null; level: number }[] = [];
  for (const s of res.steps) {
    if (s.place) out.push({ text: s.text, person: s.place[0], cell: s.place[1], level: s.level });
    else if (s.level >= 2 || s.tech === 'onlyOn' || s.tech === 'victim') out.push({ text: s.text, person: null, cell: null, level: s.level });
  }
  const vRoom = p.rooms[p.cells[p.solution[p.victim]].room].name;
  out.push({
    text: `${p.people[p.victim].name} was in the ${vRoom}, and the only other person there was ${p.people[p.murderer].name}. The victim shared their room with exactly one other person, so ${p.people[p.murderer].name} is the murderer.`,
    person: p.murderer,
    cell: p.solution[p.murderer],
    level: 1,
  });
  return out;
}
