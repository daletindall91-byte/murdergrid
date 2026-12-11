import { drawObject } from '../art/traced';
import { audio } from '../audio/audio';
import { KINDS } from '../engine/catalog';
import { cardSegs, tagPhrase } from '../engine/clues';
import { cellName } from '../engine/model';
import { homes } from '../engine/homes';
import { theme as getTheme } from '../engine/themes';
import type { Puzzle } from '../engine/types';
import { useGame } from '../state/game';
import { personColor, ownRoomText } from './Board';
import { Segs } from './CaseFile';
import { Icon } from './icons';
import { Portrait } from '../art/portrait';
import { useEffect, useRef } from 'react';
import { revealIn } from './scroll';

/** Bring a dock card fully into view (inside the dock and the side column only) whenever `key` changes. */
function useReveal(key: unknown) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const smooth = !document.body.classList.contains('reduce-motion');
    revealIn(el.closest('.dock') as HTMLElement | null, el, 'y', false);
    revealIn(el.closest('.side') as HTMLElement | null, el, 'y', smooth);
  }, [key]);
  return ref;
}

/** Hint panel: sits outside the board so it never hides the squares it talks about. */
export function HintPanel() {
  const hint = useGame((s) => s.hint);
  const p = useGame((s) => s.puzzle)!;
  const placements = useGame((s) => s.placements);
  const ref = useReveal(hint ? `${hint.key}|${hint.stage}|${hint.hint.kind}` : null);
  if (!hint) return null;
  const h = hint.hint;
  const stale = hint.key !== placements.join(',');
  const title = h.kind === 'mistake' ? 'Something does not add up' : h.kind === 'done' ? 'Ready to accuse' : h.kind === 'stuck' ? 'Hint' : `Hint · step ${hint.stage} of 3`;
  const who = h.clueOf >= 0 ? p.people[h.clueOf] : null;
  return (
    <section ref={ref} className="dock-card hint-panel" aria-label="Hint" aria-live="polite">
      <header className="dock-head">
        <Icon name="hint" size={20} />
        <strong>{title}</strong>
        <button className="icon-btn sm" onClick={() => useGame.getState().dismissHint()} aria-label="Close hint">
          <Icon name="close" size={18} />
        </button>
      </header>
      {hint.stage === 1 && who && h.kind === 'step' && (
        <p className="hint-clue">
          <span className="mini-initial" style={{ background: who.victim ? '#5a0f14' : personColor(p, h.clueOf) }}>{who.initial}</span>
          <Segs segs={cardSegs(p, who, p.cards[h.clueOf].atoms)} />
        </p>
      )}
      <p>{hint.stage === 1 ? h.stage1 : h.stage2}</p>
      {hint.stage === 2 && h.kind === 'step' && h.cands.length > 0 && <p className="legend-line"><span className="sym sym-cand" aria-hidden /> {h.candLabel}</p>}
      {hint.stage < 3 && h.evidence.length > 0 && <p className="legend-line"><span className="sym sym-ev" aria-hidden /> Outlined: what the clue mentions on the map.</p>}
      {hint.stage === 3 && h.action === 'place' && <p className="muted small">{p.people[h.person].name} has been placed at {cellName(p.cols, h.cell)} for you.</p>}
      {hint.stage === 3 && h.action === 'remove' && <p className="muted small">The misplaced piece has been taken off the board.</p>}
      {!stale && hint.stage < 3 && h.action !== 'none' && (
        <div className="hint-actions">
          <button
            className="btn ghost"
            onClick={() => {
              useGame.getState().requestHint();
              audio.play('hint');
            }}
          >
            {hint.stage === 1 ? 'Explain the deduction' : h.action === 'remove' ? 'Remove it for me' : 'Reveal the square'}
          </button>
        </div>
      )}
      {stale && <p className="muted small">You've moved things since. Ask again and I'll look afresh.</p>}
    </section>
  );
}

function objectAt(p: Puzzle, cell: number) {
  const o = p.cells[cell].obj;
  return o >= 0 ? { obj: p.objects[o], kind: KINDS[p.objects[o].kind] } : null;
}

/** Inspect mode: describes one square. It never changes the board and never uses the hidden solution. */
export function InspectCard({ onKey }: { onKey: () => void }) {
  const p = useGame((s) => s.puzzle)!;
  const cell = useGame((s) => s.inspected);
  const placements = useGame((s) => s.placements);
  const crosses = useGame((s) => s.crosses);
  const notes = useGame((s) => s.notes);
  const ref = useReveal(cell);
  if (cell === null) {
    return (
      <section ref={ref} className="dock-card inspect-card" aria-label="Inspect">
        <header className="dock-head">
          <Icon name="inspect" size={20} />
          <strong>Inspect</strong>
          <button className="btn ghost sm" onClick={onKey}>
            Map key
          </button>
        </header>
        <p className="muted">Tap any square to see what is there. Inspecting never moves or removes anything.</p>
      </section>
    );
  }
  const C = p.cols;
  const room = p.rooms[p.cells[cell].room];
  const th = getTheme(p.theme);
  const o = objectAt(p, cell);
  const who = placements.indexOf(cell);
  const noteIds = p.people.map((_, i) => i).filter((i) => notes[cell] & (1 << i));
  const win = p.windows.filter((w) => w.r * C + w.c === cell);
  return (
    <section ref={ref} className="dock-card inspect-card" aria-label="Inspect" aria-live="polite">
      <header className="dock-head">
        <Icon name="inspect" size={20} />
        <strong>
          Row {Math.floor(cell / C) + 1}, column {(cell % C) + 1}
        </strong>
        <button className="icon-btn sm" onClick={() => useGame.getState().inspect(null)} aria-label="Stop inspecting this square">
          <Icon name="close" size={18} />
        </button>
      </header>
      <dl className="inspect-list">
        <dt>Room</dt>
        <dd>
          {room.name}
          {roomOwnerText(p, room.id)}
          {room.tags.length > 0 && <span className="muted small"> ({room.tags.map((t) => tagPhrase(p.theme, t).replace(/^(in |on )/, '')).join(', ')})</span>}
        </dd>
        <dt>Object</dt>
        <dd>{o ? `${o.kind.name[0].toUpperCase() + o.kind.name.slice(1)}` : 'Nothing: empty floor'}</dd>
        <dt>Can hold a person?</dt>
        <dd>{!o ? <><Icon name="check" size={14} /> Yes, standing</> : o.kind.occupiable ? <><Icon name="check" size={14} /> Yes, {o.kind.verb} the {o.kind.name}</> : <><Icon name="cross" size={14} /> No, solid furniture blocks it</>}</dd>
        {win.length > 0 && (
          <>
            <dt>Window</dt>
            <dd>Yes, in this square's {win.map((w) => ({ N: 'north', S: 'south', E: 'east', W: 'west' })[w.side]).join(' and ')} wall</dd>
          </>
        )}
        <dt>On your map</dt>
        <dd>
          {who >= 0 ? `You placed ${p.people[who].name} here.` : crosses[cell] ? 'You crossed this square out.' : 'Nobody placed here.'}
          {noteIds.length > 0 && ` Your notes: ${noteIds.map((i) => p.people[i].initial).join(', ')}.`}
        </dd>
      </dl>
      <p className="muted small">
        {th.short} · {cellName(C, cell)}. Inspecting shows only the map and your own marks.{' '}
        <button className="linkish" onClick={onKey}>
          Map key
        </button>
      </p>
    </section>
  );
}

/** Shows what is highlighted on the map, with an obvious way to clear it. */
export function MarkBar() {
  const p = useGame((s) => s.puzzle)!;
  const mark = useGame((s) => s.mark);
  const hlRow = useGame((s) => s.hlRow);
  const hlCol = useGame((s) => s.hlCol);
  const hlRoom = useGame((s) => s.hlRoom);
  const parts: { sym: string; text: string }[] = [];
  if (mark) parts.push({ sym: mark.style === 'area' ? 'sym-area' : 'sym-obj', text: mark.label });
  if (hlRoom !== null) parts.push({ sym: 'sym-area', text: `the ${p.rooms[hlRoom].name}` });
  if (hlRow !== null) parts.push({ sym: 'sym-line', text: `row ${hlRow + 1}` });
  if (hlCol !== null) parts.push({ sym: 'sym-line', text: `column ${hlCol + 1}` });
  if (!parts.length) return null;
  return (
    <div className="mark-bar" role="status">
      <span className="mb-text">
        Highlighting{' '}
        {parts.map((x, i) => (
          <span key={i} className="mb-part">
            <span className={'sym ' + x.sym} aria-hidden /> {x.text}
          </span>
        ))}
      </span>
      <button className="btn ghost sm" onClick={() => useGame.getState().clearHighlights()}>
        <Icon name="close" size={16} /> Clear highlights
      </button>
    </div>
  );
}

/** The selected character, always visible however far the map is zoomed. */
export function SelectedBar() {
  const p = useGame((s) => s.puzzle)!;
  const sel = useGame((s) => s.selected);
  const mode = useGame((s) => s.mode);
  const placements = useGame((s) => s.placements);
  if (sel === null || mode === 'inspect') return null;
  const pr = p.people[sel];
  const at = placements[sel];
  return (
    <div className="sel-bar" aria-live="polite">
      <span className="sel-face" style={{ ['--pc' as string]: pr.victim ? '#5a0f14' : personColor(p, sel) }}>
        <Portrait look={pr.look} victim={pr.victim} className="portrait" small />
      </span>
      <div className="sel-text">
        <strong>{pr.name}</strong> <span className="muted small">{at >= 0 ? `at ${cellName(p.cols, at)}` : 'not placed'}</span>
        {ownRoomText(p, sel) && <span className="muted small"> · own room: {ownRoomText(p, sel)}</span>}
        <div className="sel-clue small">
          <Segs segs={cardSegs(p, pr, p.cards[sel].atoms)} interactive />
        </div>
        <div className="muted small">{mode === 'note' ? 'Note mode: tap squares to pencil their initial.' : mode === 'cross' ? 'Cross mode: tap squares to rule them out.' : 'Tap a square on the map to place them.'}</div>
      </div>
      <button className="icon-btn sm" onClick={() => useGame.getState().select(null)} aria-label={`Deselect ${pr.name}`}>
        <Icon name="close" size={18} />
      </button>
    </div>
  );
}

/** Furniture legend: what is on this map, split into solid obstacles and things a person can occupy. */
export function MapKey() {
  const p = useGame((s) => s.puzzle)!;
  const kinds = [...new Set(p.objects.map((o) => o.kind))].map((k) => KINDS[k]).filter(Boolean);
  const occ = kinds.filter((k) => k.occupiable);
  const solid = kinds.filter((k) => !k.occupiable);
  const swatch = (id: string) => {
    const k = KINDS[id];
    const w = k.w, h = k.h;
    const s = Math.max(w, h);
    return (
      <svg viewBox={`-6 -6 ${s * 100 + 12} ${s * 100 + 12}`} width={40} height={40} aria-hidden>
        <rect x={-6} y={-6} width={s * 100 + 12} height={s * 100 + 12} rx={10} fill="#c9b48e" />
        {drawObject(k.art, { w, h, v: 1, acc: '#8a2a2a', th: p.theme })}
      </svg>
    );
  };
  return (
    <div className="map-key">
      <h4>
        <Icon name="check" size={16} /> Can hold a person
      </h4>
      <ul>
        {occ.map((k) => (
          <li key={k.id}>
            {swatch(k.id)}
            <span>
              <strong>{k.name}</strong> <span className="muted small">{k.verb} it</span>
            </span>
          </li>
        ))}
        <li>
          <svg viewBox="0 0 52 52" width={40} height={40} aria-hidden>
            <rect width={52} height={52} rx={6} fill="#c9b48e" />
          </svg>
          <span>
            <strong>empty floor</strong> <span className="muted small">standing</span>
          </span>
        </li>
      </ul>
      <h4>
        <Icon name="cross" size={16} /> Solid: blocks the square
      </h4>
      <ul>
        {solid.map((k) => (
          <li key={k.id}>
            {swatch(k.id)}
            <span>
              <strong>{k.name}</strong>
            </span>
          </li>
        ))}
      </ul>
      {p.windows.length > 0 && <p className="muted small">Windows are the pale panes set into the outer walls.</p>}
    </div>
  );
}

function roomOwnerText(p: Puzzle, roomId: number): string {
  const k = homes(p).roomOwner[roomId];
  if (k < 0 || !ownRoomText(p, k)) return '';
  return `, ${p.people[k].name}'s room (${homes(p).colour[k]!.name.toLowerCase()})`;
}
