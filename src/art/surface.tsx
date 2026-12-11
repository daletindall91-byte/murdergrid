import type { JSX } from 'react';
import { shade } from '../engine/furnish';

/**
 * Surface detail layered over the tiled floors and the furniture:
 * material texture (grain, mottling, fibre), small scattered details on the
 * floor, and a light bevel with fine grain on every object. All of it is
 * decoration only: nothing here occupies or blocks a square.
 */

/** Which texture each floor gets. */
export const FLOOR_TEXTURE: Record<string, 'grain' | 'grainV' | 'mottle' | 'soft' | 'fibre' | 'grass' | 'shimmer' | 'snow'> = {
  wood: 'grain',
  parquet: 'grain',
  deck: 'grainV',
  stone: 'mottle',
  flagstone: 'mottle',
  marble: 'soft',
  checker: 'soft',
  cobble: 'mottle',
  dirt: 'mottle',
  sand: 'soft',
  mosaic: 'soft',
  tile: 'soft',
  metal: 'soft',
  carpet: 'fibre',
  grass: 'grass',
  water: 'shimmer',
  snow: 'snow',
};

/** Filter definitions, one set per board (ids prefixed). */
export function SurfaceDefs({ pid }: { pid: string }) {
  // turbulence -> tinted, semi-transparent noise -> cut to the shape being filtered
  const noise = (id: string, freq: string, oct: number, matrix: string, seed = 3) => (
    <filter id={`${pid}-${id}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={oct} seed={seed} result="n" />
      <feColorMatrix in="n" type="matrix" values={matrix} result="c" />
      <feComposite in="c" in2="SourceAlpha" operator="in" />
    </filter>
  );
  // dark streaks / light flecks, each a colour matrix over the noise's red channel
  const darkStreak = '0 0 0 0 0.1  0 0 0 0 0.06  0 0 0 0 0.03  1.6 0 0 0 -0.62';
  const mottle = '0 0 0 0 0.12  0 0 0 0 0.1  0 0 0 0 0.08  -1.0 0 0 0 0.54';
  const soft = '0 0 0 0 0.12  0 0 0 0 0.1  0 0 0 0 0.08  -0.7 0 0 0 0.38';
  const fibre = '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.2 0 0 0 -0.45';
  const grass = '0 0 0 0 0.08  0 0 0 0 0.2  0 0 0 0 0.04  -1.3 0 0 0 0.68';
  const shimmer = '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.4 0 0 0 -1.35';
  const snow = '0 0 0 0 0.55  0 0 0 0 0.65  0 0 0 0 0.78  -0.9 0 0 0 0.48';
  return (
    <>
      {noise('tx-grain', '0.004 0.11', 3, darkStreak)}
      {noise('tx-grainV', '0.11 0.004', 3, darkStreak, 7)}
      {noise('tx-mottle', '0.035', 4, mottle, 11)}
      {noise('tx-soft', '0.02', 3, soft, 29)}
      {noise('tx-fibre', '0.75', 2, fibre, 5)}
      {noise('tx-grass', '0.04', 4, grass, 13)}
      {noise('tx-shimmer', '0.018 0.05', 2, shimmer, 17)}
      {noise('tx-snow', '0.03', 3, snow, 19)}
      {/* furniture: a soft bevel lit from the top left, plus fine grain */}
      <filter id={`${pid}-mat`} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="2.2" result="b" />
        <feSpecularLighting in="b" surfaceScale="3.2" specularConstant="0.55" specularExponent="16" lightingColor="#fff4dc" result="spec">
          <feDistantLight azimuth="225" elevation="42" />
        </feSpecularLighting>
        <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn" />
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="23" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.15  0 0 0 0 0.1  0 0 0 0 0.05  0.8 0 0 0 -0.36" result="g" />
        <feComposite in="g" in2="SourceAlpha" operator="in" result="gIn" />
        <feComposite in="gIn" in2="SourceGraphic" operator="over" result="grained" />
        <feComposite in="specIn" in2="grained" operator="arithmetic" k1="0" k2="0.32" k3="1" k4="0" />
      </filter>
    </>
  );
}

function h(i: number): number {
  const x = Math.sin(i * 91.7 + 47.3) * 43758.5453;
  return x - Math.floor(x);
}

/** A few small details on some squares of a room, chosen by the square's position. */
export function floorDetails(floor: string, tint: string, cells: number[], cols: number, seed: number): JSX.Element[] {
  const out: JSX.Element[] = [];
  const dark = shade(tint, -0.35);
  const light = shade(tint, 0.25);
  for (const i of cells) {
    const r0 = h(i * 13 + seed);
    if (r0 > 0.34) continue;
    const x = (i % cols) * 100 + 14 + h(i + seed * 3) * 62;
    const y = Math.floor(i / cols) * 100 + 14 + h(i * 7 + seed) * 62;
    const a = Math.round(h(i * 5 + seed) * 360);
    const k = `fd${i}`;
    switch (floor) {
      case 'wood':
      case 'parquet':
      case 'deck':
        out.push(
          r0 < 0.17 ? (
            <g key={k} transform={`rotate(${floor === 'deck' ? 90 : 0} ${x} ${y})`}>
              <ellipse cx={x} cy={y} rx={5} ry={2.2} fill={dark} opacity={0.5} />
              <ellipse cx={x} cy={y} rx={8.5} ry={3.8} fill="none" stroke={dark} strokeWidth={0.8} opacity={0.35} />
            </g>
          ) : (
            <path key={k} d={`M${x} ${y} q9 -2 18 1`} stroke={light} strokeWidth={1.2} opacity={0.35} fill="none" transform={`rotate(${floor === 'deck' ? 90 : 0} ${x} ${y})`} />
          ),
        );
        break;
      case 'stone':
      case 'flagstone':
      case 'cobble':
      case 'marble':
        out.push(
          r0 < 0.2 ? (
            <path key={k} d={`M${x} ${y} l6 4 l3 7 l7 2 M${x + 9} ${y + 11} l-2 6`} stroke={dark} strokeWidth={0.9} fill="none" opacity={0.55} transform={`rotate(${a} ${x} ${y})`} />
          ) : (
            <ellipse key={k} cx={x} cy={y} rx={7} ry={4} fill="#4f6a2c" opacity={floor === 'marble' ? 0 : 0.28} transform={`rotate(${a} ${x} ${y})`} />
          ),
        );
        break;
      case 'grass':
        out.push(
          r0 < 0.18 ? (
            <g key={k}>
              {[0, 72, 144, 216, 288].map((d) => (
                <ellipse key={d} cx={x} cy={y - 2.4} rx={1.4} ry={2.4} fill={i % 2 ? '#f4f0e2' : '#e9c94a'} transform={`rotate(${d} ${x} ${y})`} />
              ))}
              <circle cx={x} cy={y} r={1.1} fill={i % 2 ? '#e9c94a' : '#b5651d'} />
            </g>
          ) : (
            <g key={k} fill={shade(tint, -0.25)} opacity={0.7}>
              <circle cx={x} cy={y} r={2.2} />
              <circle cx={x + 3.2} cy={y - 1} r={2.2} />
              <circle cx={x + 1.4} cy={y + 2.6} r={2.2} />
            </g>
          ),
        );
        break;
      case 'sand':
        out.push(
          r0 < 0.14 ? (
            <path key={k} d={`M${x} ${y} q4 -7 8 0 q-4 3 -8 0Z M${x + 4} ${y - 5} v5`} fill="#f3e4c8" stroke={dark} strokeWidth={0.6} transform={`rotate(${a} ${x} ${y})`} />
          ) : (
            <g key={k} fill={dark} opacity={0.45}>
              <ellipse cx={x} cy={y} rx={1.6} ry={1.1} />
              <ellipse cx={x + 5} cy={y + 2} rx={1.1} ry={0.8} />
            </g>
          ),
        );
        break;
      case 'dirt':
        out.push(
          <g key={k} fill={i % 2 ? dark : light} opacity={0.6} stroke={shade(tint, -0.5)} strokeWidth={0.5}>
            <ellipse cx={x} cy={y} rx={3} ry={2.2} />
            <ellipse cx={x + 6} cy={y + 3} rx={2} ry={1.5} />
          </g>,
        );
        break;
      case 'snow':
        out.push(
          <g key={k} fill={shade(tint, -0.14)} opacity={0.7} transform={`rotate(${a} ${x} ${y})`}>
            <ellipse cx={x} cy={y} rx={2.4} ry={4} />
            <ellipse cx={x + 6} cy={y + 9} rx={2.4} ry={4} />
          </g>,
        );
        break;
      case 'water':
        out.push(<ellipse key={k} cx={x} cy={y} rx={9} ry={3} fill="none" stroke="#fff" strokeWidth={1} opacity={0.3} />);
        break;
      case 'carpet':
        out.push(<ellipse key={k} cx={x} cy={y} rx={14} ry={8} fill={light} opacity={0.14} transform={`rotate(${a} ${x} ${y})`} />);
        break;
      case 'metal':
        out.push(<ellipse key={k} cx={x} cy={y} rx={8} ry={5} fill="#1c1c1c" opacity={0.18} transform={`rotate(${a} ${x} ${y})`} />);
        break;
      default:
        out.push(<path key={k} d={`M${x} ${y} l5 3 l2 6`} stroke={dark} strokeWidth={0.8} fill="none" opacity={0.4} />);
    }
  }
  return out;
}
