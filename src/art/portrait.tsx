import { useId, type JSX } from 'react';
import { HAIR_COLORS, SKINS } from '../engine/cast';
import { shade } from '../engine/furnish';
import type { PortraitLook } from '../engine/types';

/**
 * Procedural illustrated bust portraits in a consistent flat style:
 * outline, base colour, one shadow tone and one highlight tone.
 */
const OL = '#1f150e';
const s = { stroke: OL, strokeWidth: 1.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const BODY = 'M6 100 Q8 76 30 71 L70 71 Q92 76 94 100Z';

function outfit(o: string, c: string, a: string, skin: string): JSX.Element {
  const dark = shade(c, -0.3);
  const light = shade(c, 0.18);
  switch (o) {
    case 'coat':
      return (
        <g>
          <path d={BODY} fill={c} {...s} />
          <path d="M40 71 L50 92 L60 71Z" fill="#f4efe4" {...s} />
          <path d="M40 71 L46 100 M60 71 L54 100" stroke={OL} strokeWidth={1.4} />
          <path d="M40 71 L34 86 L44 84Z M60 71 L66 86 L56 84Z" fill={dark} {...s} />
          <path d="M45 72 Q50 80 55 72 L52 84 L48 84Z" fill={a} {...s} />
          <path d="M14 92 Q18 80 30 76" stroke={light} strokeWidth={2} fill="none" />
        </g>
      );
    case 'gown':
      return (
        <g>
          <path d={BODY} fill={c} {...s} />
          <path d="M18 80 Q26 70 38 72 Q30 82 18 80Z M82 80 Q74 70 62 72 Q70 82 82 80Z" fill={light} {...s} />
          <path d="M42 66 Q50 72 58 66 L60 74 Q50 80 40 74Z" fill="#f4efe4" {...s} />
          <path d="M40 74 Q50 82 60 74" fill="none" stroke={a} strokeWidth={2} />
          <path d="M50 82 V100" stroke={dark} strokeWidth={1.4} />
        </g>
      );
    case 'tunic':
    case 'peasant':
      return (
        <g>
          <path d={BODY} fill={c} {...s} />
          <path d="M42 71 L50 86 L58 71Z" fill={skin} {...s} />
          {o === 'peasant' ? <path d="M46 76 L54 80 M54 76 L46 80 M47 82 L53 84" stroke="#e7d2a0" strokeWidth={1.2} /> : <path d="M10 92 H90" stroke={a} strokeWidth={4} />}
          <path d="M16 90 Q20 80 30 76" stroke={light} strokeWidth={2} fill="none" />
        </g>
      );
    case 'armor':
      return (
        <g>
          <path d={BODY} fill="#9aa3ab" {...s} />
          <path d="M8 96 Q10 74 32 72 Q36 84 26 94Z M92 96 Q90 74 68 72 Q64 84 74 94Z" fill="#c4cbd1" {...s} />
          <path d="M36 72 H64 L60 100 H40Z" fill={c} {...s} />
          {[20, 80].map((x) => (
            <circle key={x} cx={x} cy={82} r={1.6} fill={OL} />
          ))}
          <path d="M40 66 Q50 72 60 66 L62 74 Q50 78 38 74Z" fill="#7d868e" {...s} />
          <path d="M14 86 Q18 78 28 76" stroke="#fff" strokeOpacity={0.5} strokeWidth={2} fill="none" />
        </g>
      );
    case 'robe':
      return (
        <g>
          <path d={BODY} fill={c} {...s} />
          <path d="M34 70 Q50 84 66 70 L70 74 Q50 92 30 74Z" fill={a === '#2a2a2a' ? light : shade(a, 0.1)} {...s} />
          <path d="M50 86 V100" stroke={dark} strokeWidth={1.6} />
          {c === '#5a1f6b' || c === '#7a1f2a' ? (
            <path d="M30 74 Q50 92 70 74 L72 80 Q50 98 28 80Z" fill="#f4f1ea" {...s} />
          ) : null}
        </g>
      );
    case 'pirate':
      return (
        <g>
          <path d={BODY} fill="#efe8da" {...s} />
          <path d="M42 71 L50 90 L58 71Z" fill={skin} {...s} />
          <path d="M10 100 Q12 80 30 74 L40 100Z M90 100 Q88 80 70 74 L60 100Z" fill={c} {...s} />
          <path d="M36 94 H64" stroke={a} strokeWidth={5} />
        </g>
      );
    case 'egypt':
      return (
        <g>
          <path d={BODY} fill={skin} {...s} />
          <path d="M22 76 Q50 98 78 76 L74 72 Q50 90 26 72Z" fill="#d4a940" {...s} />
          <path d="M26 80 Q50 100 74 80" fill="none" stroke="#2f6e9a" strokeWidth={3} />
          <path d="M29 84 Q50 102 71 84" fill="none" stroke="#b5452f" strokeWidth={3} />
          <path d="M20 100 Q22 92 30 90 H70 Q78 92 80 100Z" fill={c === '#d4a63a' ? '#f1ead8' : c} {...s} />
        </g>
      );
    case 'western':
      return (
        <g>
          <path d={BODY} fill={shade(c, 0.35)} {...s} />
          <path d="M10 100 Q12 80 30 74 L42 100Z M90 100 Q88 80 70 74 L58 100Z" fill={c} {...s} />
          <path d="M38 70 L50 82 L62 70 L58 78 L50 90 L42 78Z" fill={a} {...s} />
          <circle cx={34} cy={88} r={1.4} fill={OL} />
        </g>
      );
    case 'suit':
    case 'tux':
    case 'tweed':
    case 'labcoat':
      return (
        <g>
          <path d={BODY} fill={o === 'labcoat' ? '#f4f4f0' : o === 'tux' ? '#15151a' : c} {...s} />
          {o === 'tweed' &&
            [18, 26, 74, 82].map((x) => <path key={x} d={`M${x} 80 V100`} stroke={shade(c, 0.2)} strokeWidth={1} opacity={0.7} />)}
          <path d="M41 71 L50 90 L59 71Z" fill={o === 'labcoat' ? shade(c, 0.1) : '#f7f5ef'} {...s} />
          <path d="M41 71 L36 88 L46 84Z M59 71 L64 88 L54 84Z" fill={o === 'labcoat' ? '#e2e2dc' : o === 'tux' ? '#2a2a32' : shade(c, -0.25)} {...s} />
          {o === 'tux' ? (
            <path d="M44 74 L50 77 L56 74 L56 80 L50 77 L44 80Z" fill="#111" {...s} />
          ) : o === 'labcoat' ? null : (
            <path d="M48 74 H52 L54 90 L50 94 L46 90Z" fill={a} {...s} />
          )}
          {o === 'labcoat' && <rect x={60} y={86} width={10} height={8} fill="none" stroke={OL} strokeWidth={1.2} />}
        </g>
      );
    case 'evening':
      return (
        <g>
          <path d={BODY} fill={skin} {...s} />
          <path d="M14 100 Q18 84 34 82 Q50 90 66 82 Q82 84 86 100Z" fill={c} {...s} />
          <path d="M34 82 L36 72 M66 82 L64 72" stroke={c} strokeWidth={2.4} />
          <path d="M24 92 Q30 86 38 86" stroke={light} strokeWidth={2} fill="none" />
        </g>
      );
    case 'parka':
      return (
        <g>
          <path d="M8 100 Q8 70 30 68 L70 68 Q92 70 92 100Z" fill={c} {...s} />
          <path d="M50 74 V100" stroke={dark} strokeWidth={2} />
          {[80, 88, 96].map((y) => (
            <path key={y} d={`M10 ${y} Q30 ${y - 3} 48 ${y}`} stroke={dark} strokeWidth={1} fill="none" opacity={0.6} />
          ))}
          <path d="M34 70 Q50 78 66 70" stroke="#e6dccb" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'hawaiian':
      return (
        <g>
          <path d={BODY} fill={c} {...s} />
          <path d="M41 71 L50 86 L59 71Z" fill={skin} {...s} />
          <path d="M41 71 L36 84 L46 82Z M59 71 L64 84 L54 82Z" fill={light} {...s} />
          {[
            [22, 86],
            [32, 96],
            [70, 88],
            [80, 96],
            [60, 98],
          ].map(([x, y]) => (
            <g key={`${x}${y}`}>
              <circle cx={x} cy={y} r={3} fill="#fff" opacity={0.85} />
              <circle cx={x} cy={y} r={1.2} fill="#f2c94c" />
            </g>
          ))}
        </g>
      );
    case 'toga':
      return (
        <g>
          <path d={BODY} fill="#f1ece1" {...s} />
          <path d="M20 76 Q44 84 64 100 L52 100 Q36 88 16 84Z" fill={shade('#f1ece1', -0.08)} {...s} />
          <path d="M22 78 Q44 86 62 100" fill="none" stroke={c === '#e8e2d4' ? '#6b2f6b' : c} strokeWidth={3} />
          <path d="M66 74 Q76 80 82 96" stroke="#d8d0c0" strokeWidth={1.4} fill="none" />
        </g>
      );
    case 'jumpsuit':
      return (
        <g>
          <path d={BODY} fill={c} {...s} />
          <path d="M42 70 L50 78 L58 70 L56 76 L50 82 L44 76Z" fill={dark} {...s} />
          <path d="M50 80 V100" stroke="#c9ced3" strokeWidth={1.6} strokeDasharray="2 2" />
          <rect x={60} y={84} width={12} height={8} rx={2} fill={a} {...s} />
          <path d="M14 88 Q18 80 28 77" stroke={light} strokeWidth={2} fill="none" />
        </g>
      );
    case 'uniform':
      return (
        <g>
          <path d={BODY} fill={c} {...s} />
          <path d="M42 70 L50 78 L58 70 V74 L50 82 L42 74Z" fill="#f4efe4" {...s} />
          <path d="M16 78 h16 M68 78 h16" stroke="#d4af37" strokeWidth={4} strokeLinecap="round" />
          {[84, 92].map((y) => (
            <g key={y}>
              <circle cx={44} cy={y} r={1.8} fill="#d4af37" {...s} strokeWidth={0.6} />
              <circle cx={56} cy={y} r={1.8} fill="#d4af37" {...s} strokeWidth={0.6} />
            </g>
          ))}
        </g>
      );
    case 'apron':
      return (
        <g>
          <path d={BODY} fill={c === '#e8e2d4' || c === '#e8dcc4' || c === '#d8cfbf' || c === '#f0ece4' ? '#6b7a8a' : c} {...s} />
          <path d="M32 80 Q50 76 68 80 L66 100 H34Z" fill="#f6f2ea" {...s} />
          <path d="M36 72 L34 82 M64 72 L66 82" stroke="#f6f2ea" strokeWidth={3} />
          <path d="M44 71 L50 78 L56 71" fill="none" stroke="#f6f2ea" strokeWidth={2} />
        </g>
      );
    case 'cloak':
      return (
        <g>
          <path d="M4 100 Q6 70 30 66 L70 66 Q94 70 96 100Z" fill={c} {...s} />
          <path d="M38 70 Q50 82 62 70 L58 100 H42Z" fill={dark} {...s} />
          <circle cx={50} cy={74} r={3.4} fill="#d4af37" {...s} />
          <path d="M12 90 Q16 76 30 72" stroke={light} strokeWidth={2} fill="none" />
        </g>
      );
    default:
      return <path d={BODY} fill={c} {...s} />;
  }
}

function hairBack(style: number, col: string): JSX.Element | null {
  switch (style) {
    case 6:
      return <path d="M34 38 Q30 62 40 70 L60 70 Q70 62 66 38Z" fill={col} {...s} />;
    case 7:
      return <path d="M30 34 Q24 66 30 82 L70 82 Q76 66 70 34Z" fill={col} {...s} />;
    case 10:
      return <path d="M28 36 Q18 60 26 84 Q34 90 40 80 L60 80 Q66 90 74 84 Q82 60 72 36Z" fill={col} {...s} />;
    case 11:
      return (
        <g>
          <path d="M31 40 Q28 60 30 84" stroke={col} strokeWidth={7} strokeLinecap="round" />
          <path d="M69 40 Q72 60 70 84" stroke={col} strokeWidth={7} strokeLinecap="round" />
          <path d="M31 40 Q28 60 30 84 M69 40 Q72 60 70 84" stroke={OL} strokeWidth={0.8} strokeDasharray="3 3" fill="none" />
        </g>
      );
    case 12:
      return <path d="M60 30 Q78 34 74 64 Q72 72 66 70 Q70 50 60 40Z" fill={col} {...s} />;
    case 9:
      return <path d="M30 36 Q26 56 32 66 L68 66 Q74 56 70 36Z" fill={col} {...s} />;
    default:
      return null;
  }
}

function hairFront(style: number, col: string, fem: boolean): JSX.Element | null {
  const hl = shade(col, 0.25);
  switch (style) {
    case 0:
      return <path d="M38 28 Q48 22 58 26" stroke="#fff" strokeOpacity={0.35} strokeWidth={2} fill="none" />;
    case 1:
      return <path d="M32 40 Q30 22 50 21 Q70 22 68 40 Q64 30 50 29 Q38 30 32 40Z" fill={col} {...s} />;
    case 2:
      return (
        <g>
          <path d="M32 42 Q28 20 52 20 Q72 22 68 42 Q66 30 58 28 Q44 34 32 42Z" fill={col} {...s} />
          <path d="M44 23 Q50 26 58 28" stroke={hl} strokeWidth={1.4} fill="none" />
        </g>
      );
    case 3:
      return (
        <g>
          {[
            [36, 30],
            [44, 24],
            [53, 23],
            [62, 27],
            [67, 35],
            [33, 38],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={7} fill={col} {...s} />
          ))}
        </g>
      );
    case 4:
      return <path d="M32 40 Q32 20 50 20 Q68 20 68 40 Q66 26 50 25 Q36 26 32 40Z" fill={col} {...s} />;
    case 5:
      return <path d="M28 44 Q20 14 50 12 Q80 14 72 44 Q70 28 50 27 Q32 28 28 44Z" fill={col} {...s} />;
    case 6:
      return <path d="M32 40 Q30 21 50 20 Q70 21 68 40 Q62 28 50 28 Q38 28 32 40Z" fill={col} {...s} />;
    case 7:
    case 10:
      return <path d="M31 46 Q28 20 50 19 Q72 20 69 46 Q66 30 54 28 Q46 36 31 46Z" fill={col} {...s} />;
    case 8:
      return (
        <g>
          <circle cx={50} cy={17} r={9} fill={col} {...s} />
          <path d="M32 40 Q30 22 50 22 Q70 22 68 40 Q62 30 50 30 Q38 30 32 40Z" fill={col} {...s} />
        </g>
      );
    case 9:
      return <path d="M30 50 Q26 20 50 20 Q74 20 70 50 L66 40 Q62 30 50 31 Q38 30 34 40Z" fill={col} {...s} />;
    case 11:
    case 12:
      return <path d="M32 40 Q30 21 50 20 Q70 21 68 40 Q60 29 50 29 Q40 29 32 40Z" fill={col} {...s} />;
    case 13:
      return (
        <g>
          <path d="M34 26 Q40 8 56 12 Q70 16 66 32Z" fill={col} {...s} />
          <path d="M32 40 Q30 22 50 22 Q70 22 68 40 Q62 31 50 31 Q38 31 32 40Z" fill={col} {...s} />
        </g>
      );
    default:
      return fem ? null : null;
  }
}

function facialHair(n: number, col: string): JSX.Element | null {
  switch (n) {
    case 1:
      return <path d="M42 56 Q50 52 58 56 Q54 59 50 57 Q46 59 42 56Z" fill={col} {...s} strokeWidth={1} />;
    case 2:
      return <path d="M34 48 Q34 66 50 68 Q66 66 66 48 Q62 60 50 61 Q38 60 34 48Z" fill={col} {...s} strokeWidth={1.2} />;
    case 3:
      return (
        <g>
          <path d="M42 56 Q50 52 58 56 Q54 59 50 57 Q46 59 42 56Z" fill={col} {...s} strokeWidth={1} />
          <path d="M46 62 Q50 70 54 62Z" fill={col} {...s} strokeWidth={1} />
        </g>
      );
    case 4:
      return <path d="M33 44 Q32 70 50 72 Q68 70 67 44 Q64 56 58 56 Q50 52 42 56 Q36 56 33 44Z" fill={col} {...s} strokeWidth={1.2} />;
    case 5:
      return <path d="M33 42 Q32 58 40 58 L40 48Z M67 42 Q68 58 60 58 L60 48Z" fill={col} {...s} strokeWidth={1} />;
    default:
      return null;
  }
}

function headwear(h: string, a: string, hairCol: string): JSX.Element | null {
  switch (h) {
    case 'crown':
      return (
        <g>
          <path d="M33 28 L34 12 L41 20 L50 9 L59 20 L66 12 L67 28Z" fill="#e3bf5a" {...s} />
          <circle cx={50} cy={21} r={2.4} fill="#c0392b" />
          <circle cx={40} cy={24} r={1.6} fill="#2f6e9a" />
          <circle cx={60} cy={24} r={1.6} fill="#2f6e9a" />
        </g>
      );
    case 'tiara':
      return <path d="M36 28 Q50 16 64 28 Q50 22 36 28Z M50 19 l-3 -5 l3 -3 l3 3z" fill="#e8e6f0" {...s} />;
    case 'tricorn':
      return (
        <g>
          <path d="M24 30 Q50 6 76 30 Q66 24 50 26 Q34 24 24 30Z" fill="#1f1d22" {...s} />
          <path d="M28 29 Q50 18 72 29" stroke="#d4af37" strokeWidth={1.6} fill="none" />
        </g>
      );
    case 'bandana':
      return (
        <g>
          <path d="M31 34 Q32 18 50 18 Q68 18 69 34 Q50 26 31 34Z" fill={a} {...s} />
          <path d="M68 30 l8 4 l-4 6Z" fill={a} {...s} />
          {[40, 50, 60].map((x) => (
            <circle key={x} cx={x} cy={25} r={1.2} fill="#fff" />
          ))}
        </g>
      );
    case 'nemes':
      return (
        <g>
          <path d="M28 60 Q26 30 50 18 Q74 30 72 60 L66 66 Q66 40 50 32 Q34 40 34 66Z" fill="#e3bf5a" {...s} />
          {[30, 36, 42].map((y) => (
            <path key={y} d={`M${30 + (y - 30) / 4} ${y + 8} Q50 ${y - 4} ${70 - (y - 30) / 4} ${y + 8}`} stroke="#2f5b8a" strokeWidth={2.4} fill="none" />
          ))}
          <path d="M47 22 q3 -6 6 0 l-3 6z" fill="#c0392b" {...s} />
        </g>
      );
    case 'vulture':
      return (
        <g>
          <path d="M30 36 Q32 18 50 16 Q68 18 70 36 Q50 26 30 36Z" fill="#2f6e9a" {...s} />
          <path d="M30 36 Q24 46 28 52 M70 36 Q76 46 72 52" stroke="#d4af37" strokeWidth={3} />
          <path d="M44 16 L50 8 L56 16Z" fill="#d4af37" {...s} />
        </g>
      );
    case 'cowboy':
      return (
        <g>
          <path d="M18 34 Q50 24 82 34 Q76 40 50 36 Q24 40 18 34Z" fill={shade('#7a5a34', -0.1)} {...s} />
          <path d="M34 32 Q34 14 50 13 Q66 14 66 32Z" fill="#7a5a34" {...s} />
          <path d="M34 28 Q50 30 66 28" stroke={a} strokeWidth={3} />
        </g>
      );
    case 'bonnet':
      return (
        <g>
          <path d="M28 48 Q24 18 50 15 Q76 18 72 48 Q66 26 50 25 Q34 26 28 48Z" fill="#efe6d2" {...s} />
          <path d="M34 56 Q40 66 46 66" stroke={a} strokeWidth={2.4} fill="none" />
        </g>
      );
    case 'tophat':
      return (
        <g>
          <path d="M26 30 Q50 24 74 30 Q50 36 26 30Z" fill="#141416" {...s} />
          <rect x={36} y={4} width={28} height={26} rx={2} fill="#1d1d22" {...s} />
          <rect x={36} y={22} width={28} height={5} fill={a} />
        </g>
      );
    case 'bowler':
      return (
        <g>
          <path d="M26 31 Q50 25 74 31 Q50 36 26 31Z" fill="#1e1a17" {...s} />
          <path d="M34 30 Q34 12 50 12 Q66 12 66 30Z" fill="#2a2420" {...s} />
          <path d="M40 18 Q46 14 52 15" stroke="#fff" strokeOpacity={0.3} strokeWidth={1.6} fill="none" />
        </g>
      );
    case 'captaincap':
      return (
        <g>
          <path d="M30 30 Q30 14 50 14 Q72 14 72 30Z" fill="#f4f4f0" {...s} />
          <path d="M30 30 H70 V34 H30Z" fill="#1c2a44" {...s} />
          <path d="M32 34 Q50 42 68 34" fill="#111" {...s} />
          <circle cx={50} cy={24} r={3} fill="#d4af37" {...s} />
        </g>
      );
    case 'flatcap':
      return (
        <g>
          <path d="M30 32 Q30 16 50 16 Q72 16 74 30 Q60 26 48 30Z" fill={shade(a, -0.1)} {...s} />
          <path d="M48 30 Q62 26 76 32 Q66 38 52 34Z" fill={shade(a, -0.25)} {...s} />
        </g>
      );
    case 'veil':
      return (
        <g>
          <path d="M26 62 Q20 20 50 16 Q80 20 74 62 Q68 32 50 30 Q32 32 26 62Z" fill="#111" opacity={0.92} {...s} />
          <path d="M34 34 Q50 26 66 34 L66 50 Q50 46 34 50Z" fill="#111" opacity={0.35} />
        </g>
      );
    case 'hood':
      return <path d="M24 68 Q18 20 50 14 Q82 20 76 68 L68 66 Q70 32 50 30 Q30 32 32 66Z" fill={shade(a === '#2a2a2a' ? '#3a2e22' : a, -0.35)} {...s} />;
    case 'wizard':
      return (
        <g>
          <path d="M28 32 Q50 26 72 32 Q50 38 28 32Z" fill="#2a3a6b" {...s} />
          <path d="M36 30 L54 0 L64 30Z" fill="#2a3a6b" {...s} />
          <circle cx={52} cy={16} r={2} fill="#f2d35a" />
        </g>
      );
    case 'laurel':
      return (
        <g>
          {Array.from({ length: 6 }, (_, i) => (
            <ellipse key={i} cx={34 + i * 6.4} cy={26 - Math.sin((i / 5) * Math.PI) * 4} rx={4} ry={2.2} fill="#6f9a3c" {...s} strokeWidth={0.8} transform={`rotate(${-30 + i * 12} ${34 + i * 6.4} ${26 - Math.sin((i / 5) * Math.PI) * 4})`} />
          ))}
        </g>
      );
    case 'headset':
      return (
        <g>
          <path d="M30 40 Q30 16 50 16 Q70 16 70 40" stroke="#2a2d31" strokeWidth={3} fill="none" />
          <rect x={26} y={38} width={8} height={12} rx={3} fill="#2a2d31" />
          <rect x={66} y={38} width={8} height={12} rx={3} fill="#2a2d31" />
          <path d="M30 48 Q34 60 44 60" stroke="#2a2d31" strokeWidth={2} fill="none" />
        </g>
      );
    case 'ushanka':
      return (
        <g>
          <path d="M28 52 Q22 16 50 14 Q78 16 72 52 L66 50 Q66 30 50 30 Q34 30 34 50Z" fill="#6b4a2a" {...s} />
          <path d="M30 30 Q50 20 70 30 L70 24 Q50 12 30 24Z" fill="#d8ccb6" {...s} />
        </g>
      );
    case 'beanie':
      return (
        <g>
          <path d="M31 34 Q30 12 50 12 Q70 12 69 34Z" fill={a} {...s} />
          <rect x={30} y={30} width={40} height={7} rx={3} fill={shade(a, -0.2)} {...s} />
        </g>
      );
    case 'sunhat':
      return (
        <g>
          <ellipse cx={50} cy={30} rx={32} ry={9} fill="#e2c98c" {...s} />
          <path d="M36 30 Q36 14 50 14 Q64 14 64 30Z" fill="#e8d29a" {...s} />
          <path d="M36 27 Q50 30 64 27" stroke={a} strokeWidth={3} />
        </g>
      );
    case 'turban':
      return (
        <g>
          <path d="M30 34 Q28 12 50 12 Q72 12 70 34 Q50 28 30 34Z" fill={shade(a, 0.3)} {...s} />
          <path d="M32 26 Q50 18 68 26 M34 20 Q50 30 66 18" stroke={shade(a, -0.1)} strokeWidth={1.6} fill="none" />
          <circle cx={50} cy={22} r={2.4} fill="#c0392b" {...s} strokeWidth={0.8} />
        </g>
      );
    case 'chef':
      return (
        <g>
          <rect x={34} y={22} width={32} height={10} fill="#fbfbf8" {...s} />
          <path d="M34 24 Q26 6 40 8 Q46 -2 56 6 Q72 2 66 24Z" fill="#fbfbf8" {...s} />
        </g>
      );
    case 'bellhop':
      return (
        <g>
          <path d="M38 28 V16 H62 V28Z" fill="#8a1f2a" {...s} />
          <rect x={38} y={16} width={24} height={4} fill="#d4af37" />
        </g>
      );
    case 'visor':
      return (
        <g>
          <path d="M30 32 Q50 26 70 32 Q72 40 50 38 Q28 40 30 32Z" fill="#2f8a5a" opacity={0.85} {...s} />
          <path d="M30 32 Q50 28 70 32" stroke="#1d1d1d" strokeWidth={2} fill="none" />
        </g>
      );
    case 'coif':
    case 'maidcap':
      return h === 'coif' ? (
        <path d="M30 50 Q26 18 50 16 Q74 18 70 50 Q66 30 50 28 Q34 30 30 50Z" fill="#f1ece1" {...s} />
      ) : (
        <path d="M34 28 Q36 16 50 16 Q64 16 66 28 Q50 22 34 28Z" fill="#fbfbf8" {...s} strokeDasharray="0" />
      );
    case 'jester':
      return (
        <g>
          <path d="M32 32 Q30 18 50 18 Q70 18 68 32Z" fill="#a03a2a" {...s} />
          <path d="M34 26 Q20 10 18 22 M50 20 Q50 2 56 6 M66 26 Q80 10 82 22" stroke={OL} strokeWidth={1.2} fill="none" />
          <path d="M36 24 Q22 8 18 22 L30 30Z" fill="#2a5aa0" {...s} />
          <path d="M64 24 Q78 8 82 22 L70 30Z" fill="#e3bf5a" {...s} />
          {[
            [18, 22],
            [82, 22],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={2.6} fill="#e3bf5a" {...s} />
          ))}
        </g>
      );
    case 'feathercap':
      return (
        <g>
          <path d="M30 32 Q34 16 52 16 Q68 18 70 30 Q50 26 30 32Z" fill={shade(a, -0.2)} {...s} />
          <path d="M60 20 Q80 2 86 6 Q74 16 64 26Z" fill="#e8e2d4" {...s} />
        </g>
      );
    case 'helmetroman':
      return (
        <g>
          <path d="M30 40 Q28 14 50 14 Q72 14 70 40 L64 40 Q64 26 50 26 Q36 26 36 40Z" fill="#b8892f" {...s} />
          <path d="M44 14 Q50 -2 56 14" fill="#a01f1f" {...s} />
          <path d="M30 40 L32 56 M70 40 L68 56" stroke="#b8892f" strokeWidth={4} />
        </g>
      );
    case 'beret':
      return <path d="M30 30 Q28 16 50 16 Q74 14 72 28 Q50 34 30 30Z" fill="#2a2a2e" {...s} />;
    case 'flower':
      return (
        <g transform="translate(66 28)">
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx={0} cy={-4} rx={2.6} ry={4} fill="#e86b8a" {...s} strokeWidth={0.8} transform={`rotate(${r})`} />
          ))}
          <circle r={2} fill="#f2d35a" />
        </g>
      );
    default:
      return hairCol ? null : null;
  }
}

function accessory(acc: string, skin: string): JSX.Element | null {
  switch (acc) {
    case 'glasses':
      return (
        <g fill="none" stroke={OL} strokeWidth={1.4}>
          <circle cx={42} cy={45} r={5.2} fill="#cfe8ef" fillOpacity={0.25} />
          <circle cx={58} cy={45} r={5.2} fill="#cfe8ef" fillOpacity={0.25} />
          <path d="M47 45 H53" />
        </g>
      );
    case 'monocle':
      return (
        <g>
          <circle cx={58} cy={45} r={5.4} fill="#cfe8ef" fillOpacity={0.3} stroke="#d4af37" strokeWidth={1.6} />
          <path d="M62 49 Q66 60 62 70" stroke="#d4af37" strokeWidth={0.8} fill="none" />
        </g>
      );
    case 'eyepatch':
      return (
        <g>
          <path d="M32 36 L68 50" stroke={OL} strokeWidth={1.4} />
          <ellipse cx={58} cy={45} rx={6} ry={5} fill="#141414" />
        </g>
      );
    case 'earrings':
      return (
        <g>
          <circle cx={32.5} cy={53} r={2} fill="#d4af37" {...s} strokeWidth={0.6} />
          <circle cx={67.5} cy={53} r={2} fill="#d4af37" {...s} strokeWidth={0.6} />
        </g>
      );
    case 'necklace':
      return <path d="M40 70 Q50 80 60 70" fill="none" stroke="#d4af37" strokeWidth={2} />;
    case 'pearls':
      return (
        <g>
          {Array.from({ length: 9 }, (_, i) => {
            const t = i / 8;
            return <circle key={i} cx={40 + t * 20} cy={70 + Math.sin(t * Math.PI) * 7} r={1.6} fill="#f7f3ea" {...s} strokeWidth={0.5} />;
          })}
        </g>
      );
    case 'pipe':
      return (
        <g>
          <path d="M54 58 L64 62" stroke="#4a3424" strokeWidth={2.4} strokeLinecap="round" />
          <rect x={62} y={58} width={7} height={9} rx={2} fill="#6e4826" {...s} strokeWidth={1} />
        </g>
      );
    case 'badge':
      return <path d="M30 86 l3 -6 l3 6 l-6 -3.5 h6z" fill="#d4af37" {...s} strokeWidth={0.6} />;
    default:
      return skin ? null : null;
  }
}

const IRIS = ['#5b3a1e', '#3d2614', '#7a5a2a', '#4f6b3a', '#3f6f9a', '#6f7f8a', '#2e1c10'];

function irisFor(look: PortraitLook): string {
  // darker complexions mostly get brown eyes; the rest are spread across the palette
  const h = (look.skin * 7 + look.hairColor * 3 + look.eyes * 5 + look.mouth) % 7;
  if (look.skin >= 4) return IRIS[h % 3 === 0 ? 2 : h % 2 ? 1 : 6];
  return IRIS[h];
}

/** One eye: almond white, coloured iris with pupil and catchlight, upper lid crease, lashes. */
function Eye({ cx, cy, look, uid, side, skinD }: { cx: number; cy: number; look: PortraitLook; uid: string; side: 'l' | 'r'; skinD: string }) {
  const v = look.eyes;
  const open = v === 2 ? 2.2 : v === 3 ? 3.6 : v === 1 ? 2.6 : 3.1; // how far the lids part
  const w = v === 1 ? 5.2 : 4.6;
  const tilt = side === 'l' ? -0.4 : 0.4;
  const d = `M${cx - w} ${cy + tilt} Q${cx} ${cy - open * 1.25} ${cx + w} ${cy - tilt} Q${cx} ${cy + open * 0.9} ${cx - w} ${cy + tilt}Z`;
  const id = `${uid}-eye-${side}`;
  const iris = irisFor(look);
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      {/* socket shadow */}
      <path d={`M${cx - w - 1} ${cy} Q${cx} ${cy - open * 2.4} ${cx + w + 1} ${cy}`} stroke={skinD} strokeWidth={2.2} fill="none" opacity={0.55} />
      <path d={d} fill="#fbf7ef" />
      <g clipPath={`url(#${id})`}>
        <circle cx={cx + 0.2} cy={cy + 0.1} r={2.55} fill={iris} />
        <circle cx={cx + 0.2} cy={cy + 0.1} r={2.55} fill="none" stroke="#1a100a" strokeWidth={0.5} opacity={0.7} />
        <circle cx={cx + 0.2} cy={cy + 0.7} r={1.6} fill={shade(iris, 0.25)} opacity={0.6} />
        <circle cx={cx + 0.2} cy={cy + 0.1} r={1.1} fill="#0d0805" />
        {/* upper lid casts a shadow across the top of the eye */}
        <path d={`M${cx - w} ${cy - 3} H${cx + w} V${cy - open * 0.35} Q${cx} ${cy - open * 0.05} ${cx - w} ${cy - open * 0.35}Z`} fill="#3a2418" opacity={0.28} />
      </g>
      <circle cx={cx + 1.1} cy={cy - 0.8} r={0.75} fill="#fff" />
      {/* upper lid line, heavier at the outer corner */}
      <path d={`M${cx - w} ${cy + tilt} Q${cx} ${cy - open * 1.25} ${cx + w} ${cy - tilt}`} stroke="#1a100a" strokeWidth={1.3} fill="none" strokeLinecap="round" />
      {/* lid crease */}
      <path d={`M${cx - w + 0.8} ${cy - open * 0.9} Q${cx} ${cy - open * 1.9} ${cx + w - 0.4} ${cy - open * 0.9}`} stroke={skinD} strokeWidth={0.8} fill="none" opacity={0.9} />
      {/* lower lid */}
      <path d={`M${cx - w + 1.2} ${cy + open * 0.6} Q${cx} ${cy + open * 1.05} ${cx + w - 1} ${cy + open * 0.55}`} stroke={skinD} strokeWidth={0.6} fill="none" />
      {look.feminine && (
        <path
          d={side === 'l' ? `M${cx - w} ${cy + tilt} l-1.6 -1.2 M${cx - w + 1.4} ${cy - open * 0.7} l-1.2 -1.6 M${cx - w + 3} ${cy - open * 1.05} l-0.6 -1.6` : `M${cx + w} ${cy - tilt} l1.6 -1.2 M${cx + w - 1.4} ${cy - open * 0.7} l1.2 -1.6 M${cx + w - 3} ${cy - open * 1.05} l0.6 -1.6`}
          stroke="#1a100a"
          strokeWidth={0.7}
          strokeLinecap="round"
        />
      )}
      {look.age === 2 && (
        <path d={side === 'l' ? `M${cx - w - 1} ${cy + 1} l-2.4 0.6 M${cx - w - 1} ${cy + 2.6} l-2 1.4` : `M${cx + w + 1} ${cy + 1} l2.4 0.6 M${cx + w + 1} ${cy + 2.6} l2 1.4`} stroke={skinD} strokeWidth={0.6} strokeLinecap="round" />
      )}
    </g>
  );
}

function brows(v: number, col: string): JSX.Element {
  // tapered brows: a filled wedge rather than a single stroke
  const L = v === 1 ? 'M36.5 40.2 Q41 36.2 46.2 38.6 Q41.5 37.8 36.9 41.2Z' : v === 2 ? 'M36.6 38.2 Q42 38.6 46.4 40.4 Q41.6 40.4 36.8 39.6Z' : 'M36.8 39.8 Q41.5 37.6 46.2 39 Q41.5 38.9 37 40.9Z';
  const R = L.replace(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g, (_, x: string, y: string) => `${(100 - parseFloat(x)).toFixed(1)} ${y}`);
  const c = shade(col, -0.15);
  return (
    <g>
      <path d={L} fill={c} stroke={c} strokeWidth={0.9} strokeLinejoin="round" />
      <path d={R} fill={c} stroke={c} strokeWidth={0.9} strokeLinejoin="round" />
    </g>
  );
}

function mouth(v: number, lip: string, fem: boolean): JSX.Element {
  // y of the corners and of the centre of the parting line
  const [ly, ry, my] = v === 1 ? [56.4, 56.4, 58.2] : v === 2 ? [57.8, 56, 57.8] : v === 3 ? [58.6, 58.6, 57.4] : [57.6, 57.6, 57.8];
  const top = fem ? 2.3 : 1.6;
  const bottom = fem ? 2.6 : 2.0;
  const line = `M44.6 ${ly} Q47.5 ${my + 0.3} 50 ${my} Q52.5 ${my + 0.3} 55.4 ${ry}`;
  return (
    <g>
      <path d={`M44.6 ${ly} Q47 ${my - top} 50 ${my - top * 0.55} Q53 ${my - top} 55.4 ${ry} Q52.5 ${my + 0.3} 50 ${my} Q47.5 ${my + 0.3} 44.6 ${ly}Z`} fill={shade(lip, -0.12)} />
      <path d={`M44.6 ${ly} Q50 ${my + bottom * 1.6} 55.4 ${ry} Q52.5 ${my + 0.3} 50 ${my} Q47.5 ${my + 0.3} 44.6 ${ly}Z`} fill={lip} />
      <ellipse cx={50.4} cy={my + bottom * 0.55} rx={2} ry={0.6} fill="#fff" opacity={0.28} />
      <path d={line} stroke="#3a1a12" strokeWidth={0.9} fill="none" strokeLinecap="round" />
      <path d={`M47.8 ${my + bottom * 1.25 + 1.2} Q50 ${my + bottom * 1.25 + 2} 52.2 ${my + bottom * 1.25 + 1.2}`} stroke="#000" strokeOpacity={0.18} strokeWidth={0.8} fill="none" />
    </g>
  );
}

export function PortraitG({ look, victim, small = false }: { look: PortraitLook; victim?: boolean; small?: boolean }) {
  const uid = 'p' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const skin = SKINS[look.skin] ?? SKINS[0];
  const skinD = shade(skin, -0.16);
  const skinDD = shade(skin, -0.3);
  const skinL = shade(skin, 0.14);
  const hair = HAIR_COLORS[look.hairColor] ?? HAIR_COLORS[0];
  const lip = look.feminine ? (look.skin >= 5 ? '#7a2f2a' : '#b4544c') : shade(skin, -0.22);
  const bigHat = ['veil', 'hood', 'nemes', 'coif', 'ushanka'].includes(look.headwear);
  const blush = look.skin >= 5 ? 0.35 : look.skin >= 3 ? 0.65 : 1;
  const face = look.feminine ? 'M33 44 Q33 24 50 24 Q67 24 67 44 Q67 60 50 66 Q33 60 33 44Z' : 'M32.5 44 Q32.5 23 50 23 Q67.5 23 67.5 44 Q67 62 50 66 Q33 62 32.5 44Z';
  const silhouette = (el: JSX.Element | null) => (el ? <g filter={`url(#${uid}-w)`}>{el}</g> : null);
  return (
    <g style={victim ? { filter: 'grayscale(0.85) brightness(0.8)' } : undefined}>
      <defs>
        {/* turns any shape into a plain white silhouette, for masks */}
        <filter id={`${uid}-w`} x="0" y="0" width="100%" height="100%">
          <feFlood floodColor="#fff" />
          <feComposite in2="SourceAlpha" operator="in" />
        </filter>
        <clipPath id={`${uid}-face`}>
          <path d={face} />
        </clipPath>
        <pattern id={`${uid}-strand`} width={3} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
          <path d="M0.6 0 V6" stroke="#000" strokeOpacity={0.28} strokeWidth={0.55} />
          <path d="M2 0 V6" stroke="#fff" strokeOpacity={0.05} strokeWidth={0.4} />
        </pattern>
        <radialGradient id={`${uid}-sheen`} cx="38%" cy="22%" r="45%">
          <stop offset="0" stopColor="#fff" stopOpacity={0.28} />
          <stop offset="1" stopColor="#fff" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${uid}-cloth`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#fff" stopOpacity={0.16} />
          <stop offset="0.45" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.38} />
        </linearGradient>
        {!small && (
          <>
            <mask id={`${uid}-hairback`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
              {!bigHat && silhouette(hairBack(look.hair, hair))}
            </mask>
            <mask id={`${uid}-hairfront`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
              {!bigHat && silhouette(hairFront(look.hair, hair, look.feminine))}
            </mask>
            <mask id={`${uid}-clothmask`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
              {silhouette(outfit(look.outfit, look.outfitColor, look.accentColor, skin))}
            </mask>
          </>
        )}
      </defs>
      {look.outfit === 'parka' && <circle cx={50} cy={46} r={27} fill="#e6dccb" {...s} />}
      {!bigHat && hairBack(look.hair, hair)}
      {!bigHat && !small && (
        <g mask={`url(#${uid}-hairback)`}>
          <rect width={100} height={100} fill={`url(#${uid}-strand)`} />
        </g>
      )}
      {outfit(look.outfit, look.outfitColor, look.accentColor, skin)}
      {/* fabric light and shade */}
      {!small && <rect x={0} y={60} width={100} height={40} fill={`url(#${uid}-cloth)`} mask={`url(#${uid}-clothmask)`} />}
      {/* neck with the jaw's shadow */}
      <path d="M43 56 H57 V72 Q50 76 43 72Z" fill={skinD} {...s} />
      <path d="M43 60 Q50 70 57 60 V66 Q50 73 43 66Z" fill={skinDD} opacity={0.55} />
      {/* ears */}
      <ellipse cx={32.5} cy={47} rx={3.4} ry={5} fill={skin} {...s} />
      <ellipse cx={67.5} cy={47} rx={3.4} ry={5} fill={skin} {...s} />
      <path d="M32 44 Q30.4 47 32.4 50.5 M68 44 Q69.6 47 67.6 50.5" stroke={skinDD} strokeWidth={0.9} fill="none" opacity={0.8} />
      {/* head, then modelling inside it */}
      <path d={face} fill={skin} />
      <g clipPath={`url(#${uid}-face)`}>
        {/* crisp two-tone modelling (sharper than blurred shading, and cheaper to draw) */}
        <path d="M60 22 Q71 40 66 56 Q62 64 52 68 L80 70 L80 20Z" fill={skinD} opacity={0.42} />
        <path d="M63 26 Q72 42 68 58 L80 60 L80 24Z" fill={skinDD} opacity={0.18} />
        <path d="M38 62 Q50 70 62 62 Q56 72 50 72 Q44 72 38 62Z" fill={skinD} opacity={0.38} />
        <path d="M37 34 Q44 27.5 53 29.5 Q45 31 39 37Z" fill={skinL} opacity={0.55} />
        <ellipse cx={38.5} cy={52.5} rx={4.2} ry={2.3} fill="#e07a68" opacity={(look.feminine ? 0.3 : 0.14) * blush} />
        <ellipse cx={61.5} cy={52.5} rx={4.2} ry={2.3} fill="#e07a68" opacity={(look.feminine ? 0.24 : 0.11) * blush} />
        {/* temples and cheekbones */}
        <path d="M34 46 Q36 56 42 60" stroke={skinD} strokeWidth={1.6} fill="none" opacity={0.45} />
        {(look.facialHair === 0 || look.facialHair === 1) && !look.feminine && look.age >= 1 && <ellipse cx={50} cy={63} rx={9} ry={4} fill={shade(hair, 0.1)} opacity={0.1} />}
      </g>
      <path d={face} fill="none" {...s} strokeWidth={small ? 2.4 : 1.6} />
      {/* nose: bridge shadow, nostrils and a highlight on the tip */}
      <path d="M48.6 43.5 Q47.6 49 47.4 51.4" stroke={skinD} strokeWidth={1.2} fill="none" strokeLinecap="round" opacity={0.85} />
      <path d="M46.4 51.6 Q47.4 54 50 53.6 Q52.6 54 53.6 51.6" stroke={skinDD} strokeWidth={0.9} fill="none" strokeLinecap="round" />
      <ellipse cx={48.3} cy={52.6} rx={0.9} ry={0.55} fill={skinDD} opacity={0.8} />
      <ellipse cx={51.7} cy={52.6} rx={0.9} ry={0.55} fill={skinDD} opacity={0.8} />
      <ellipse cx={50.4} cy={50.9} rx={1.2} ry={0.9} fill="#fff" opacity={0.3} />
      {look.age === 2 && <path d="M45.4 53.4 Q43.6 56.6 44.6 59 M54.6 53.4 Q56.4 56.6 55.4 59" stroke={skinDD} strokeWidth={0.7} fill="none" opacity={0.7} />}
      <Eye cx={42} cy={45} look={look} uid={uid} side="l" skinD={skinD} />
      <Eye cx={58} cy={45} look={look} uid={uid} side="r" skinD={skinD} />
      {brows(look.brows, look.age === 2 ? '#bdb8b2' : hair)}
      {mouth(look.mouth, lip, look.feminine)}
      {facialHair(look.facialHair, hair)}
      {!bigHat && hairFront(look.hair, hair, look.feminine)}
      {/* strands and sheen over all the hair */}
      {!bigHat && !small && (
        <g mask={`url(#${uid}-hairfront)`}>
          <rect width={100} height={100} fill={`url(#${uid}-strand)`} />
          <rect width={100} height={100} fill={`url(#${uid}-sheen)`} />
        </g>
      )}
      {headwear(look.headwear, look.accentColor, hair)}
      {accessory(look.accessory, skin)}
      {look.age === 2 && <path d="M41 31 Q50 29 59 31 M43 34 Q50 32.6 57 34" stroke={skinDD} strokeWidth={0.6} opacity={0.5} fill="none" />}
    </g>
  );
}

/** `small` drops fine texture that turns to mush below ~70px and keeps outlines bold. */
export function Portrait({ look, victim, className, title, small }: { look: PortraitLook; victim?: boolean; className?: string; title?: string; small?: boolean }) {
  return (
    <svg viewBox={small ? "17 13 66 66" : "0 0 100 100"} className={className} role="img" aria-label={title} shapeRendering="geometricPrecision">
      {title && <title>{title}</title>}
      <PortraitG look={look} victim={victim} small={small} />
    </svg>
  );
}
