/**
 * Saving. Everything goes to the browser's localStorage when it is allowed
 * (and in the Android app, where it always is). When the game runs inside
 * claude.ai and the player is signed in, the same keys are also kept in the
 * player's own private cloud storage, so progress survives closing the page
 * and follows them to other devices.
 */
const PREFIX = 'murdergrid:';
const STAMPS = '__stamps';
const memory = new Map<string, string>();

function ls(): Storage | null {
  try {
    const s = window.localStorage;
    const k = PREFIX + '__probe';
    s.setItem(k, '1');
    s.removeItem(k);
    return s;
  } catch {
    return null;
  }
}
let store: Storage | null | undefined;
function get(): Storage | null {
  if (store === undefined) store = typeof window === 'undefined' ? null : ls();
  return store;
}

function readRaw(key: string): string | null {
  try {
    return get()?.getItem(PREFIX + key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}
function writeRaw(key: string, raw: string | null): void {
  if (raw === null) memory.delete(key);
  else memory.set(key, raw);
  try {
    if (raw === null) get()?.removeItem(PREFIX + key);
    else get()?.setItem(PREFIX + key, raw);
  } catch {
    /* full or blocked: the memory copy still works for this visit */
  }
}

/** When each key was last changed by the player on this device. */
function stamps(): Record<string, number> {
  try {
    return JSON.parse(readRaw(STAMPS) ?? '{}') as Record<string, number>;
  } catch {
    return {};
  }
}
function stamp(key: string, t: number): void {
  writeRaw(STAMPS, JSON.stringify({ ...stamps(), [key]: t }));
}

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = readRaw(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown): boolean {
  const raw = JSON.stringify(value);
  writeRaw(key, raw);
  const t = Date.now();
  stamp(key, t);
  cloudPut(key, raw, t);
  return get() !== null;
}

export function remove(key: string): void {
  writeRaw(key, null);
  const t = Date.now();
  stamp(key, t);
  cloudPut(key, null, t);
}

export function storageAvailable(): boolean {
  return get() !== null;
}

// ------------------------------------------------------------ cloud copy

export const SYNCED_KEYS = ['profile', 'settings', 'current', 'current-puzzle'] as const;

export type SaveMode = 'checking' | 'cloud' | 'device' | 'none';
let mode: SaveMode = 'checking';
const listeners = new Set<() => void>();
export function saveMode(): SaveMode {
  if (mode === 'checking') return 'checking';
  return mode === 'cloud' ? 'cloud' : get() ? 'device' : 'none';
}
export function onSaveModeChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function setMode(m: SaveMode) {
  mode = m;
  listeners.forEach((f) => f());
}

interface DocSnap {
  exists: boolean;
  data(): { raw?: string | null; t?: number } | undefined;
}
interface DocRef {
  get(): Promise<DocSnap>;
  set(v: unknown): Promise<unknown>;
}
interface Db {
  doc(path: string): DocRef;
}
interface ClaudeHost {
  use(name: string): Promise<unknown>;
}

let db: Db | null = null;
let base = '';
let ready = false;
// one write at a time per key; newer values wait their turn
const busy = new Set<string>();
const queued = new Map<string, { raw: string | null; t: number }>();

function cloudPut(key: string, raw: string | null, t: number): void {
  if (!(SYNCED_KEYS as readonly string[]).includes(key)) return;
  queued.set(key, { raw, t });
  if (!ready) return;
  // gather quick bursts of moves into one write
  clearTimeout(timers.get(key));
  timers.set(key, setTimeout(() => void flush(key), 1200));
}
const timers = new Map<string, ReturnType<typeof setTimeout>>();

async function flush(key: string): Promise<void> {
  if (!db || busy.has(key)) return;
  const next = queued.get(key);
  if (!next) return;
  queued.delete(key);
  busy.add(key);
  try {
    await db.doc(`${base}/${key}`).set({ raw: next.raw, t: next.t });
  } catch {
    // keep the newest value and try again later
    if (!queued.has(key)) queued.set(key, next);
    setTimeout(() => void flush(key), 5000);
  } finally {
    busy.delete(key);
  }
  if (queued.has(key)) void flush(key);
}

/**
 * Connect to the player's private cloud save, if this page is running in
 * claude.ai with a signed-in player. Calls onLoaded if anything newer than
 * this device's copy came down, so the app can refresh what it shows.
 */
export async function startCloudSync(onLoaded: () => void): Promise<void> {
  const host = (window as unknown as { claude?: ClaudeHost }).claude;
  if (!host?.use) {
    setMode('device');
    return;
  }
  const giveUp = setTimeout(() => mode === 'checking' && setMode('device'), 10000);
  try {
    const [d, u] = (await Promise.all([host.use('db'), host.use('user')])) as [Db | null, { id(): Promise<string | null> } | null];
    const id = d && u ? await u.id() : null;
    if (!d || !id) {
      clearTimeout(giveUp);
      setMode('device');
      return;
    }
    db = d;
    base = `data/users/${id}`;
    const local = stamps();
    let changed = false;
    for (const key of SYNCED_KEYS) {
      const snap = await db.doc(`${base}/${key}`).get();
      const remote = snap.exists ? snap.data() : undefined;
      const rt = remote?.t ?? 0;
      const lt = local[key] ?? 0;
      if (remote && rt > lt) {
        // the cloud copy is newer: take it
        writeRaw(key, remote.raw ?? null);
        stamp(key, rt);
        queued.delete(key);
        changed = true;
      } else if (lt > rt && !queued.has(key)) {
        // this device has newer progress the cloud hasn't seen
        queued.set(key, { raw: readRaw(key), t: lt });
      }
    }
    ready = true;
    clearTimeout(giveUp);
    setMode('cloud');
    for (const key of [...queued.keys()]) void flush(key);
    if (changed) onLoaded();
  } catch {
    clearTimeout(giveUp);
    db = null;
    setMode('device');
  }
}
