import { bloodDecals } from '../art/blood';
import { drawObject } from '../art/traced';
import { Fragment, memo, useMemo, type JSX } from 'react';
import { ART, FABRICS } from '../art/objects';
import { FLOORS, OUTDOOR_FLOORS } from '../art/floors';
import { PortraitG } from '../art/portrait';
import { FLOOR_TEXTURE, SurfaceDefs, floorDetails } from '../art/surface';
import { KINDS } from '../engine/catalog';
import { shade } from '../engine/furnish';
import { theme as getTheme } from '../engine/themes';
import type { Puzzle } from '../engine/types';
import { homes, NO_ROOM } from '../engine/homes';

export const CELL = 100;
export const MARGIN = 54;

export const PERSON_COLORS = ['#c0392b', '#2e86c1', '#28b463', '#d68910', '#8e44ad', '#17a589', '#cb4335', '#2471a3', '#b7950b', '#7d3c98', '#148f77', '#ca6f1e', '#5d6d7e', '#a93226', '#1f618d', '#7b7d2a'];

let roomColoursOn = true;
/** Rooms coloured by owner (Settings). Off brings back one colour per person. */
export function setRoomColours(on: boolean) {
  roomColoursOn = on;
}

/** "Kitchen, yellow" for someone with a room of their own, or null. */
export function ownRoomText(p: Puzzle, k: number): string | null {
  if (!roomColoursOn) return null;
  const h = homes(p);
  const c = h.colour[k];
  return c && h.home[k] >= 0 ? `${p.rooms[h.home[k]].name}, ${c.name.toLowerCase()}` : null;
}

/** A person's colour: their room's colour, or neutral if they have no room of their own. */
export function personColor(p: Puzzle, k: number): string {
  if (!roomColoursOn) return PERSON_COLORS[k % PERSON_COLORS.length];
  return homes(p).colour[k]?.hex ?? NO_ROOM;
}

interface Seg {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  outer: boolean;
}

function wallSegments(p: Puzzle): Seg[] {
  const { rows: R, cols: C } = p;
  const room = (r: number, c: number) => (r < 0 || c < 0 || r >= R || c >= C ? -1 : p.cells[r * C + c].room);
  const segs: Seg[] = [];
  // horizontal edges (between row r-1 and r)
  for (let r = 0; r <= R; r++) {
    let start = -1;
    for (let c = 0; c <= C; c++) {
      const wall = c < C && room(r - 1, c) !== room(r, c);
      if (wall && start < 0) start = c;
      if ((!wall || (c < C && start >= 0 && c > start && (room(r - 1, c) !== room(r - 1, c - 1) || room(r, c) !== room(r, c - 1)))) && start >= 0) {
        segs.push({ x1: start * CELL, y1: r * CELL, x2: c * CELL, y2: r * CELL, outer: r === 0 || r === R });
        start = wall ? c : -1;
      }
    }
  }
  for (let c = 0; c <= C; c++) {
    let start = -1;
    for (let r = 0; r <= R; r++) {
      const wall = r < R && room(r, c - 1) !== room(r, c);
      if (wall && start < 0) start = r;
      if ((!wall || (r < R && start >= 0 && r > start && (room(r, c - 1) !== room(r - 1, c - 1) || room(r, c) !== room(r - 1, c)))) && start >= 0) {
        segs.push({ x1: c * CELL, y1: start * CELL, x2: c * CELL, y2: r * CELL, outer: c === 0 || c === C });
        start = wall ? r : -1;
      }
    }
  }
  return segs;
}

export function roomPath(p: Puzzle, roomId: number): string {
  const C = p.cols;
  return p.rooms[roomId].cells.map((i) => `M${(i % C) * CELL} ${Math.floor(i / C) * CELL}h${CELL}v${CELL}h-${CELL}z`).join('');
}

/** Outline path of a single room (its boundary edges). */
export function roomOutline(p: Puzzle, roomId: number): string {
  const { rows: R, cols: C } = p;
  const inR = (r: number, c: number) => r >= 0 && c >= 0 && r < R && c < C && p.cells[r * C + c].room === roomId;
  let d = '';
  for (const i of p.rooms[roomId].cells) {
    const r = Math.floor(i / C),
      c = i % C;
    const x = c * CELL,
      y = r * CELL;
    if (!inR(r - 1, c)) d += `M${x} ${y}h${CELL}`;
    if (!inR(r + 1, c)) d += `M${x} ${y + CELL}h${CELL}`;
    if (!inR(r, c - 1)) d += `M${x} ${y}v${CELL}`;
    if (!inR(r, c + 1)) d += `M${x + CELL} ${y}v${CELL}`;
  }
  return d;
}

/** Outline of any set of squares (used for areas, area types and highlights). */
export function cellsOutline(p: Puzzle, cells: number[]): string {
  const { rows: R, cols: C } = p;
  const set = new Set(cells);
  const inS = (r: number, c: number) => r >= 0 && c >= 0 && r < R && c < C && set.has(r * C + c);
  let d = '';
  for (const i of cells) {
    const r = Math.floor(i / C), c = i % C, x = c * CELL, y = r * CELL;
    if (!inS(r - 1, c)) d += `M${x} ${y}h${CELL}`;
    if (!inS(r + 1, c)) d += `M${x} ${y + CELL}h${CELL}`;
    if (!inS(r, c - 1)) d += `M${x} ${y}v${CELL}`;
    if (!inS(r, c + 1)) d += `M${x + CELL} ${y}v${CELL}`;
  }
  return d;
}

/**
 * Where a room's name plaque goes: the longest run of empty floor in one row
 * of the room, so the plaque doesn't sit on top of furniture.
 */
export function labelSpot(p: Puzzle, roomId: number): { r: number; c0: number; c1: number } {
  const C = p.cols;
  const room = p.rooms[roomId];
  let best = room.label, bestScore = -1;
  const rows = new Map<number, number[]>();
  for (const i of room.cells) {
    const r = Math.floor(i / C);
    if (!rows.has(r)) rows.set(r, []);
    rows.get(r)!.push(i % C);
  }
  for (const [r, cs] of rows) {
    cs.sort((a, b) => a - b);
    let start = -1;
    for (let k = 0; k <= cs.length; k++) {
      const c = cs[k];
      const empty = k < cs.length && p.cells[r * C + c].obj < 0 && (start < 0 || c === cs[k - 1] + 1);
      if (empty && start < 0) start = c;
      if (!empty && start >= 0) {
        const c1 = cs[k - 1];
        const len = c1 - start + 1;
        const score = len * 10 + (r === room.label.r ? 3 : 0) - Math.abs(r - room.label.r) * 0.1;
        if (score > bestScore) { bestScore = score; best = { r, c0: start, c1 }; }
        start = k < cs.length && p.cells[r * C + c].obj < 0 ? c : -1;
      }
    }
  }
  return best;
}

interface StaticProps {
  puzzle: Puzzle;
  labelUnits: number;
  showCoords: boolean;
  highContrast: boolean;
  showLabels: boolean;
  graphic: boolean;
  roomColours: boolean;
}

const StaticLayer = memo(function StaticLayer({ puzzle: p, labelUnits, showCoords, highContrast, showLabels, graphic, roomColours }: StaticProps) {
  const th = getTheme(p.theme);
  const own = roomColours ? homes(p) : null;
  const W = p.cols * CELL,
    H = p.rows * CELL;
  const segs = useMemo(() => wallSegments(p), [p]);
  const wallPath = (outer: boolean) => segs.filter((s) => s.outer === outer).map((s) => `M${s.x1} ${s.y1}L${s.x2} ${s.y2}`).join('');
  const allWalls = segs.map((s) => `M${s.x1} ${s.y1}L${s.x2} ${s.y2}`).join('');
  const pid = `b${p.fingerprint}`;
  const objs: JSX.Element[] = [];
  p.objects.forEach((o, i) => {
    const k = KINDS[o.kind];
    const art = ART[k.art];
    if (!art) return;
    const dw = o.rot ? o.h : o.w,
      dh = o.rot ? o.w : o.h;
    const acc = o.kind === 'chair' || o.kind === 'armchair' || o.kind === 'sofa' || o.kind === 'bed' || o.kind === 'rug' || o.kind === 'cushion' || o.kind === 'couch' || o.kind === 'tent' ? FABRICS[(o.variant + i) % FABRICS.length] : th.accent;
    const inner = drawObject(k.art, { w: dw, h: dh, v: o.variant + i, acc, th: p.theme });
    const tx = o.c * CELL,
      ty = o.r * CELL;
    const tr = o.rot ? `translate(${tx + o.w * CELL} ${ty}) rotate(90)` : `translate(${tx} ${ty})`;
    const floorish = k.id === 'rug';
    objs.push(
      <g key={i} transform={tr} filter={floorish ? undefined : `url(#${pid}-shadow)`}>
        <g filter={`url(#${pid}-mat)`}>{inner}</g>
      </g>,
    );
  });
  return (
    <g>
      <defs>
        <radialGradient id={`${pid}-vig`} cx="50%" cy="50%" r="75%">
          <stop offset="55%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={highContrast ? 0 : 0.5} />
        </radialGradient>
        {p.rooms.map((r) => (
          <Fragment key={r.id}>{(FLOORS[r.floor] ?? FLOORS.wood)(`${pid}-fl${r.id}`, r.tint)}</Fragment>
        ))}
        <SurfaceDefs pid={pid} />
        <filter id={`${pid}-shadow`} x="-20%" y="-20%" width="150%" height="150%">
          <feDropShadow dx="4" dy="6" stdDeviation="3.5" floodColor="#140c06" floodOpacity="0.42" />
        </filter>
        {/* slight hand-inked wobble for walls, so lines don't look ruler-perfect */}
        <filter id={`${pid}-ink`} x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={p.seed % 97} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={`${pid}-grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0.12  0 0 0 0 0.08  0 0 0 0 0.04  0 0 0 0.55 -0.12" />
        </filter>
        <filter id={`${pid}-ao`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <radialGradient id={`${pid}-light`} cx="22%" cy="14%" r="95%">
          <stop offset="0" stopColor="#fff6da" stopOpacity="0.16" />
          <stop offset="0.55" stopColor="#fff6da" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.34" />
        </radialGradient>
        <linearGradient id={`${pid}-win`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff4c8" stopOpacity="0.36" />
          <stop offset="1" stopColor="#fff4c8" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="poolGlow" cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#bff1ff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#1f6f8f" stopOpacity="0.15" />
        </radialGradient>
        <clipPath id={`${pid}-clip`}>
          <rect width={W} height={H} />
        </clipPath>
      </defs>
      {/* frame */}
      <rect x={-MARGIN + 6} y={-MARGIN + 6} width={W + 2 * MARGIN - 12} height={H + 2 * MARGIN - 12} rx={18} fill={th.board} stroke={shade(th.accent, -0.35)} strokeWidth={3} />
      <rect x={-22} y={-22} width={W + 44} height={H + 44} rx={8} fill="none" stroke={th.accent} strokeOpacity={0.55} strokeWidth={2} />
      <g clipPath={`url(#${pid}-clip)`}>
        {p.rooms.map((r) => (
          <path key={r.id} d={roomPath(p, r.id)} fill={`url(#${pid}-fl${r.id})`} />
        ))}
        {/* subtle per-room tone so areas read apart even in greyscale */}
        {p.rooms.map((r, i) => (
          <path key={'t' + r.id} d={roomPath(p, r.id)} fill={i % 2 ? '#000' : '#fff'} opacity={OUTDOOR_FLOORS.has(r.floor) ? 0.0 : 0.035} />
        ))}
        {/* material texture: grain, mottling, fibre */}
        {p.rooms.map((r) =>
          FLOOR_TEXTURE[r.floor] ? <path key={'tx' + r.id} d={roomPath(p, r.id)} fill="#fff" filter={`url(#${pid}-tx-${FLOOR_TEXTURE[r.floor]})`} /> : null,
        )}
        {/* small scattered details: knots, cracks, moss, flowers, pebbles */}
        {p.rooms.map((r) => (
          <g key={'fd' + r.id} pointerEvents="none">
            {floorDetails(r.floor, r.tint, r.cells, p.cols, r.id * 31 + p.seed % 997)}
          </g>
        ))}
        {/* owner colours: a wash over the floor and a painted band inside the walls */}
        {own &&
          p.rooms.map((r) => {
            const k = own.roomOwner[r.id];
            const c = k >= 0 ? own.colour[k] : null;
            if (!c) return null;
            return (
              <g key={'own' + r.id} pointerEvents="none">
                <clipPath id={`${pid}-oc${r.id}`}>
                  <path d={roomPath(p, r.id)} />
                </clipPath>
                <path d={roomPath(p, r.id)} fill={c.hex} opacity={highContrast ? 0.16 : 0.26} />
                <path d={roomOutline(p, r.id)} clipPath={`url(#${pid}-oc${r.id})`} stroke={c.hex} strokeWidth={70} strokeOpacity={0.22} fill="none" />
                <path d={roomOutline(p, r.id)} clipPath={`url(#${pid}-oc${r.id})`} stroke={c.hex} strokeWidth={36} strokeOpacity={0.85} fill="none" />
                <path d={roomOutline(p, r.id)} clipPath={`url(#${pid}-oc${r.id})`} stroke="#1d130b" strokeWidth={38} strokeOpacity={0.5} strokeDasharray="2 14" fill="none" />
              </g>
            );
          })}
        {/* bloodstains: atmosphere only, placed from the layout and never from the solution */}
        {graphic && <g pointerEvents="none">{bloodDecals(p)}</g>}
        {/* grid */}
        <path
          d={Array.from({ length: p.cols - 1 }, (_, c) => `M${(c + 1) * CELL} 0V${H}`).join('') + Array.from({ length: p.rows - 1 }, (_, r) => `M0 ${(r + 1) * CELL}H${W}`).join('')}
          stroke={highContrast ? '#000' : '#1a120b'}
          strokeOpacity={highContrast ? 0.55 : 0.28}
          strokeWidth={highContrast ? 2.2 : 1.6}
        />
        {/* ambient occlusion along walls */}
        <path d={allWalls} stroke="#120a04" strokeOpacity={0.55} strokeWidth={26} filter={`url(#${pid}-ao)`} fill="none" />
        {/* window light pools */}
        {p.windows.map((w, i) => {
          const x = w.c * CELL,
            y = w.r * CELL;
          const rot = w.side === 'N' ? 0 : w.side === 'S' ? 180 : w.side === 'W' ? -90 : 90;
          return (
            <g key={i} transform={`rotate(${rot} ${x + 50} ${y + 50})`}>
              <path d={`M${x + 22} ${y} L${x + 78} ${y} L${x + 96} ${y + 92} L${x + 4} ${y + 92}Z`} fill={`url(#${pid}-win)`} />
            </g>
          );
        })}
        {objs}
        {/* low, ominous lighting at the edges */}
        <rect x={0} y={0} width={W} height={H} fill={`url(#${pid}-vig)`} pointerEvents="none" />
      </g>
      {/* walls */}
      <g filter={`url(#${pid}-ink)`}>
      <path d={wallPath(false)} stroke={shade(th.wall, -0.4)} strokeWidth={11} strokeLinecap="square" fill="none" />
      <path d={wallPath(false)} stroke={th.wall} strokeWidth={9.6} strokeDasharray="17 2.2" fill="none" />
      <path d={wallPath(false)} stroke={shade(th.wall, 0.12)} strokeWidth={3.5} strokeDasharray="8 11.2" strokeDashoffset={-4} fill="none" opacity={0.45} />
      <path d={wallPath(false)} stroke={th.wallLight} strokeOpacity={0.55} strokeWidth={2.5} strokeLinecap="square" fill="none" transform="translate(-1.5 -1.5)" />
      <rect x={-6} y={-6} width={W + 12} height={H + 12} fill="none" stroke={shade(th.wall, -0.4)} strokeWidth={14} rx={3} />
      <rect x={-6} y={-6} width={W + 12} height={H + 12} fill="none" stroke={th.wall} strokeWidth={12.4} strokeDasharray="22 2.4" rx={3} />
      <rect x={-7.5} y={-7.5} width={W + 15} height={H + 15} fill="none" stroke={shade(th.wall, 0.14)} strokeWidth={4} strokeDasharray="10 14.4" strokeDashoffset={-6} opacity={0.4} rx={3} />
      <rect x={-9} y={-9} width={W + 18} height={H + 18} fill="none" stroke={th.wallLight} strokeOpacity={0.5} strokeWidth={2} rx={4} />
      </g>
      {/* windows on outer wall */}
      {p.windows.map((w, i) => {
        const x = w.c * CELL,
          y = w.r * CELL;
        const horiz = w.side === 'N' || w.side === 'S';
        const wx = horiz ? x + 24 : w.side === 'W' ? x - 11 : x + CELL - 3;
        const wy = horiz ? (w.side === 'N' ? y - 11 : y + CELL - 3) : y + 24;
        return (
          <g key={'w' + i}>
            <rect x={wx} y={wy} width={horiz ? 52 : 14} height={horiz ? 14 : 52} rx={2} fill="#bfe1ee" stroke="#2a1d14" strokeWidth={2.5} />
            <path d={horiz ? `M${wx + 26} ${wy} v14` : `M${wx} ${wy + 26} h14`} stroke="#2a1d14" strokeWidth={2} />
            <path d={horiz ? `M${wx + 4} ${wy + 4} h14` : `M${wx + 4} ${wy + 4} v14`} stroke="#fff" strokeWidth={2} strokeOpacity={0.8} />
          </g>
        );
      })}
      {/* lighting */}
      <rect width={W} height={H} fill={`url(#${pid}-light)`} pointerEvents="none" />
      <rect width={W} height={H} filter={`url(#${pid}-grain)`} opacity={0.5} pointerEvents="none" />
      {/* labels */}
      {showLabels && p.rooms.map((r) => {
        const fs = labelUnits;
        const spot = labelSpot(p, r.id);
        const cx = ((spot.c0 + spot.c1 + 1) / 2) * CELL;
        const run = (spot.c1 - spot.c0 + 1) * CELL;
        const k = own ? own.roomOwner[r.id] : -1;
        const oc = k >= 0 && own ? own.colour[k] : null;
        const badge = oc ? fs * 1.25 : 0;
        const est = r.name.length * fs * 0.7 + fs * 0.4;
        const maxW = Math.max(run - 8 - badge, 70);
        const w = Math.min(est, maxW) + fs * 0.9 + badge;
        const squeeze = est > maxW;
        const y = (spot.r + 1) * CELL - fs * 0.8 - 6;
        const tx = cx + badge / 2;
        return (
          <g key={'l' + r.id} pointerEvents="none">
            <rect x={cx - w / 2 + 2} y={y - fs * 0.78 + 3} width={w} height={fs * 1.5} rx={fs * 0.4} fill="#000" opacity={0.35} />
            <rect x={cx - w / 2} y={y - fs * 0.78} width={w} height={fs * 1.5} rx={fs * 0.4} fill="#f6efdc" stroke={oc ? oc.hex : '#2a1d14'} strokeWidth={oc ? 4 : 2.4} />
            {oc && (
              <g>
                <circle cx={cx - w / 2 + fs * 0.78} cy={y - fs * 0.03} r={fs * 0.56} fill={oc.hex} stroke="#1d130b" strokeWidth={2} />
                <text x={cx - w / 2 + fs * 0.78} y={y + fs * 0.22} textAnchor="middle" fontSize={fs * 0.72} fontWeight={800} fill="#fff" stroke="#1d130b" strokeWidth={0.6} fontFamily="'Atkinson Hyperlegible', system-ui, sans-serif">
                  {p.people[k].initial}
                </text>
              </g>
            )}
            <text x={tx} y={y + fs * 0.25} textAnchor="middle" fontSize={fs} fontFamily="'Cormorant Garamond', Georgia, serif" fontWeight={700} fill="#24180f" letterSpacing={0.4} {...(squeeze ? { textLength: w - fs * 0.9 - badge, lengthAdjust: 'spacingAndGlyphs' } : {})}>
              {r.name.toUpperCase()}
            </text>
          </g>
        );
      })}
      {showCoords && (
        <g fontFamily="'Atkinson Hyperlegible', system-ui, sans-serif" fontSize={24} fontWeight={700} fill={th.accent} opacity={0.9}>
          {Array.from({ length: p.rows }, (_, r) => (
            <text key={'r' + r} x={-34} y={r * CELL + 58} textAnchor="middle">
              {r + 1}
            </text>
          ))}
          {Array.from({ length: p.cols }, (_, c) => (
            <text key={'c' + c} x={c * CELL + 50} y={-28} textAnchor="middle">
              {c + 1}
            </text>
          ))}
        </g>
      )}
    </g>
  );
});

export interface BoardState {
  placements: number[];
  crosses: number[];
  notes: number[];
}

export interface BoardProps {
  puzzle: Puzzle;
  state: BoardState;
  selected: number | null;
  cursor: number | null;
  hlRow: number | null;
  hlCol: number | null;
  hlRoom: number | null;
  hintCells: number[];
  wrongPeople: Set<number>;
  assist: boolean;
  showCoords: boolean;
  highContrast: boolean;
  graphic?: boolean;
  cellPx: number;
  dragging: number | null;
  reveal?: boolean;
  /** Highlighted squares from a tapped clue term, hint or tutorial. */
  mark?: { cells: number[]; style: 'area' | 'object' } | null;
  /** Squares still possible for someone (dashed circles). */
  cands?: number[];
  /** Square being inspected. */
  inspect?: number | null;
  /** Square waiting for a confirming second tap. */
  pending?: number | null;
  showLabels?: boolean;
}

export function tokenFor(p: Puzzle, person: number, x: number, y: number, size: number, opts: { selected?: boolean; wrong?: boolean; ghost?: boolean; key?: string | number } = {}) {
  const pr = p.people[person];
  const col = pr.victim ? '#5a0f14' : personColor(p, person);
  const r = size / 2;
  return (
    <g key={opts.key ?? person} transform={`translate(${x} ${y})`} opacity={opts.ghost ? 0.55 : 1} className="token">
      <circle cx={r + 3} cy={r + 6} r={r - 4} fill="#000" opacity={0.35} />
      <circle cx={r} cy={r} r={r - 3} fill={col} stroke={opts.selected ? '#ffd36b' : '#1d130b'} strokeWidth={opts.selected ? 7 : 3} />
      <circle cx={r} cy={r} r={r - 11} fill="#efe6d0" />
      <svg x={11} y={11} width={size - 22} height={size - 22} viewBox="17 15 66 66" overflow="hidden">
        <g clipPath="url(#tokenClip2)">
          <rect width={100} height={100} fill={shade(col, 0.55)} />
          <PortraitG look={pr.look} victim={pr.victim} small />
        </g>
      </svg>
      <circle cx={size - 16} cy={size - 16} r={15} fill={pr.victim ? '#2a0507' : '#1d130b'} stroke={col} strokeWidth={3} />
      <text x={size - 16} y={size - 9.5} textAnchor="middle" fontSize={pr.initial.length > 1 ? 15 : 19} fontWeight={800} fill="#fff" fontFamily="'Atkinson Hyperlegible', system-ui, sans-serif">
        {pr.initial}
      </text>
      {pr.victim && (
        <g transform="translate(2 2)">
          <circle cx={14} cy={14} r={14} fill="#2a0507" stroke="#e8d9b0" strokeWidth={2} />
          <path d="M14 5.5c-4.4 0-7.2 2.9-7.2 6.6 0 2.1.9 3.6 2.3 4.5v2.6h9.8v-2.6c1.4-.9 2.3-2.4 2.3-4.5 0-3.7-2.8-6.6-7.2-6.6z" fill="#efe6d0" />
          <circle cx={11.2} cy={12.4} r={1.7} fill="#2a0507" />
          <circle cx={16.8} cy={12.4} r={1.7} fill="#2a0507" />
          <path d="M12.4 19.2v2.4M15.6 19.2v2.4" stroke="#efe6d0" strokeWidth={1.6} />
        </g>
      )}
      {opts.wrong && (
        <g>
          <circle cx={size - 16} cy={16} r={14} fill="#fff" stroke="#b00020" strokeWidth={3} />
          <text x={size - 16} y={23} textAnchor="middle" fontSize={22} fontWeight={900} fill="#b00020">
            !
          </text>
        </g>
      )}
    </g>
  );
}

/** A cross that looks drawn by hand: each square gets its own slightly uneven strokes. */
function penCross(x: number, y: number, i: number): string {
  const j = (n: number) => (((i * 9301 + n * 49297) % 233280) / 233280 - 0.5) * 9;
  return `M${x + 27 + j(1)} ${y + 29 + j(2)}Q${x + 50 + j(3)} ${y + 47 + j(4)} ${x + 73 + j(5)} ${y + 71 + j(6)}` +
    `M${x + 72 + j(7)} ${y + 27 + j(8)}Q${x + 52 + j(9)} ${y + 52 + j(10)} ${x + 29 + j(11)} ${y + 73 + j(12)}`;
}

export function Board(props: BoardProps) {
  const { puzzle: p, state, selected, cursor, hlRow, hlCol, hlRoom, hintCells, wrongPeople, assist, showCoords, highContrast, cellPx, dragging, mark, cands = [], inspect = null, pending = null, showLabels = true, graphic = false } = props;
  const W = p.cols * CELL,
    H = p.rows * CELL;
  const labelUnits = Math.round(Math.min(30, Math.max(17, (11.5 * CELL) / Math.max(cellPx, 1))));
  const C = p.cols;
  const occRows = new Set<number>(),
    occCols = new Set<number>();
  state.placements.forEach((c) => {
    if (c >= 0) {
      occRows.add(Math.floor(c / C));
      occCols.add(c % C);
    }
  });
  const placedAt = new Map<number, number>();
  state.placements.forEach((c, i) => c >= 0 && placedAt.set(c, i));
  const overlays: JSX.Element[] = [];
  if (assist) {
    for (let i = 0; i < p.cells.length; i++) {
      if (placedAt.has(i)) continue;
      const r = Math.floor(i / C),
        c = i % C;
      if (occRows.has(r) || occCols.has(c)) overlays.push(<rect key={'a' + i} x={c * CELL} y={r * CELL} width={CELL} height={CELL} fill="url(#hatch)" />);
    }
  }
  if (hlRow !== null) overlays.push(<rect key="hr" x={0} y={hlRow * CELL} width={W} height={CELL} fill="#ffd36b" opacity={0.18} stroke="#ffd36b" strokeOpacity={0.6} strokeWidth={3} />);
  if (hlCol !== null) overlays.push(<rect key="hc" x={hlCol * CELL} y={0} width={CELL} height={H} fill="#ffd36b" opacity={0.18} stroke="#ffd36b" strokeOpacity={0.6} strokeWidth={3} />);
  const marks: JSX.Element[] = [];
  state.crosses.forEach((v, i) => {
    if (!v || placedAt.has(i)) return;
    const x = (i % C) * CELL,
      y = Math.floor(i / C) * CELL;
    marks.push(
      <g key={'x' + i} pointerEvents="none">
        <path d={penCross(x, y, i)} stroke="#fff6e0" strokeOpacity={0.6} strokeWidth={13} strokeLinecap="round" fill="none" />
        <path d={penCross(x, y, i)} stroke="#7a1414" strokeWidth={7} strokeLinecap="round" fill="none" />
      </g>,
    );
  });
  state.notes.forEach((mask, i) => {
    if (!mask || placedAt.has(i)) return;
    const x = (i % C) * CELL,
      y = Math.floor(i / C) * CELL;
    const ids = p.people.map((_, k) => k).filter((k) => mask & (1 << k));
    const n = ids.length;
    const cols = n <= 4 ? 2 : n <= 9 ? 3 : 4;
    const step = 84 / cols;
    marks.push(
      <g key={'n' + i} pointerEvents="none">
        <rect x={x + 6} y={y + 6} width={88} height={88} rx={10} fill="#f6efdc" opacity={0.78} />
        {ids.map((k, j) => (
          <text key={k} x={x + 8 + step * (j % cols) + step / 2} y={y + 8 + step * Math.floor(j / cols) + step * 0.72} textAnchor="middle" fontSize={Math.min(34, step * 0.92)} fontWeight={700} fill={personColor(p, k)} className="pencil" stroke="#1d130b" strokeWidth={0.5}>
            {p.people[k].initial}
          </text>
        ))}
      </g>,
    );
  });
  const tokens: JSX.Element[] = [];
  state.placements.forEach((c, k) => {
    if (c < 0 || dragging === k) return;
    tokens.push(tokenFor(p, k, (c % C) * CELL + 6, Math.floor(c / C) * CELL + 6, 88, { selected: selected === k, wrong: wrongPeople.has(k) }));
  });
  if (props.reveal) {
    p.solution.forEach((c, k) => {
      if (state.placements[k] === c) return;
      tokens.push(tokenFor(p, k, (c % C) * CELL + 6, Math.floor(c / C) * CELL + 6, 88, { key: 'rv' + k, ghost: true }));
    });
  }
  return (
    <svg viewBox={`${-MARGIN} ${-MARGIN} ${W + MARGIN * 2} ${H + MARGIN * 2}`} className="board-svg" role="img" aria-label={`Crime scene map, ${p.rows} rows by ${p.cols} columns`}>
      <defs>
        <clipPath id="tokenClip">
          <circle cx={50} cy={50} r={50} />
        </clipPath>
        <clipPath id="tokenClip2">
          <circle cx={50} cy={48} r={33} />
        </clipPath>
        <pattern id="hatch" patternUnits="userSpaceOnUse" width={18} height={18} patternTransform="rotate(45)">
          <rect width={18} height={18} fill="#0d0805" opacity={0.28} />
          <line x1={0} y1={0} x2={0} y2={18} stroke="#f6efdc" strokeOpacity={0.35} strokeWidth={3} />
        </pattern>
      </defs>
      <StaticLayer puzzle={p} labelUnits={labelUnits} showCoords={showCoords} highContrast={highContrast} showLabels={showLabels} graphic={graphic} roomColours={roomColoursOn} />
      {hlRoom !== null && (
        <g pointerEvents="none">
          <path d={p.rooms.filter((r) => r.id !== hlRoom).map((r) => roomPath(p, r.id)).join('')} fill="#000" opacity={0.45} />
          <path d={roomOutline(p, hlRoom)} stroke="#ffd36b" strokeWidth={9} strokeLinecap="round" fill="none" />
        </g>
      )}
      {mark && mark.cells.length > 0 && mark.style === 'area' && (
        <g pointerEvents="none" className="mark-area">
          <path d={p.cells.map((_, i) => i).filter((i) => !mark.cells.includes(i)).map((i) => `M${(i % C) * CELL} ${Math.floor(i / C) * CELL}h${CELL}v${CELL}h-${CELL}z`).join('')} fill="#000" opacity={0.5} />
          <path d={cellsOutline(p, mark.cells)} stroke="#1d130b" strokeWidth={14} strokeLinecap="round" fill="none" />
          <path d={cellsOutline(p, mark.cells)} stroke="#ffd36b" strokeWidth={8} strokeDasharray="22 10" strokeLinecap="round" fill="none" />
        </g>
      )}
      {mark && mark.style === 'object' && (
        <g pointerEvents="none" className="mark-object">
          <path d={cellsOutline(p, mark.cells)} stroke="#1d130b" strokeWidth={13} fill="none" />
          <path d={cellsOutline(p, mark.cells)} stroke="#7fe0ff" strokeWidth={7} fill="none" />
          {mark.cells.map((c) => (
            <g key={'mo' + c} transform={`translate(${(c % C) * CELL + 14} ${Math.floor(c / C) * CELL + 14})`}>
              <path d="M0 -11L11 0L0 11L-11 0Z" fill="#7fe0ff" stroke="#1d130b" strokeWidth={3} />
            </g>
          ))}
        </g>
      )}
      <g pointerEvents="none">{overlays}</g>
      {marks}
      {cands.map((c) => (
        <circle key={'cd' + c} cx={(c % C) * CELL + 50} cy={Math.floor(c / C) * CELL + 50} r={33} fill="none" stroke="#fff6da" strokeWidth={6} strokeDasharray="10 7" pointerEvents="none" className="cand-ring" />
      ))}
      {inspect !== null && (
        <g pointerEvents="none">
          <rect x={(inspect % C) * CELL + 3} y={Math.floor(inspect / C) * CELL + 3} width={CELL - 6} height={CELL - 6} rx={8} fill="none" stroke="#1d130b" strokeWidth={10} />
          <rect x={(inspect % C) * CELL + 3} y={Math.floor(inspect / C) * CELL + 3} width={CELL - 6} height={CELL - 6} rx={8} fill="none" stroke="#fff" strokeWidth={5} />
          <g transform={`translate(${(inspect % C) * CELL + CELL - 22} ${Math.floor(inspect / C) * CELL + 22})`}>
            <circle r={15} fill="#1d130b" />
            <circle cx={-2} cy={-2} r={6.5} fill="none" stroke="#fff" strokeWidth={3} />
            <path d="M3 3l6 6" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" />
          </g>
        </g>
      )}
      {pending !== null && (
        <rect x={(pending % C) * CELL + 4} y={Math.floor(pending / C) * CELL + 4} width={CELL - 8} height={CELL - 8} rx={10} fill="#ffd36b" fillOpacity={0.25} stroke="#ffd36b" strokeWidth={6} strokeDasharray="6 6" pointerEvents="none" />
      )}
      {hintCells.map((c) => (
        <rect key={'h' + c} className="hint-pulse" x={(c % C) * CELL + 4} y={Math.floor(c / C) * CELL + 4} width={CELL - 8} height={CELL - 8} rx={12} fill="none" stroke="#ffd36b" strokeWidth={8} pointerEvents="none" />
      ))}
      {cursor !== null && <rect x={(cursor % C) * CELL + 3} y={Math.floor(cursor / C) * CELL + 3} width={CELL - 6} height={CELL - 6} rx={10} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="14 8" pointerEvents="none" />}
      {tokens}
    </svg>
  );
}
