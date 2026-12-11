import { renderToStaticMarkup } from 'react-dom/server';
import { writeFileSync } from 'node:fs';
import { generate } from '../src/engine/generator';
import { THEMES } from '../src/engine/themes';
import { Board } from '../src/ui/Board';
import { Portrait } from '../src/art/portrait';
import type { Difficulty } from '../src/engine/types';

const out: string[] = [];
const diff = (process.argv[2] ?? 'medium') as Difficulty;
const list = process.argv[3] ? process.argv[3].split(',') : THEMES.map((t) => t.id);
for (const id of list) {
  const p = generate({ difficulty: diff, theme: id, seed: 1234 + id.length });
  const svg = renderToStaticMarkup(
    <Board puzzle={p} state={{ placements: p.solution.map((c, i) => (i % 2 ? c : -1)), crosses: p.cells.map((_, i) => (i % 7 === 3 ? 1 : 0)), notes: p.cells.map((_, i) => (i % 11 === 5 ? 0b1011 : 0)) }} selected={null} cursor={null} hlRow={null} hlCol={null} hlRoom={null} hintCells={[]} wrongPeople={new Set()} assist={false} showCoords={true} highContrast={false} cellPx={60} dragging={null} />,
  );
  const portraits = p.people.map((pp) => `<div style="display:inline-block;width:110px;text-align:center;color:#eee;font:12px sans-serif">${renderToStaticMarkup(<Portrait look={pp.look} victim={pp.victim} className="pt" />)}<br>${pp.name}<br>${pp.role}</div>`).join('');
  out.push(`<section><h2 style="color:#e8d9b0;font-family:serif">${id} — ${p.code}</h2><div style="width:${p.cols * 70}px">${svg}</div><div>${portraits}</div></section>`);
}
writeFileSync(process.argv[4] ?? '/tmp/claude-0/s/135602896198/scratchpad/boards.html', `<!doctype html><html><body style="background:#1b1714;margin:20px"><style>.pt{width:100px;height:100px}</style>${out.join('')}</body></html>`);
