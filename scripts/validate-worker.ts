import { decodeCode, generate, SPECS, type GenStats } from '../src/engine/generator';
import { deduce } from '../src/engine/deducer';
import { computeHint } from '../src/engine/hints';
import { connected } from '../src/engine/layout';
import { buildModel, verify } from '../src/engine/model';
import { solve } from '../src/engine/solver';
import { THEMES } from '../src/engine/themes';
import { clueRefProblems } from '../src/engine/clues';
import type { Difficulty } from '../src/engine/types';

const [d, startS, countS, seedBaseS, rulesS] = process.argv.slice(2);
const rules = (+(rulesS ?? 2) === 1 ? 1 : 2) as 1 | 2;
const diff = d as Difficulty;
const start = +startS, count = +countS, seedBase = +(seedBaseS ?? 0);
const out = { difficulty: diff, n: 0, ok: 0, errors: [] as string[], fails: {} as Record<string, number>, ms: [] as number[], levels: [0, 0, 0, 0, 0, 0], inBand: 0, atoms: 0, cards: 0, notes: 0, fingerprints: [] as string[], layouts: [] as string[], hintRuns: 0, hintSteps: 0, mistakeChecks: 0, determinism: 0, people: 0, emptyRows: 0 };
const bad = (k: string, msg: string) => { out.fails[k] = (out.fails[k] ?? 0) + 1; if (out.errors.length < 20) out.errors.push(`${k}: ${msg}`); };

for (let i = start; i < start + count; i++) {
  out.n++;
  const theme = THEMES[i % THEMES.length].id;
  const seed = (seedBase + i * 2654435761) >>> 0;
  const st = {} as GenStats;
  let p;
  try { p = generate({ difficulty: diff, theme, seed, rules }, st); } catch (e) { bad('generateThrew', `${theme} ${seed} ${(e as Error).message}`); continue; }
  out.ms.push(st.ms);
  if (st.inBand) out.inBand++;
  out.people += p.people.length; out.emptyRows += p.emptyRows;
  let ok = true;
  const fail = (k: string, m = '') => { ok = false; bad(k, `${p!.code} ${m}`); };
  const m = buildModel(p);
  // 1. independent exact solver: exactly one solution, equal to the hidden one
  const s = solve(m, 2, 5_000_000);
  if (s.aborted) fail('solverAborted');
  else if (s.count !== 1) fail('notUnique', `count=${s.count}`);
  else if (s.solutions[0].some((c, k) => c !== p.solution[k])) fail('solutionMismatch');
  // 2. every clue true in the hidden solution, rows/cols distinct, no blocked squares
  if (!verify(m, p.solution)) fail('cluesFalse');
  // 3. murderer identification: victim's area holds exactly victim + murderer
  const vr = p.cells[p.solution[p.victim]].room;
  const inV = p.solution.map((c, k) => [k, p.cells[c].room] as const).filter(([, r]) => r === vr).map(([k]) => k);
  if (inV.length !== 2 || !inV.includes(p.murderer) || p.murderer === p.victim) fail('murdererLogic');
  // 4. room boundaries: rooms are connected and at least 3 squares; objects inside their room
  const grid = Int16Array.from(p.cells.map((c) => c.room));
  for (const r of p.rooms) { if (!connected(grid, p.rows, p.cols, r.id)) fail('roomDisconnected'); if (r.cells.length < 3) fail('roomTooSmall'); }
  p.objects.forEach((o, oi) => {
    const rooms = new Set<number>();
    for (let dr = 0; dr < o.h; dr++) for (let dc = 0; dc < o.w; dc++) { const c = (o.r + dr) * p.cols + o.c + dc; rooms.add(p.cells[c].room); if (p.cells[c].obj !== oi) fail('objectFootprint'); }
    if (rooms.size !== 1) fail('objectCrossesWall');
  });
  for (const c of p.solution) if (p.cells[c].obj >= 0 && !m.free[c]) fail('onBlocked');
  // 5. logical solvability within the difficulty cap (no guessing for easy levels)
  const ded = deduce(m, { maxLevel: SPECS[diff].maxLevel });
  if (!ded.solved) fail('notLogicallySolvable');
  out.levels[ded.maxLevel]++;
  // 6. clue structure
  p.cards.forEach((c) => { if (c.person !== p.victim && c.atoms.length < 1) fail('emptyCard'); });
  if (!p.cards[p.victim].atoms.some((a) => a.t === 'victim')) fail('victimCard');
  out.atoms += p.cards.reduce((a, c) => a + (c.person === p.victim ? 0 : c.atoms.length), 0);
  out.cards += p.people.length - 1;
  out.notes += p.notes.length;
  const refs = clueRefProblems(p);
  if (refs.length) fail('badClueRef', refs.join(';'));
  if ((p.rules ?? 1) !== rules) fail('rulesVersion');
  // 7. share code round trip
  const dc = decodeCode(p.code);
  if (!dc || dc.seed !== seed || dc.theme !== theme || dc.difficulty !== diff || dc.rules !== rules) fail('codeRoundTrip');
  out.fingerprints.push(p.fingerprint);
  out.layouts.push(p.cells.map((c) => c.room).join('') + p.rows + 'x' + p.cols);
  // 8. hints vs solver: full hint-driven solve every 4th puzzle
  if (i % 4 === 0) {
    out.hintRuns++;
    const pl = new Array(p.people.length).fill(-1);
    let guard = 0;
    while (guard++ < p.people.length + 2) {
      const h = computeHint(p, pl);
      if (h.kind === 'done') break;
      if (h.kind !== 'step') { fail('hintNotStep', h.kind); break; }
      if (h.cell !== p.solution[h.person]) { fail('hintWrong'); break; }
      if (!h.stage1 || !h.stage2) fail('hintNoText');
      if (h.cands && h.cands.length && !h.cands.includes(h.cell)) fail('hintCandsMissAnswer');
      const coord = `R${Math.floor(h.cell / p.cols) + 1} C${(h.cell % p.cols) + 1}`;
      const re = new RegExp(`\\b${coord}(?!\\d)`);
      const who = p.people[h.person].name;
      if (`${h.stage1} ${h.stage2}`.split(/(?<=\.)\s+/).some((x) => re.test(x) && x.includes(who))) fail('hintLeaksAnswer', coord);
      pl[h.person] = h.cell; out.hintSteps++;
    }
    if (pl.some((c, k) => c !== p.solution[k])) fail('hintIncomplete');
    // mistake detection
    const who = (i * 7) % p.people.length;
    const wrongCell = (p.solution[who] + 1) % (p.rows * p.cols);
    const pl2 = new Array(p.people.length).fill(-1); pl2[who] = wrongCell;
    const h2 = computeHint(p, pl2);
    if (h2.kind !== 'mistake' || h2.person !== who) fail('mistakeNotDetected'); else out.mistakeChecks++;
  }
  // 9. determinism
  if (i % 25 === 0) {
    const again = generate({ difficulty: diff, theme, seed, rules });
    if (again.fingerprint !== p.fingerprint) fail('nonDeterministic'); else out.determinism++;
  }
  if (ok) out.ok++;
}
process.stdout.write(JSON.stringify(out));
