import { generate, layoutSignature, encodeCode } from '../engine/generator';
import { THEMES } from '../engine/themes';
import { hash32 } from '../engine/rng';
import { CURRENT_RULES, type Difficulty, type Puzzle, type RulesVersion } from '../engine/types';
import { dayKey } from './progress';

/**
 * Puzzle generation client. Each request runs in its own Web Worker so the
 * interface never freezes; if workers are unavailable it falls back to the
 * main thread (after yielding a frame so a loading screen can paint).
 */

let workerOk = typeof Worker !== 'undefined';
let nextId = 1;

function viaWorker(difficulty: Difficulty, theme: string, seed: number, rules: RulesVersion): Promise<Puzzle> {
  return new Promise((resolve, reject) => {
    let w: Worker;
    try {
      w = new Worker(new URL('../engine/worker.ts', import.meta.url), { type: 'module' });
    } catch (e) {
      reject(e);
      return;
    }
    const id = nextId++;
    const done = () => w.terminate();
    w.onmessage = (e: MessageEvent<{ id: number; puzzle?: Puzzle; error?: string }>) => {
      if (e.data.id !== id) return;
      done();
      if (e.data.puzzle) resolve(e.data.puzzle);
      else reject(new Error(e.data.error ?? 'generation failed'));
    };
    w.onerror = (ev) => {
      done();
      ev.preventDefault?.();
      reject(new Error('worker error'));
    };
    w.postMessage({ id, difficulty, theme, seed, rules });
  });
}

function onMain(difficulty: Difficulty, theme: string, seed: number, rules: RulesVersion): Promise<Puzzle> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(generate({ difficulty, theme, seed, rules }));
      } catch (e) {
        reject(e);
      }
    }, 30);
  });
}

export async function generateCase(difficulty: Difficulty, theme: string, seed: number, rules: RulesVersion = CURRENT_RULES): Promise<Puzzle> {
  if (workerOk) {
    try {
      return await viaWorker(difficulty, theme, seed, rules);
    } catch (e) {
      if (String(e).includes('generation failed')) throw e;
      workerOk = false;
    }
  }
  return onMain(difficulty, theme, seed, rules);
}

export function randomSeed(): number {
  try {
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return a[0] % 78364164096; // fits 7 base-36 characters
  } catch {
    return Math.floor(Math.random() * 0xffffffff);
  }
}

export function pickTheme(choice: string, avoid: string[] = []): string {
  if (choice !== 'random') return choice;
  const pool = THEMES.map((t) => t.id).filter((id) => !avoid.includes(id));
  const list = pool.length ? pool : THEMES.map((t) => t.id);
  return list[randomSeed() % list.length];
}

/**
 * Fresh case that the player has not seen recently: re-seeds when the
 * fingerprint or the exact floorplan was played before.
 */
export async function freshCase(difficulty: Difficulty, themeChoice: string, recentFp: string[], recentLayouts: string[], recentThemes: string[]): Promise<Puzzle> {
  const fp = new Set(recentFp),
    lay = new Set(recentLayouts);
  let last: Puzzle | null = null;
  for (let i = 0; i < 6; i++) {
    const theme = pickTheme(themeChoice, recentThemes.slice(0, 4));
    let p: Puzzle;
    try {
      p = await generateCase(difficulty, theme, randomSeed() >>> 0);
    } catch {
      continue;
    }
    last = p;
    if (!fp.has(p.fingerprint) && !lay.has(layoutSignature(p))) return p;
  }
  if (last) return last;
  throw new Error('Could not assemble a case. Please try again.');
}

// ---------------------------------------------------------------- daily

const DAILY_DIFF: Difficulty[] = ['hard', 'easy', 'medium', 'medium', 'hard', 'medium', 'expert']; // Sun..Sat

/** Daily cases up to this day keep rules 1, so every past daily rebuilds exactly as it was played. */
export const DAILY_RULES2_FROM = '2026-12-12';

export function dailyParams(d = new Date()): { key: string; difficulty: Difficulty; theme: string; seed: number; code: string; rules: RulesVersion } {
  const key = dayKey(d);
  const h = hash32('murdergrid-daily|' + key);
  const difficulty = DAILY_DIFF[d.getDay()];
  const theme = THEMES[h % THEMES.length].id;
  const seed = hash32(key + '|seed') % 78364164096;
  const rules: RulesVersion = key >= DAILY_RULES2_FROM ? 2 : 1;
  return { key, difficulty, theme, seed, rules, code: encodeCode(difficulty, theme, seed, rules) };
}

// ---------------------------------------------------------------- prefetch

let pre: { key: string; promise: Promise<Puzzle> } | null = null;

/** Quietly generate the next case in the background so "New case" is instant. */
export function prefetchCase(difficulty: Difficulty, themeChoice: string, recentFp: string[], recentLayouts: string[], recentThemes: string[]): void {
  const key = `${difficulty}|${themeChoice}`;
  if (pre?.key === key) return;
  const promise = freshCase(difficulty, themeChoice, recentFp, recentLayouts, recentThemes);
  pre = { key, promise };
  promise.catch(() => {
    if (pre?.promise === promise) pre = null;
  });
}

export function takePrefetched(difficulty: Difficulty, themeChoice: string): Promise<Puzzle> | null {
  if (pre && pre.key === `${difficulty}|${themeChoice}`) {
    const p = pre.promise;
    pre = null;
    return p;
  }
  return null;
}
