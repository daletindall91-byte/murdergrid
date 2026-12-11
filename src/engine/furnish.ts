import { KINDS } from './catalog';
import { Rng } from './rng';
import type { Theme, RoomType, ObjSpec } from './themes';
import type { PlacedObject, Room, WindowFeature } from './types';

export interface Furnished {
  rooms: Room[];
  objects: PlacedObject[];
  cellObj: Int32Array;
  windows: WindowFeature[];
}

const SIZE_RANK = { S: 0, M: 1, L: 2 } as const;
const DIR_SUFFIX = ['East', 'West', 'North', 'South', 'Upper', 'Lower'];

export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255,
    g = (n >> 8) & 255,
    b = n & 255;
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))));
  r = f(r);
  g = f(g);
  b = f(b);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

export function furnish(rng: Rng, th: Theme, grid: Int16Array, R: number, C: number, K: number): Furnished {
  const roomCells: number[][] = Array.from({ length: K }, () => []);
  for (let i = 0; i < grid.length; i++) roomCells[grid[i]].push(i);

  // ---- choose and assign room types ----
  const pool = rng.shuffle([...th.rooms]);
  const chosen: RoomType[] = [];
  for (let i = 0; i < K; i++) chosen.push(pool[i % pool.length]);
  // ensure at least two different tag-sets so category clues are possible
  const order = roomCells.map((cells, i) => ({ i, size: cells.length + rng.next() * 2 })).sort((a, b) => b.size - a.size);
  const typesSorted = chosen
    .map((t) => ({ t, key: SIZE_RANK[t.size] + rng.next() * 1.4 }))
    .sort((a, b) => b.key - a.key)
    .map((x) => x.t);
  const rooms: Room[] = new Array(K);
  const usedNames = new Set<string>();
  order.forEach(({ i }, rank) => {
    const t = typesSorted[rank];
    let name = rng.shuffle([...t.names]).find((n) => !usedNames.has(n));
    if (!name) {
      const base = t.names[0];
      name = DIR_SUFFIX.map((s) => `${s} ${base}`).find((n) => !usedNames.has(n)) ?? `${base} ${rank}`;
    }
    usedNames.add(name);
    rooms[i] = {
      id: i,
      type: t.id,
      name,
      floor: t.floor,
      tint: shade(t.tint, (rng.next() - 0.5) * 0.12),
      tags: [...t.tags],
      cells: roomCells[i],
      label: { r: 0, c0: 0, c1: 0 },
    };
  });

  // ---- place objects ----
  const cellObj = new Int32Array(R * C).fill(-1);
  const objects: PlacedObject[] = [];
  const inRoom = (r: number, c: number, id: number) => r >= 0 && c >= 0 && r < R && c < C && grid[r * C + c] === id;
  const isBoundary = (i: number) => {
    const r = (i / C) | 0,
      c = i % C,
      id = grid[i];
    return !inRoom(r - 1, c, id) || !inRoom(r + 1, c, id) || !inRoom(r, c - 1, id) || !inRoom(r, c + 1, id);
  };
  const isCorner = (i: number) => {
    const r = (i / C) | 0,
      c = i % C,
      id = grid[i];
    return (!inRoom(r - 1, c, id) || !inRoom(r + 1, c, id)) && (!inRoom(r, c - 1, id) || !inRoom(r, c + 1, id));
  };

  for (const room of rooms) {
    const t = th.rooms.find((x) => x.id === room.type)!;
    const size = room.cells.length;
    const maxCells = Math.max(1, Math.floor(size * 0.5));
    const maxBlock = Math.max(1, Math.floor(size * 0.3));
    let usedCells = 0,
      blockCells = 0;
    const specs: ObjSpec[] = [...t.objs.filter((o) => !o.near), ...t.objs.filter((o) => o.near)];
    for (const spec of specs) {
      const kind = KINDS[spec.kind];
      let n = rng.int(spec.min, spec.max);
      if (size <= 5) n = Math.min(n, spec.min || 0, 1);
      for (let k = 0; k < n; k++) {
        let w = kind.w,
          h = kind.h,
          rot: 0 | 1 = 0;
        if (w !== h && rng.chance(0.5)) {
          [w, h] = [h, w];
          rot = 1;
        }
        const area = w * h;
        if (usedCells + area > maxCells) continue;
        if (!kind.occupiable && blockCells + area > maxBlock) continue;
        const anchors: number[][] = [];
        for (const cell of room.cells) {
          const r0 = (cell / C) | 0,
            c0 = cell % C;
          const fp: number[] = [];
          let ok = true;
          for (let dr = 0; dr < h && ok; dr++)
            for (let dc = 0; dc < w && ok; dc++) {
              const rr = r0 + dr,
                cc = c0 + dc;
              if (!inRoom(rr, cc, room.id) || cellObj[rr * C + cc] >= 0) ok = false;
              else fp.push(rr * C + cc);
            }
          if (ok) anchors.push(fp);
        }
        if (!anchors.length) continue;
        const filterBy = (pred: (fp: number[]) => boolean) => anchors.filter(pred);
        let cands = anchors;
        if (spec.at === 'wall') cands = filterBy((fp) => fp.every(isBoundary));
        else if (spec.at === 'center') cands = filterBy((fp) => fp.every((i) => !isBoundary(i)));
        else if (spec.at === 'corner') cands = filterBy((fp) => fp.some(isCorner));
        if (spec.near) {
          const near = cands.filter((fp) =>
            fp.some((i) => {
              const r = (i / C) | 0,
                c = i % C;
              return [
                [r - 1, c],
                [r + 1, c],
                [r, c - 1],
                [r, c + 1],
              ].some(([rr, cc]) => rr >= 0 && cc >= 0 && rr < R && cc < C && cellObj[rr * C + cc] >= 0 && objects[cellObj[rr * C + cc]].kind === spec.near);
            }),
          );
          if (near.length) cands = near;
        }
        if (!cands.length) cands = spec.at === 'center' ? anchors : [];
        if (!cands.length) continue;
        // avoid hugging other blocking objects too much (keeps rooms readable)
        const fp = rng.weighted(cands, (f) => {
          let crowd = 0;
          for (const i of f) {
            const r = (i / C) | 0,
              c = i % C;
            for (const [rr, cc] of [
              [r - 1, c],
              [r + 1, c],
              [r, c - 1],
              [r, c + 1],
            ])
              if (rr >= 0 && cc >= 0 && rr < R && cc < C && cellObj[rr * C + cc] >= 0) crowd++;
          }
          return spec.near ? 1 : 1 / (1 + crowd * 1.5);
        });
        const id = objects.length;
        const r0 = Math.min(...fp.map((i) => (i / C) | 0));
        const c0 = Math.min(...fp.map((i) => i % C));
        objects.push({ kind: spec.kind, r: r0, c: c0, w, h, rot, variant: rng.int(0, 3) });
        for (const i of fp) cellObj[i] = id;
        usedCells += area;
        if (!kind.occupiable) blockCells += area;
      }
    }
  }

  // ---- windows on the outer walls of indoor rooms ----
  const windows: WindowFeature[] = [];
  for (const room of rooms) {
    const t = th.rooms.find((x) => x.id === room.type)!;
    if (!t.windows) continue;
    const spots: WindowFeature[] = [];
    for (const i of room.cells) {
      if (cellObj[i] >= 0) continue;
      const r = (i / C) | 0,
        c = i % C;
      if (r === 0) spots.push({ r, c, side: 'N' });
      if (r === R - 1) spots.push({ r, c, side: 'S' });
      if (c === 0) spots.push({ r, c, side: 'W' });
      if (c === C - 1) spots.push({ r, c, side: 'E' });
    }
    rng.shuffle(spots);
    const n = Math.min(spots.length, room.cells.length >= 8 ? 2 : 1);
    const taken = new Set<number>();
    for (const s of spots) {
      if (windows.filter((w) => room.cells.includes(w.r * C + w.c)).length >= n) break;
      if (taken.has(s.r * C + s.c)) continue;
      taken.add(s.r * C + s.c);
      windows.push(s);
    }
  }

  // ---- label anchors: the longest horizontal run near the bottom of each room ----
  for (const room of rooms) {
    let best = { r: 0, c0: 0, c1: 0, score: -1 };
    const rowsOf = new Map<number, number[]>();
    for (const i of room.cells) {
      const r = (i / C) | 0;
      if (!rowsOf.has(r)) rowsOf.set(r, []);
      rowsOf.get(r)!.push(i % C);
    }
    for (const [r, cs] of rowsOf) {
      cs.sort((a, b) => a - b);
      let s = cs[0];
      for (let j = 1; j <= cs.length; j++) {
        if (j === cs.length || cs[j] !== cs[j - 1] + 1) {
          const e = cs[j - 1];
          const len = e - s + 1;
          const bottom = !inRoom(r + 1, s, room.id) ? 1 : 0;
          const score = len * 10 + r + bottom * 15;
          if (score > best.score) best = { r, c0: s, c1: e, score };
          if (j < cs.length) s = cs[j];
        }
      }
    }
    room.label = { r: best.r, c0: best.c0, c1: best.c1 };
  }
  return { rooms, objects, cellObj, windows };
}
