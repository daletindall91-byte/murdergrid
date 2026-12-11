// Cuts vectorizer.ai traces of the furniture sprite sheets (made by scripts/sprites.tsx)
// back into one drawing per object, in the object's own 100-units-per-square space.
// Usage: node scripts/slice-traced.cjs  → writes src/art/traced-data.json
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const order = JSON.parse(fs.readFileSync(path.join(root, 'art-src/traced/order.json'), 'utf8')); // [{art,w,h}] in sheet order
const SLOT = 260, GAP = 50, COLS = 5, PER = 20;
const r1 = (s) => s.replace(/-?\d+\.\d+/g, (n) => String(Math.round(parseFloat(n) * 10) / 10));
(async () => {
  const b = await chromium.launch();
  const out = {}; const warn = [];
  for (const sheetNo of [1, 2, 3, 4]) {
    const f = path.join(root, `art-src/traced/furniture-${sheetNo}.svg`);
    if (!fs.existsSync(f)) continue;
    const svg = fs.readFileSync(f, 'utf8').replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>/g, '');
    const [, W, H] = svg.match(/viewBox="[\d.]+ [\d.]+ ([\d.]+) ([\d.]+)"/).map(Number);
    const pg = await b.newPage({ viewport: { width: Math.ceil(W), height: Math.ceil(H) } });
    await pg.setContent(`<body style="margin:0">${svg.replace('<svg ', `<svg width="${W}" height="${H}" `)}</body>`);
    const slots = await pg.evaluate(({ SLOT, GAP, COLS }) => {
      const res = {}; const bad = [];
      const slotOf = (el) => {
        const r = el.getBoundingClientRect();
        if (!r.width && !r.height) return -1;
        const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
        const c = Math.floor((cx - GAP / 2) / (SLOT + GAP)), row = Math.floor((cy - GAP / 2) / (SLOT + GAP));
        const x0 = GAP + c * (SLOT + GAP), y0 = GAP + row * (SLOT + GAP);
        if (r.x < x0 - GAP / 2 || r.right > x0 + SLOT + GAP / 2 || r.y < y0 - GAP / 2 || r.bottom > y0 + SLOT + GAP / 2) bad.push(`${el.tagName} spills out of slot ${row * COLS + c}`);
        return row * COLS + c;
      };
      const add = (i, html) => { (res[i] ??= []).push(html); };
      for (const el of document.querySelector('svg').children) {
        if (el.tagName === 'g') {
          const groups = {};
          for (const ch of el.children) { const i = slotOf(ch); if (i >= 0) (groups[i] ??= []).push(ch.outerHTML); }
          const open = el.outerHTML.slice(0, el.outerHTML.indexOf('>') + 1);
          for (const [i, parts] of Object.entries(groups)) add(i, open + parts.join('') + '</g>');
        } else { const i = slotOf(el); if (i >= 0) add(i, el.outerHTML); }
      }
      return { res, bad };
    }, { SLOT, GAP, COLS });
    warn.push(...slots.bad.map((m) => `sheet ${sheetNo}: ${m}`));
    for (const [i, parts] of Object.entries(slots.res)) {
      const idx = (sheetNo - 1) * PER + +i, it = order[idx];
      if (!it) { warn.push(`sheet ${sheetNo}: shapes in empty slot ${i}`); continue; }
      const s = Math.max(it.w, it.h), sc = SLOT / (s * 100);
      const x = GAP + (+i % COLS) * (SLOT + GAP), y = GAP + Math.floor(+i / COLS) * (SLOT + GAP);
      const ox = (SLOT - it.w * 100 * sc) / 2, oy = (SLOT - it.h * 100 * sc) / 2;
      const body = r1(parts.join('').replace(/\s+/g, ' ').replace(/ xmlns="[^"]*"/g, ''));
      out[it.art] = { spun: it.spun, skip: it.skipThemes, w: it.w, h: it.h, svg: `<g transform="scale(${+(1 / sc).toFixed(5)}) translate(${-(x + ox).toFixed(2)} ${-(y + oy).toFixed(2)})">${body}</g>` };
    }
    await pg.close();
  }
  await b.close();
  fs.writeFileSync(path.join(root, 'src/art/traced-data.json'), JSON.stringify(out));
  console.log('objects sliced:', Object.keys(out).length, '| size', (JSON.stringify(out).length / 1024).toFixed(0) + ' KB');
  if (warn.length) console.log('warnings:\n' + warn.join('\n'));
})();
