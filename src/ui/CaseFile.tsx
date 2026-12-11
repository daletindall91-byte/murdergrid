import { SceneReport } from './Noir';
import { useEffect, useRef, useState, type JSX } from 'react';
import { besideRule, cardSegs, noteSegs, WINDOW_RULE, type Seg } from '../engine/clues';
import { theme as getTheme } from '../engine/themes';
import { cellName } from '../engine/model';
import { Portrait } from '../art/portrait';
import { useGame } from '../state/game';
import { audio } from '../audio/audio';
import { trackDrag } from './drag';
import { ownRoomText, personColor } from './Board';
import { Icon } from './icons';
import { revealIn } from './scroll';
import { MapKey } from './Dock';

const REF_HELP: Record<string, string> = { room: 'Highlight this room on the map', tag: 'Highlight these areas on the map', kind: 'Highlight these objects on the map', person: 'Select this person', window: 'Highlight the windows' };

/** Clue text. With `interactive`, room, object and person terms become buttons that highlight the map. */
export function Segs({ segs, interactive = false }: { segs: Seg[]; interactive?: boolean }) {
  return (
    <>
      {segs.map((s, i) =>
        interactive && s.ref && s.ref.k !== 'corner' && s.ref.k !== 'edge' ? (
          <button
            key={i}
            type="button"
            className={'kw ref ref-' + s.ref.k}
            onClick={(e) => {
              e.stopPropagation();
              useGame.getState().showRef(s.ref!);
              audio.play('click');
            }}
            title={REF_HELP[s.ref.k]}
            aria-label={`${s.t}: ${REF_HELP[s.ref.k].toLowerCase()}`}
          >
            <span className="ref-sym" aria-hidden />
            {s.t}
          </button>
        ) : s.b ? (
          <strong key={i} className="kw">
            {s.t}
          </strong>
        ) : (
          <span key={i}>{s.t}</span>
        ),
      )}
    </>
  );
}

export type Tab = 'suspects' | 'rooms' | 'notebook' | 'briefing';

export function CaseFile({ focusPerson, forceTab, graphic = true }: { focusPerson: number | null; forceTab?: { tab: Tab; n: number } | null; graphic?: boolean }) {
  const [tab, setTab] = useState<Tab>('suspects');
  useEffect(() => {
    if (forceTab) setTab(forceTab.tab);
  }, [forceTab]);
  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'suspects', label: 'Evidence', icon: 'folder' },
    { id: 'rooms', label: 'Rooms & key', icon: 'rooms' },
    { id: 'notebook', label: 'Notebook', icon: 'notebook' },
    { id: 'briefing', label: 'Briefing', icon: 'book' },
  ];
  useEffect(() => {
    if (focusPerson !== null) setTab('suspects');
  }, [focusPerson]);
  return (
    <section className="casefile" aria-label="Case file">
      <div className="tabs" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={'tab' + (tab === t.id ? ' on' : '')}
            onClick={() => {
              setTab(t.id);
              audio.play('page');
            }}
          >
            <Icon name={t.icon} size={18} />
            <span>{t.label}</span>
          </button>
        ))}
      </div>
      <div className="tab-body">
        {tab === 'suspects' && <Evidence focusPerson={focusPerson} />}
        {tab === 'rooms' && <Rooms />}
        {tab === 'notebook' && <Notebook />}
        {tab === 'briefing' && <Briefing graphic={graphic} />}
      </div>
    </section>
  );
}

function Evidence({ focusPerson }: { focusPerson: number | null }) {
  const p = useGame((s) => s.puzzle)!;
  const placements = useGame((s) => s.placements);
  const struck = useGame((s) => s.struck);
  const selected = useGame((s) => s.selected);
  const wrong = useGame((s) => s.wrong);
  const refs = useRef<(HTMLElement | null)[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (focusPerson !== null) revealIn(rootRef.current?.closest('.tab-body') as HTMLElement, refs.current[focusPerson], 'y');
  }, [focusPerson]);
  useEffect(() => {
    if (selected !== null) revealIn(rootRef.current?.closest('.tab-body') as HTMLElement, refs.current[selected], 'y');
  }, [selected]);
  const nCards = p.cards.length;
  const items: JSX.Element[] = [];
  if (p.notes.length) {
    items.push(
      <div key="notes" className="chief-notes">
        <div className="chief-head">
          <Icon name="badge" size={18} /> Chief Inspector's notes
        </div>
        {p.notes.map((a, i) => (
          <div key={i} className={'note-line' + (struck[nCards + i] ? ' struck' : '')}>
            <button className="strike-box" onClick={() => useGame.getState().toggleStrike(nCards + i)} aria-pressed={struck[nCards + i]} title="Cross off this note" aria-label={struck[nCards + i] ? 'Restore this note' : 'Cross off this note'}>
              {struck[nCards + i] && <Icon name="check" size={14} />}
            </button>
            <span className="clue-text">
              <Segs segs={noteSegs(p, a)} interactive />
            </span>
          </div>
        ))}
      </div>,
    );
  }
  p.cards.forEach((card, ci) => {
    const pr = p.people[card.person];
    const k = card.person;
    const at = placements[k];
    const isSel = selected === k;
    items.push(
      <article
        key={k}
        ref={(el) => {
          refs.current[k] = el;
        }}
        className={'clue-card' + (isSel ? ' selected' : '') + (pr.victim ? ' victim' : '') + (struck[ci] ? ' struck' : '') + (focusPerson === k ? ' focus' : '')}
        style={{ ['--pc' as string]: personColor(p, k) }}
      >
        <button
          className="card-portrait"
          aria-label={`${isSel ? 'Deselect' : 'Select'} ${pr.name}${at >= 0 ? `, placed at ${cellName(p.cols, at)}` : ''}. Then tap a square on the map to place them, or drag the portrait onto the map.`}
          aria-pressed={isSel}
          onPointerDown={(e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            audio.unlock();
            trackDrag(k, e, false, () => {
              useGame.getState().select(isSel ? null : k);
              audio.play('pick');
            });
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              useGame.getState().select(isSel ? null : k);
            }
          }}
        >
          <Portrait look={pr.look} victim={pr.victim} className="portrait" />
          <span className="initial-badge">{pr.initial}</span>
        </button>
        <div className="card-body">
          <div className="card-head">
            <span className="card-name">{pr.name}</span>
            <span className="card-role">{pr.victim ? 'The victim' : pr.role}</span>
            {ownRoomText(p, k) && <span className="card-home" title="Their own room. It says nothing about where they were.">Own room: {ownRoomText(p, k)}</span>}
          </div>
          <p className="clue-text">
            <Segs segs={cardSegs(p, pr, card.atoms)} interactive />
          </p>
          <div className="card-foot">
            <span className={'where' + (wrong.includes(k) ? ' bad' : '')}>{at >= 0 ? <>Placed at {cellName(p.cols, at)}{wrong.includes(k) && ', which clashes with the evidence'}</> : 'Not yet placed'}</span>
            <button className={'strike-btn' + (struck[ci] ? ' on' : '')} onClick={() => useGame.getState().toggleStrike(ci)} aria-pressed={struck[ci]} title={struck[ci] ? 'Restore this clue' : 'Cross off this clue'}>
              <Icon name="check" size={16} />
              <span>{struck[ci] ? 'Done' : 'Cross off'}</span>
            </button>
          </div>
        </div>
      </article>,
    );
  });
  return (
    <div className="evidence" ref={rootRef}>
      {items}
    </div>
  );
}

function Rooms() {
  const p = useGame((s) => s.puzzle)!;
  const hl = useGame((s) => s.hlRoom);
  const placements = useGame((s) => s.placements);
  const th = getTheme(p.theme);
  const tagLabel = (t: string) => (th.tagNames[t] ?? t).replace(/^(in |on )?(an? |the )?/, '');
  return (
    <div className="rooms-list">
      <p className="muted small">Tap a room to highlight it on the board. Rooms are separated by walls; doorways are not shown because they don't matter to the logic.</p>
      {p.rooms.map((r) => {
        const inside = placements.map((c, i) => (c >= 0 && p.cells[c].room === r.id ? i : -1)).filter((i) => i >= 0);
        return (
          <button key={r.id} className={'room-row' + (hl === r.id ? ' on' : '')} onClick={() => useGame.getState().highlight({ room: hl === r.id ? null : r.id })} aria-pressed={hl === r.id}>
            <span className="room-name">{r.name}</span>
            <span className="room-meta">
              {r.cells.length} squares{r.tags.length ? ' · ' + r.tags.map(tagLabel).join(', ') : ''}
            </span>
            <span className="room-people">
              {inside.length === 0 ? <em className="muted">nobody placed</em> : inside.map((i) => <span key={i} className="mini-initial" style={{ background: p.people[i].victim ? '#5a0f14' : personColor(p, i) }}>{p.people[i].initial}</span>)}
            </span>
          </button>
        );
      })}
      <h3 className="key-title" id="map-key">Map key</h3>
      <MapKey />
    </div>
  );
}

function Notebook() {
  const nb = useGame((s) => s.notebook);
  const p = useGame((s) => s.puzzle)!;
  return (
    <div className="notebook">
      <label className="nb-label" htmlFor="nb">
        Your notes for <em>{p.story.title}</em>
      </label>
      <textarea id="nb" value={nb} onChange={(e) => useGame.getState().setNotebook(e.target.value)} placeholder="Jot down theories, eliminations and suspicions…" rows={10} spellCheck={false} />
      <div className="nb-tips">
        <h4>Quick reference</h4>
        <ul>
          <li>One person per row and per column; nobody stands on solid furniture.</li>
          <li><strong>Beside:</strong> {besideRule(p.rules)}</li>
          <li>{WINDOW_RULE}</li>
          <li><strong>North/south/east/west of</strong> means anywhere in that direction, in any column or row.</li>
          <li>The victim shared their room with exactly one other person. That person is the murderer.</li>
          <li>Every evidence card is a verified fact. Nothing on a card is false.</li>
        </ul>
      </div>
    </div>
  );
}

function Briefing({ graphic }: { graphic: boolean }) {
  const p = useGame((s) => s.puzzle)!;
  const th = getTheme(p.theme);
  const v = p.people[p.victim];
  return (
    <div className="briefing">
      <div className="brief-head">
        <Portrait look={v.look} victim className="portrait lg" />
        <div>
          <div className="eyebrow">{th.name} · {th.era}</div>
          <h3>{p.story.title}</h3>
          <div className="muted small">Case {p.code} · {p.difficulty[0].toUpperCase() + p.difficulty.slice(1)} · {p.people.length} people · {p.rows}×{p.cols}</div>
        </div>
      </div>
      <p>{p.story.intro}</p>
      <p>{p.story.discovery}</p>
      <SceneReport p={p} graphic={graphic} />
      <p className="muted">Place everyone on the map using the evidence. The victim shared their room with exactly one other person. That person is the murderer.</p>
    </div>
  );
}
