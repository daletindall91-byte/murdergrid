import { buildConfession } from '../src/engine/confession';
import { generate } from '../src/engine/generator';
const motives = new Map<string, number>(); const pasts = new Map<string, number>();
for (let s = 0; s < 2000; s++) {
  const p = generate({ difficulty: 'beginner', theme: ['victorian', 'pirate', 'space', 'casino'][s % 4], seed: 9000 + s });
  const c = buildConfession(p);
  motives.set(c.motive, (motives.get(c.motive) ?? 0) + 1);
  const k = c.paragraphs[0].slice(0, 40).replace(p.people[p.murderer].name, 'M').replace(p.people[p.victim].name, 'V');
  pasts.set(k, (pasts.get(k) ?? 0) + 1);
  if (s < 3) console.log('\n' + c.motive + ':\n' + c.paragraphs.join('\n') + '\n"' + c.quote + '"');
}
console.log('\nmotive counts over 2000 cases:', JSON.stringify([...motives].sort((a, b) => b[1] - a[1])));
console.log('most common opening used', Math.max(...pasts.values()), 'times of 2000; distinct openings', pasts.size);
