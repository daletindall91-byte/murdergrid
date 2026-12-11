import type { JSX } from 'react';
import { Rng } from '../engine/rng';
import type { Puzzle } from '../engine/types';

const CELL = 100;

/**
 * Bloodstains, smears and drips scattered over the map for atmosphere.
 * Placed from the layout's own seed and never from the solution, so they are
 * not clues: a stain is as likely in an empty room as anywhere else.
 */
export function bloodDecals(p: Puzzle): JSX.Element[] {
  const rng = new Rng((p.seed ^ 0xb100d) >>> 0);
  const n = Math.max(4, Math.min(12, Math.round((p.rows * p.cols) / 8)));
  const cells = rng.shuffle(p.cells.map((_, i) => i)).slice(0, n);
  const out: JSX.Element[] = [];
  cells.forEach((cell, k) => {
    const x = (cell % p.cols) * CELL;
    const y = Math.floor(cell / p.cols) * CELL;
    const cx = x + 25 + rng.next() * 50;
    const cy = y + 25 + rng.next() * 50;
    const kind = k === 0 ? 'smear' : rng.pick(['splat', 'pool', 'drips', 'splat', 'hand']);
    const rot = Math.round(rng.next() * 360);
    const fill = rng.chance(0.5) ? '#5a0a0f' : '#6e1016';
    const op = 0.68 + rng.next() * 0.17;
    const sc = 1.35 + rng.next() * 0.5;
    if (kind === 'pool') {
      // an irregular, smooth-edged pool with a few satellite drops
      const pts = Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const r = 13 + rng.next() * 11;
        return [cx + Math.cos(a) * r * 1.35, cy + Math.sin(a) * r];
      });
      out.push(
        <g key={k} transform={`translate(${cx} ${cy}) scale(${sc.toFixed(2)}) translate(${-cx} ${-cy})`}><g opacity={op}>
          <path d={smooth(pts)} fill={fill} />
          <path d={smooth(pts.map(([x, y]) => [cx + (x - cx) * 0.55, cy + (y - cy) * 0.55]))} fill="#3d0508" opacity={0.45} />
          {[0, 1, 2].map((i) => {
            const a = rng.next() * Math.PI * 2;
            return <circle key={i} cx={cx + Math.cos(a) * 34} cy={cy + Math.sin(a) * 26} r={2 + rng.next() * 2.5} fill={fill} />;
          })}
          <ellipse cx={cx - 8} cy={cy - 6} rx={6} ry={2.5} fill="#b3343c" opacity={0.45} />
        </g></g>,
      );
    } else if (kind === 'smear') {
      // a drag trail: overlapping strokes that thin out as they go
      const len = 110 + rng.next() * 60;
      const bend = (rng.next() - 0.5) * 40;
      out.push(
        <g key={k} opacity={op} transform={`rotate(${rot} ${cx} ${cy})`} fill="none" strokeLinecap="round">
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={`M${cx - len / 2} ${cy + (i - 2) * 4} q${len / 2} ${bend + (rng.next() - 0.5) * 6} ${len} ${(rng.next() - 0.5) * 10}`}
              stroke={i === 2 ? '#3d0508' : fill}
              strokeWidth={i === 2 ? 3 : 7 - Math.abs(i - 2)}
              strokeOpacity={i === 2 ? 0.5 : 0.75}
              strokeDasharray={i % 2 ? `${len * 0.6} ${len}` : undefined}
            />
          ))}
          <circle cx={cx - len / 2} cy={cy} r={11} fill={fill} />
        </g>,
      );
    } else if (kind === 'drips') {
      out.push(
        <g key={k} transform={`translate(${cx} ${cy}) scale(${sc.toFixed(2)}) translate(${-cx} ${-cy})`}><g opacity={op} fill={fill}>
          {Array.from({ length: 6 }, (_, i) => (
            <circle key={i} cx={cx + (rng.next() - 0.5) * 50} cy={cy + (i - 3) * 9 + rng.next() * 4} r={2 + rng.next() * 3} />
          ))}
        </g></g>,
      );
    } else if (kind === 'hand') {
      out.push(
        <g key={k} transform={`translate(${cx} ${cy}) scale(${sc.toFixed(2)}) translate(${-cx} ${-cy})`}><g opacity={op - 0.1} fill={fill} transform={`rotate(${rot} ${cx} ${cy})`}>
          <ellipse cx={cx} cy={cy + 6} rx={11} ry={13} />
          {[-10, -4, 2, 8].map((dx, i) => (
            <rect key={i} x={cx + dx - 2.5} y={cy - 20 - (i === 1 || i === 2 ? 4 : 0)} width={5} height={16} rx={2.5} />
          ))}
          <rect x={cx + 11} y={cy - 2} width={5} height={13} rx={2.5} transform={`rotate(-35 ${cx + 13} ${cy + 4})`} />
        </g></g>,
      );
    } else {
      // a splatter: a blob with flung droplets and streaks in one direction
      const a = (rot * Math.PI) / 180;
      out.push(
        <g key={k} transform={`translate(${cx} ${cy}) scale(${sc.toFixed(2)}) translate(${-cx} ${-cy})`}><g opacity={op} fill={fill}>
          <circle cx={cx} cy={cy} r={9 + rng.next() * 6} />
          {Array.from({ length: 9 }, (_, i) => {
            const d = 14 + rng.next() * 26;
            const aa = a + (rng.next() - 0.5) * 1.2;
            const r = 1.2 + rng.next() * 3.2;
            return <ellipse key={i} cx={cx + Math.cos(aa) * d} cy={cy + Math.sin(aa) * d} rx={r * 1.8} ry={r} transform={`rotate(${(aa * 180) / Math.PI} ${cx + Math.cos(aa) * d} ${cy + Math.sin(aa) * d})`} />;
          })}
        </g></g>,
      );
    }
  });
  return out;
}

/** A closed smooth path through points (Catmull-Rom as cubic Béziers). */
function smooth(pts: number[][]): string {
  const n = pts.length;
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}
