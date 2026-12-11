import { useNarrator, type StoryLine } from '../audio/narrator';

/** Split long text at sentence ends so no piece is too long for a voice engine. */
function chunks(l: StoryLine): StoryLine[] {
  if (l.text.length <= 1500) return [l];
  const out: StoryLine[] = [];
  let cur = '';
  for (const s of l.text.match(/[^.!?]+[.!?]+["”’]?\s*|.+$/g) ?? [l.text]) {
    if (cur && cur.length + s.length > 1500) {
      out.push({ ...l, text: cur.trim() });
      cur = '';
    }
    cur += s;
  }
  if (cur.trim()) out.push({ ...l, text: cur.trim() });
  return out;
}

const Glyph = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
    <path d={d} />
  </svg>
);
const SPEAK = 'M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z';
const PAUSE = 'M7 5h4v14H7zM13 5h4v14h-4z';
const PLAY = 'M8 5v14l11-7z';
const STOP = 'M6 6h12v12H6z';

/** "Read it to me" control. Hidden when this device has no voice to read with. */
export function ReadAloud({ lines, label = 'Read it to me' }: { lines: StoryLine[]; label?: string }) {
  const n = useNarrator();
  if (!n.available) return null;
  const busy = n.state !== 'idle';
  return (
    <div className="read-aloud" role="group" aria-label="Read aloud">
      {!busy && (
        <button className="btn ghost sm" onClick={() => n.play(lines.flatMap(chunks))}>
          <Glyph d={SPEAK} /> {label}
        </button>
      )}
      {n.state === 'starting' && <span className="ra-status">Finding a voice…</span>}
      {n.state === 'speaking' && (
        <button className="btn ghost sm" onClick={n.pause}>
          <Glyph d={PAUSE} /> Pause
        </button>
      )}
      {n.state === 'paused' && (
        <button className="btn ghost sm" onClick={n.resume}>
          <Glyph d={PLAY} /> Resume
        </button>
      )}
      {busy && (
        <button className="btn ghost sm" onClick={n.stop}>
          <Glyph d={STOP} /> Stop
        </button>
      )}
    </div>
  );
}
