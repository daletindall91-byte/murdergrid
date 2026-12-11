(globalThis as any).__DEBUG_GEN = true;
import { FAIL, generate, type GenStats } from '../src/engine/generator';
import { PERF } from '../src/engine/solver';
import { THEMES } from '../src/engine/themes';
const d = (process.argv[2] ?? 'medium') as any;
const n = +(process.argv[3] ?? 6);
for (let i = 0; i < n; i++) {
  for (const k of Object.keys(PERF)) (PERF as any)[k] = 0;
  const st = {} as GenStats;
  const th = THEMES[i % THEMES.length].id;
  try { const p = generate({ difficulty: d, theme: th, seed: 1000 + i }, st);
  console.log(JSON.stringify(FAIL), d, th, `${p.people.length}p ${p.rows}x${p.cols}`, st.ms + 'ms', 'att', st.attempts, 'uniq', st.uniqIters, 'lvl', p.rating.maxLevel, JSON.stringify(Object.fromEntries(Object.entries(PERF).map(([k,v])=>[k,Math.round(v)]))));
  } catch (e) { console.log('ERR', th, (e as Error).message, JSON.stringify(FAIL)); }
}
