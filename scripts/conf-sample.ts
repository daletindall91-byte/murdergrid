import { buildConfession } from '../src/engine/confession';
import { generate } from '../src/engine/generator';
const themes = process.argv.slice(2).length ? process.argv.slice(2) : ['pirate', 'space', 'haunted', 'western'];
for (const [i, t] of themes.entries()) {
  const p = generate({ difficulty: 'easy', theme: t, seed: 4242 + i * 7 });
  const c = buildConfession(p);
  console.log(`\n=== ${t} | ${c.motive} | ${c.weapon}\n` + c.paragraphs.join('\n\n') + `\n"${c.quote}"`);
}
