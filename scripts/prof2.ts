import { FAIL, generate, type GenStats } from '../src/engine/generator';
import { PERF } from '../src/engine/solver';
import { THEMES } from '../src/engine/themes';
for (let i = 0; i < 15; i++) {
  for (const k of Object.keys(PERF)) (PERF as any)[k] = 0;
  for (const k of Object.keys(FAIL)) delete FAIL[k];
  const st = {} as GenStats; const th = THEMES[i % THEMES.length].id;
  const p = generate({ difficulty: 'expert', theme: th, seed: 5000 + i * 7 }, st);
  console.log(i, th, `${p.people.length}p ${p.rows}x${p.cols}`, st.ms, 'att', st.attempts, JSON.stringify(FAIL), JSON.stringify(Object.fromEntries(Object.entries(PERF).map(([k, v]) => [k, Math.round(v)]))));
}
