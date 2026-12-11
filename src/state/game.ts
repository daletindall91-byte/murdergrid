import { create } from 'zustand';
import { computeHint, modelOf, type Hint } from '../engine/hints';
import { KINDS } from '../engine/catalog';
import { cellName } from '../engine/model';
import { refCells, tagPhrase, type Ref } from '../engine/clues';
import type { Puzzle } from '../engine/types';
import { reviewBoard } from './check';
import { load, remove, save } from './storage';

/** Game state management: the board, marks, undo/redo, hints, accusation. */

export type Mode = 'place' | 'cross' | 'note' | 'inspect';

/** A highlight on the map from a tapped clue term (or the tutorial). */
export interface Mark {
  ref: Ref | null;
  cells: number[];
  style: 'area' | 'object';
  label: string;
}

interface Snapshot {
  placements: number[];
  crosses: number[];
  notes: number[];
}

export interface HintState {
  hint: Hint;
  stage: 1 | 2 | 3;
  key: string;
}

export interface AccuseFeedback {
  ok: boolean;
  title: string;
  lines: string[];
}

export interface GameState {
  puzzle: Puzzle | null;
  placements: number[];
  crosses: number[];
  notes: number[];
  struck: boolean[];
  notebook: string;
  past: Snapshot[];
  future: Snapshot[];
  selected: number | null;
  mode: Mode;
  elapsed: number;
  hintsUsed: number;
  mistakes: number;
  wrongSeen: string[];
  wrong: number[];
  hint: HintState | null;
  status: 'playing' | 'solved';
  accusations: number[];
  daily: string | null;
  tutorial: boolean;
  /** Motives the player saw recently (free play only), fixed when the case starts so its story never changes. */
  storyAvoid: string[];
  hlRow: number | null;
  hlCol: number | null;
  hlRoom: number | null;
  toast: { text: string; id: number } | null;
  mistakeCheck: boolean;
  /** Mistake checking was on at some point in this case. */
  checkUsed: boolean;
  coachCells: number[];
  /** Inspect mode: the square being looked at (never changes the board). */
  inspected: number | null;
  mark: Mark | null;

  start(p: Puzzle, opts: { daily: string | null; tutorial: boolean; mistakeCheck: boolean; storyAvoid?: string[] }): void;
  restore(): boolean;
  clear(): void;
  select(p: number | null): void;
  setMode(m: Mode): void;
  place(person: number, cell: number): boolean;
  unplace(person: number): void;
  tapCell(cell: number): void;
  toggleCross(cell: number): void;
  toggleNote(cell: number, person: number): void;
  clearCell(cell: number): void;
  undo(): void;
  redo(): void;
  resetBoard(): void;
  toggleStrike(i: number): void;
  setNotebook(s: string): void;
  tick(ms: number): void;
  requestHint(): HintState | null;
  dismissHint(): void;
  accuse(person: number): AccuseFeedback;
  highlight(h: { row?: number | null; col?: number | null; room?: number | null }): void;
  showToast(text: string): void;
  setMistakeCheck(on: boolean): void;
  setCoachCells(c: number[]): void;
  inspect(cell: number | null): void;
  showRef(ref: Ref | null): void;
  clearHighlights(): void;
}

const SAVE_KEY = 'current';
const PUZZLE_KEY = 'current-puzzle';

type Saved = Partial<GameState> & { fingerprint?: string };
function loadSaved(): Saved | null {
  const saved = load<Saved | null>(SAVE_KEY, null);
  if (!saved) return null;
  const puzzle = load<Puzzle | null>(PUZZLE_KEY, null);
  if (!puzzle || puzzle.fingerprint !== saved.fingerprint) return null;
  return { ...saved, puzzle };
}
let toastId = 1;

function snap(s: GameState): Snapshot {
  return { placements: s.placements.slice(), crosses: s.crosses.slice(), notes: s.notes.slice() };
}

function nameOf(p: Puzzle, i: number) {
  return p.people[i].name;
}

export const useGame = create<GameState>()((set, get) => {
  /** Record an undoable change. */
  const commit = (next: Partial<Snapshot>) => {
    const s = get();
    set({ past: [...s.past.slice(-199), snap(s)], future: [], ...next });
  };

  const checkMistake = (person: number, cell: number) => {
    const s = get();
    if (!s.puzzle || !s.mistakeCheck) return;
    if (s.puzzle.solution[person] !== cell) {
      const key = `${person}@${cell}`;
      if (!s.wrongSeen.includes(key)) set({ mistakes: s.mistakes + 1, wrongSeen: [...s.wrongSeen, key] });
    }
  };

  const computeWrong = (s: Pick<GameState, 'puzzle' | 'placements' | 'mistakeCheck'>): number[] => {
    if (!s.puzzle || !s.mistakeCheck) return [];
    return s.placements.map((c, i) => (c >= 0 && c !== s.puzzle!.solution[i] ? i : -1)).filter((i) => i >= 0);
  };

  return {
    puzzle: null,
    placements: [],
    crosses: [],
    notes: [],
    struck: [],
    notebook: '',
    past: [],
    future: [],
    selected: null,
    mode: 'place',
    elapsed: 0,
    hintsUsed: 0,
    mistakes: 0,
    wrongSeen: [],
    wrong: [],
    hint: null,
    status: 'playing',
    accusations: [],
    daily: null,
    tutorial: false,
    storyAvoid: [],
    hlRow: null,
    hlCol: null,
    hlRoom: null,
    toast: null,
    mistakeCheck: false,
    checkUsed: false,
    coachCells: [],
    inspected: null,
    mark: null,

    start(p, opts) {
      set({
        puzzle: p,
        placements: p.people.map(() => -1),
        crosses: p.cells.map(() => 0),
        notes: p.cells.map(() => 0),
        struck: new Array(p.cards.length + p.notes.length).fill(false),
        notebook: '',
        past: [],
        future: [],
        selected: null,
        mode: 'place',
        elapsed: 0,
        hintsUsed: 0,
        mistakes: 0,
        wrongSeen: [],
        wrong: [],
        hint: null,
        status: 'playing',
        accusations: [],
        daily: opts.daily,
        tutorial: opts.tutorial,
        storyAvoid: opts.storyAvoid ?? [],
        hlRow: null,
        hlCol: null,
        hlRoom: null,
        mistakeCheck: opts.mistakeCheck,
        checkUsed: opts.mistakeCheck && !opts.tutorial,
        coachCells: [],
        inspected: null,
        mark: null,
      });
    },

    restore() {
      const saved = loadSaved();
      if (!saved || !saved.puzzle || saved.status === 'solved') return false;
      const p = saved.puzzle;
      if (!Array.isArray(saved.placements) || saved.placements.length !== p.people.length) return false;
      set({
        puzzle: p,
        placements: saved.placements,
        crosses: saved.crosses ?? p.cells.map(() => 0),
        notes: saved.notes ?? p.cells.map(() => 0),
        struck: saved.struck ?? new Array(p.cards.length + p.notes.length).fill(false),
        notebook: saved.notebook ?? '',
        past: [],
        future: [],
        selected: null,
        mode: 'place',
        elapsed: saved.elapsed ?? 0,
        hintsUsed: saved.hintsUsed ?? 0,
        mistakes: saved.mistakes ?? 0,
        wrongSeen: saved.wrongSeen ?? [],
        hint: null,
        status: 'playing',
        accusations: saved.accusations ?? [],
        daily: saved.daily ?? null,
        tutorial: saved.tutorial ?? false,
        storyAvoid: saved.storyAvoid ?? [],
        hlRow: null,
        hlCol: null,
        hlRoom: null,
        mistakeCheck: saved.mistakeCheck ?? false,
        checkUsed: saved.checkUsed ?? saved.mistakeCheck ?? false,
        inspected: null,
        mark: null,
      });
      set({ wrong: computeWrong(get()) });
      return true;
    },

    clear() {
      remove(SAVE_KEY);
      remove(PUZZLE_KEY);
      savedPuzzle = '';
      set({ puzzle: null });
    },

    select(p) {
      set({ selected: p });
    },
    setMode(m) {
      set({ mode: m, inspected: m === 'inspect' ? get().inspected : null });
    },

    place(person, cell) {
      const s = get();
      const p = s.puzzle;
      if (!p || s.status !== 'playing') return false;
      const ci = p.cells[cell];
      if (ci.obj >= 0 && !KINDS[p.objects[ci.obj].kind].occupiable) {
        const k = KINDS[p.objects[ci.obj].kind];
        get().showToast(`${cellName(p.cols, cell)} is blocked by ${k.article} ${k.name}. Nobody can stand there.`);
        return false;
      }
      if (s.placements[person] === cell) return true;
      const placements = s.placements.slice();
      const other = placements.indexOf(cell);
      if (other >= 0) placements[other] = -1;
      placements[person] = cell;
      commit({ placements });
      checkMistake(person, cell);
      set({ wrong: computeWrong(get()) });
      return true;
    },

    unplace(person) {
      const s = get();
      if (s.placements[person] < 0 || s.status !== 'playing') return;
      const placements = s.placements.slice();
      placements[person] = -1;
      commit({ placements });
      set({ wrong: computeWrong(get()) });
    },

    tapCell(cell) {
      const s = get();
      const p = s.puzzle;
      if (!p || s.status !== 'playing') return;
      if (s.mode === 'inspect') {
        // looking only: never places, removes or marks anything
        set({ inspected: s.inspected === cell ? null : cell });
        return;
      }
      const occupant = s.placements.indexOf(cell);
      if (s.mode === 'cross') {
        if (occupant >= 0) return void set({ selected: occupant });
        get().toggleCross(cell);
        return;
      }
      if (s.mode === 'note') {
        if (s.selected === null) return void get().showToast('Choose a character first, then tap squares to pencil in their initial.');
        get().toggleNote(cell, s.selected);
        return;
      }
      // place mode
      if (s.selected === null) {
        if (occupant >= 0) set({ selected: occupant });
        else get().showToast('Choose a character from the case file, then tap a square to place them.');
        return;
      }
      if (occupant === s.selected) {
        set({ selected: null });
        return;
      }
      if (get().place(s.selected, cell)) {
        // advance selection to the next unplaced person for quick play
        const st = get();
        const next = st.placements.findIndex((c, i) => c < 0 && i > (s.selected as number));
        const any = next >= 0 ? next : st.placements.findIndex((c) => c < 0);
        set({ selected: any >= 0 ? any : null });
      }
    },

    toggleCross(cell) {
      const s = get();
      if (s.status !== 'playing') return;
      const crosses = s.crosses.slice();
      crosses[cell] = crosses[cell] ? 0 : 1;
      commit({ crosses });
    },

    toggleNote(cell, person) {
      const s = get();
      if (s.status !== 'playing') return;
      const p = s.puzzle!;
      const ci = p.cells[cell];
      if (ci.obj >= 0 && !KINDS[p.objects[ci.obj].kind].occupiable) return void get().showToast('That square is blocked by furniture.');
      const notes = s.notes.slice();
      notes[cell] ^= 1 << person;
      commit({ notes });
    },

    clearCell(cell) {
      const s = get();
      if (s.status !== 'playing') return;
      const placements = s.placements.slice();
      const occ = placements.indexOf(cell);
      if (occ >= 0) placements[occ] = -1;
      const crosses = s.crosses.slice();
      crosses[cell] = 0;
      const notes = s.notes.slice();
      notes[cell] = 0;
      commit({ placements, crosses, notes });
      set({ wrong: computeWrong(get()) });
    },

    undo() {
      const s = get();
      const prev = s.past[s.past.length - 1];
      if (!prev || s.status !== 'playing') return;
      set({ past: s.past.slice(0, -1), future: [snap(s), ...s.future], ...prev });
      set({ wrong: computeWrong(get()) });
    },

    redo() {
      const s = get();
      const next = s.future[0];
      if (!next || s.status !== 'playing') return;
      set({ future: s.future.slice(1), past: [...s.past, snap(s)], ...next });
      set({ wrong: computeWrong(get()) });
    },

    resetBoard() {
      const s = get();
      const p = s.puzzle;
      if (!p) return;
      commit({ placements: p.people.map(() => -1), crosses: p.cells.map(() => 0), notes: p.cells.map(() => 0) });
      set({ wrong: [], selected: null });
    },

    toggleStrike(i) {
      const struck = get().struck.slice();
      struck[i] = !struck[i];
      set({ struck });
    },

    setNotebook(s) {
      set({ notebook: s });
    },

    tick(ms) {
      const s = get();
      if (s.puzzle && s.status === 'playing') set({ elapsed: s.elapsed + ms });
    },

    requestHint() {
      const s = get();
      const p = s.puzzle;
      if (!p || s.status !== 'playing') return null;
      const key = s.placements.join(',');
      let h = s.hint;
      if (h && h.key === key && h.stage < 3) {
        h = { ...h, stage: (h.stage + 1) as 2 | 3 };
      } else {
        h = { hint: computeHint(p, s.placements), stage: 1, key };
      }
      set({ hint: h, hintsUsed: s.hintsUsed + 1 });
      if (h.stage === 3) {
        const hint = h.hint;
        if (hint.action === 'place') {
          get().place(hint.person, hint.cell);
          set({ selected: null });
        } else if (hint.action === 'remove') {
          get().unplace(hint.person);
        }
        set({ hint: { ...h, key: get().placements.join(',') } });
      }
      return get().hint;
    },

    dismissHint() {
      set({ hint: null });
    },

    accuse(person) {
      const s = get();
      const p = s.puzzle!;
      if (person === p.murderer) {
        set({ status: 'solved', selected: null, hint: null });
        remove(SAVE_KEY);
        remove(PUZZLE_KEY);
        savedPuzzle = '';
        return { ok: true, title: 'Case closed', lines: [] };
      }
      const m = modelOf(p);
      const rv = reviewBoard(m, p, s.placements);
      const lines: string[] = [];
      const who = nameOf(p, person);
      const vic = p.victim;
      const pl = s.placements;
      if (person === vic) lines.push(`${who} is the victim. Look for the person who was alone with them.`);
      if (rv.unplaced.length) lines.push(`Your map is incomplete: ${rv.unplaced.length} ${rv.unplaced.length === 1 ? 'person is' : 'people are'} still unplaced. A full reconstruction is the surest way to name the killer.`);
      if (rv.clashes.length) lines.push(`${rv.clashes.length === 1 ? 'Two people share' : 'Some people share'} a row or column on your map (${nameOf(p, rv.clashes[0][0])} and ${nameOf(p, rv.clashes[0][1])}).`);
      if (rv.brokenCards.length) lines.push(`Your map contradicts the evidence of: ${rv.brokenCards.map((i) => nameOf(p, i)).join(', ')}.`);
      if (rv.brokenNotes.length) lines.push(`Your map contradicts ${rv.brokenNotes.length === 1 ? "one of the Chief's notes" : "the Chief's notes"}.`);
      if (person !== vic && pl[vic] >= 0 && pl[person] >= 0) {
        const vr = m.room[pl[vic]];
        if (m.room[pl[person]] !== vr) lines.push(`Even on your own map, ${who} wasn't in the same area as the victim.`);
        else {
          const others = pl.filter((c, i) => i !== vic && i !== person && c >= 0 && m.room[c] === vr).length;
          if (others > 0) lines.push(`On your map ${who} wasn't alone with the victim. Someone else was in that area too.`);
        }
      } else if (person !== vic && pl[person] < 0) lines.push(`You haven't placed ${who} yet, so there's nothing tying them to the victim.`);
      if (!lines.length || (lines.length === 1 && person === vic)) lines.push('The evidence does not support this accusation. Re-check your deductions.');
      set({ mistakes: s.mistakes + 1, accusations: [...s.accusations, person] });
      return { ok: false, title: `The case against ${who} falls apart`, lines };
    },

    highlight(h) {
      const s = get();
      set({
        hlRow: h.row === undefined ? s.hlRow : h.row,
        hlCol: h.col === undefined ? s.hlCol : h.col,
        hlRoom: h.room === undefined ? s.hlRoom : h.room,
      });
    },

    showToast(text) {
      set({ toast: { text, id: toastId++ } });
    },

    setCoachCells(c) {
      set({ coachCells: c });
    },

    inspect(cell) {
      set({ inspected: cell });
    },

    showRef(ref) {
      const s = get();
      const p = s.puzzle;
      if (!p || !ref) return void set({ mark: null });
      if (ref.k === 'person') {
        // select (and so locate) that character
        set({ selected: ref.p, mark: null, hlRoom: null });
        if (s.placements[ref.p] < 0) get().showToast(`${p.people[ref.p].name} selected. Not placed yet: tap a square to place them.`);
        return;
      }
      if (ref.k === 'corner' || ref.k === 'edge') return;
      const cells = refCells(p, ref);
      const label =
        ref.k === 'room'
          ? `the ${p.rooms[ref.room].name}`
          : ref.k === 'kind'
            ? `${KINDS[ref.kind].plural} (${new Set(cells.map((c) => p.cells[c].obj)).size} on the map)`
            : ref.k === 'tag'
              ? `areas ${tagPhrase(p.theme, ref.tag).replace(/^in /, 'that are ')}`
              : `windows (${cells.length} on the map)`;
      const same = s.mark && JSON.stringify(s.mark.ref) === JSON.stringify(ref);
      set({ mark: same ? null : { ref, cells, style: ref.k === 'room' || ref.k === 'tag' ? 'area' : 'object', label }, hlRoom: null });
    },

    clearHighlights() {
      set({ mark: null, hlRow: null, hlCol: null, hlRoom: null, inspected: null });
    },

    setMistakeCheck(on) {
      set({ mistakeCheck: on, checkUsed: get().checkUsed || (on && !get().tutorial) });
      set({ wrong: computeWrong(get()) });
    },
  };
});

/** Autosave: persist the investigation whenever it changes (throttled). */
let saveTimer: number | null = null;
let savedPuzzle = '';
useGame.subscribe((s) => {
  if (!s.puzzle || s.status !== 'playing') return;
  if (saveTimer !== null) return;
  saveTimer = window.setTimeout(() => {
    saveTimer = null;
    const g = useGame.getState();
    if (!g.puzzle || g.status !== 'playing') return;
    if (savedPuzzle !== g.puzzle.fingerprint) {
      save(PUZZLE_KEY, g.puzzle);
      savedPuzzle = g.puzzle.fingerprint;
    }
    save(SAVE_KEY, {
      fingerprint: g.puzzle.fingerprint,
      placements: g.placements,
      crosses: g.crosses,
      notes: g.notes,
      struck: g.struck,
      notebook: g.notebook,
      elapsed: g.elapsed,
      hintsUsed: g.hintsUsed,
      mistakes: g.mistakes,
      wrongSeen: g.wrongSeen,
      accusations: g.accusations,
      daily: g.daily,
      tutorial: g.tutorial,
      storyAvoid: g.storyAvoid,
      mistakeCheck: g.mistakeCheck,
      checkUsed: g.checkUsed,
      status: g.status,
    });
  }, 400);
});

export function savedGameSummary(): { title: string; code: string; difficulty: string; theme: string; placed: number; total: number; elapsed: number } | null {
  const saved = loadSaved();
  if (!saved || !saved.puzzle || saved.status === 'solved') return null;
  const p = saved.puzzle;
  return { title: p.story.title, code: p.code, difficulty: p.difficulty, theme: p.theme, placed: (saved.placements ?? []).filter((c) => c >= 0).length, total: p.people.length, elapsed: saved.elapsed ?? 0 };
}
