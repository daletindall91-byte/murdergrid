import { beforeAll, describe, expect, it } from 'vitest';
import type { Puzzle } from '../src/engine/types';

// minimal browser globals for the store's autosave
const mem = new Map<string, string>();
beforeAll(() => {
  (globalThis as unknown as { window: unknown }).window = Object.assign(globalThis, {
    localStorage: {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
      removeItem: (k: string) => void mem.delete(k),
    },
  });
});

describe('game state', async () => {
  const { generate } = await import('../src/engine/generator');
  const { useGame } = await import('../src/state/game');
  const { KINDS } = await import('../src/engine/catalog');
  const p: Puzzle = generate({ difficulty: 'easy', theme: 'victorian', seed: 2024 });

  it('places, moves, undoes and redoes', () => {
    const g = useGame.getState();
    g.start(p, { daily: null, tutorial: false, mistakeCheck: false });
    const free = p.cells.map((c, i) => (c.obj < 0 ? i : -1)).filter((i) => i >= 0);
    expect(useGame.getState().place(0, free[0])).toBe(true);
    expect(useGame.getState().placements[0]).toBe(free[0]);
    // placing someone else on the same square bumps the first person off
    useGame.getState().place(1, free[0]);
    expect(useGame.getState().placements[0]).toBe(-1);
    expect(useGame.getState().placements[1]).toBe(free[0]);
    useGame.getState().undo();
    expect(useGame.getState().placements[0]).toBe(free[0]);
    expect(useGame.getState().placements[1]).toBe(-1);
    useGame.getState().redo();
    expect(useGame.getState().placements[1]).toBe(free[0]);
  });

  it('tap to place, tap again to take off, and never auto-selects the next person', () => {
    useGame.getState().start(p, { daily: null, tutorial: false, mistakeCheck: false });
    const free = p.cells.map((c, i) => (c.obj < 0 ? i : -1)).filter((i) => i >= 0);
    useGame.getState().setMode('place');
    useGame.getState().select(2);
    useGame.getState().tapCell(free[3]);
    expect(useGame.getState().placements[2]).toBe(free[3]);
    expect(useGame.getState().selected).toBe(null);
    // tapping the person on the map takes them off, with nothing selected
    useGame.getState().tapCell(free[3]);
    expect(useGame.getState().placements[2]).toBe(-1);
    expect(useGame.getState().selected).toBe(null);
    // undo brings them back
    useGame.getState().undo();
    expect(useGame.getState().placements[2]).toBe(free[3]);
  });

  it('refuses blocked squares', () => {
    const blocked = p.cells.findIndex((c) => c.obj >= 0 && !KINDS[p.objects[c.obj].kind].occupiable);
    if (blocked >= 0) expect(useGame.getState().place(2, blocked)).toBe(false);
  });

  it('crosses and pencil notes are undoable', () => {
    const s = useGame.getState();
    s.toggleCross(3);
    expect(useGame.getState().crosses[3]).toBe(1);
    const freeCell = p.cells.findIndex((c) => c.obj < 0);
    useGame.getState().toggleNote(freeCell, 2);
    expect(useGame.getState().notes[freeCell] & 4).toBe(4);
    useGame.getState().undo();
    expect(useGame.getState().notes[freeCell]).toBe(0);
    useGame.getState().undo();
    expect(useGame.getState().crosses[3]).toBe(0);
  });

  it('mistake checking only reports when enabled', () => {
    const s = useGame.getState();
    s.start(p, { daily: null, tutorial: false, mistakeCheck: false });
    const wrong = p.cells.findIndex((c, i) => c.obj < 0 && i !== p.solution[0]);
    useGame.getState().place(0, wrong);
    expect(useGame.getState().wrong).toEqual([]);
    expect(useGame.getState().mistakes).toBe(0);
    useGame.getState().setMistakeCheck(true);
    expect(useGame.getState().wrong).toEqual([0]);
    useGame.getState().place(0, p.solution[0]);
    expect(useGame.getState().wrong).toEqual([]);
  });

  it('three-stage hints end by placing the right person', () => {
    const s = useGame.getState();
    s.start(p, { daily: null, tutorial: false, mistakeCheck: false });
    const h1 = useGame.getState().requestHint()!;
    expect(h1.stage).toBe(1);
    expect(useGame.getState().placements.every((c) => c < 0)).toBe(true);
    useGame.getState().requestHint();
    const h3 = useGame.getState().requestHint()!;
    expect(h3.stage).toBe(3);
    expect(useGame.getState().placements[h3.hint.person]).toBe(p.solution[h3.hint.person]);
    expect(useGame.getState().hintsUsed).toBe(3);
  });

  it('wrong accusations give feedback without naming the murderer; right one solves', () => {
    const s = useGame.getState();
    s.start(p, { daily: null, tutorial: false, mistakeCheck: false });
    const innocent = p.people.findIndex((x, i) => !x.victim && i !== p.murderer);
    const fb = useGame.getState().accuse(innocent);
    expect(fb.ok).toBe(false);
    expect(fb.lines.join(' ')).not.toContain(p.people[p.murderer].name);
    expect(useGame.getState().mistakes).toBe(1);
    expect(useGame.getState().status).toBe('playing');
    expect(useGame.getState().accuse(p.murderer).ok).toBe(true);
    expect(useGame.getState().status).toBe('solved');
  });

  it('autosaves and restores an investigation', async () => {
    const s = useGame.getState();
    s.start(p, { daily: null, tutorial: false, mistakeCheck: false });
    useGame.getState().place(1, p.solution[1]);
    useGame.getState().toggleStrike(0);
    await new Promise((r) => setTimeout(r, 600));
    useGame.setState({ puzzle: null, placements: [] });
    expect(useGame.getState().restore()).toBe(true);
    expect(useGame.getState().puzzle?.fingerprint).toBe(p.fingerprint);
    expect(useGame.getState().placements[1]).toBe(p.solution[1]);
    expect(useGame.getState().struck[0]).toBe(true);
  });
});
