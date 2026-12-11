import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const plan: [string, number][] = (process.argv[2] ? JSON.parse(process.argv[2]) : [['beginner', 2400], ['easy', 2400], ['medium', 2100], ['hard', 1800], ['expert', 1300]]);
const rules = process.env.RULES ?? '2';
const workers = +(process.env.WORKERS ?? 4);
const chunk = 50;
const jobs: [string, number, number][] = [];
for (const [d, n] of plan) for (let s = 0; s < n; s += chunk) jobs.push([d, s, Math.min(chunk, n - s)]);
// interleave so slow (expert) chunks spread across workers
jobs.sort((a, b) => (a[1] - b[1]) || a[0].localeCompare(b[0]));
const results: any[] = [];
let next = 0, done = 0;
const t0 = Date.now();
function run(): Promise<void> {
  if (next >= jobs.length) return Promise.resolve();
  const [d, s, n] = jobs[next++];
  return new Promise((res) => {
    const ch = spawn('npx', ['tsx', 'scripts/validate-worker.ts', d, String(s), String(n), '0', rules], { stdio: ['ignore', 'pipe', 'inherit'] });
    let buf = '';
    ch.stdout.on('data', (x) => (buf += x));
    ch.on('close', () => {
      try { results.push(JSON.parse(buf)); } catch { results.push({ difficulty: d, n, ok: 0, errors: ['worker crashed'], fails: { crash: n }, ms: [], levels: [0,0,0,0,0,0], fingerprints: [], layouts: [] }); }
      done++;
      if (done % 10 === 0) console.error(`${done}/${jobs.length} chunks, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      res(run());
    });
  });
}
await Promise.all(Array.from({ length: workers }, run));
const agg: Record<string, any> = {};
const allFp = new Map<string, number>(), allLayouts = new Map<string, number>();
for (const r of results) {
  const a = (agg[r.difficulty] ??= { n: 0, ok: 0, fails: {}, ms: [], levels: [0,0,0,0,0,0], inBand: 0, atoms: 0, cards: 0, notes: 0, hintRuns: 0, hintSteps: 0, mistakeChecks: 0, determinism: 0, people: 0, emptyRows: 0, errors: [] });
  for (const k of ['n','ok','inBand','atoms','cards','notes','hintRuns','hintSteps','mistakeChecks','determinism','people','emptyRows']) a[k] += r[k] ?? 0;
  a.ms.push(...r.ms); r.levels.forEach((v: number, i: number) => (a.levels[i] += v));
  for (const [k, v] of Object.entries(r.fails)) a.fails[k] = (a.fails[k] ?? 0) + (v as number);
  a.errors.push(...(r.errors ?? []).slice(0, 5));
  for (const f of r.fingerprints) allFp.set(f, (allFp.get(f) ?? 0) + 1);
  for (const f of r.layouts) allLayouts.set(f, (allLayouts.get(f) ?? 0) + 1);
}
const lines: string[] = [];
let total = 0, totalOk = 0;
lines.push('| Difficulty | Generated | Passed all checks | Avg gen time | p95 | Max | Hardest technique needed (L1..L5) | Avg people | Avg statements/card | Hint-driven solves | Mistake checks | Determinism checks |');
lines.push('|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const [d, a] of Object.entries(agg)) {
  total += a.n; totalOk += a.ok;
  const ms = a.ms.sort((x: number, y: number) => x - y);
  const avg = ms.reduce((x: number, y: number) => x + y, 0) / Math.max(1, ms.length);
  lines.push(`| ${d} | ${a.n} | ${a.ok} | ${avg.toFixed(0)} ms | ${ms[Math.floor(ms.length * 0.95)] ?? 0} ms | ${ms[ms.length - 1] ?? 0} ms | ${a.levels.slice(1).join(' / ')} | ${(a.people / a.n).toFixed(1)} | ${(a.atoms / a.cards).toFixed(2)} | ${a.hintRuns} (${a.hintSteps} hints) | ${a.mistakeChecks} | ${a.determinism} |`);
  if (Object.keys(a.fails).length) lines.push(`|  | failures: ${JSON.stringify(a.fails)} | ${a.errors.slice(0, 3).join(' ; ')} | | | | | | | | | |`);
}
const dupFp = [...allFp.values()].filter((v) => v > 1).length;
const dupLayout = [...allLayouts.values()].filter((v) => v > 1).length;
lines.push('');
lines.push(`Total: ${total} puzzles generated, ${totalOk} passed every check (${((totalOk / total) * 100).toFixed(2)}%).`);
lines.push(`Duplicate puzzle fingerprints: ${dupFp}. Duplicate room layouts: ${dupLayout} of ${allLayouts.size} distinct.`);
lines.push(`Wall time: ${((Date.now() - t0) / 1000).toFixed(0)} s on ${workers} workers.`);
const report = lines.join('\n');
console.log(report);
writeFileSync(rules === '1' ? 'VALIDATION-rules1.md' : 'VALIDATION.md', `# Puzzle validation report\n\nGenerated ${new Date().toISOString()} by \`npm run validate\`.\n\nRules version ${rules}. Checks per puzzle: every clue names a room or object that exists on the map; the share code carries the rules version; independent exact solver finds exactly one solution equal to the hidden one; every clue is true; no two people share a row/column; nobody on a blocked square; victim's area holds exactly the victim and the murderer; rooms are connected; objects stay inside one room; the human-style deducer solves it within the difficulty's technique cap; every character has a clue; share code round-trips. Every 4th puzzle is solved start-to-finish using only the hint engine (each hint checked against the solver's solution) and a deliberately wrong placement is checked to be flagged. Every 25th puzzle is regenerated from its seed to confirm determinism.\n\n${report}\n`);
