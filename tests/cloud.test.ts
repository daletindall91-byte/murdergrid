import { beforeEach, describe, expect, it, vi } from 'vitest';

// A stand-in for the claude.ai db: an in-memory map of documents.
function fakeHost(docs: Map<string, unknown>, id: string | null = 'u1') {
  return {
    use: async (name: string) =>
      name === 'user'
        ? { id: async () => id }
        : {
            doc: (path: string) => ({
              get: async () => ({ exists: docs.has(path), data: () => docs.get(path) as never }),
              set: async (v: unknown) => void docs.set(path, v),
            }),
          },
  };
}

describe('cloud save', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useRealTimers();
  });

  it('loads newer progress from the cloud and pushes new saves back', async () => {
    const docs = new Map<string, unknown>();
    docs.set('data/users/u1/profile', { raw: JSON.stringify({ xp: 999 }), t: Date.now() - 1000 });
    (globalThis as { window?: unknown }).window = { claude: fakeHost(docs) };
    const st = await import('../src/state/storage');
    let refreshed = false;
    await st.startCloudSync(() => (refreshed = true));
    expect(refreshed).toBe(true);
    expect(st.saveMode()).toBe('cloud');
    expect(st.load<{ xp: number }>('profile', { xp: 0 }).xp).toBe(999);

    vi.useFakeTimers();
    st.save('settings', { muted: true });
    st.save('settings', { muted: false });
    await vi.advanceTimersByTimeAsync(2000);
    const saved = docs.get('data/users/u1/settings') as { raw: string };
    expect(JSON.parse(saved.raw)).toEqual({ muted: false });
  });

  it('keeps newer local progress made before the cloud answered', async () => {
    const docs = new Map<string, unknown>();
    docs.set('data/users/u1/profile', { raw: JSON.stringify({ xp: 5 }), t: 1 });
    (globalThis as { window?: unknown }).window = { claude: fakeHost(docs) };
    const st = await import('../src/state/storage');
    st.save('profile', { xp: 50 });
    await st.startCloudSync(() => {});
    expect(st.load<{ xp: number }>('profile', { xp: 0 }).xp).toBe(50);
    await new Promise((r) => setTimeout(r, 20));
    expect(JSON.parse((docs.get('data/users/u1/profile') as { raw: string }).raw)).toEqual({ xp: 50 });
  });

  it('falls back to this device when nobody is signed in', async () => {
    (globalThis as { window?: unknown }).window = { claude: fakeHost(new Map(), null) };
    const st = await import('../src/state/storage');
    await st.startCloudSync(() => {});
    expect(st.saveMode()).not.toBe('cloud');
  });
});
