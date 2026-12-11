import type { Difficulty } from '../engine/types';
import { DIFFICULTIES } from '../engine/types';
import { load, save } from './storage';

/** Save & progression system: settings, XP, ranks, history, achievements, streaks. */

export interface Settings {
  sfx: number;
  music: number;
  muted: boolean;
  showTimer: boolean;
  mistakeCheck: boolean;
  assist: boolean;
  /** Rooms painted in the colour of the person whose room it is. */
  roomColours: boolean;
  /** Bumped when a default changes, so saved settings pick up the new default once. */
  settingsRev: number;
  coords: boolean;
  dyslexic: boolean;
  largeText: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
  /** Graphic content: gore, profanity and blood on the map. Off gives milder wording. */
  gruesome: boolean;
  /** The player has confirmed they are 18 or over. */
  adult: boolean;
  tutorialOffered: boolean;
  lastDifficulty: Difficulty;
  lastTheme: string; // 'random' or theme id
}

export const DEFAULT_SETTINGS: Settings = {
  sfx: 0.7,
  music: 0.35,
  muted: false,
  showTimer: true,
  mistakeCheck: false,
  assist: true,
  roomColours: true,
  settingsRev: 1,
  coords: true,
  dyslexic: false,
  largeText: false,
  highContrast: false,
  reduceMotion: false,
  gruesome: true,
  adult: false,
  tutorialOffered: false,
  lastDifficulty: 'beginner',
  lastTheme: 'random',
};

/**
 * How much help a completion had.
 *  tutorial:   finished inside the guided tutorial
 *  hinted:     used one or more hints
 *  checked:    mistake checking was switched on at some point (reveals wrong placements)
 *  unassisted: solved independently; the only kind that earns unaided bonuses and achievements
 */
export type Assistance = 'tutorial' | 'hinted' | 'checked' | 'unassisted';

export const ASSIST_LABEL: Record<Assistance, string> = {
  tutorial: 'Tutorial (guided)',
  hinted: 'Solved with hints',
  checked: 'Solved with mistake checking',
  unassisted: 'Solved unaided',
};

export function assistanceOf(e: { assist?: Assistance; hints: number }): Assistance {
  return e.assist ?? (e.hints > 0 ? 'hinted' : 'unassisted');
}

export interface HistoryEntry {
  code: string;
  title: string;
  theme: string;
  difficulty: Difficulty;
  date: string; // ISO
  ms: number;
  hints: number;
  mistakes: number;
  xp: number;
  daily: string | null;
  murderer: string;
  victim: string;
  /** Missing on entries saved before this was tracked: see assistanceOf(). */
  assist?: Assistance;
  /** The motive in the confession (missing on older entries). */
  motive?: string;
}

export interface DiffStats {
  solved: number;
  bestMs: number;
  totalMs: number;
  noHint: number;
}

export const PROFILE_SCHEMA = 2;

export interface Profile {
  /** Save format version; profiles from before versioning are migrated on load. */
  schema?: number;
  xp: number;
  started: number;
  history: HistoryEntry[];
  achievements: Record<string, string>;
  streak: { current: number; best: number; lastDay: string };
  dailyStreak: { current: number; best: number; lastDay: string };
  daily: Record<string, { code: string; ms: number }>;
  stats: Record<Difficulty, DiffStats>;
  themes: Record<string, number>;
  recentFp: string[];
  recentLayouts: string[];
}

function emptyStats(): Record<Difficulty, DiffStats> {
  const o = {} as Record<Difficulty, DiffStats>;
  for (const d of DIFFICULTIES) o[d] = { solved: 0, bestMs: 0, totalMs: 0, noHint: 0 };
  return o;
}

export function defaultProfile(): Profile {
  return {
    schema: PROFILE_SCHEMA,
    xp: 0,
    started: 0,
    history: [],
    achievements: {},
    streak: { current: 0, best: 0, lastDay: '' },
    dailyStreak: { current: 0, best: 0, lastDay: '' },
    daily: {},
    stats: emptyStats(),
    themes: {},
    recentFp: [],
    recentLayouts: [],
  };
}

export function loadSettings(): Settings {
  const saved = load<Partial<Settings>>('settings', {});
  const s = { ...DEFAULT_SETTINGS, ...saved };
  // rev 1: shading eliminated squares became the default, for existing players too (they can still switch it off)
  if ((saved.settingsRev ?? 0) < 1) {
    s.assist = true;
    s.settingsRev = 1;
  }
  return s;
}
export function saveSettings(s: Settings): void {
  save('settings', s);
}

/**
 * Bring an older saved profile up to date without losing anything: XP, ranks,
 * achievements and history are all kept. History entries gain an explicit
 * assistance label worked out from what was recorded at the time.
 */
export function migrateProfile(p: Partial<Profile>): Profile {
  const d = defaultProfile();
  const out: Profile = { ...d, ...p, stats: { ...d.stats, ...(p.stats ?? {}) }, streak: { ...d.streak, ...(p.streak ?? {}) }, dailyStreak: { ...d.dailyStreak, ...(p.dailyStreak ?? {}) } };
  for (const k of DIFFICULTIES) out.stats[k] = { ...emptyStats()[k], ...out.stats[k] };
  out.history = (out.history ?? []).map((e) => ({ ...e, assist: assistanceOf(e) }));
  out.schema = PROFILE_SCHEMA;
  return out;
}

export function loadProfile(): Profile {
  return migrateProfile(load<Partial<Profile>>('profile', {}));
}
export function saveProfile(p: Profile): void {
  save('profile', p);
}

// ---------------------------------------------------------------- ranks

export const RANKS = [
  { name: 'Rookie', xp: 0 },
  { name: 'Investigator', xp: 400 },
  { name: 'Detective', xp: 1200 },
  { name: 'Inspector', xp: 2800 },
  { name: 'Chief Inspector', xp: 5500 },
  { name: 'Master Detective', xp: 10000 },
];

export function rankOf(xp: number): { index: number; name: string; next: { name: string; xp: number } | null; progress: number; floor: number } {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++;
  const next = RANKS[i + 1] ?? null;
  const floor = RANKS[i].xp;
  return { index: i, name: RANKS[i].name, next, floor, progress: next ? (xp - floor) / (next.xp - floor) : 1 };
}

export const BASE_XP: Record<Difficulty, number> = { beginner: 60, easy: 100, medium: 170, hard: 260, expert: 400 };

export const TUTORIAL_XP = 50;

export function xpFor(d: Difficulty, hints: number, mistakes: number, daily: boolean, assist: Assistance = hints > 0 ? 'hinted' : 'unassisted'): { total: number; parts: { label: string; value: number }[] } {
  if (assist === 'tutorial') return { total: TUTORIAL_XP, parts: [{ label: 'Tutorial completed (guided, no bonuses)', value: TUTORIAL_XP }] };
  const base = BASE_XP[d];
  const parts: { label: string; value: number }[] = [{ label: `${d[0].toUpperCase() + d.slice(1)} case solved`, value: base }];
  if (assist === 'unassisted') parts.push({ label: 'Unaided: no hints', value: Math.round(base * 0.25) });
  else if (hints > 0) parts.push({ label: `Hints used (${hints})`, value: -Math.round(base * Math.min(0.6, hints * 0.08)) });
  if (assist === 'checked') parts.push({ label: 'Mistake checking on: no unaided bonus', value: 0 });
  else if (mistakes === 0) parts.push({ label: 'No mistakes', value: Math.round(base * 0.15) });
  if (mistakes > 0) parts.push({ label: `Mistakes (${mistakes})`, value: -Math.round(base * Math.min(0.4, mistakes * 0.1)) });
  if (daily) parts.push({ label: 'Daily case bonus', value: Math.round(base * 0.5) });
  const total = Math.max(10, parts.reduce((a, b) => a + b.value, 0));
  return { total, parts };
}

// ---------------------------------------------------------------- days

export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function prevDay(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d - 1);
  return dayKey(dt);
}
function bump(s: { current: number; best: number; lastDay: string }, today: string) {
  if (s.lastDay === today) return;
  s.current = s.lastDay === prevDay(today) ? s.current + 1 : 1;
  s.best = Math.max(s.best, s.current);
  s.lastDay = today;
}
export function liveStreak(s: { current: number; lastDay: string }, today = dayKey()): number {
  return s.lastDay === today || s.lastDay === prevDay(today) ? s.current : 0;
}

// ---------------------------------------------------------------- achievements

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  icon: string; // icon id for <Icon>
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'graduate', name: 'Graduate', desc: 'Finish the guided tutorial.', icon: 'badge' },
  { id: 'first', name: 'First Case Closed', desc: 'Solve your first murder.', icon: 'badge' },
  { id: 'beginner', name: 'Probationer', desc: 'Solve a Beginner case.', icon: 'lens' },
  { id: 'easy', name: 'Sharp Eyes', desc: 'Solve an Easy case.', icon: 'lens' },
  { id: 'medium', name: 'Deductive Mind', desc: 'Solve a Medium case.', icon: 'lens' },
  { id: 'hard', name: 'Hard Evidence', desc: 'Solve a Hard case.', icon: 'lens' },
  { id: 'expert', name: 'The Great Detective', desc: 'Solve an Expert case.', icon: 'crown' },
  { id: 'nohint', name: 'Unaided', desc: 'Solve a Medium or harder case without hints.', icon: 'brain' },
  { id: 'flawless', name: 'Flawless', desc: 'Solve a Hard or Expert case with no hints and no mistakes.', icon: 'star' },
  { id: 'quick', name: 'Swift Justice', desc: 'Solve an Easy or harder case in under 3 minutes without hints.', icon: 'clock' },
  { id: 'daily', name: 'Morning Paper', desc: 'Solve a daily case.', icon: 'calendar' },
  { id: 'streak3', name: 'On the Beat', desc: 'Solve cases on 3 consecutive days.', icon: 'flame' },
  { id: 'streak7', name: 'Relentless', desc: 'Solve cases on 7 consecutive days.', icon: 'flame' },
  { id: 'globe5', name: 'Well Travelled', desc: 'Solve cases in 5 different settings.', icon: 'compass' },
  { id: 'globe15', name: 'Everywhere at Once', desc: 'Solve a case in all 15 settings.', icon: 'compass' },
  { id: 'ten', name: 'Case Load', desc: 'Solve 10 cases.', icon: 'folder' },
  { id: 'fifty', name: 'Veteran of the Force', desc: 'Solve 50 cases.', icon: 'folder' },
  { id: 'rank3', name: 'Promoted', desc: 'Reach the rank of Detective.', icon: 'badge' },
  { id: 'rank6', name: 'Master Detective', desc: 'Reach the highest rank.', icon: 'crown' },
];

export interface SolveResult {
  xp: { total: number; parts: { label: string; value: number }[] };
  before: number;
  after: number;
  unlocked: Achievement[];
  rankUp: string | null;
  assist: Assistance;
}

export function recordSolve(
  profile: Profile,
  e: Omit<HistoryEntry, 'xp' | 'date'>,
  now = new Date(),
): SolveResult {
  const today = dayKey(now);
  const assist = assistanceOf(e);
  const xp = xpFor(e.difficulty, e.hints, e.mistakes, !!e.daily, assist);
  const before = profile.xp;
  profile.xp += xp.total;
  profile.history.unshift({ ...e, assist, xp: xp.total, date: now.toISOString() });
  profile.history = profile.history.slice(0, 300);
  profile.schema = PROFILE_SCHEMA;
  if (assist === 'tutorial') {
    // A guided run is not a solve: no stats, streaks or case achievements, just its own reward.
    const unlocked: Achievement[] = [];
    if (!profile.achievements.graduate) {
      profile.achievements.graduate = now.toISOString();
      unlocked.push(ACHIEVEMENTS.find((a) => a.id === 'graduate')!);
    }
    const rb0 = rankOf(before), ra0 = rankOf(profile.xp);
    saveProfile(profile);
    return { xp, before, after: profile.xp, unlocked, rankUp: ra0.index > rb0.index ? ra0.name : null, assist };
  }
  const solo = assist === 'unassisted';
  const st = profile.stats[e.difficulty];
  st.solved++;
  st.totalMs += e.ms;
  st.bestMs = st.bestMs ? Math.min(st.bestMs, e.ms) : e.ms;
  if (solo) st.noHint++;
  profile.themes[e.theme] = (profile.themes[e.theme] ?? 0) + 1;
  bump(profile.streak, today);
  if (e.daily) {
    bump(profile.dailyStreak, today);
    profile.daily[e.daily] = { code: e.code, ms: e.ms };
  }
  const total = Object.values(profile.stats).reduce((a, b) => a + b.solved, 0);
  const hardish = e.difficulty === 'hard' || e.difficulty === 'expert';
  const checks: Record<string, boolean> = {
    first: total >= 1,
    [e.difficulty]: true,
    nohint: solo && e.difficulty !== 'beginner' && e.difficulty !== 'easy',
    flawless: hardish && solo && e.mistakes === 0,
    quick: e.difficulty !== 'beginner' && e.ms < 180000 && solo,
    daily: !!e.daily,
    streak3: profile.streak.current >= 3,
    streak7: profile.streak.current >= 7,
    globe5: Object.keys(profile.themes).length >= 5,
    globe15: Object.keys(profile.themes).length >= 15,
    ten: total >= 10,
    fifty: total >= 50,
    rank3: rankOf(profile.xp).index >= 2,
    rank6: rankOf(profile.xp).index >= 5,
  };
  const unlocked: Achievement[] = [];
  for (const a of ACHIEVEMENTS) {
    if (checks[a.id] && !profile.achievements[a.id]) {
      profile.achievements[a.id] = now.toISOString();
      unlocked.push(a);
    }
  }
  const rb = rankOf(before),
    ra = rankOf(profile.xp);
  saveProfile(profile);
  return { xp, before, after: profile.xp, unlocked, rankUp: ra.index > rb.index ? ra.name : null, assist };
}

export function rememberPuzzle(profile: Profile, fp: string, layout: string): void {
  profile.recentFp = [fp, ...profile.recentFp.filter((f) => f !== fp)].slice(0, 600);
  profile.recentLayouts = [layout, ...profile.recentLayouts.filter((f) => f !== layout)].slice(0, 300);
  profile.started++;
  saveProfile(profile);
}
