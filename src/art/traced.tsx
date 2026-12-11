import type { JSX } from 'react';
import { ART, type ArtCtx } from './objects';
import data from './traced-data.json';

/**
 * Vector traces of the furniture sprite sheets (made with vectorizer.ai, sliced by
 * scripts/slice-traced.cjs). Each drawing is in the object's own space: 100 units per square.
 */
interface Traced {
  /** The original art turns 1x1 objects by variant; the trace shows variant 1 (turned 90°). */
  spun: boolean;
  /** Settings where the original art looks different: those keep the original. */
  skip: string[];
  w: number;
  h: number;
  svg: string;
}
const TRACED = data as Record<string, Traced>;

/** Objects whose trace didn't read clearly (the cart lost its wheels): these use the drawn art. */
const DRAWN = new Set(['cart']);

function traced(art: string, c: ArtCtx): JSX.Element | null {
  const t = TRACED[art];
  if (!t || DRAWN.has(art) || t.skip.includes(c.th)) return null;
  const turned = t.w !== t.h && c.w === t.h && c.h === t.w;
  if (!turned && (c.w !== t.w || c.h !== t.h)) return null;
  let el = <g dangerouslySetInnerHTML={{ __html: t.svg }} />;
  if (t.spun) {
    const q = (((c.v - 1) % 4) + 4) % 4;
    if (q) el = <g transform={`rotate(${q * 90} 50 50)`}>{el}</g>;
  }
  if (turned) el = <g transform={`translate(${c.w * 100} 0) rotate(90)`}>{el}</g>;
  return el;
}

/** Draws an object: the traced artwork where there is one, otherwise the original drawing. */
export function drawObject(art: string, c: ArtCtx): JSX.Element | null {
  return traced(art, c) ?? ART[art]?.(c) ?? null;
}
export const hasTraced = (art: string) => art in TRACED;
