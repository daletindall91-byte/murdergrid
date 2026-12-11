(globalThis as any).__DEBUG_GEN = true;
(globalThis as any).__DEBUG_GEN2 = true;
import { generate } from '../src/engine/generator';
try { generate({ difficulty: 'expert', theme: 'victorian', seed: 1000 }); } catch (e) { console.log((e as Error).message); }
