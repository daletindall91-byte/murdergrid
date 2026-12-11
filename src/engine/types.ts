export type Difficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';
export const DIFFICULTIES: Difficulty[] = ['beginner', 'easy', 'medium', 'hard', 'expert'];
export type Dir = 'N' | 'S' | 'E' | 'W';
export type Pronoun = 'he' | 'she' | 'they';
export type Side = 'N' | 'S' | 'E' | 'W';

/** A kind of object that can appear on the board. */
export interface ObjectKind {
  id: string;
  name: string;
  plural: string;
  article: 'a' | 'an';
  /** Characters may stand / sit on it. Otherwise it blocks its squares. */
  occupiable: boolean;
  /** Verb phrase used for occupying clues: "sitting in", "on", "lying on"... */
  verb: string;
  /** Default footprint (before rotation). */
  w: number;
  h: number;
  /** Art key used by the renderer. */
  art: string;
}

export interface PlacedObject {
  kind: string;
  r: number;
  c: number;
  w: number;
  h: number;
  /** 0 = default orientation, 1 = rotated 90 degrees. */
  rot: 0 | 1;
  variant: number;
}

export interface CellInfo {
  room: number;
  /** index into puzzle.objects, -1 when empty */
  obj: number;
}

export interface Room {
  id: number;
  type: string;
  name: string;
  floor: string;
  tint: string;
  tags: string[];
  cells: number[];
  /** Label anchor: row and column span where the name plaque sits. */
  label: { r: number; c0: number; c1: number };
}

export interface WindowFeature {
  r: number;
  c: number;
  side: Side;
}

export interface PortraitLook {
  skin: number;
  hair: number;
  hairColor: number;
  facialHair: number;
  eyes: number;
  brows: number;
  mouth: number;
  outfit: string;
  outfitColor: string;
  accentColor: string;
  headwear: string;
  accessory: string;
  age: number; // 0 young, 1 adult, 2 elder
  feminine: boolean;
}

export interface Person {
  id: number;
  name: string;
  pronoun: Pronoun;
  role: string;
  look: PortraitLook;
  victim: boolean;
  initial: string;
}

/** Clue atoms. `p` and `q` are person ids. */
export type Atom =
  | { t: 'inRoom'; p: number; room: number }
  | { t: 'notInRoom'; p: number; room: number }
  | { t: 'inTag'; p: number; tag: string }
  | { t: 'on'; p: number; kind: string }
  | { t: 'onlyOn'; p: number; kind: string }
  | { t: 'standing'; p: number }
  | { t: 'beside'; p: number; kind: string }
  | { t: 'notBeside'; p: number; kind: string }
  | { t: 'window'; p: number }
  | { t: 'corner'; p: number }
  | { t: 'edge'; p: number }
  | { t: 'alone'; p: number }
  | { t: 'dir'; p: number; q: number; dir: Dir }
  | { t: 'rowGap'; p: number; q: number; k: number }
  | { t: 'sameRoom'; p: number; q: number }
  | { t: 'diffRoom'; p: number; q: number }
  | { t: 'diag'; p: number; q: number }
  | { t: 'roomCount'; room: number; k: number }
  | { t: 'victim'; p: number };

export interface ClueCard {
  person: number;
  atoms: Atom[];
}

export interface Story {
  title: string;
  intro: string;
  discovery: string;
  closing: string;
}

export interface Rating {
  score: number;
  maxLevel: number;
  steps: number;
  levelCounts: number[];
}

/**
 * Rule set a case was generated under. Old cases keep their rules forever.
 *  1: "beside" counts any orthogonal neighbour, even through a wall.
 *  2: "beside" needs an orthogonal neighbour in the same room (no wall between).
 */
export type RulesVersion = 1 | 2;
export const CURRENT_RULES: RulesVersion = 2;

export interface Puzzle {
  version: number;
  /** Missing on cases saved before rule versioning, which means 1. */
  rules?: RulesVersion;
  code: string;
  seed: number;
  difficulty: Difficulty;
  theme: string;
  rows: number;
  cols: number;
  cells: CellInfo[];
  rooms: Room[];
  objects: PlacedObject[];
  windows: WindowFeature[];
  people: Person[];
  victim: number;
  murderer: number;
  cards: ClueCard[];
  notes: Atom[];
  solution: number[];
  story: Story;
  rating: Rating;
  fingerprint: string;
  emptyRows: number;
  emptyCols: number;
}
