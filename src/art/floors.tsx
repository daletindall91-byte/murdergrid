import type { JSX } from 'react';
import { shade } from '../engine/furnish';

/**
 * Tileable floor materials. Patterns use user-space units so every tile
 * lines up exactly with the 100-unit grid squares.
 */
type Floor = (id: string, t: string) => JSX.Element;

function hashN(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const wood: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={200} height={100}>
    <rect width={200} height={100} fill={t} />
    {[0, 1, 2, 3].map((r) => {
      const off = r % 2 ? 100 : 40;
      return (
        <g key={r}>
          <rect x={0} y={r * 25} width={200} height={25} fill={shade(t, (hashN(r) - 0.5) * 0.12)} />
          <line x1={0} y1={r * 25} x2={200} y2={r * 25} stroke={shade(t, -0.45)} strokeWidth={1.6} />
          <line x1={off} y1={r * 25} x2={off} y2={r * 25 + 25} stroke={shade(t, -0.45)} strokeWidth={1.4} />
          <path d={`M${off + 10} ${r * 25 + 9} q30 -3 60 1 t60 0`} fill="none" stroke={shade(t, -0.2)} strokeWidth={0.9} opacity={0.7} />
          <path d={`M${(off + 120) % 200} ${r * 25 + 17} q20 2 45 -1`} fill="none" stroke={shade(t, 0.15)} strokeWidth={0.9} opacity={0.6} />
        </g>
      );
    })}
  </pattern>
);

const deck: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={100} height={200}>
    <rect width={100} height={200} fill={t} />
    {[0, 1, 2, 3, 4].map((c) => (
      <g key={c}>
        <rect x={c * 20} y={0} width={20} height={200} fill={shade(t, (hashN(c + 9) - 0.5) * 0.14)} />
        <line x1={c * 20} y1={0} x2={c * 20} y2={200} stroke={shade(t, -0.5)} strokeWidth={2} />
        <line x1={c * 20} y1={c % 2 ? 60 : 150} x2={c * 20 + 20} y2={c % 2 ? 60 : 150} stroke={shade(t, -0.45)} strokeWidth={1.4} />
        <circle cx={c * 20 + 5} cy={c % 2 ? 66 : 156} r={1.4} fill={shade(t, -0.55)} />
        <circle cx={c * 20 + 15} cy={c % 2 ? 66 : 156} r={1.4} fill={shade(t, -0.55)} />
        <path d={`M${c * 20 + 10} 10 q-3 40 1 80`} stroke={shade(t, -0.18)} strokeWidth={0.8} fill="none" />
      </g>
    ))}
  </pattern>
);

const parquet: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={50} height={50}>
    <rect width={50} height={50} fill={t} />
    <rect x={0} y={0} width={25} height={25} fill={shade(t, 0.06)} />
    <rect x={25} y={25} width={25} height={25} fill={shade(t, 0.06)} />
    {[5, 12.5, 20].map((x) => (
      <line key={x} x1={x} y1={0} x2={x} y2={25} stroke={shade(t, -0.3)} strokeWidth={0.8} />
    ))}
    {[30, 37.5, 45].map((x) => (
      <line key={x} x1={x} y1={25} x2={x} y2={50} stroke={shade(t, -0.3)} strokeWidth={0.8} />
    ))}
    {[5, 12.5, 20].map((y) => (
      <line key={y} x1={25} y1={y} x2={50} y2={y} stroke={shade(t, -0.3)} strokeWidth={0.8} />
    ))}
    {[30, 37.5, 45].map((y) => (
      <line key={y} x1={0} y1={y} x2={25} y2={y} stroke={shade(t, -0.3)} strokeWidth={0.8} />
    ))}
    <rect width={50} height={50} fill="none" stroke={shade(t, -0.4)} strokeWidth={1} />
  </pattern>
);

const stone: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={200} height={200}>
    <rect width={200} height={200} fill={shade(t, -0.35)} />
    {[
      'M3 3 H88 V60 H3Z',
      'M92 3 H197 V44 H92Z',
      'M3 64 H58 V140 H3Z',
      'M62 64 H140 V112 H62Z',
      'M92 48 H197 V60 H144 V112 H144Z',
      'M144 64 H197 V150 H144Z',
      'M62 116 H140 V197 H62Z',
      'M3 144 H58 V197 H3Z',
      'M144 154 H197 V197 H144Z',
    ].map((d, i) => (
      <path key={i} d={d} fill={shade(t, (hashN(i) - 0.5) * 0.18)} stroke={shade(t, 0.12)} strokeOpacity={0.35} strokeWidth={1.5} />
    ))}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <circle key={i} cx={hashN(i + 3) * 200} cy={hashN(i + 7) * 200} r={1.5 + hashN(i) * 2} fill={shade(t, -0.25)} opacity={0.6} />
    ))}
  </pattern>
);

const flagstone: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={100} height={100}>
    <rect width={100} height={100} fill={shade(t, -0.4)} />
    {[
      [2, 2, 46, 30],
      [50, 2, 48, 30],
      [2, 34, 30, 30],
      [34, 34, 64, 30],
      [2, 66, 56, 32],
      [60, 66, 38, 32],
    ].map(([x, y, w, h], i) => (
      <rect key={i} x={x} y={y} width={w} height={h} rx={3} fill={shade(t, (hashN(i + 20) - 0.5) * 0.2)} />
    ))}
    <path d="M10 10 l8 6 M70 80 l10 -4" stroke={shade(t, -0.3)} strokeWidth={1} />
  </pattern>
);

const marble: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={200} height={200}>
    <rect width={200} height={200} fill={t} />
    <rect x={100} y={0} width={100} height={100} fill={shade(t, -0.07)} />
    <rect x={0} y={100} width={100} height={100} fill={shade(t, -0.07)} />
    <path d="M0 30 q40 10 60 40 t70 30 t70 20" fill="none" stroke={shade(t, -0.25)} strokeWidth={1.4} opacity={0.6} />
    <path d="M20 200 q20 -40 70 -60 t110 -60" fill="none" stroke={shade(t, -0.2)} strokeWidth={1} opacity={0.5} />
    <path d="M120 0 q-10 30 20 60" fill="none" stroke={shade(t, 0.3)} strokeWidth={2} opacity={0.5} />
    <path d="M0 100 H200 M100 0 V200" stroke={shade(t, -0.3)} strokeWidth={1.2} />
  </pattern>
);

const checker: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={100} height={100}>
    <rect width={100} height={100} fill={shade(t, 0.15)} />
    <rect x={0} y={0} width={50} height={50} fill={shade(t, -0.55)} />
    <rect x={50} y={50} width={50} height={50} fill={shade(t, -0.55)} />
    <path d="M0 50 H100 M50 0 V100" stroke={shade(t, -0.3)} strokeWidth={1} />
    <path d="M6 6 l12 0" stroke="#fff" strokeOpacity={0.15} strokeWidth={2} />
  </pattern>
);

const carpet: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={50} height={50}>
    <rect width={50} height={50} fill={t} />
    <path d="M25 6 L44 25 L25 44 L6 25Z" fill="none" stroke={shade(t, 0.14)} strokeWidth={1.4} />
    <path d="M25 16 L34 25 L25 34 L16 25Z" fill={shade(t, -0.12)} />
    <circle cx={0} cy={0} r={3} fill={shade(t, 0.2)} />
    <circle cx={50} cy={0} r={3} fill={shade(t, 0.2)} />
    <circle cx={0} cy={50} r={3} fill={shade(t, 0.2)} />
    <circle cx={50} cy={50} r={3} fill={shade(t, 0.2)} />
  </pattern>
);

const grass: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={100} height={100}>
    <rect width={100} height={100} fill={t} />
    {Array.from({ length: 26 }, (_, i) => {
      const x = hashN(i) * 100,
        y = hashN(i + 50) * 100;
      return <path key={i} d={`M${x} ${y} l-2 -7 M${x} ${y} l2 -8 M${x} ${y} l5 -5`} stroke={shade(t, i % 3 ? 0.18 : -0.2)} strokeWidth={1.3} strokeLinecap="round" />;
    })}
    {[0, 1, 2].map((i) => (
      <ellipse key={i} cx={hashN(i + 90) * 100} cy={hashN(i + 99) * 100} rx={12} ry={7} fill={shade(t, 0.08)} opacity={0.6} />
    ))}
  </pattern>
);

const sand: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={100} height={100}>
    <rect width={100} height={100} fill={t} />
    {[12, 37, 62, 87].map((y, i) => (
      <path key={y} d={`M-5 ${y} q15 -7 30 0 t30 0 t30 0 t30 0`} fill="none" stroke={shade(t, i % 2 ? -0.12 : 0.14)} strokeWidth={2} strokeLinecap="round" />
    ))}
    {Array.from({ length: 10 }, (_, i) => (
      <circle key={i} cx={hashN(i + 5) * 100} cy={hashN(i + 15) * 100} r={0.9} fill={shade(t, -0.3)} />
    ))}
  </pattern>
);

const water: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={100} height={100}>
    <rect width={100} height={100} fill={t} />
    {[[8, 18], [52, 40], [20, 66], [64, 86], [76, 12]].map(([x, y], i) => (
      <path key={i} d={`M${x} ${y} q6 -6 12 0 q6 6 12 0`} fill="none" stroke={shade(t, 0.35)} strokeWidth={2.2} strokeLinecap="round" opacity={0.85} />
    ))}
    {[[30, 30], [80, 60], [10, 90]].map(([x, y], i) => (
      <path key={'d' + i} d={`M${x} ${y} q8 -5 16 0`} fill="none" stroke={shade(t, -0.2)} strokeWidth={2} strokeLinecap="round" />
    ))}
  </pattern>
);

const snow: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={100} height={100}>
    <rect width={100} height={100} fill={t} />
    <path d="M0 30 q25 -12 50 0 t50 0" fill="none" stroke="#fff" strokeWidth={6} opacity={0.6} />
    <path d="M0 75 q25 -10 50 0 t50 0" fill="none" stroke={shade(t, -0.08)} strokeWidth={5} opacity={0.6} />
    {Array.from({ length: 8 }, (_, i) => (
      <circle key={i} cx={hashN(i + 41) * 100} cy={hashN(i + 61) * 100} r={1.2} fill="#9fb4c2" opacity={0.6} />
    ))}
  </pattern>
);

const metal: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={100} height={100}>
    <rect width={100} height={100} fill={t} />
    <rect x={2} y={2} width={96} height={96} fill="none" stroke={shade(t, -0.35)} strokeWidth={2} />
    <rect x={3} y={3} width={94} height={2} fill={shade(t, 0.25)} opacity={0.6} />
    {[
      [8, 8],
      [92, 8],
      [8, 92],
      [92, 92],
    ].map(([x, y]) => (
      <circle key={`${x}${y}`} cx={x} cy={y} r={2.2} fill={shade(t, -0.3)} stroke={shade(t, 0.3)} strokeWidth={0.6} />
    ))}
    {Array.from({ length: 16 }, (_, i) => (
      <path key={i} d={`M${18 + (i % 4) * 20} ${20 + Math.floor(i / 4) * 20} l6 -6`} stroke={shade(t, i % 2 ? 0.18 : -0.18)} strokeWidth={2.2} strokeLinecap="round" />
    ))}
  </pattern>
);

const cobble: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={50} height={50}>
    <rect width={50} height={50} fill={shade(t, -0.4)} />
    {[
      [12, 12, 10, 9],
      [37, 11, 11, 9],
      [24, 30, 11, 9],
      [0, 30, 10, 9],
      [50, 30, 10, 9],
      [12, 46, 10, 8],
      [38, 47, 11, 8],
      [12, -4, 10, 8],
      [38, -3, 11, 8],
    ].map(([x, y, rx, ry], i) => (
      <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill={shade(t, (hashN(i + 3) - 0.5) * 0.25)} />
    ))}
  </pattern>
);

const dirt: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={100} height={100}>
    <rect width={100} height={100} fill={t} />
    {Array.from({ length: 14 }, (_, i) => (
      <ellipse key={i} cx={hashN(i + 7) * 100} cy={hashN(i + 17) * 100} rx={1.5 + hashN(i) * 3} ry={1 + hashN(i + 2) * 2} fill={shade(t, i % 2 ? -0.25 : 0.15)} opacity={0.8} />
    ))}
    <path d="M10 40 q20 -6 40 2 M60 80 q16 -4 30 3" stroke={shade(t, -0.15)} strokeWidth={2} fill="none" opacity={0.6} />
  </pattern>
);

const mosaic: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={100} height={100}>
    <rect width={100} height={100} fill={shade(t, -0.35)} />
    {Array.from({ length: 100 }, (_, i) => {
      const x = (i % 10) * 10,
        y = Math.floor(i / 10) * 10;
      const border = i % 10 === 0 || i < 10;
      const motif = (Math.abs((i % 10) - 5) + Math.abs(Math.floor(i / 10) - 5)) === 3;
      const col = border ? shade(t, -0.15) : motif ? '#8e2f36' : shade(t, (hashN(i) - 0.5) * 0.12 + 0.05);
      return <rect key={i} x={x + 0.8} y={y + 0.8} width={8.4} height={8.4} rx={1} fill={col} />;
    })}
  </pattern>
);

const tile: Floor = (id, t) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={50} height={50}>
    <rect width={50} height={50} fill={shade(t, -0.25)} />
    <rect x={1.5} y={1.5} width={47} height={47} rx={2} fill={t} />
    <rect x={4} y={4} width={20} height={3} fill="#fff" opacity={0.25} />
  </pattern>
);

export const FLOORS: Record<string, Floor> = { wood, deck, parquet, stone, flagstone, marble, checker, carpet, grass, sand, water, snow, metal, cobble, dirt, mosaic, tile };

export const OUTDOOR_FLOORS = new Set(['grass', 'sand', 'water', 'snow', 'dirt', 'cobble']);
