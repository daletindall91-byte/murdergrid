/// <reference lib="webworker" />
import { generate } from './generator';
import type { Difficulty, RulesVersion } from './types';

interface Req {
  id: number;
  difficulty: Difficulty;
  theme: string;
  seed: number;
  rules?: RulesVersion;
}

self.onmessage = (e: MessageEvent<Req>) => {
  const { id, difficulty, theme, seed, rules } = e.data;
  try {
    const puzzle = generate({ difficulty, theme, seed, rules });
    (self as unknown as Worker).postMessage({ id, puzzle });
  } catch (err) {
    (self as unknown as Worker).postMessage({ id, error: String(err) });
  }
};
