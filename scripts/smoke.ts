import { FAIL, generate, type GenStats } from '../src/engine/generator';
import { THEMES } from '../src/engine/themes';
import { DIFFICULTIES } from '../src/engine/types';
const n = +(process.argv[2] ?? 10);
for (const d of DIFFICULTIES) {
  let tot = 0, band = 0, max = 0; const lv: number[] = []; let err = 0;
  for (let i = 0; i < n; i++) {
    const st = {} as GenStats;
    const th = THEMES[i % THEMES.length].id;
    try {
      const p = generate({ difficulty: d, theme: th, seed: 5000 + i * 7 }, st);
      tot += st.ms; max = Math.max(max, st.ms); if (st.inBand) band++; lv.push(p.rating.maxLevel);
    } catch (e) { err++; console.log('ERR', d, th, i, (e as Error).message); }
  }
  console.log(d.padEnd(9), 'avg', (tot / n).toFixed(0).padStart(5), 'ms  max', String(max).padStart(6), ' inBand', band + '/' + n, ' errors', err, ' levels', lv.join(''));
}
console.log('fail reasons', JSON.stringify(FAIL));
