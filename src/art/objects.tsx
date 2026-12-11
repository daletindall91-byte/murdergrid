import type { JSX } from 'react';
import { shade } from '../engine/furnish';

/**
 * Original top-down illustrated objects. Every drawing lives in a box of
 * (w*100) x (h*100) units matching its default footprint, lit from the top
 * left with a consistent dark outline so the whole library reads as one style.
 */
export const OL = '#22170f';
const SW = 3;

export interface ArtCtx {
  w: number;
  h: number;
  v: number;
  acc: string;
  th: string;
}

type Art = (c: ArtCtx) => JSX.Element;

const WOOD = ['#b5834f', '#9c6a3c', '#c49561', '#8a5a33'];
const FABRIC = ['#8e2f36', '#2f5b8a', '#3f6e45', '#7b4b8e', '#b0813a', '#2f6e6e'];
const pick = <T,>(a: T[], v: number) => a[((v % a.length) + a.length) % a.length];

const s = { stroke: OL, strokeWidth: SW, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const thin = { stroke: OL, strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

/** Rotate 1x1 objects by variant so rooms don't look stamped. */
function spin(v: number, el: JSX.Element) {
  return <g transform={`rotate(${(v % 4) * 90} 50 50)`}>{el}</g>;
}

function Gloss({ x, y, w, h, r = 6, o = 0.22 }: { x: number; y: number; w: number; h: number; r?: number; o?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill="#fff" opacity={o} />;
}

const chair: Art = ({ v, acc }) => {
  const wd = pick(WOOD, v);
  return spin(
    v,
    <g>
      {/* legs peeking out at the corners */}
      {[
        [27, 82],
        [73, 82],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={4} fill={shade(wd, -0.35)} {...thin} />
      ))}
      <rect x={24} y={32} width={52} height={50} rx={10} fill={shade(wd, -0.1)} {...s} />
      {/* upholstered seat with piping and a button */}
      <rect x={29} y={37} width={42} height={40} rx={9} fill={acc} {...thin} />
      <rect x={32.5} y={40.5} width={35} height={33} rx={7} fill="none" stroke={shade(acc, 0.28)} strokeWidth={1.4} strokeDasharray="2.5 2" />
      <path d="M34 46 q16 -6 32 0" stroke="#fff" strokeOpacity={0.3} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M33 72 q17 4 34 0" stroke="#000" strokeOpacity={0.18} strokeWidth={3} fill="none" strokeLinecap="round" />
      <circle cx={50} cy={57} r={2.2} fill={shade(acc, -0.35)} />
      {/* carved back rail with finials */}
      <rect x={20} y={18} width={60} height={17} rx={6} fill={wd} {...s} />
      <path d="M28 26.5 h44" stroke={shade(wd, -0.3)} strokeWidth={1.2} />
      <path d="M30 22.5 q10 -1 18 0 M54 30 q8 1 14 0" stroke={shade(wd, 0.25)} strokeWidth={1} fill="none" />
      <circle cx={23} cy={26.5} r={5.5} fill={shade(wd, 0.08)} {...thin} />
      <circle cx={77} cy={26.5} r={5.5} fill={shade(wd, 0.08)} {...thin} />
      <circle cx={21.8} cy={25} r={1.8} fill="#fff" opacity={0.4} />
      <circle cx={75.8} cy={25} r={1.8} fill="#fff" opacity={0.4} />
    </g>,
  );
};

const armchair: Art = ({ v, acc }) => {
  const dk = shade(acc, -0.25);
  return spin(
    v,
    <g>
      {[
        [17, 85],
        [83, 85],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={3.6} fill="#4a3020" {...thin} />
      ))}
      <rect x={12} y={16} width={76} height={70} rx={15} fill={dk} {...s} />
      {/* tufted back */}
      <rect x={17} y={18} width={66} height={17} rx={8} fill={shade(acc, -0.08)} {...thin} />
      {[30, 42, 50, 58, 70].map((x, i) => (
        <circle key={x} cx={x} cy={i % 2 ? 23 : 29} r={1.4} fill={shade(acc, -0.45)} />
      ))}
      <path d="M30 29 L42 23 L50 29 L58 23 L70 29" stroke={shade(acc, -0.3)} strokeWidth={0.8} fill="none" />
      {/* rolled arms with a seam */}
      {[12, 71].map((x) => (
        <g key={x}>
          <rect x={x} y={30} width={17} height={56} rx={8} fill={shade(acc, -0.1)} {...s} />
          <path d={`M${x + 8.5} 36 V80`} stroke={shade(acc, 0.22)} strokeWidth={1.2} strokeDasharray="2 2" />
          <path d={`M${x + 4} 36 q0 20 0 40`} stroke="#fff" strokeOpacity={0.18} strokeWidth={2.4} fill="none" />
        </g>
      ))}
      {/* seat cushion */}
      <rect x={29} y={35} width={42} height={46} rx={8} fill={acc} {...s} />
      <rect x={32} y={38} width={36} height={40} rx={6} fill="none" stroke={shade(acc, 0.3)} strokeWidth={1.2} strokeDasharray="2.4 2" />
      <path d="M33 44 q17 -6 34 0" fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={3} strokeLinecap="round" />
      <path d="M36 70 q14 4 28 0" fill="none" stroke="#000" strokeOpacity={0.15} strokeWidth={3} strokeLinecap="round" />
    </g>,
  );
};

const stool: Art = ({ v }) => {
  const wd = pick(WOOD, v);
  return (
    <g>
      {[0, 120, 240].map((a) => (
        <circle key={a} cx={50 + 24 * Math.cos(((a + v * 20) * Math.PI) / 180)} cy={50 + 24 * Math.sin(((a + v * 20) * Math.PI) / 180)} r={4} fill={shade(wd, -0.4)} {...thin} />
      ))}
      <circle cx={50} cy={50} r={23} fill={wd} {...s} />
      <circle cx={50} cy={50} r={18.5} fill="none" stroke={shade(wd, -0.25)} strokeWidth={1.2} />
      {[6, 11, 15].map((r) => (
        <ellipse key={r} cx={52} cy={51} rx={r} ry={r * 0.8} fill="none" stroke={shade(wd, -0.18)} strokeWidth={0.8} opacity={0.7} />
      ))}
      <path d="M33 44 a18 18 0 0 1 14 -12" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
};

const barstool: Art = ({ acc }) => (
  <g>
    <circle cx={50} cy={50} r={25} fill="#a9b1b8" {...s} />
    <circle cx={50} cy={50} r={22.5} fill="none" stroke="#e6ebef" strokeWidth={1.5} opacity={0.8} />
    <path d="M31 39 a22 22 0 0 1 16 -12" stroke="#fff" strokeWidth={2.5} fill="none" strokeLinecap="round" />
    <circle cx={50} cy={50} r={18} fill={acc} {...s} />
    <circle cx={50} cy={50} r={14.5} fill="none" stroke={shade(acc, 0.3)} strokeWidth={1.2} strokeDasharray="2.4 2" />
    <circle cx={50} cy={50} r={2.4} fill={shade(acc, -0.4)} />
    <ellipse cx={44} cy={43} rx={7} ry={4} fill="#fff" opacity={0.28} transform="rotate(-30 44 43)" />
  </g>
);

const swivel: Art = ({ v, acc }) =>
  spin(
    v,
    <g>
      {[0, 72, 144, 216, 288].map((a) => {
        const x = 50 + 34 * Math.cos((a * Math.PI) / 180),
          y = 52 + 34 * Math.sin((a * Math.PI) / 180);
        return (
          <g key={a}>
            <line x1={50} y1={52} x2={x} y2={y} stroke="#2a2e33" strokeWidth={7} strokeLinecap="round" />
            <line x1={50} y1={52} x2={x} y2={y} stroke="#5a6068" strokeWidth={2} strokeLinecap="round" />
            <circle cx={x} cy={y} r={4} fill="#1d2024" {...thin} />
          </g>
        );
      })}
      <circle cx={50} cy={55} r={23} fill={shade(acc, -0.4)} {...s} />
      <circle cx={50} cy={55} r={17} fill={shade(acc, -0.2)} {...thin} />
      <path d="M36 50 q14 -6 28 0" stroke="#fff" strokeOpacity={0.22} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M33 66 q17 6 34 0" stroke={shade(acc, -0.5)} strokeWidth={1} fill="none" />
      {/* mesh back */}
      <path d="M24 37 q26 -24 52 0 l-6 9 q-20 -15 -40 0z" fill="#2c3136" {...s} />
      {[34, 42, 50, 58, 66].map((x) => (
        <path key={x} d={`M${x} ${x === 50 ? 23 : x === 42 || x === 58 ? 25 : 29} l0 ${x === 50 ? 14 : 12}`} stroke="#4a5058" strokeWidth={1} />
      ))}
    </g>,
  );

const bench: Art = ({ w, v }) => {
  const W = w * 100;
  const c = pick(WOOD, v);
  const planks = [30, 44, 58];
  return (
    <g>
      {/* iron end frames */}
      {[14, W - 26].map((x) => (
        <g key={x}>
          <rect x={x} y={24} width={12} height={52} rx={4} fill="#2e2a26" {...s} />
          <path d={`M${x + 6} 30 q-4 20 0 40`} stroke="#5c564e" strokeWidth={1.4} fill="none" />
        </g>
      ))}
      {planks.map((y, i) => (
        <g key={y}>
          <rect x={8} y={y} width={W - 16} height={12} rx={3} fill={shade(c, (i - 1) * 0.06)} {...thin} />
          <path d={`M14 ${y + 4} q${(W - 28) / 3} -2 ${(W - 28) * 0.66} 1 t${(W - 28) / 3} -1`} stroke={shade(c, -0.25)} strokeWidth={0.8} fill="none" />
          <path d={`M14 ${y + 2.5} h${(W - 28) * 0.5}`} stroke="#fff" strokeOpacity={0.25} strokeWidth={1.4} />
          <circle cx={20} cy={y + 6} r={1.3} fill="#2a1d12" />
          <circle cx={W - 20} cy={y + 6} r={1.3} fill="#2a1d12" />
        </g>
      ))}
    </g>
  );
};

const pew: Art = ({ w, v }) => {
  const W = w * 100;
  const c = pick(WOOD, v + 1);
  return (
    <g>
      <rect x={8} y={22} width={W - 16} height={56} rx={5} fill={shade(c, -0.1)} {...s} />
      <rect x={8} y={22} width={W - 16} height={16} rx={4} fill={shade(c, -0.3)} {...s} />
      <rect x={18} y={42} width={W - 36} height={30} rx={4} fill={c} />
      <line x1={18} y1={57} x2={W - 18} y2={57} stroke={OL} strokeOpacity={0.3} strokeWidth={1.5} />
      <Gloss x={22} y={44} w={W - 70} h={5} r={2} />
    </g>
  );
};

const sofa: Art = ({ w, acc }) => {
  const W = w * 100;
  const n = Math.max(2, Math.round((W - 60) / 46));
  const cw = (W - 56) / n;
  return (
    <g>
      {[14, W - 14].map((x) => (
        <circle key={x} cx={x} cy={86} r={3.4} fill="#4a3020" {...thin} />
      ))}
      <rect x={8} y={14} width={W - 16} height={72} rx={14} fill={shade(acc, -0.3)} {...s} />
      {/* tufted back */}
      <rect x={12} y={16} width={W - 24} height={19} rx={9} fill={shade(acc, -0.12)} {...thin} />
      {Array.from({ length: Math.floor((W - 40) / 12) }, (_, i) => (
        <circle key={i} cx={24 + i * 12} cy={i % 2 ? 22 : 29} r={1.3} fill={shade(acc, -0.45)} />
      ))}
      {/* arms */}
      {[8, W - 26].map((x) => (
        <g key={x}>
          <rect x={x} y={26} width={18} height={60} rx={8} fill={shade(acc, -0.12)} {...s} />
          <path d={`M${x + 9} 32 V80`} stroke={shade(acc, 0.2)} strokeWidth={1.1} strokeDasharray="2 2" />
        </g>
      ))}
      {/* seat cushions */}
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <rect x={28 + i * cw} y={36} width={cw - 2} height={46} rx={8} fill={acc} {...thin} />
          <rect x={31 + i * cw} y={39} width={cw - 8} height={40} rx={6} fill="none" stroke={shade(acc, 0.3)} strokeWidth={1.1} strokeDasharray="2.4 2" />
          <path d={`M${33 + i * cw} 45 q${(cw - 12) / 2} -5 ${cw - 12} 0`} fill="none" stroke="#fff" strokeOpacity={0.28} strokeWidth={3} strokeLinecap="round" />
        </g>
      ))}
      {/* a throw pillow */}
      <rect x={30} y={38} width={20} height={18} rx={5} fill={shade(acc, 0.45)} {...thin} transform="rotate(-12 40 47)" />
      <path d="M33 43 l14 8 M47 43 l-14 8" stroke={shade(acc, 0.15)} strokeWidth={0.8} transform="rotate(-12 40 47)" />
    </g>
  );
};

const couch: Art = ({ w, acc, v }) => {
  const W = w * 100;
  return (
    <g>
      <rect x={6} y={18} width={W - 12} height={64} rx={10} fill={pick(WOOD, v)} {...s} />
      <rect x={14} y={24} width={W - 28} height={52} rx={10} fill={acc} {...s} />
      <rect x={18} y={28} width={34} height={44} rx={12} fill={shade(acc, 0.25)} {...s} />
      <path d={`M60 40 h${W - 80}`} stroke="#fff" strokeOpacity={0.2} strokeWidth={4} strokeLinecap="round" />
      <circle cx={10} cy={22} r={5} fill="#d4af37" {...thin} />
      <circle cx={W - 10} cy={22} r={5} fill="#d4af37" {...thin} />
    </g>
  );
};

const bed: Art = ({ h, acc, v }) => {
  const H = h * 100;
  const c = pick(WOOD, v);
  const fold = H * 0.42;
  return (
    <g>
      <rect x={10} y={6} width={80} height={H - 12} rx={8} fill={c} {...s} />
      {/* mattress and sheet */}
      <rect x={16} y={18} width={68} height={H - 30} rx={6} fill="#f2ece0" {...thin} />
      {/* two pillows with creases */}
      {[20, 51].map((x) => (
        <g key={x}>
          <rect x={x} y={22} width={29} height={22} rx={8} fill="#fffaf0" {...thin} />
          <path d={`M${x + 5} 28 q5 3 4 9 M${x + 24} 28 q-5 3 -4 9`} stroke="#d8cfbd" strokeWidth={1} fill="none" />
          <ellipse cx={x + 10} cy={28} rx={6} ry={2.4} fill="#fff" opacity={0.8} />
        </g>
      ))}
      {/* quilted cover with the top turned back */}
      <path d={`M16 ${fold} h68 v${H - fold - 18} q-34 6 -68 0z`} fill={acc} {...thin} />
      {Array.from({ length: Math.floor((H - fold - 26) / 14) }, (_, i) => (
        <path key={i} d={`M18 ${fold + 18 + i * 14} h64`} stroke={shade(acc, -0.2)} strokeWidth={0.9} strokeDasharray="3 2" />
      ))}
      {[34, 50, 66].map((x) => (
        <path key={x} d={`M${x} ${fold + 12} V${H - 16}`} stroke={shade(acc, -0.2)} strokeWidth={0.9} strokeDasharray="3 2" />
      ))}
      <path d={`M16 ${fold} h68 v10 h-68z`} fill="#fffaf0" {...thin} />
      <path d={`M16 ${fold + 10} h68`} stroke={shade(acc, 0.35)} strokeWidth={2.4} />
      <path d={`M22 ${fold + 22} q28 -6 56 0`} stroke="#fff" strokeOpacity={0.22} strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* carved headboard */}
      <rect x={10} y={6} width={80} height={13} rx={5} fill={shade(c, -0.3)} {...s} />
      <path d="M24 12.5 h52" stroke={shade(c, 0.1)} strokeWidth={1.2} />
      <circle cx={16} cy={12.5} r={4} fill={shade(c, 0.05)} {...thin} />
      <circle cx={84} cy={12.5} r={4} fill={shade(c, 0.05)} {...thin} />
    </g>
  );
};

const bunk: Art = ({ h, acc }) => {
  const H = h * 100;
  return (
    <g>
      <rect x={10} y={6} width={80} height={H - 12} rx={4} fill="#7d878f" {...s} />
      <rect x={16} y={12} width={68} height={H - 24} rx={4} fill="#d9dee2" {...s} />
      <rect x={22} y={18} width={56} height={24} rx={8} fill="#f4f6f8" {...s} />
      <rect x={16} y={H * 0.45} width={68} height={H * 0.55 - 12} rx={4} fill={acc} {...s} />
      {[0.6, 0.75].map((f) => (
        <line key={f} x1={16} y1={H * f} x2={84} y2={H * f} stroke={OL} strokeOpacity={0.25} strokeWidth={2} />
      ))}
    </g>
  );
};

const HORSE = ['#8a5a32', '#a8642e', '#c9c3b8', '#3a2c24'];
const horse: Art = ({ v }) => {
  const c = pick(HORSE, v);
  const mane = shade(c, -0.45);
  return spin(
    v,
    <g>
      <path d="M50 92 q-6 -4 -4 -14" stroke={mane} strokeWidth={7} fill="none" strokeLinecap="round" />
      <ellipse cx={50} cy={58} rx={19} ry={30} fill={c} {...s} />
      <path d="M43 34 q7 -14 14 0 l-2 -16 q-5 -10 -10 0z" fill={c} {...s} />
      <ellipse cx={50} cy={13} rx={8} ry={11} fill={shade(c, -0.08)} {...s} />
      <path d="M44 6 l-3 -5 M56 6 l3 -5" stroke={OL} strokeWidth={3} strokeLinecap="round" />
      <path d="M50 22 v22" stroke={mane} strokeWidth={5} strokeLinecap="round" />
      <rect x={38} y={50} width={24} height={20} rx={6} fill="#6b2d22" {...s} />
      <rect x={41} y={53} width={18} height={6} rx={3} fill="#c9a55a" />
      <ellipse cx={43} cy={44} rx={5} ry={9} fill="#fff" opacity={0.18} />
    </g>,
  );
};

const camel: Art = ({ v }) =>
  spin(
    v,
    <g>
      <path d="M50 94 q-3 -4 -2 -12" stroke="#8a6a3e" strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={50} cy={60} rx={18} ry={30} fill="#caa16a" {...s} />
      <circle cx={50} cy={50} r={10} fill="#d8b47e" {...s} />
      <circle cx={50} cy={72} r={10} fill="#d8b47e" {...s} />
      <path d="M46 32 q4 -14 8 0z" fill="#caa16a" {...s} />
      <ellipse cx={50} cy={16} rx={8} ry={12} fill="#b98f5a" {...s} />
      <rect x={40} y={56} width={20} height={10} rx={3} fill="#8e2f36" {...thin} />
    </g>,
  );

const throne: Art = ({ acc }) => (
  <g>
    <rect x={14} y={14} width={72} height={76} rx={10} fill="#b8892f" {...s} />
    <path d="M14 28 q36 -30 72 0 v-6 q-36 -24 -72 0z" fill="#e3bf5a" {...s} />
    <rect x={14} y={30} width={14} height={60} rx={5} fill="#d4a940" {...s} />
    <rect x={72} y={30} width={14} height={60} rx={5} fill="#d4a940" {...s} />
    <rect x={28} y={36} width={44} height={46} rx={6} fill={acc} {...s} />
    <circle cx={50} cy={22} r={5} fill="#c0392b" {...thin} />
    <Gloss x={30} y={38} w={20} h={6} r={3} />
  </g>
);

const hammock: Art = ({ w }) => {
  const W = w * 100;
  return (
    <g>
      <circle cx={10} cy={50} r={8} fill="#7a5434" {...s} />
      <circle cx={W - 10} cy={50} r={8} fill="#7a5434" {...s} />
      <path d={`M18 50 L40 30 Q${W / 2} 22 ${W - 40} 30 L${W - 18} 50 L${W - 40} 70 Q${W / 2} 78 40 70 Z`} fill="#e7d3a8" {...s} />
      {[-12, 0, 12].map((d) => (
        <path key={d} d={`M42 ${50 + d} Q${W / 2} ${50 + d * 1.25} ${W - 42} ${50 + d}`} fill="none" stroke="#b5452f" strokeWidth={3.5} />
      ))}
    </g>
  );
};

const deckchair: Art = ({ v, acc }) =>
  spin(
    v,
    <g>
      <rect x={22} y={8} width={56} height={84} rx={6} fill="#c49a62" {...s} />
      {[30, 52, 74].map((y) => (
        <path key={y} d={`M24 ${y} q26 -2 52 0`} stroke="#8a643a" strokeWidth={0.8} fill="none" />
      ))}
      {/* striped canvas, sagging in the middle */}
      <rect x={29} y={14} width={42} height={72} rx={3} fill="#f1ead8" {...thin} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={29 + i * 10.5} y={14} width={5.2} height={72} fill={acc} opacity={0.85} />
      ))}
      <path d="M29 30 q21 10 42 0 V70 q-21 10 -42 0z" fill="#000" opacity={0.1} />
      <path d="M31 18 V82" stroke="#fff" strokeOpacity={0.35} strokeWidth={1.6} />
      {/* armrests and crossbar */}
      <rect x={16} y={40} width={8} height={34} rx={3} fill="#a87d48" {...thin} />
      <rect x={76} y={40} width={8} height={34} rx={3} fill="#a87d48" {...thin} />
      <line x1={22} y1={40} x2={78} y2={40} {...s} />
    </g>,
  );

const rug: Art = ({ w, h, acc }) => {
  const W = w * 100,
    H = h * 100;
  return (
    <g>
      {Array.from({ length: Math.floor(W / 10) - 2 }, (_, i) => (
        <g key={i}>
          <line x1={18 + i * 10} y1={6} x2={18 + i * 10} y2={12} stroke="#e6dcc2" strokeWidth={2} />
          <line x1={18 + i * 10} y1={H - 6} x2={18 + i * 10} y2={H - 12} stroke="#e6dcc2" strokeWidth={2} />
        </g>
      ))}
      <rect x={10} y={12} width={W - 20} height={H - 24} rx={4} fill={acc} {...s} />
      <rect x={20} y={22} width={W - 40} height={H - 44} rx={3} fill="none" stroke="#e7d2a0" strokeWidth={4} />
      <rect x={28} y={30} width={W - 56} height={H - 60} rx={3} fill={shade(acc, -0.25)} />
      <path d={`M${W / 2} ${H / 2 - 34} L${W / 2 + 40} ${H / 2} L${W / 2} ${H / 2 + 34} L${W / 2 - 40} ${H / 2} Z`} fill="#e7d2a0" opacity={0.85} />
      <circle cx={W / 2} cy={H / 2} r={12} fill={shade(acc, 0.2)} stroke="#e7d2a0" strokeWidth={3} />
    </g>
  );
};

const cushion: Art = ({ acc, v }) =>
  spin(
    v,
    <g>
      <rect x={20} y={20} width={60} height={60} rx={16} fill={acc} {...s} />
      <rect x={30} y={30} width={40} height={40} rx={10} fill="none" stroke="#e7d2a0" strokeWidth={3} />
      <circle cx={50} cy={50} r={5} fill="#e7d2a0" />
      {[
        [20, 20],
        [80, 20],
        [20, 80],
        [80, 80],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={4} fill="#d4af37" {...thin} />
      ))}
    </g>,
  );

const boat: Art = ({ w }) => {
  const W = w * 100;
  return (
    <g>
      <path d={`M10 50 Q30 16 ${W / 2} 16 Q${W - 30} 16 ${W - 10} 50 Q${W - 30} 84 ${W / 2} 84 Q30 84 10 50Z`} fill="#8a5a33" {...s} />
      <path d={`M24 50 Q40 26 ${W / 2} 26 Q${W - 40} 26 ${W - 24} 50 Q${W - 40} 74 ${W / 2} 74 Q40 74 24 50Z`} fill="#c99a63" {...thin} />
      {[0.35, 0.65].map((f) => (
        <rect key={f} x={W * f - 6} y={26} width={12} height={48} fill="#8a5a33" {...thin} />
      ))}
      <path d={`M${W * 0.45} 20 l-30 -16 M${W * 0.55} 80 l30 16`} stroke="#6e4826" strokeWidth={5} strokeLinecap="round" />
      <path d={`M30 40 Q${W / 2} 22 ${W - 50} 34`} fill="none" stroke="#fff" strokeOpacity={0.25} strokeWidth={3} />
    </g>
  );
};

const sled: Art = ({ v }) =>
  spin(
    v,
    <g>
      <path d="M26 10 v74 q0 8 8 8 M74 10 v74 q0 8 -8 8" fill="none" stroke="#6b7680" strokeWidth={6} strokeLinecap="round" />
      <rect x={30} y={22} width={40} height={60} rx={4} fill="#b5834f" {...s} />
      {[34, 46, 58, 70].map((y) => (
        <line key={y} x1={30} y1={y} x2={70} y2={y} stroke={OL} strokeOpacity={0.4} strokeWidth={2} />
      ))}
    </g>,
  );

const snowmobile: Art = ({ v, acc }) =>
  spin(
    v,
    <g>
      <path d="M28 6 v24 M72 6 v24" stroke="#3a3f45" strokeWidth={6} strokeLinecap="round" />
      <path d="M30 24 q20 -12 40 0 l6 52 q-26 16 -52 0z" fill={acc} {...s} />
      <rect x={36} y={46} width={28} height={34} rx={8} fill="#22262b" {...s} />
      <path d="M36 30 q14 -8 28 0" fill="none" stroke="#bfe3f2" strokeWidth={5} />
      <rect x={26} y={84} width={48} height={10} rx={3} fill="#3a3f45" {...thin} />
    </g>,
  );

const haybale: Art = ({ v }) =>
  spin(
    v,
    <g>
      <rect x={18} y={24} width={64} height={52} rx={10} fill="#d9b450" {...s} />
      {[32, 42, 52, 62, 72].map((x) => (
        <path key={x} d={`M${x} 28 l-4 44`} stroke="#a7832e" strokeWidth={1.6} />
      ))}
      <line x1={18} y1={40} x2={82} y2={40} stroke="#7a4e2a" strokeWidth={3} />
      <line x1={18} y1={60} x2={82} y2={60} stroke="#7a4e2a" strokeWidth={3} />
      <Gloss x={22} y={27} w={40} h={5} r={2} o={0.3} />
    </g>,
  );

const cart: Art = ({ w, v }) => {
  const W = w * 100;
  const wood = pick(WOOD, v);
  const x0 = 46,
    x1 = W - 10; // bed, with the shafts sticking out to the left
  const ax = (x0 + x1) / 2 + 6; // axle
  const wheel = (cy: number) => (
    <g>
      <ellipse cx={ax + 2} cy={cy + 3} rx={19} ry={17} fill="#000" opacity={0.25} />
      <circle cx={ax} cy={cy} r={17} fill="#3a2a1c" {...s} />
      <circle cx={ax} cy={cy} r={13} fill="none" stroke="#7a5a3a" strokeWidth={3} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <line key={i} x1={ax} y1={cy} x2={ax + 12 * Math.cos(a)} y2={cy + 12 * Math.sin(a)} stroke="#a07a4c" strokeWidth={2.2} />;
      })}
      <circle cx={ax} cy={cy} r={4.5} fill="#5c5650" stroke={OL} strokeWidth={1.2} />
      <circle cx={ax} cy={cy} r={17} fill="none" stroke="#2a2a2a" strokeWidth={2.4} />
    </g>
  );
  return (
    <g>
      {/* shafts and crossbar for the horse or the person pulling it */}
      <path d={`M${x0 + 4} 36 L6 30 M${x0 + 4} 64 L6 70`} stroke="#5a3a20" strokeWidth={6} strokeLinecap="round" />
      <path d={`M${x0 + 4} 36 L6 30 M${x0 + 4} 64 L6 70`} stroke="#8a6238" strokeWidth={3} strokeLinecap="round" />
      <path d="M14 31.5 L14 68.5" stroke="#5a3a20" strokeWidth={5} strokeLinecap="round" />
      {/* axle and the two big wheels */}
      <rect x={ax - 3} y={14} width={6} height={72} fill="#4a3424" {...thin} />
      {wheel(16)}
      {wheel(84)}
      {/* bed with raised side boards */}
      <rect x={x0} y={24} width={x1 - x0} height={52} rx={3} fill={shade(wood, -0.3)} {...s} />
      <rect x={x0 + 6} y={30} width={x1 - x0 - 12} height={40} rx={2} fill={wood} {...thin} />
      {[40, 50, 60].map((y) => (
        <line key={y} x1={x0 + 7} y1={y} x2={x1 - 7} y2={y} stroke={OL} strokeOpacity={0.3} strokeWidth={1.2} />
      ))}
      {[x0 + 3, x1 - 3].map((x) => (
        <rect key={x} x={x - 3} y={22} width={6} height={56} rx={1.5} fill={shade(wood, -0.45)} {...thin} />
      ))}
      {/* load: sacks and a heap of straw */}
      <ellipse cx={x0 + 32} cy={42} rx={15} ry={10} fill="#cdb48a" {...thin} />
      <path d={`M${x0 + 20} 40 q12 -6 24 0`} stroke="#9c8156" strokeWidth={1.2} fill="none" />
      <ellipse cx={x0 + 30} cy={60} rx={13} ry={8.5} fill="#bfa478" {...thin} />
      <ellipse cx={x1 - 34} cy={50} rx={22} ry={15} fill="#d9b450" {...thin} />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={x1 - 52 + i * 4} y1={44 + (i % 3) * 4} x2={x1 - 46 + i * 4} y2={50 + (i % 2) * 5} stroke="#a8832c" strokeWidth={1.1} />
      ))}
    </g>
  );
};

// ------------------------------- blocking -----------------------------------

const table: Art = ({ v, acc }) => {
  const wd = pick(WOOD, v);
  if (v % 2 === 0)
    return (
      <g>
        <circle cx={50} cy={50} r={39} fill={wd} {...s} />
        {/* lace-edged cloth */}
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return <circle key={i} cx={50 + 31 * Math.cos(a)} cy={50 + 31 * Math.sin(a)} r={3.6} fill="#f6f0e2" />;
        })}
        <circle cx={50} cy={50} r={30} fill="#f6f0e2" {...thin} />
        <circle cx={50} cy={50} r={26} fill="none" stroke="#d9cdb3" strokeWidth={1} strokeDasharray="1.5 2" />
        {/* place settings */}
        {[
          [50, 30],
          [50, 70],
        ].map(([x, y]) => (
          <g key={y}>
            <circle cx={x} cy={y} r={7} fill="#fff" {...thin} strokeWidth={1} />
            <circle cx={x} cy={y} r={4} fill="none" stroke="#c9c0ae" strokeWidth={0.8} />
            <path d={`M${x - 11} ${y - 5} v10 M${x + 11} ${y - 5} v10`} stroke="#8f8a82" strokeWidth={1.4} strokeLinecap="round" />
          </g>
        ))}
        {/* candle and a little vase */}
        <circle cx={50} cy={50} r={6} fill={acc} {...thin} strokeWidth={1} />
        <circle cx={50} cy={50} r={2.2} fill="#ffe08a" />
        <circle cx={63} cy={48} r={3.6} fill="#e86b8a" {...thin} strokeWidth={0.8} />
        <circle cx={66} cy={52} r={2.6} fill="#f2d35a" {...thin} strokeWidth={0.8} />
        <ellipse cx={37} cy={36} rx={9} ry={5} fill="#fff" opacity={0.35} transform="rotate(-35 37 36)" />
      </g>
    );
  return (
    <g>
      <rect x={12} y={12} width={76} height={76} rx={6} fill={wd} {...s} />
      {[30, 50, 70].map((y) => (
        <path key={y} d={`M14 ${y} H86`} stroke={shade(wd, -0.3)} strokeWidth={1} />
      ))}
      {[21, 40, 60, 79].map((y) => (
        <path key={y} d={`M18 ${y} q20 -2 40 1 t26 -1`} stroke={shade(wd, -0.15)} strokeWidth={0.7} fill="none" />
      ))}
      {/* runner, teapot and cups */}
      <rect x={38} y={14} width={24} height={72} fill={acc} opacity={0.9} />
      <path d="M38 14 v72 M62 14 v72" stroke={shade(acc, 0.35)} strokeWidth={1.4} strokeDasharray="3 2" />
      <circle cx={50} cy={50} r={9} fill="#f4efe4" {...thin} />
      <path d="M59 50 h6" stroke={OL} strokeWidth={3} strokeLinecap="round" />
      <circle cx={50} cy={50} r={3} fill="#d4af37" />
      {[
        [26, 30],
        [74, 70],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={5.5} fill="#fff" {...thin} strokeWidth={1} />
          <circle cx={x} cy={y} r={3.2} fill="#7a4a24" />
        </g>
      ))}
      <Gloss x={16} y={16} w={40} h={5} r={3} />
    </g>
  );
};

const longtable: Art = ({ w, acc, v }) => {
  const W = w * 100;
  return (
    <g>
      <rect x={8} y={18} width={W - 16} height={64} rx={8} fill={pick(WOOD, v)} {...s} />
      <rect x={20} y={36} width={W - 40} height={28} rx={3} fill={acc} opacity={0.9} />
      {[0.25, 0.5, 0.75].map((f) => (
        <g key={f}>
          <circle cx={W * f} cy={30} r={8} fill="#f6f1e6" {...thin} />
          <circle cx={W * f} cy={70} r={8} fill="#f6f1e6" {...thin} />
        </g>
      ))}
      <circle cx={W / 2} cy={50} r={6} fill="#d4af37" {...thin} />
      <circle cx={W / 2} cy={50} r={2.5} fill="#ffcf5a" />
      <Gloss x={14} y={21} w={W * 0.4} h={5} r={2} />
    </g>
  );
};

const desk: Art = ({ w, v }) => {
  const W = w * 100;
  const wd = pick(WOOD, v + 1);
  return (
    <g>
      <rect x={8} y={16} width={W - 16} height={66} rx={6} fill={wd} {...s} />
      <path d={`M14 22 q${(W - 28) / 2} -3 ${W - 28} 1`} stroke={shade(wd, 0.2)} strokeWidth={1} fill="none" />
      {/* leather writing surface with gold tooling */}
      <rect x={16} y={24} width={W * 0.42} height={50} rx={3} fill="#2f4a3a" {...thin} />
      <rect x={19} y={27} width={W * 0.42 - 6} height={44} rx={2} fill="none" stroke="#c9a55a" strokeWidth={0.9} strokeDasharray="3 1.5" />
      {/* letter and an open book */}
      <rect x={26} y={34} width={28} height={22} rx={1.5} fill="#f4ecd6" transform="rotate(-8 40 45)" {...thin} />
      {[39, 43, 47, 51].map((y) => (
        <path key={y} d={`M30 ${y} h18`} stroke="#8a7f6a" strokeWidth={0.7} transform="rotate(-8 40 45)" />
      ))}
      <g transform={`translate(${W * 0.55} 26)`}>
        <path d="M0 4 q11 -4 22 0 q11 -4 22 0 v30 q-11 -4 -22 0 q-11 -4 -22 0z" fill="#efe6d0" {...thin} />
        <path d="M22 4 v30" stroke={OL} strokeWidth={1} />
        {[10, 15, 20, 25].map((y) => (
          <path key={y} d={`M4 ${y} h14 M26 ${y} h14`} stroke="#9a8f78" strokeWidth={0.6} />
        ))}
      </g>
      {/* inkwell with quill, and a lamp */}
      <circle cx={W - 24} cy={70} r={6} fill="#1c2430" {...thin} />
      <path d={`M${W - 24} 70 q8 -10 18 -18`} stroke="#efe6d0" strokeWidth={2.4} strokeLinecap="round" />
      <path d={`M${W - 20} 66 l6 -2 M${W - 16} 62 l6 -2`} stroke="#d8cdb4" strokeWidth={1} />
      <circle cx={W - 26} cy={30} r={9} fill="#2f6e45" {...thin} />
      <circle cx={W - 26} cy={30} r={4} fill="#ffe7a0" />
      <circle cx={W - 29} cy={27} r={2.5} fill="#fff" opacity={0.4} />
    </g>
  );
};

const BOOKS = ['#8e2f36', '#2f5b8a', '#3f6e45', '#b0813a', '#5a3d7a', '#1f2b3a', '#a8572c'];

const bookshelf: Art = ({ w, v }) => {
  const W = w * 100;
  const books: JSX.Element[] = [];
  let x = 14,
    i = v;
  while (x < W - 18) {
    const bw = 6 + ((i * 7) % 5);
    const top = 30 + ((i * 3) % 6);
    const col = pick(BOOKS, i);
    if (i % 9 === 4 && x < W - 30) {
      // a leaning book
      books.push(<rect key={x} x={x + 2} y={top + 2} width={bw} height={36 - ((i * 3) % 6)} fill={col} stroke={OL} strokeWidth={1} transform={`rotate(14 ${x} ${top + 38})`} />);
      x += bw + 8;
    } else {
      books.push(
        <g key={x}>
          <rect x={x} y={top} width={bw} height={38 - ((i * 3) % 6)} fill={col} stroke={OL} strokeWidth={1} />
          <path d={`M${x + 1} ${top + 5} h${bw - 2} M${x + 1} ${top + 30 - ((i * 3) % 6)} h${bw - 2}`} stroke="#d4af37" strokeWidth={1} opacity={0.8} />
          <path d={`M${x + 1.5} ${top + 2} v${30 - ((i * 3) % 6)}`} stroke="#fff" strokeWidth={0.8} opacity={0.25} />
        </g>,
      );
      x += bw + 1;
    }
    i++;
  }
  return (
    <g>
      <rect x={6} y={18} width={W - 12} height={64} rx={4} fill="#5a3a22" {...s} />
      <path d={`M10 22 H${W - 10}`} stroke="#8a5f3a" strokeWidth={1.6} />
      <rect x={12} y={26} width={W - 24} height={46} fill="#24170e" />
      {books}
      <rect x={6} y={68} width={W - 12} height={14} rx={3} fill="#6e4826" {...thin} />
      <path d={`M10 72 H${W - 10}`} stroke="#9a6c42" strokeWidth={1.2} />
      {/* a brass bookend */}
      <rect x={W - 22} y={46} width={6} height={22} rx={1.5} fill="#c9a55a" {...thin} strokeWidth={0.8} />
    </g>
  );
};

const piano: Art = ({ w }) => {
  const W = w * 100;
  const keys = [];
  for (let k = 0; k < 18; k++) keys.push(<rect key={k} x={22 + k * ((W - 44) / 18)} y={70} width={(W - 44) / 18 - 1} height={16} fill="#f8f5ec" stroke={OL} strokeWidth={0.8} />);
  return (
    <g>
      <path d={`M10 20 Q10 8 30 8 L${W - 60} 8 Q${W - 8} 8 ${W - 10} 46 Q${W - 12} 86 ${W - 50} 88 L10 88Z`} fill="#17141a" {...s} />
      <path d={`M24 16 L${W - 64} 16 Q${W - 22} 18 ${W - 24} 48`} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={4} strokeLinecap="round" />
      {keys}
      {[1, 2, 4, 5, 6, 8, 9, 11, 12, 13, 15, 16].map((k) => (
        <rect key={k} x={22 + k * ((W - 44) / 18) - 2} y={70} width={4} height={9} fill="#111" />
      ))}
    </g>
  );
};

const fireplace: Art = ({ w }) => {
  const W = w * 100;
  return (
    <g>
      <rect x={6} y={14} width={W - 12} height={62} rx={4} fill="#9c958a" {...s} />
      <rect x={6} y={14} width={W - 12} height={14} rx={3} fill="#b9b2a5" {...s} />
      <path d={`M34 76 V38 H${W - 34} V76`} fill="#1e1612" {...s} />
      <path d={`M${W / 2 - 22} 72 h44`} stroke="#5b3a22" strokeWidth={7} strokeLinecap="round" />
      <path d={`M${W / 2} 40 q14 14 6 30 q-6 6 -12 0 q-10 -14 6 -30z`} fill="#f39c3a" />
      <path d={`M${W / 2} 52 q6 6 2 16 q-4 3 -6 0 q-4 -8 4 -16z`} fill="#ffe27a" />
      <ellipse cx={W / 2} cy={84} rx={W / 3} ry={10} fill="#ffb04a" opacity={0.18} />
    </g>
  );
};

const wardrobe: Art = ({ v }) =>
  spin(
    v,
    <g>
      <rect x={10} y={16} width={80} height={60} rx={4} fill={pick(WOOD, v + 2)} {...s} />
      <line x1={50} y1={20} x2={50} y2={72} stroke={OL} strokeWidth={2} />
      <circle cx={45} cy={46} r={2.5} fill="#d4af37" />
      <circle cx={55} cy={46} r={2.5} fill="#d4af37" />
      <rect x={10} y={16} width={80} height={10} rx={3} fill={shade(pick(WOOD, v + 2), -0.25)} {...thin} />
    </g>,
  );

function leafRing(cx: number, cy: number, r: number, n: number, col: string, rot = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 360 + rot;
    return (
      <g key={i} transform={`rotate(${a} ${cx} ${cy})`}>
        <path d={`M${cx} ${cy} q${-r * 0.36} ${-r * 0.55} 0 ${-r * 1.08} q${r * 0.36} ${r * 0.53} 0 ${r * 1.08}z`} fill={col} {...thin} strokeWidth={1.1} />
        <path d={`M${cx} ${cy - r * 0.1} V${cy - r * 0.95}`} stroke={shade(col, -0.3)} strokeWidth={0.8} />
        <path d={`M${cx - r * 0.1} ${cy - r * 0.6} q0 -${r * 0.2} ${r * 0.05} -${r * 0.3}`} stroke="#fff" strokeOpacity={0.3} strokeWidth={1} fill="none" />
      </g>
    );
  });
}

/** A cluster of small leaves, for tree canopies and shrubs. */
function leaves(cx: number, cy: number, r: number, col: string, seed: number) {
  return Array.from({ length: Math.round(r / 2.6) }, (_, i) => {
    const a = ((i * 137.5 + seed * 40) * Math.PI) / 180;
    const d = r * 0.25 + ((i * 0.618) % 1) * r * 0.65;
    const x = cx + d * Math.cos(a),
      y = cy + d * Math.sin(a);
    return <path key={i} d={`M${x - 2.6} ${y + 1.4} q2.6 -4.4 5.2 -2.8 q-2.6 4.4 -5.2 2.8z`} fill={col} transform={`rotate(${(i * 53) % 360} ${x} ${y})`} />;
  });
}

const plant: Art = ({ v }) => (
  <g>
    <circle cx={50} cy={52} r={23} fill="#b5603a" {...s} />
    <circle cx={50} cy={52} r={19} fill="none" stroke="#d98a5e" strokeWidth={2} />
    <circle cx={50} cy={52} r={16} fill="#4a2f1c" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <circle key={i} cx={44 + ((i * 7) % 13)} cy={47 + ((i * 5) % 11)} r={1} fill="#6e4a2e" />
    ))}
    {leafRing(50, 50, 33, 7, '#4f8a43', v * 20)}
    {leafRing(50, 50, 21, 5, '#79b25a', v * 20 + 30)}
    <path d="M32 40 a20 20 0 0 1 10 -12" stroke="#fff" strokeOpacity={0.25} strokeWidth={2.5} fill="none" strokeLinecap="round" />
  </g>
);

const tree: Art = ({ v, th }) => {
  const g = th === 'haunted' ? ['#34412f', '#4c5a42', '#62715a'] : th === 'egypt' || th === 'western' ? ['#62803a', '#86a44e', '#a9c46a'] : ['#346b33', '#4f8f45', '#77b35e'];
  const offs = [
    [0, 0, 30],
    [-18, -10, 20],
    [16, -14, 20],
    [14, 14, 22],
    [-16, 14, 20],
  ];
  return (
    <g transform={`rotate(${v * 37} 50 50)`}>
      <circle cx={55} cy={57} r={41} fill="#000" opacity={0.2} />
      {offs.map(([dx, dy, r], i) => (
        <circle key={i} cx={50 + dx} cy={50 + dy} r={r} fill={g[0]} {...s} />
      ))}
      {offs.map(([dx, dy, r], i) => (
        <g key={'l' + i}>{leaves(48 + dx, 47 + dy, r * 0.9, g[1], i + v)}</g>
      ))}
      {offs.map(([dx, dy, r], i) => (
        <g key={'h' + i}>{leaves(44 + dx, 42 + dy, r * 0.5, g[2], i * 3 + v)}</g>
      ))}
      {th === 'haunted' ? null : <circle cx={58} cy={60} r={2.6} fill={v % 3 === 0 ? '#c0392b' : g[2]} />}
      <circle cx={40} cy={36} r={9} fill="#fff" opacity={0.12} />
    </g>
  );
};

const pine: Art = ({ v, th }) => {
  const snow = th === 'arctic';
  const pts = (r: number, n: number, rot: number) =>
    Array.from({ length: n * 2 }, (_, i) => {
      const a = ((i / (n * 2)) * 360 + rot) * (Math.PI / 180);
      const rr = i % 2 ? r * 0.55 : r;
      return `${50 + rr * Math.cos(a)},${50 + rr * Math.sin(a)}`;
    }).join(' ');
  return (
    <g>
      <polygon points={pts(42, 9, v * 10)} fill="#2d5a3a" {...s} />
      <polygon points={pts(30, 8, v * 10 + 12)} fill={snow ? '#e8f1f5' : '#3f7a4a'} {...thin} />
      <polygon points={pts(16, 6, v * 10 + 30)} fill={snow ? '#ffffff' : '#5c9a5a'} {...thin} />
    </g>
  );
};

const palm: Art = ({ v }) => (
  <g transform={`rotate(${v * 41} 50 50)`}>
    <circle cx={56} cy={58} r={37} fill="#000" opacity={0.18} />
    {Array.from({ length: 8 }, (_, i) => (
      <g key={i} transform={`rotate(${i * 45 + (i % 2) * 8} 50 50)`}>
        <path d="M50 50 q-7 -24 0 -47 q11 22 0 47z" fill={i % 2 ? '#4f8f3a' : '#68a94a'} {...thin} />
        {/* notched leaflets */}
        <path d="M50 46 L44 40 M50 40 L43 33 M50 33 L44 26 M50 26 L45 19 M50 19 L47 12 M50 46 L57 40 M50 40 L57 33 M50 33 L56 26 M50 26 L55 19" stroke={i % 2 ? '#3a6e2a' : '#4f8a3a'} strokeWidth={1.2} />
        <path d="M50 48 V6" stroke="#2f5a24" strokeWidth={1} />
      </g>
    ))}
    {[
      [45, 46],
      [54, 53],
      [53, 45],
    ].map(([x, y]) => (
      <g key={x}>
        <circle cx={x} cy={y} r={4} fill="#6a4426" {...thin} strokeWidth={1} />
        <circle cx={x - 1.2} cy={y - 1.2} r={1.2} fill="#fff" opacity={0.3} />
      </g>
    ))}
  </g>
);

const cactus: Art = ({ v }) => (
  <g transform={`rotate(${v * 30} 50 50)`}>
    <ellipse cx={50} cy={50} rx={16} ry={34} fill="#5f8f4a" {...s} />
    <ellipse cx={26} cy={44} rx={9} ry={16} fill="#5f8f4a" {...s} />
    <ellipse cx={74} cy={58} rx={9} ry={14} fill="#5f8f4a" {...s} />
    <line x1={50} y1={20} x2={50} y2={80} stroke="#3f6a32" strokeWidth={2} />
    <ellipse cx={46} cy={40} rx={4} ry={10} fill="#fff" opacity={0.18} />
    <circle cx={50} cy={18} r={4} fill="#e86b8a" />
  </g>
);

const shrub: Art = ({ v, th }) => {
  const g = th === 'haunted' ? ['#3c4a37', '#4f5e48'] : ['#437a3a', '#62a050'];
  const flower = ['#e86b8a', '#f2d35a', '#ffffff', '#c66bd8'][v % 4];
  const pts = [
    [50, 50, 22],
    [36, 42, 14],
    [64, 40, 14],
    [62, 62, 15],
    [38, 62, 14],
  ];
  return (
    <g>
      <circle cx={53} cy={54} r={32} fill="#000" opacity={0.15} />
      {pts.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={g[0]} {...s} />
      ))}
      {pts.map(([x, y, r], i) => (
        <g key={'h' + i}>{leaves(x - 2, y - 2, r * 0.85, g[1], i + v)}</g>
      ))}
      {th !== 'haunted' &&
        [0, 1, 2, 3, 4, 5].map((i) => {
          const x = 32 + ((i * 17) % 36),
            y = 34 + ((i * 23) % 32);
          return (
            <g key={'f' + i}>
              {[0, 72, 144, 216, 288].map((d) => (
                <ellipse key={d} cx={x} cy={y - 2.2} rx={1.5} ry={2.4} fill={flower} transform={`rotate(${d} ${x} ${y})`} />
              ))}
              <circle cx={x} cy={y} r={1.2} fill={flower === '#f2d35a' ? '#b5651d' : '#f2d35a'} />
            </g>
          );
        })}
    </g>
  );
};

const rock: Art = ({ v, th }) => {
  const c = th === 'arctic' ? '#9aa7b0' : th === 'egypt' || th === 'western' ? '#a88d6a' : '#8f9094';
  return (
    <g transform={`rotate(${v * 47} 50 50)`}>
      <path d="M24 62 L32 34 L58 24 L80 38 L82 64 L62 82 L34 80Z" fill="#000" opacity={0.18} transform="translate(4 5)" />
      <path d="M22 58 L30 30 L56 20 L78 34 L80 62 L60 80 L32 78Z" fill={c} {...s} />
      {/* facets: lit, mid and shadow */}
      <path d="M30 30 L56 20 L50 46Z" fill="#fff" opacity={0.28} />
      <path d="M56 20 L78 34 L50 46Z" fill="#fff" opacity={0.1} />
      <path d="M50 46 L80 62 L60 80Z" fill="#000" opacity={0.22} />
      <path d="M50 46 L60 80 L32 78Z" fill="#000" opacity={0.12} />
      <path d="M30 30 L50 46 L56 20 M50 46 L78 34 M50 46 L60 80 M50 46 L22 58 M50 46 L80 62" fill="none" stroke={OL} strokeOpacity={0.35} strokeWidth={1.6} />
      {/* cracks and lichen */}
      <path d="M38 62 l6 4 l3 8 M66 42 l4 6" stroke={OL} strokeOpacity={0.4} strokeWidth={1} fill="none" />
      {th !== 'arctic' && (
        <g fill={th === 'egypt' || th === 'western' ? '#c2a77a' : '#7f9a4a'} opacity={0.55}>
          <circle cx={36} cy={44} r={2.6} />
          <circle cx={40} cy={40} r={1.8} />
          <circle cx={66} cy={66} r={2.2} />
        </g>
      )}
      {th === 'arctic' && <path d="M30 30 L56 20 L78 34 L64 30 L48 28Z" fill="#fff" opacity={0.85} />}
    </g>
  );
};

const crate: Art = ({ v }) =>
  spin(
    v,
    <g>
      <rect x={14} y={14} width={72} height={72} rx={3} fill="#a77a45" {...s} />
      {/* boards with grain */}
      {[32, 50, 68].map((y) => (
        <path key={y} d={`M16 ${y} H84`} stroke="#6e4a26" strokeWidth={1.4} />
      ))}
      {[23, 41, 59, 77].map((y) => (
        <path key={y} d={`M18 ${y} q16 -2 30 1 t32 -1`} stroke="#8a5f33" strokeWidth={0.8} fill="none" />
      ))}
      {/* frame and brace */}
      <rect x={20} y={20} width={60} height={60} fill="none" stroke="#7a5434" strokeWidth={5} />
      <path d="M22 22 L78 78" stroke="#7a5434" strokeWidth={7} />
      <path d="M22 22 L78 78" stroke="#c79a62" strokeWidth={1.6} opacity={0.6} />
      {/* nails */}
      {[
        [20, 20],
        [80, 20],
        [20, 80],
        [80, 80],
        [50, 50],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={1.6} fill="#3a3a3a" />
      ))}
      {/* stencilled mark */}
      <text x={62} y={42} fontSize={9} fontFamily="Georgia, serif" fontWeight={700} fill="#3a2414" opacity={0.45} textAnchor="middle">
        {['XII', 'No.7', 'K&S', 'III'][v % 4]}
      </text>
      <Gloss x={16} y={16} w={44} h={4} r={2} />
    </g>,
  );

const barrel: Art = ({ v }) => (
  <g>
    <circle cx={50} cy={50} r={33} fill="#8f5f33" {...s} />
    {/* staves */}
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <line key={i} x1={50 + 22 * Math.cos(a)} y1={50 + 22 * Math.sin(a)} x2={50 + 32 * Math.cos(a)} y2={50 + 32 * Math.sin(a)} stroke="#5a3a1e" strokeWidth={1} />;
    })}
    {/* iron hoop with rivets */}
    <circle cx={50} cy={50} r={29} fill="none" stroke="#3f4347" strokeWidth={4.4} />
    <circle cx={50} cy={50} r={29} fill="none" stroke="#7d848b" strokeWidth={1} strokeDasharray="20 70" />
    {[0, 90, 180, 270].map((d) => (
      <circle key={d} cx={50 + 29 * Math.cos((d * Math.PI) / 180)} cy={50 + 29 * Math.sin((d * Math.PI) / 180)} r={1.4} fill="#c7ccd0" />
    ))}
    {/* lid boards and bung */}
    <circle cx={50} cy={50} r={22} fill="#a7743f" {...thin} />
    {[-11, 0, 11].map((d) => (
      <line key={d} x1={50 + d} y1={50 - Math.sqrt(22 * 22 - d * d)} x2={50 + d} y2={50 + Math.sqrt(22 * 22 - d * d)} stroke="#6e4a26" strokeWidth={1} />
    ))}
    <circle cx={v % 2 ? 50 : 58} cy={v % 2 ? 50 : 42} r={4} fill={v % 2 ? '#4f5358' : '#6e4826'} {...thin} strokeWidth={1} />
    <path d="M32 40 a20 20 0 0 1 12 -10" stroke="#fff" strokeOpacity={0.3} strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>
);

const cannon: Art = ({ v }) =>
  spin(
    v,
    <g>
      <rect x={22} y={44} width={56} height={44} rx={4} fill="#7a5434" {...s} />
      <rect x={14} y={50} width={10} height={30} rx={3} fill="#4a3424" {...s} />
      <rect x={76} y={50} width={10} height={30} rx={3} fill="#4a3424" {...s} />
      <path d="M38 80 L36 10 Q50 2 64 10 L62 80Z" fill="#2c2f33" {...s} />
      <ellipse cx={50} cy={10} rx={12} ry={5} fill="#111" />
      <path d="M42 70 L41 18" stroke="#fff" strokeOpacity={0.25} strokeWidth={3} />
    </g>,
  );

const helm: Art = ({ v }) => (
  <g transform={`rotate(${v * 15} 50 50)`}>
    {Array.from({ length: 8 }, (_, i) => (
      <line key={i} x1={50} y1={50} x2={50 + 42 * Math.cos((i * Math.PI) / 4)} y2={50 + 42 * Math.sin((i * Math.PI) / 4)} stroke="#6e4826" strokeWidth={6} strokeLinecap="round" />
    ))}
    <circle cx={50} cy={50} r={30} fill="none" stroke="#8a5a33" strokeWidth={8} />
    <circle cx={50} cy={50} r={30} fill="none" stroke={OL} strokeWidth={1.5} />
    <circle cx={50} cy={50} r={9} fill="#c9a55a" {...s} />
  </g>
);

const chest: Art = ({ v }) =>
  spin(
    v,
    <g>
      <rect x={13} y={22} width={74} height={56} rx={6} fill="#7d5130" {...s} />
      {/* lid boards */}
      <rect x={13} y={22} width={74} height={20} rx={6} fill="#a8743f" {...thin} />
      {[29, 36].map((y) => (
        <path key={y} d={`M15 ${y} H85`} stroke="#6e4826" strokeWidth={0.9} />
      ))}
      {[50, 58, 66, 72].map((y) => (
        <path key={y} d={`M15 ${y} H85`} stroke="#5e3c20" strokeWidth={0.9} />
      ))}
      {/* iron straps with rivets */}
      {[26, 66].map((x) => (
        <g key={x}>
          <rect x={x} y={22} width={8} height={56} fill="#3f4347" {...thin} strokeWidth={1} />
          {[27, 37, 52, 64, 74].map((y) => (
            <circle key={y} cx={x + 4} cy={y} r={1.2} fill="#c7ccd0" />
          ))}
        </g>
      ))}
      {/* lock plate */}
      <rect x={43} y={38} width={14} height={16} rx={2} fill="#d9b14a" {...thin} />
      <circle cx={50} cy={44} r={2} fill="#2a1d12" />
      <path d="M50 45 v4" stroke="#2a1d12" strokeWidth={1.6} />
      {/* side handles */}
      <path d="M13 50 h-4 v10 h4 M87 50 h4 v10 h-4" stroke="#3f4347" strokeWidth={2} fill="none" />
      {v % 2 === 1 && [0, 1, 2, 3].map((i) => <circle key={i} cx={22 + i * 8 + (i > 1 ? 34 : 0)} cy={31} r={3.4} fill="#ffd34d" {...thin} strokeWidth={0.8} />)}
      <Gloss x={16} y={24} w={30} h={3} r={1.5} o={0.25} />
    </g>,
  );

const statue: Art = ({ v }) =>
  spin(
    v,
    <g>
      <rect x={14} y={14} width={72} height={72} rx={4} fill="#c9c3b6" {...s} />
      <rect x={22} y={22} width={56} height={56} rx={3} fill="#ddd8cc" {...thin} />
      <ellipse cx={50} cy={58} rx={22} ry={12} fill="#efece4" {...s} />
      <circle cx={50} cy={44} r={11} fill="#f6f4ee" {...s} />
      <path d="M36 50 q-8 -14 2 -22" fill="none" stroke={OL} strokeWidth={3} strokeLinecap="round" />
    </g>,
  );

const column: Art = () => (
  <g>
    {/* square plinth with a moulded edge */}
    <rect x={14} y={14} width={72} height={72} rx={3} fill="#c4bcaa" {...s} />
    <rect x={19} y={19} width={62} height={62} rx={2} fill="none" stroke="#e2dccd" strokeWidth={1.6} />
    {/* corner volutes of the capital */}
    {[
      [22, 22],
      [78, 22],
      [22, 78],
      [78, 78],
    ].map(([x, y]) => (
      <g key={`${x}${y}`}>
        <circle cx={x} cy={y} r={5} fill="#e4ded0" {...thin} strokeWidth={1} />
        <path d={`M${x} ${y} m-2.4 0 a2.4 2.4 0 1 1 2.4 2.4`} stroke={OL} strokeWidth={0.8} fill="none" />
      </g>
    ))}
    <circle cx={50} cy={50} r={29} fill="#ece7dc" {...s} />
    {/* fluting, shaded on the far side */}
    {Array.from({ length: 16 }, (_, i) => {
      const a = (i * Math.PI) / 8;
      return <line key={i} x1={50 + 17 * Math.cos(a)} y1={50 + 17 * Math.sin(a)} x2={50 + 27.5 * Math.cos(a)} y2={50 + 27.5 * Math.sin(a)} stroke={OL} strokeOpacity={0.28} strokeWidth={1.8} />;
    })}
    <path d="M50 21 a29 29 0 0 1 0 58" fill="#000" opacity={0.1} />
    <circle cx={50} cy={50} r={15} fill="#f6f3ec" {...thin} strokeWidth={1} />
    <circle cx={50} cy={50} r={9} fill="none" stroke="#d8d1c2" strokeWidth={1.2} />
    <circle cx={43} cy={42} r={6} fill="#fff" opacity={0.6} />
  </g>
);

const fountain: Art = () => (
  <g>
    <circle cx={50} cy={50} r={42} fill="#bdb6a8" {...s} />
    <circle cx={50} cy={50} r={34} fill="#4f9fbf" {...thin} />
    <circle cx={50} cy={50} r={24} fill="none" stroke="#bfe8f5" strokeOpacity={0.6} strokeWidth={2} />
    <circle cx={50} cy={50} r={15} fill="none" stroke="#bfe8f5" strokeOpacity={0.8} strokeWidth={2} />
    <circle cx={50} cy={50} r={8} fill="#d8d2c4" {...s} />
    <path d="M30 36 q8 -6 16 -6" stroke="#fff" strokeOpacity={0.6} strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>
);

const stove: Art = ({ v }) =>
  spin(
    v,
    <g>
      <rect x={12} y={14} width={76} height={72} rx={6} fill="#2f3236" {...s} />
      <rect x={15} y={17} width={70} height={66} rx={4} fill="none" stroke="#4b5056" strokeWidth={1.4} />
      {[
        [32, 34],
        [68, 34],
        [32, 66],
        [68, 66],
      ].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r={12} fill="#1a1c1f" {...thin} />
          {/* cast-iron grate */}
          <path d={`M${x - 10} ${y} h20 M${x} ${y - 10} v20 M${x - 7} ${y - 7} l14 14 M${x + 7} ${y - 7} l-14 14`} stroke="#4b5056" strokeWidth={1.4} />
          <circle cx={x} cy={y} r={6} fill="none" stroke="#6a7078" strokeWidth={1.6} />
        </g>
      ))}
      {/* a pot with something bubbling */}
      <circle cx={68} cy={66} r={14} fill="#8a8f96" {...s} />
      <circle cx={68} cy={66} r={10} fill="#a8572c" />
      {[
        [64, 62],
        [71, 69],
        [70, 61],
      ].map(([x, y]) => (
        <circle key={x + y} cx={x} cy={y} r={1.6} fill="#e08a5a" />
      ))}
      <path d="M82 66 h5" stroke={OL} strokeWidth={3} strokeLinecap="round" />
      {/* control knobs */}
      {[38, 50, 62].map((x) => (
        <circle key={x} cx={x} cy={84} r={2.6} fill="#c9a55a" {...thin} strokeWidth={0.8} />
      ))}
      <Gloss x={16} y={17} w={40} h={4} r={2} o={0.15} />
    </g>,
  );

const bathtub: Art = ({ h }) => {
  const H = h * 100;
  return (
    <g>
      <rect x={12} y={8} width={76} height={H - 16} rx={30} fill="#f5f3ee" {...s} />
      <rect x={22} y={22} width={56} height={H - 44} rx={24} fill="#8cc7d8" {...thin} />
      <path d={`M30 ${H * 0.35} q20 -8 40 0`} stroke="#fff" strokeOpacity={0.7} strokeWidth={3} fill="none" />
      <circle cx={50} cy={16} r={5} fill="#c9a55a" {...thin} />
    </g>
  );
};

const sarcophagus: Art = ({ h }) => {
  const H = h * 100;
  return (
    <g>
      <path d={`M30 8 Q50 0 70 8 L84 ${H * 0.35} L76 ${H - 8} L24 ${H - 8} L16 ${H * 0.35}Z`} fill="#d4a940" {...s} />
      <ellipse cx={50} cy={34} rx={16} ry={20} fill="#c08a3a" {...thin} />
      <path d="M38 30 h8 M54 30 h8" stroke={OL} strokeWidth={3} />
      <path d={`M34 ${H * 0.4} h32 M30 ${H * 0.5} h40 M28 ${H * 0.6} h44 M26 ${H * 0.7} h48`} stroke="#2f5b8a" strokeWidth={5} />
      <path d={`M34 ${H * 0.4} h32 M30 ${H * 0.5} h40 M28 ${H * 0.6} h44 M26 ${H * 0.7} h48`} stroke={OL} strokeWidth={1} />
      <path d={`M42 ${H * 0.76} l8 -10 l8 10`} fill="none" stroke="#8e2f36" strokeWidth={4} />
    </g>
  );
};

const altar: Art = ({ acc }) => (
  <g>
    <rect x={10} y={22} width={80} height={56} rx={4} fill="#bdb6a8" {...s} />
    <rect x={14} y={26} width={72} height={48} rx={3} fill={acc} opacity={0.9} />
    <rect x={40} y={26} width={20} height={48} fill="#e7d2a0" opacity={0.9} />
    {[22, 78].map((x) => (
      <g key={x}>
        <circle cx={x} cy={50} r={6} fill="#f4ecd6" {...thin} />
        <circle cx={x} cy={50} r={3} fill="#ffcf5a" />
        <circle cx={x} cy={50} r={10} fill="#ffcf5a" opacity={0.25} />
      </g>
    ))}
    <rect x={43} y={42} width={14} height={18} rx={1} fill="#6b2d22" {...thin} />
  </g>
);

function flame(cx: number, cy: number, r: number) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r * 2.2} fill="#ffb04a" opacity={0.2} />
      <path d={`M${cx} ${cy - r * 1.6} q${r * 1.2} ${r} ${r * 0.6} ${r * 2} q-${r * 0.6} ${r * 0.5} -${r * 1.2} 0 q-${r * 0.8} -${r} ${r * 0.6} -${r * 2}z`} fill="#f39c3a" />
      <path d={`M${cx} ${cy - r * 0.6} q${r * 0.5} ${r * 0.5} ${r * 0.25} ${r} q-${r * 0.25} ${r * 0.3} -${r * 0.5} 0 q-${r * 0.3} -${r * 0.5} ${r * 0.25} -${r}z`} fill="#ffe27a" />
    </g>
  );
}

const brazier: Art = () => (
  <g>
    <circle cx={50} cy={50} r={32} fill="#3a3f45" {...s} />
    <circle cx={50} cy={50} r={24} fill="#1c1a18" />
    {[0, 1, 2].map((i) => (
      <line key={i} x1={50} y1={50} x2={50 + 36 * Math.cos((i * 2 * Math.PI) / 3)} y2={50 + 36 * Math.sin((i * 2 * Math.PI) / 3)} stroke="#2a2d31" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
    ))}
    {flame(50, 52, 14)}
  </g>
);

const campfire: Art = () => (
  <g>
    {Array.from({ length: 9 }, (_, i) => (
      <circle key={i} cx={50 + 30 * Math.cos((i * 2 * Math.PI) / 9)} cy={50 + 30 * Math.sin((i * 2 * Math.PI) / 9)} r={8} fill="#8f9094" {...thin} />
    ))}
    <path d="M30 62 L70 38 M30 38 L70 62" stroke="#6e4826" strokeWidth={8} strokeLinecap="round" />
    {flame(50, 52, 12)}
  </g>
);

const well: Art = () => (
  <g>
    <circle cx={50} cy={50} r={36} fill="#9c958a" {...s} />
    {Array.from({ length: 10 }, (_, i) => (
      <line key={i} x1={50 + 26 * Math.cos((i * Math.PI) / 5)} y1={50 + 26 * Math.sin((i * Math.PI) / 5)} x2={50 + 36 * Math.cos((i * Math.PI) / 5)} y2={50 + 36 * Math.sin((i * Math.PI) / 5)} stroke={OL} strokeOpacity={0.4} strokeWidth={1.5} />
    ))}
    <circle cx={50} cy={50} r={25} fill="#1b2a30" {...thin} />
    <circle cx={46} cy={46} r={8} fill="#3f6f80" opacity={0.5} />
    <rect x={8} y={44} width={84} height={10} rx={3} fill="#7a5434" {...s} />
    <rect x={56} y={40} width={14} height={16} rx={3} fill="#a8743f" {...thin} />
  </g>
);

const haystack: Art = ({ v }) => (
  <g transform={`rotate(${v * 50} 50 50)`}>
    <ellipse cx={50} cy={50} rx={38} ry={34} fill="#d9b450" {...s} />
    <ellipse cx={46} cy={46} rx={24} ry={20} fill="#e8c86a" />
    {Array.from({ length: 10 }, (_, i) => (
      <path key={i} d={`M${30 + ((i * 13) % 40)} ${30 + ((i * 7) % 40)} l${(i % 3) * 4 - 4} 8`} stroke="#a7832e" strokeWidth={1.6} />
    ))}
  </g>
);

const slots: Art = ({ v }) =>
  spin(
    v,
    <g>
      <rect x={18} y={10} width={64} height={80} rx={8} fill="#8e2f36" {...s} />
      <rect x={24} y={18} width={52} height={14} rx={4} fill="#e3bf5a" {...thin} />
      <rect x={26} y={38} width={48} height={24} rx={3} fill="#f6f1e6" {...thin} />
      {[0, 1, 2].map((i) => (
        <text key={i} x={34 + i * 16} y={56} fontSize={14} fontWeight={700} textAnchor="middle" fill={['#c0392b', '#2f5b8a', '#c0392b'][i]} fontFamily="Georgia, serif">
          7
        </text>
      ))}
      <rect x={28} y={68} width={44} height={14} rx={3} fill="#2a1d14" />
      <circle cx={86} cy={36} r={6} fill="#e3bf5a" {...thin} />
    </g>,
  );

const roulette: Art = ({ w }) => {
  const W = w * 100;
  return (
    <g>
      <rect x={6} y={10} width={W - 12} height={80} rx={20} fill="#5a3a22" {...s} />
      <rect x={14} y={18} width={W - 28} height={64} rx={14} fill="#1f6b45" />
      <circle cx={50} cy={50} r={28} fill="#3a2414" {...s} />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={`M50 50 L${50 + 24 * Math.cos((i * Math.PI) / 8)} ${50 + 24 * Math.sin((i * Math.PI) / 8)} A24 24 0 0 1 ${50 + 24 * Math.cos(((i + 1) * Math.PI) / 8)} ${50 + 24 * Math.sin(((i + 1) * Math.PI) / 8)}Z`} fill={i % 2 ? '#b32d2d' : '#141414'} />
      ))}
      <circle cx={50} cy={50} r={9} fill="#d4af37" {...thin} />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={96 + (i % 6) * ((W - 116) / 6)} y={28 + Math.floor(i / 6) * 22} width={(W - 116) / 6 - 2} height={20} fill="none" stroke="#e9e1c9" strokeWidth={1.5} />
      ))}
    </g>
  );
};

const cardtable: Art = ({ v }) => (
  <g>
    <circle cx={50} cy={50} r={40} fill="#5a3a22" {...s} />
    <circle cx={50} cy={50} r={33} fill="#1f6b45" />
    <rect x={36} y={36} width={14} height={20} rx={2} fill="#fff" {...thin} transform={`rotate(${-12 + v * 7} 43 46)`} />
    <rect x={48} y={38} width={14} height={20} rx={2} fill="#fff" {...thin} transform={`rotate(${14 - v * 5} 55 48)`} />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={36 + i * 12} cy={68} r={5} fill={['#c0392b', '#2f5b8a', '#e3bf5a'][i]} {...thin} />
    ))}
  </g>
);

const bar: Art = ({ w }) => {
  const W = w * 100;
  return (
    <g>
      <rect x={6} y={30} width={W - 12} height={44} rx={8} fill="#6a4428" {...s} />
      <rect x={6} y={30} width={W - 12} height={12} rx={6} fill="#8a5a33" {...thin} />
      {[0.15, 0.3, 0.45, 0.6, 0.75, 0.88].map((f, i) => (
        <g key={f}>
          <circle cx={W * f} cy={58} r={i % 2 ? 5 : 7} fill={['#3f6e45', '#c9a55a', '#8e2f36', '#cfe8ef'][i % 4]} {...thin} />
          <circle cx={W * f - 1.5} cy={56} r={2} fill="#fff" opacity={0.5} />
        </g>
      ))}
    </g>
  );
};

const console_: Art = ({ v }) =>
  spin(
    v,
    <g>
      <rect x={10} y={22} width={80} height={60} rx={6} fill="#2f353c" {...s} />
      <rect x={18} y={28} width={64} height={28} rx={3} fill="#0d2a33" {...thin} />
      <path d="M22 46 l10 -8 l10 6 l10 -12 l10 8 l12 -6" fill="none" stroke="#5cf0c8" strokeWidth={2} />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={24 + i * 13} cy={68} r={4} fill={['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#ecf0f1'][i]} />
      ))}
      <rect x={18} y={28} width={64} height={28} rx={3} fill="#5cf0c8" opacity={0.08} />
    </g>,
  );

const rack: Art = ({ v }) =>
  spin(
    v,
    <g>
      <rect x={18} y={10} width={64} height={80} rx={4} fill="#1d2126" {...s} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x={24} y={16 + i * 12} width={52} height={9} rx={1} fill="#2f353c" />
          <circle cx={30} cy={20.5 + i * 12} r={2} fill={i % 3 ? '#2ecc71' : '#f1c40f'} />
          <circle cx={36} cy={20.5 + i * 12} r={2} fill="#3498db" opacity={(i * 37) % 2 ? 1 : 0.4} />
        </g>
      ))}
    </g>,
  );

const lifeboat: Art = ({ w }) => {
  const W = w * 100;
  return (
    <g>
      <path d={`M10 50 Q30 18 ${W / 2} 18 Q${W - 30} 18 ${W - 10} 50 Q${W - 30} 82 ${W / 2} 82 Q30 82 10 50Z`} fill="#f2f0ea" {...s} />
      <path d={`M22 50 Q36 28 ${W / 2} 28 Q${W - 36} 28 ${W - 22} 50 Q${W - 36} 72 ${W / 2} 72 Q36 72 22 50Z`} fill="#e86a2a" {...thin} />
      <line x1={22} y1={50} x2={W - 22} y2={50} stroke={OL} strokeOpacity={0.35} strokeWidth={2} />
      <path d={`M40 34 Q${W / 2} 26 ${W - 60} 34`} stroke="#fff" strokeOpacity={0.4} strokeWidth={3} fill="none" />
    </g>
  );
};

const pool: Art = ({ w, h }) => {
  const W = w * 100,
    H = h * 100;
  return (
    <g>
      <rect x={8} y={8} width={W - 16} height={H - 16} rx={18} fill="#e9e4d8" {...s} />
      <rect x={20} y={20} width={W - 40} height={H - 40} rx={12} fill="#3fa6c4" {...thin} />
      <rect x={20} y={20} width={W - 40} height={H - 40} rx={12} fill="url(#poolGlow)" />
      {[0.3, 0.5, 0.7].map((f) => (
        <path key={f} d={`M${W * 0.2} ${H * f} q${W * 0.1} -8 ${W * 0.2} 0 t${W * 0.2} 0 t${W * 0.2} 0`} fill="none" stroke="#c9f0fa" strokeOpacity={0.6} strokeWidth={2.5} />
      ))}
      <path d={`M${W - 44} 22 v24 M${W - 32} 22 v24`} stroke="#b9c0c6" strokeWidth={4} />
    </g>
  );
};

const clock: Art = () => (
  <g>
    <rect x={22} y={14} width={56} height={72} rx={6} fill="#6e4826" {...s} />
    <circle cx={50} cy={40} r={18} fill="#f4ecd6" {...s} />
    <path d="M50 40 V28 M50 40 L59 45" stroke={OL} strokeWidth={2.5} strokeLinecap="round" />
    <rect x={44} y={62} width={12} height={18} rx={3} fill="#d4af37" {...thin} />
  </g>
);

const armor: Art = ({ v }) =>
  spin(
    v,
    <g>
      <ellipse cx={50} cy={56} rx={34} ry={20} fill="#9aa3ab" {...s} />
      <ellipse cx={24} cy={54} rx={12} ry={14} fill="#b9c0c6" {...s} />
      <ellipse cx={76} cy={54} rx={12} ry={14} fill="#b9c0c6" {...s} />
      <circle cx={50} cy={46} r={17} fill="#c9d0d6" {...s} />
      <path d="M38 46 h24" stroke={OL} strokeWidth={3} />
      <path d="M50 30 q4 -10 14 -12" stroke="#8e2f36" strokeWidth={5} fill="none" strokeLinecap="round" />
      <circle cx={44} cy={40} r={4} fill="#fff" opacity={0.5} />
    </g>,
  );

const candelabra: Art = () => (
  <g>
    <circle cx={50} cy={50} r={26} fill="#b8892f" {...s} />
    <circle cx={50} cy={50} r={18} fill="#d4a940" />
    {[0, 1, 2, 3, 4].map((i) => {
      const x = 50 + 16 * Math.cos((i * 2 * Math.PI) / 5 - Math.PI / 2);
      const y = 50 + 16 * Math.sin((i * 2 * Math.PI) / 5 - Math.PI / 2);
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={5} fill="#f4ecd6" {...thin} />
          <circle cx={x} cy={y} r={9} fill="#ffcf5a" opacity={0.25} />
          <circle cx={x} cy={y} r={2.5} fill="#ffcf5a" />
        </g>
      );
    })}
  </g>
);

const gravestone: Art = ({ v }) => (
  <g>
    <ellipse cx={52} cy={84} rx={30} ry={6} fill="#000" opacity={0.25} />
    <path d="M24 86 V38 Q24 14 50 14 Q76 14 76 38 V86Z" fill={v % 2 ? '#9a9ca0' : '#8a8478'} {...s} />
    <path d="M50 28 v30 M38 40 h24" stroke={OL} strokeOpacity={0.6} strokeWidth={4} strokeLinecap="round" />
    <path d="M34 70 h32 M38 78 h24" stroke={OL} strokeOpacity={0.35} strokeWidth={2} />
    <path d="M28 40 Q28 20 44 18" stroke="#fff" strokeOpacity={0.3} strokeWidth={3} fill="none" />
    <circle cx={30} cy={84} r={4} fill="#5a7d40" />
  </g>
);

const coffin: Art = ({ h }) => {
  const H = h * 100;
  return (
    <g>
      <path d={`M36 8 L64 8 L84 ${H * 0.3} L70 ${H - 8} L30 ${H - 8} L16 ${H * 0.3}Z`} fill="#4a2e1c" {...s} />
      <path d={`M40 16 L60 16 L74 ${H * 0.3} L62 ${H - 18} L38 ${H - 18} L26 ${H * 0.3}Z`} fill="#6a4428" />
      <path d={`M50 ${H * 0.25} v${H * 0.35} M38 ${H * 0.36} h24`} stroke="#c9a55a" strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

const telescope: Art = ({ v }) =>
  spin(
    v,
    <g>
      {[0, 120, 240].map((a) => (
        <line key={a} x1={50} y1={56} x2={50 + 34 * Math.cos(((a + 90) * Math.PI) / 180)} y2={56 + 34 * Math.sin(((a + 90) * Math.PI) / 180)} stroke="#5a3a22" strokeWidth={5} strokeLinecap="round" />
      ))}
      <rect x={42} y={10} width={16} height={58} rx={6} fill="#c9a55a" {...s} transform="rotate(-30 50 50)" />
      <rect x={40} y={8} width={20} height={10} rx={3} fill="#8a6a2a" {...thin} transform="rotate(-30 50 50)" />
      <circle cx={50} cy={56} r={6} fill="#3a3f45" {...thin} />
    </g>,
  );

const urn: Art = ({ v }) => (
  <g>
    <ellipse cx={28} cy={50} rx={8} ry={12} fill="none" stroke="#a05a32" strokeWidth={5} />
    <ellipse cx={72} cy={50} rx={8} ry={12} fill="none" stroke="#a05a32" strokeWidth={5} />
    <circle cx={50} cy={50} r={28} fill="#c0703f" {...s} />
    <circle cx={50} cy={50} r={20} fill="none" stroke={v % 2 ? '#1c1410' : '#e7d2a0'} strokeWidth={4} strokeDasharray="6 4" />
    <circle cx={50} cy={50} r={10} fill="#5a2e18" {...thin} />
    <circle cx={42} cy={40} r={6} fill="#fff" opacity={0.25} />
  </g>
);

const obelisk: Art = () => (
  <g>
    <rect x={18} y={18} width={64} height={64} fill="#d8bf8a" {...s} />
    <path d="M18 18 L50 50 L82 18 M18 82 L50 50 L82 82" stroke={OL} strokeOpacity={0.4} strokeWidth={2} />
    <path d="M18 18 L50 50 L18 82Z" fill="#fff" opacity={0.18} />
    <rect x={40} y={40} width={20} height={20} fill="#e3bf5a" {...thin} />
  </g>
);

const anvil: Art = ({ v }) =>
  spin(
    v,
    <g>
      <rect x={30} y={60} width={40} height={24} rx={3} fill="#5a3a22" {...s} />
      <path d="M14 34 Q30 30 34 26 H78 V48 H34 Q26 44 14 40Z" fill="#4f5358" {...s} />
      <path d="M36 30 H74" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />
      <rect x={58} y={64} width={30} height={7} rx={2} fill="#8a5a33" {...thin} transform="rotate(-20 70 68)" />
    </g>,
  );

const cauldron: Art = () => (
  <g>
    <circle cx={50} cy={52} r={34} fill="#1d1d20" {...s} />
    <circle cx={50} cy={52} r={26} fill="#5fbf4a" />
    {[
      [42, 46, 5],
      [58, 56, 4],
      [48, 62, 3],
      [60, 44, 3],
    ].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill="#a6f08a" {...thin} />
    ))}
    <circle cx={50} cy={52} r={30} fill="#5fbf4a" opacity={0.12} />
  </g>
);

const generator: Art = ({ v }) =>
  spin(
    v,
    <g>
      <rect x={10} y={16} width={80} height={68} rx={6} fill="#6b737a" {...s} />
      <circle cx={40} cy={50} r={20} fill="#2f353c" {...thin} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d="M40 50 q8 -16 0 -18 q-6 6 0 18z" fill="#9aa3ab" transform={`rotate(${i * 90} 40 50)`} />
      ))}
      <rect x={66} y={24} width={18} height={52} fill="#f1c40f" {...thin} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M66 ${30 + i * 12} l18 -8`} stroke="#1c1c1c" strokeWidth={4} />
      ))}
    </g>,
  );

const luggage: Art = ({ v }) =>
  spin(
    v,
    <g>
      <rect x={14} y={20} width={72} height={64} rx={4} fill="#c9a55a" {...s} />
      <rect x={20} y={26} width={30} height={40} rx={4} fill="#8e2f36" {...thin} />
      <rect x={52} y={30} width={28} height={32} rx={4} fill="#2f5b8a" {...thin} />
      <rect x={30} y={60} width={38} height={18} rx={3} fill="#5a3a22" {...thin} />
      <path d="M14 20 Q50 4 86 20" stroke="#c9a55a" strokeWidth={5} fill="none" />
    </g>,
  );

const lamp: Art = () => (
  <g>
    <circle cx={50} cy={50} r={38} fill="#ffe8a6" opacity={0.25} />
    <circle cx={50} cy={50} r={22} fill="#efe2c0" {...s} />
    <circle cx={50} cy={50} r={14} fill="#fff6dc" />
    <circle cx={50} cy={50} r={4} fill="#b8892f" />
  </g>
);

const tent: Art = ({ w, h, acc }) => {
  const W = w * 100,
    H = h * 100;
  return (
    <g>
      <path d={`M14 ${H - 14} L${W / 2} 14 L${W - 14} ${H - 14}Z`} fill={shade(acc, -0.1)} {...s} />
      <path d={`M14 ${H - 14} L${W / 2} 14 L${W / 2} ${H - 14}Z`} fill={shade(acc, 0.15)} />
      <path d={`M${W / 2} 14 V${H - 14}`} stroke={OL} strokeWidth={3} />
      <path d={`M${W / 2 - 18} ${H - 14} L${W / 2} ${H - 50} L${W / 2 + 18} ${H - 14}`} fill="#2a1d14" />
    </g>
  );
};

const dish: Art = ({ v }) =>
  spin(
    v,
    <g>
      <circle cx={50} cy={50} r={36} fill="#e4e8eb" {...s} />
      <circle cx={46} cy={46} r={26} fill="#c9d0d6" />
      <circle cx={50} cy={50} r={6} fill="#3a3f45" />
      {[0, 120, 240].map((a) => (
        <line key={a} x1={50} y1={50} x2={50 + 32 * Math.cos((a * Math.PI) / 180)} y2={50 + 32 * Math.sin((a * Math.PI) / 180)} stroke="#6b737a" strokeWidth={2} />
      ))}
    </g>,
  );

const pod: Art = ({ v }) =>
  spin(
    v,
    <g>
      <rect x={14} y={14} width={72} height={72} rx={14} fill="#a9b6c0" {...s} />
      <rect x={22} y={22} width={56} height={56} rx={10} fill="#1d3b33" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={34 + c * 16} cy={34 + r * 16} r={6} fill={(r + c + v) % 3 ? '#5fbf4a' : '#8be06a'} />),
      )}
      <rect x={22} y={22} width={56} height={56} rx={10} fill="#d4f5ff" opacity={0.2} />
      <path d="M26 30 q10 -6 22 -4" stroke="#fff" strokeOpacity={0.6} strokeWidth={3} fill="none" />
    </g>,
  );

export const ART: Record<string, Art> = {
  chair,
  armchair,
  stool,
  bench,
  sofa,
  bed,
  bunk,
  horse,
  camel,
  throne,
  hammock,
  deckchair,
  rug,
  cushion,
  couch,
  swivel,
  barstool,
  boat,
  sled,
  snowmobile,
  pew,
  haybale,
  cart,
  table,
  longtable,
  desk,
  bookshelf,
  piano,
  fireplace,
  wardrobe,
  plant,
  tree,
  palm,
  pine,
  shrub,
  rock,
  crate,
  barrel,
  cannon,
  helm,
  chest,
  statue,
  column,
  fountain,
  stove,
  bathtub,
  sarcophagus,
  altar,
  brazier,
  campfire,
  well,
  haystack,
  slots,
  roulette,
  cardtable,
  bar,
  console: console_,
  rack,
  lifeboat,
  pool,
  clock,
  armor,
  candelabra,
  gravestone,
  coffin,
  telescope,
  urn,
  obelisk,
  anvil,
  cauldron,
  generator,
  luggage,
  lamp,
  tent,
  dish,
  pod,
  cactus,
};

export const FABRICS = FABRIC;
