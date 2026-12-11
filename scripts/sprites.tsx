import { renderToStaticMarkup } from 'react-dom/server';
import { writeFileSync, mkdirSync } from 'fs';
import { ART, FABRICS } from '../src/art/objects';
import { KINDS } from '../src/engine/catalog';
import { PortraitG } from '../src/art/portrait';
import { generate } from '../src/engine/generator';
import { THEMES } from '../src/engine/themes';
const out = '/home/user/murdergrid/sprites';
mkdirSync(out, { recursive: true });
const FAB = new Set(['chair', 'armchair', 'sofa', 'bed', 'rug', 'cushion', 'couch', 'tent']);
// ---- objects: one per art id, each in a square slot scaled to fit
const kinds = Object.values(KINDS).filter((k, i, a) => ART[k.art] && a.findIndex((x) => x.art === k.art) === i);
const SLOT = 260, GAP = 50, COLS = 5, PER = 20; // 1600x1290 px per sheet: under vectorizer.ai's 3 MP limit
const items = kinds.map((k, i) => {
  const s = Math.max(k.w, k.h);
  const inner = ART[k.art]({ w: k.w, h: k.h, v: 1, acc: FAB.has(k.id) ? FABRICS[i % FABRICS.length] : '#b8893a', th: 'victorian' });
  return { name: k.name, s, w: k.w, h: k.h, svg: renderToStaticMarkup(inner) };
});
function sheet(list: typeof items, file: string) {
  const rows = Math.ceil(list.length / COLS);
  const W = COLS * SLOT + (COLS + 1) * GAP, H = rows * SLOT + (rows + 1) * GAP;
  const body = list.map((it, i) => {
    const x = GAP + (i % COLS) * (SLOT + GAP), y = GAP + Math.floor(i / COLS) * (SLOT + GAP);
    const sc = SLOT / (it.s * 100);
    const ox = (SLOT - it.w * 100 * sc) / 2, oy = (SLOT - it.h * 100 * sc) / 2;
    return `<g transform="translate(${x + ox} ${y + oy}) scale(${sc})">${it.svg}</g>`;
  }).join('');
  writeFileSync(`${out}/${file}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${body}</svg>`);
  return [W, H];
}
const sheets: string[] = [];
for (let i = 0; i < items.length; i += PER) { const n = `furniture-${i / PER + 1}`; sheets.push(n); console.log(n, sheet(items.slice(i, i + PER), n + '.svg')); }
// ---- portraits: 2 per theme, full detail
const ps: string[] = [];
for (const t of THEMES) { const p = generate({ difficulty: 'easy', theme: t.id, seed: 77 }); for (const pr of p.people.filter((x) => !x.victim).slice(0, 2)) ps.push(renderToStaticMarkup(<PortraitG look={pr.look} />).split('pR0-').join(`p${ps.length}-`)); }
const PS = 320, PG = 50, PC = 5, PPER = 15;
for (let k = 0; k < ps.length; k += PPER) {
  const part = ps.slice(k, k + PPER), pr = Math.ceil(part.length / PC);
  const PW = PC * PS + (PC + 1) * PG, PH = pr * PS + (pr + 1) * PG;
  const pbody = part.map((g, i) => `<svg x="${PG + (i % PC) * (PS + PG)}" y="${PG + Math.floor(i / PC) * (PS + PG)}" width="${PS}" height="${PS}" viewBox="0 0 100 100">${g}</svg>`).join('');
  const n = `portraits-${k / PPER + 1}`; sheets.push(n);
  writeFileSync(`${out}/${n}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${PH}" width="${PW}" height="${PH}">${pbody}</svg>`);
  console.log(n, [PW, PH]);
}
writeFileSync(`${out}/sheets.json`, JSON.stringify(sheets));
mkdirSync('art-src/traced', { recursive: true });
const meta = (k: (typeof kinds)[number], i: number) => {
  const acc = FAB.has(k.id) ? FABRICS[i % FABRICS.length] : '#b8893a';
  const mk = (th: string, v = 1) => renderToStaticMarkup(ART[k.art]({ w: k.w, h: k.h, v, acc, th }));
  const base = mk('victorian');
  return {
    // drawn rotated by variant (the sheet shows variant 1, i.e. turned 90 degrees)
    spun: base.startsWith('<g transform="rotate(90 50 50)">'),
    // settings where this object is drawn differently: keep the original art there
    skipThemes: THEMES.map((t) => t.id).filter((t) => mk(t) !== base),
  };
};
writeFileSync('art-src/traced/order.json', JSON.stringify(items.map((it, i) => ({ art: kinds[i].art, w: it.w, h: it.h, ...meta(kinds[i], i) }))));
writeFileSync(`${out}/names.txt`, 'Left to right, top to bottom.\n\n' + items.map((it, i) => `furniture-${Math.floor(i / PER) + 1}  #${(i % PER) + 1}: ${it.name}`).join('\n') + '\n');
