import { SceneReport, sceneLines } from './Noir';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Portrait } from '../art/portrait';
import { audio } from '../audio/audio';
import { theme as getTheme } from '../engine/themes';
import { useGame, type AccuseFeedback } from '../state/game';
import type { Settings } from '../state/progress';
import { ownRoomText, personColor } from './Board';
import { BoardView, DragGhost } from './BoardView';
import { CaseFile, type Tab } from './CaseFile';
import { useCoach } from './coachStore';
import { HintPanel, InspectCard, MarkBar, SelectedBar } from './Dock';
import { Tutorial, tutorialTarget } from './Tutorial';
import { revealIn } from './scroll';
import { trackDrag } from './drag';
import { Icon } from './icons';
import { ReadAloud } from './ReadAloud';
import { Modal } from './Modal';

export function fmtTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

interface Props {
  settings: Settings;
  paused: boolean;
  onMenu: () => void;
  onSettings: () => void;
  onRules: () => void;
  onShare: () => void;
  onSolved: () => void;
}

export function Game({ settings, paused, onMenu, onSettings, onRules, onShare, onSolved }: Props) {
  const p = useGame((s) => s.puzzle)!;
  const status = useGame((s) => s.status);
  const tutorial = useGame((s) => s.tutorial);
  const [accusing, setAccusing] = useState(false);
  const [briefing, setBriefing] = useState(() => useGame.getState().elapsed < 1500 && !useGame.getState().placements.some((c) => c >= 0));
  const [expanded, setExpanded] = useState(false);
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [forceTab, setForceTab] = useState<{ tab: Tab; n: number } | null>(null);
  const teaching = useCoach((c) => c.teaching);
  const th = getTheme(p.theme);
  const openKey = () => {
    setEvidenceOpen(true);
    setForceTab({ tab: 'rooms', n: Date.now() });
    setTimeout(() => {
      const k = document.getElementById('map-key');
      const body = k?.closest('.tab-body') as HTMLElement | null;
      if (k && body) body.scrollTop += k.getBoundingClientRect().top - body.getBoundingClientRect().top - 8;
    }, 80);
  };

  // timer
  useEffect(() => {
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(5000, now - last);
      last = now;
      if (!paused && !briefing && !accusing && !teaching && document.visibilityState === 'visible') useGame.getState().tick(dt);
    }, 1000);
    return () => clearInterval(id);
  }, [paused, briefing, accusing, teaching]);

  useEffect(() => {
    if (status === 'solved') onSolved();
  }, [status, onSolved]);

  // keyboard shortcuts
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT')) return;
      if (paused || briefing || accusing) return;
      const st = useGame.getState();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) st.redo();
        else st.undo();
        audio.play('undo');
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        st.redo();
        audio.play('undo');
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const n = parseInt(e.key, 10);
      if (!Number.isNaN(n) && e.key.length === 1) {
        const idx = n === 0 ? 9 : n - 1;
        if (idx < p.people.length) st.select(st.selected === idx ? null : idx);
        return;
      }
      switch (e.key.toLowerCase()) {
        case 'p':
          st.setMode('place');
          break;
        case 'c':
          st.setMode('cross');
          break;
        case 'n':
          st.setMode('note');
          break;
        case 'i':
          st.setMode('inspect');
          break;
        case 'h':
          st.requestHint();
          audio.play('hint');
          break;
        case 'escape':
          st.select(null);
          st.clearHighlights();
          st.dismissHint();
          break;
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [paused, briefing, accusing, p.people.length]);

  return (
    <div className={'game theme-' + p.theme + (expanded ? ' expanded' : '') + (expanded && evidenceOpen ? ' evidence-open' : '')} style={{ ['--theme-accent' as string]: th.accent, ['--board-aspect' as string]: String((p.rows * 100 + 108) / (p.cols * 100 + 108)) }}>
      <TopBar settings={settings} onMenu={onMenu} onSettings={onSettings} onRules={onRules} onShare={onShare} />
      <div className="game-main">
        <div className="stage">
          <BoardView settings={{ ...settings, assist: settings.assist || tutorial }} expanded={expanded} onToggleExpand={() => setExpanded(!expanded)} />
        </div>
        <div className="side">
          <div className="dock">
            {tutorial && <Tutorial onAccuse={() => setAccusing(true)} />}
            <HintPanel />
            <InspectPanel onKey={openKey} />
            <MarkBar />
            {!tutorial && <SelectedBar />}
          </div>
          <CastStrip tutorial={tutorial} />
          <Toolbar onAccuse={() => setAccusing(true)} expanded={expanded} evidenceOpen={evidenceOpen} onToggleEvidence={() => setEvidenceOpen(!evidenceOpen)} />
          <CaseFile focusPerson={useGame.getState().hint?.hint.clueOf ?? null} forceTab={forceTab} graphic={settings.gruesome} />
        </div>
      </div>
      <DragGhost />
      <Toast />
      {briefing && <BriefingModal graphic={settings.gruesome} onClose={() => setBriefing(false)} />}
      {accusing && <AccuseModal onClose={() => setAccusing(false)} />}
    </div>
  );
}

function TopBar({ settings, onMenu, onSettings, onRules, onShare }: { settings: Settings; onMenu: () => void; onSettings: () => void; onRules: () => void; onShare: () => void }) {
  const p = useGame((s) => s.puzzle)!;
  const elapsed = useGame((s) => s.elapsed);
  const placements = useGame((s) => s.placements);
  const daily = useGame((s) => s.daily);
  const placed = placements.filter((c) => c >= 0).length;
  const th = getTheme(p.theme);
  return (
    <header className="topbar">
      <button className="icon-btn" onClick={onMenu} aria-label="Main menu" title="Main menu">
        <Icon name="menu" />
      </button>
      <div className="case-title">
        <div className="eyebrow">
          {daily ? 'Daily case · ' : ''}
          {th.short} · {p.difficulty}
        </div>
        <h1>{p.story.title}</h1>
      </div>
      <div className="progress-pill" title={`${placed} of ${p.people.length} people placed`} aria-label={`${placed} of ${p.people.length} people placed`}>
        <svg viewBox="0 0 36 36" width="30" height="30" aria-hidden>
          <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="4" />
          <circle cx="18" cy="18" r="15" fill="none" stroke="var(--gold)" strokeWidth="4" strokeDasharray={`${(placed / p.people.length) * 94.2} 94.2`} transform="rotate(-90 18 18)" strokeLinecap="round" />
        </svg>
        <span>
          {placed}/{p.people.length}
        </span>
      </div>
      {settings.showTimer && (
        <div className="timer" aria-label={`Time ${fmtTime(elapsed)}`}>
          <Icon name="clock" size={18} />
          <span>{fmtTime(elapsed)}</span>
        </div>
      )}
      <div className="top-actions">
        <button className="icon-btn" onClick={onShare} aria-label="Share this case" title="Share case code">
          <Icon name="share" />
        </button>
        <button className="icon-btn" onClick={onRules} aria-label="How to play" title="How to play">
          <Icon name="info" />
        </button>
        <button className="icon-btn" onClick={onSettings} aria-label="Settings" title="Settings">
          <Icon name="gear" />
        </button>
      </div>
    </header>
  );
}

function InspectPanel({ onKey }: { onKey: () => void }) {
  const mode = useGame((s) => s.mode);
  if (mode !== 'inspect') return null;
  return <InspectCard onKey={onKey} />;
}

function CastStrip({ tutorial }: { tutorial: boolean }) {
  const p = useGame((s) => s.puzzle)!;
  const placements = useGame((s) => s.placements);
  const selected = useGame((s) => s.selected);
  const wrong = useGame((s) => s.wrong);
  const scroller = useRef<HTMLDivElement>(null);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  const [edges, setEdges] = useState({ left: false, right: false });
  const pointTo = tutorial ? tutorialTarget(p, placements) : -1;

  const measure = () => {
    const el = scroller.current;
    if (!el) return;
    setEdges({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };
  useLayoutEffect(() => {
    measure();
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [p.fingerprint]);
  // bring the selected (or tutorial) portrait fully into view
  useEffect(() => {
    const k = selected ?? (pointTo >= 0 ? pointTo : null);
    if (k !== null) revealIn(scroller.current, chips.current[k], 'x');
  }, [selected, pointTo]);
  const page = (dir: number) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };
  const focusChip = (k: number) => {
    const n = p.people.length;
    const i = (k + n) % n;
    chips.current[i]?.focus({ preventScroll: true });
    revealIn(scroller.current, chips.current[i], 'x', false);
  };
  return (
    <div className="cast-wrap">
      {edges.left && (
        <button className="cast-nav prev" onClick={() => page(-1)} aria-label="Earlier portraits" tabIndex={-1}>
          <Icon name="chevL" size={20} />
        </button>
      )}
      <div
        className="cast-strip"
        ref={scroller}
        onScroll={measure}
        role="listbox"
        aria-orientation="horizontal"
        aria-label="People. Tap a portrait to select someone, then tap a square on the map to place them. Arrow keys move between portraits; Enter selects. Dragging onto the map also works."
      >
        {p.people.map((pr, k) => {
          const placed = placements[k] >= 0;
          const sel = selected === k;
          return (
            <button
              key={k}
              ref={(el) => {
                chips.current[k] = el;
              }}
              role="option"
              aria-selected={sel}
              tabIndex={sel || (selected === null && k === 0) ? 0 : -1}
              className={'cast-chip' + (sel ? ' sel' : '') + (placed ? ' placed' : ' unplaced') + (pr.victim ? ' victim' : '') + (wrong.includes(k) ? ' bad' : '') + (pointTo === k && !sel ? ' pointed' : '')}
              style={{ ['--pc' as string]: pr.victim ? '#5a0f14' : personColor(p, k) }}
              aria-label={`${pr.name}${pr.victim ? ' (victim)' : ''}${ownRoomText(p, k) ? `, own room ${ownRoomText(p, k)}` : ''}${sel ? ', selected' : ''}${placed ? ', placed' : ', not placed'}`}
              title={`${pr.name}, ${pr.victim ? 'the victim' : pr.role}`}
              onPointerDown={(e) => {
                if (e.button !== 0 && e.pointerType === 'mouse') return;
                audio.unlock();
                trackDrag(k, e, false, () => {
                  useGame.getState().select(sel ? null : k);
                  audio.play('pick');
                });
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  useGame.getState().select(sel ? null : k);
                } else if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  focusChip(k + 1);
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  focusChip(k - 1);
                } else if (e.key === 'Home') {
                  e.preventDefault();
                  focusChip(0);
                } else if (e.key === 'End') {
                  e.preventDefault();
                  focusChip(p.people.length - 1);
                }
              }}
            >
              {pointTo === k && !sel && <span className="chip-pointer" aria-hidden>▼</span>}
              <span className="chip-face">
                <Portrait look={pr.look} victim={pr.victim} className="portrait" small />
              </span>
              <span className="chip-initial">{pr.initial}</span>
              {placed && (
                <span className="chip-check" title="Placed">
                  <Icon name="check" size={12} />
                </span>
              )}
              <span className="chip-name">{pr.name.split(' ')[0]}</span>
              <span className="chip-state" aria-hidden>{sel ? 'in hand' : placed ? 'placed' : ''}</span>
            </button>
          );
        })}
        <span className="cast-end" aria-hidden />
      </div>
      {edges.right && (
        <button className="cast-nav next" onClick={() => page(1)} aria-label="More portraits" tabIndex={-1}>
          <Icon name="chevR" size={20} />
        </button>
      )}
    </div>
  );
}

function Toolbar({ onAccuse, expanded, evidenceOpen, onToggleEvidence }: { onAccuse: () => void; expanded: boolean; evidenceOpen: boolean; onToggleEvidence: () => void }) {
  const mode = useGame((s) => s.mode);
  const past = useGame((s) => s.past.length);
  const future = useGame((s) => s.future.length);
  const selected = useGame((s) => s.selected);
  const placements = useGame((s) => s.placements);
  const st = useGame.getState();
  const modes = [
    { id: 'place' as const, icon: 'place', label: 'Place' },
    { id: 'cross' as const, icon: 'cross', label: 'Cross' },
    { id: 'note' as const, icon: 'pencil', label: 'Note' },
    { id: 'inspect' as const, icon: 'inspect', label: 'Inspect' },
  ];
  return (
    <div className="toolbar" role="toolbar" aria-label="Investigation tools">
      <div className="seg" role="radiogroup" aria-label="Tap mode">
        {modes.map((m) => (
          <button
            key={m.id}
            role="radio"
            aria-checked={mode === m.id}
            className={'seg-btn' + (mode === m.id ? ' on' : '')}
            onClick={() => {
              st.setMode(m.id);
              audio.play('click');
            }}
            title={`${m.label} mode (${m.id[0].toUpperCase()})`}
          >
            <Icon name={m.icon} size={20} />
            <span>{m.label}</span>
          </button>
        ))}
      </div>
      <div className="tool-group">
        <button
          className="tool"
          onClick={() => {
            st.undo();
            audio.play('undo');
          }}
          disabled={!past}
          aria-label="Undo"
          title="Undo (Ctrl+Z)"
        >
          <Icon name="undo" />
          <span>Undo</span>
        </button>
        <button
          className="tool"
          onClick={() => {
            st.redo();
            audio.play('undo');
          }}
          disabled={!future}
          aria-label="Redo"
          title="Redo (Ctrl+Y)"
        >
          <Icon name="redo" />
          <span>Redo</span>
        </button>
        <button
          className="tool"
          onClick={() => {
            if (selected !== null && placements[selected] >= 0) {
              st.unplace(selected);
              audio.play('undo');
            } else st.showToast('Select a placed character to take them off the board, or drag their token off the map.');
          }}
          disabled={selected === null || placements[selected] < 0}
          aria-label="Remove selected character from the board"
          title="Remove selected from board"
        >
          <Icon name="eraser" />
          <span>Remove</span>
        </button>
        <button
          className="tool hint-tool"
          onClick={() => {
            st.requestHint();
            audio.play('hint');
          }}
          aria-label="Hint"
          title="Logical hint (H)"
        >
          <Icon name="hint" />
          <span>Hint</span>
        </button>
      </div>
      {expanded && (
        <button className={'tool ev-toggle' + (evidenceOpen ? ' on' : '')} onClick={onToggleEvidence} aria-expanded={evidenceOpen} aria-label={evidenceOpen ? 'Hide evidence' : 'Show evidence'} title={evidenceOpen ? 'Hide evidence' : 'Show evidence'}>
          <Icon name="folder" />
          <span>Evidence</span>
        </button>
      )}
      <button
        className="accuse-btn"
        onClick={() => {
          audio.play('click');
          onAccuse();
        }}
        aria-label="Make your accusation"
      >
        <Icon name="gavel" size={22} />
        <span>Accuse</span>
      </button>
    </div>
  );
}

function Toast() {
  const toast = useGame((s) => s.toast);
  const [shown, setShown] = useState<{ text: string; id: number } | null>(null);
  useEffect(() => {
    if (!toast) return;
    setShown(toast);
    const t = setTimeout(() => setShown(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);
  if (!shown) return null;
  return (
    <div className="toast" role="status" key={shown.id}>
      {shown.text}
    </div>
  );
}

function BriefingModal({ onClose, graphic }: { onClose: () => void; graphic: boolean }) {
  const p = useGame((s) => s.puzzle)!;
  const th = getTheme(p.theme);
  const v = p.people[p.victim];
  return (
    <Modal onClose={onClose} label="Case briefing" className="briefing-modal">
      <div className="brief-card">
        <div className="eyebrow">
          {th.name} · {th.era}
        </div>
        <h2>{p.story.title}</h2>
        <div className="brief-victim">
          <Portrait look={v.look} victim className="portrait xl" />
          <div>
            <div className="eyebrow red">The victim</div>
            <div className="vname">{v.name}</div>
            <div className="muted">{v.role}</div>
          </div>
        </div>
        <ReadAloud label="Read the case to me" lines={[{ who: 'narrator', text: p.story.title + '.' }, { who: 'narrator', text: p.story.intro }, { who: 'narrator', text: p.story.discovery }, ...sceneLines(p, graphic).map((text) => ({ who: 'narrator' as const, text }))]} />
        <p>{p.story.intro}</p>
        <p>{p.story.discovery}</p>
        <SceneReport p={p} graphic={graphic} statements="closed" />
        <div className="brief-meta">
          <span>
            <Icon name="place" size={16} /> {p.people.length} people
          </span>
          <span>
            <Icon name="rooms" size={16} /> {p.rooms.length} areas
          </span>
          <span>
            <Icon name="rows" size={16} /> {p.rows}×{p.cols} grid
          </span>
          <span>
            <Icon name="key" size={16} /> {p.code}
          </span>
        </div>
        <button
          className="btn primary wide"
          onClick={() => {
            audio.unlock();
            audio.play('page');
            onClose();
          }}
          autoFocus
        >
          Begin the investigation
        </button>
      </div>
    </Modal>
  );
}

function AccuseModal({ onClose }: { onClose: () => void }) {
  const p = useGame((s) => s.puzzle)!;
  const placements = useGame((s) => s.placements);
  const accusations = useGame((s) => s.accusations);
  const [pick, setPick] = useState<number | null>(null);
  const [fb, setFb] = useState<AccuseFeedback | null>(null);
  const unplaced = placements.filter((c) => c < 0).length;
  useEffect(() => {
    audio.play('accuse');
  }, []);
  return (
    <Modal onClose={onClose} label="Accusation" className="accuse-modal">
      <h2 className="modal-title">
        <Icon name="gavel" /> Make your accusation
      </h2>
      {!fb && (
        <>
          <p className="muted">Who was alone with {p.people[p.victim].name}? Once you've named someone there's no taking it back, and a wrong name goes down as a mistake.</p>
          {unplaced > 0 && (
            <p className="warn">
              <Icon name="info" size={18} /> {unplaced} {unplaced === 1 ? 'person is' : 'people are'} still unplaced on your map. You may accuse now, but you'd be relying on instinct rather than proof.
            </p>
          )}
          <div className="suspect-grid">
            {p.people.map((pr, k) =>
              pr.victim ? null : (
                <button key={k} className={'suspect' + (pick === k ? ' on' : '') + (accusations.includes(k) ? ' cleared' : '')} onClick={() => setPick(k)} disabled={accusations.includes(k)} aria-pressed={pick === k}>
                  <Portrait look={pr.look} className="portrait" />
                  <span className="s-name">{pr.name}</span>
                  <span className="s-role">{accusations.includes(k) ? 'Already cleared' : pr.role}</span>
                </button>
              ),
            )}
          </div>
          <div className="modal-actions">
            <button className="btn ghost" onClick={onClose}>
              Keep investigating
            </button>
            <button
              className="btn danger"
              disabled={pick === null}
              onClick={() => {
                if (pick === null) return;
                const r = useGame.getState().accuse(pick);
                if (r.ok) {
                  audio.play('solve');
                  onClose();
                } else {
                  audio.play('wrong');
                  setFb(r);
                }
              }}
            >
              <Icon name="gavel" size={18} /> Accuse {pick !== null ? p.people[pick].name : ''}
            </button>
          </div>
        </>
      )}
      {fb && (
        <div className="feedback">
          <h3>{fb.title}</h3>
          <ul>
            {fb.lines.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
          <div className="modal-actions">
            <button className="btn primary" onClick={onClose} autoFocus>
              Back to the evidence
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
