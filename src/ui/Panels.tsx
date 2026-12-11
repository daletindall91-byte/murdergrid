import { WINDOW_RULE } from '../engine/clues';
import { useState, type ReactNode } from 'react';
import { THEMES } from '../engine/themes';
import { DIFFICULTIES } from '../engine/types';
import { audio } from '../audio/audio';
import { ACHIEVEMENTS, ASSIST_LABEL, assistanceOf, liveStreak, type Profile, rankOf, RANKS, type Settings } from '../state/progress';
import { storageAvailable } from '../state/storage';
import { fmtTime } from './Game';
import { Icon } from './icons';
import { Modal } from './Modal';

// ------------------------------------------------------------------ settings

function Toggle({ label, desc, on, set }: { label: string; desc?: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <label className="toggle-row">
      <span className="t-text">
        <span className="t-label">{label}</span>
        {desc && <span className="t-desc">{desc}</span>}
      </span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => set(e.target.checked)} />
      <span className="switch" aria-hidden>
        <span className="knob" />
      </span>
    </label>
  );
}

function Slider({ label, value, set }: { label: string; value: number; set: (v: number) => void }) {
  return (
    <label className="slider-row">
      <span className="t-label">{label}</span>
      <input type="range" min={0} max={100} step={5} value={Math.round(value * 100)} onChange={(e) => set(Number(e.target.value) / 100)} aria-label={label} />
      <span className="slider-val">{Math.round(value * 100)}%</span>
    </label>
  );
}

export function SettingsModal({ settings, update, onClose, onResetProgress, inGame }: { settings: Settings; update: (s: Partial<Settings>) => void; onClose: () => void; onResetProgress: () => void; inGame: boolean }) {
  const [confirm, setConfirm] = useState(false);
  const fs = typeof document !== 'undefined' && !!document.fullscreenEnabled;
  return (
    <Modal onClose={onClose} label="Settings" className="settings-modal">
      <h2 className="modal-title">
        <Icon name="gear" /> Settings
      </h2>
      <div className="settings-grid">
        <section>
          <h3>Sound</h3>
          <Toggle label="Mute all sound" on={settings.muted} set={(v) => update({ muted: v })} />
          <Slider label="Effects volume" value={settings.sfx} set={(v) => update({ sfx: v })} />
          <Slider label="Music volume" value={settings.music} set={(v) => update({ music: v })} />
        </section>
        <section>
          <h3>Gameplay</h3>
          <Toggle label="Show timer" on={settings.showTimer} set={(v) => update({ showTimer: v })} />
          <Toggle label="Mistake checking" desc="Flags any placement that contradicts the hidden solution. Each flagged placement counts as a mistake." on={settings.mistakeCheck} set={(v) => update({ mistakeCheck: v })} />
          <Toggle label="Assistance: shade eliminated squares" desc="Automatically shades every row and column already taken by a placed character." on={settings.assist} set={(v) => update({ assist: v })} />
          <Toggle label="Colour rooms by owner" desc="Rooms that belong to someone, like the cook's kitchen, share that person's colour. It says nothing about where anyone was." on={settings.roomColours} set={(v) => update({ roomColours: v })} />
          <Toggle label="Row & column numbers" on={settings.coords} set={(v) => update({ coords: v })} />
          <Toggle label="Graphic content" desc="Gore, blood on the map, swearing and disturbing detail in scenes, statements and confessions. Turn off for milder wording. The stories stay adult either way." on={settings.gruesome} set={(v) => update({ gruesome: v })} />
        </section>
        <section>
          <h3>Accessibility</h3>
          <Toggle label="Dyslexia-friendly font" desc="Uses OpenDyslexic for all reading text." on={settings.dyslexic} set={(v) => update({ dyslexic: v })} />
          <Toggle label="Larger text" on={settings.largeText} set={(v) => update({ largeText: v })} />
          <Toggle label="High contrast" desc="Stronger grid lines, outlines and text contrast." on={settings.highContrast} set={(v) => update({ highContrast: v })} />
          <Toggle label="Reduce motion" on={settings.reduceMotion} set={(v) => update({ reduceMotion: v })} />
          <p className="muted small">Characters are always identified by initials and portraits as well as colour, and every area is named on the map.</p>
        </section>
        <section>
          <h3>Display</h3>
          {fs ? (
            <button
              className="btn ghost"
              onClick={() => {
                try {
                  if (document.fullscreenElement) void document.exitFullscreen();
                  else void document.documentElement.requestFullscreen();
                } catch {
                  /* ignore */
                }
              }}
            >
              <Icon name="fullscreen" size={18} /> Toggle full screen
            </button>
          ) : (
            <p className="muted small">Full screen isn't available in this browser view. On phones, use "Add to Home Screen" for a full-screen app.</p>
          )}
          <h3 className="mt">Data</h3>
          {!storageAvailable() && <p className="warn small">Your browser is blocking local storage, so progress lasts only until this page is closed.</p>}
          {!confirm ? (
            <button className="btn ghost danger-text" onClick={() => setConfirm(true)} disabled={inGame}>
              <Icon name="trash" size={18} /> Reset all progress
            </button>
          ) : (
            <div className="confirm-box">
              <p>Erase rank, history, statistics and achievements? This can't be undone.</p>
              <button className="btn ghost" onClick={() => setConfirm(false)}>
                Cancel
              </button>
              <button
                className="btn danger"
                onClick={() => {
                  onResetProgress();
                  setConfirm(false);
                }}
              >
                Erase everything
              </button>
            </div>
          )}
          {inGame && <p className="muted small">Progress can be reset from the main menu.</p>}
        </section>
      </div>
    </Modal>
  );
}

// ------------------------------------------------------------------ rules

function Mini({ children, size = 4 }: { children: ReactNode; size?: number }) {
  const s = size * 30;
  return (
    <svg className="mini-diagram" viewBox={`-4 -4 ${s + 8} ${s + 8}`} width={s * 0.9} height={s * 0.9} aria-hidden>
      <rect x={0} y={0} width={s} height={s} fill="#e9dcc0" stroke="#3a2a1c" strokeWidth={3} />
      {Array.from({ length: size - 1 }, (_, i) => (
        <path key={i} d={`M${(i + 1) * 30} 0V${s}M0 ${(i + 1) * 30}H${s}`} stroke="#3a2a1c" strokeOpacity={0.25} />
      ))}
      {children}
    </svg>
  );
}
const dot = (r: number, c: number, label: string, fill = '#2e86c1') => (
  <g key={`${r}-${c}-${label}`}>
    <circle cx={c * 30 + 15} cy={r * 30 + 15} r={11} fill={fill} stroke="#1d130b" strokeWidth={2} />
    <text x={c * 30 + 15} y={r * 30 + 20} textAnchor="middle" fontSize={13} fontWeight={800} fill="#fff" fontFamily="sans-serif">
      {label}
    </text>
  </g>
);
const ok = (r: number, c: number) => <rect key={`ok${r}${c}`} x={c * 30 + 3} y={r * 30 + 3} width={24} height={24} rx={4} fill="#3c9a5f" opacity={0.55} />;
const no = (r: number, c: number) => <path key={`no${r}${c}`} d={`M${c * 30 + 8} ${r * 30 + 8}l14 14m0 -14l-14 14`} stroke="#8a1c1c" strokeWidth={3.5} strokeLinecap="round" />;

export function RulesModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal onClose={onClose} label="How to play" wide className="rules-modal">
      <h2 className="modal-title">
        <Icon name="info" /> How to play
      </h2>
      <div className="rules">
        <section>
          <h3>The goal</h3>
          <p>A murder has been committed. Using the evidence, work out exactly where every person was standing when it happened. Then name the murderer.</p>
          <p>
            <strong>Every evidence card is a verified fact.</strong> Suspects may lie about their alibis in the story, but nothing written on a card is false or misleading. Every clue is true, and together they lead to exactly one answer.
          </p>
          <p className="callout">
            <strong>The victim shared their room with exactly one other person. That person is the murderer.</strong>
          </p>
        </section>
        <section>
          <h3>The map</h3>
          <ul>
            <li>The map is a grid of squares divided by thick walls into <strong>rooms</strong> (some are decks, gardens or streets; clues call them areas). Every room is named.</li>
            <li>Each person occupies <strong>exactly one square</strong>, and a square holds at most one person.</li>
            <li>
              <strong>No two people share a row or a column.</strong> On larger maps some rows or columns may stay empty.
            </li>
            <li>
              <strong>Solid furniture</strong> (tables, shelves, stoves, crates, statues…) blocks its squares. <strong>Seats and beds</strong> (chairs, sofas, beds, horses, benches, rugs…) can be occupied.
            </li>
          </ul>
        </section>
        <section className="defs">
          <h3>What the clues mean</h3>
          <div className="def">
            <Mini>
              {dot(1, 1, 'A')}
              {ok(0, 1)}
              {ok(2, 1)}
              {ok(1, 0)}
              {ok(1, 2)}
              {no(0, 0)}
              {no(2, 2)}
            </Mini>
            <div>
              <h4>Beside</h4>
              <p>
                Directly next to: the square above, below, left or right, <strong>with no wall between the two squares</strong>. <strong>Diagonals don't count.</strong> "Beside a table" means one of those four squares, in the same room, holds part of a table.
              </p>
              <p>{WINDOW_RULE}</p>
              <p className="muted small">Cases made before 12 December 2026 (codes without "-2" on the end) keep the original rule, where furniture on the other side of a wall also counted. The case file always shows which rule a case uses.</p>
            </div>
          </div>
          <div className="def">
            <Mini>
              {dot(2, 1, 'B', '#c0392b')}
              {ok(0, 0)}
              {ok(0, 3)}
              {ok(1, 2)}
              {no(2, 3)}
              {no(3, 0)}
            </Mini>
            <div>
              <h4>North, south, east, west of</h4>
              <p>North is up the map. "A was north of B" means A's row is <strong>anywhere above</strong> B's row, in any column. "Directly" is never implied. "Exactly 2 rows north" means precisely two rows up, in any column.</p>
            </div>
          </div>
          <div className="def">
            <Mini>
              {dot(1, 1, 'C', '#28b463')}
              {ok(0, 0)}
              {ok(0, 2)}
              {ok(2, 0)}
              {ok(2, 2)}
              {no(1, 2)}
            </Mini>
            <div>
              <h4>Diagonally next to</h4>
              <p>One of the four squares touching only at a corner.</p>
            </div>
          </div>
          <div className="def">
            <Mini>
              <path d="M0 60H60V120" stroke="#3a2a1c" strokeWidth={5} fill="none" />
              <rect x={0} y={60} width={60} height={60} fill="#3a2a1c" opacity={0.18} />
              {ok(0, 0)}
              {ok(0, 3)}
              {ok(1, 0)}
              {ok(3, 2)}
              {ok(3, 3)}
              {no(0, 1)}
              {no(1, 1)}
              {no(2, 2)}
            </Mini>
            <div>
              <h4>Corner of an area</h4>
              <p>A square with a wall on two sides that meet (one horizontal, one vertical) of its own area. The map's outer edge counts as a wall. Odd-shaped areas can have more than four corners.</p>
            </div>
          </div>
          <div className="def text-only">
            <h4>Other terms</h4>
            <ul>
              <li>
                <strong>Alone in their area</strong>: nobody else was anywhere in the same area.
              </li>
              <li>
                <strong>Same area as / not in the same area as</strong>: compares the two people's areas.
              </li>
              <li>
                <strong>Sitting in / riding / lying on</strong> an object: the person's square is part of that object. <strong>The only person</strong> on that kind of object means nobody else occupied one.
              </li>
              <li>
                <strong>In an empty square</strong>: a square with no furniture at all.
              </li>
              <li>
                <strong>On the edge of the map</strong> (or "at the ship's rail", etc.): in the outermost row or column.
              </li>
              <li>
                <strong>Chief Inspector's notes</strong> count how many people were in an area.
              </li>
            </ul>
          </div>
        </section>
        <section>
          <h3>Controls</h3>
          <ul>
            <li>
              <strong>Place:</strong> tap a portrait, then a square, or drag the portrait onto the map. Tap someone on the map to take them off again (or drag them off). Placing someone doesn't pick the next person for you.
            </li>
            <li>
              <strong>Cross out:</strong> use Cross mode, long-press a square, or right-click it.
            </li>
            <li>
              <strong>Notes:</strong> in Note mode, pencil the selected person's initial into squares as candidates.
            </li>
            <li>
              <strong>Highlight:</strong> tap a row or column number, or an area in the Areas tab.
            </li>
            <li>
              <strong>Zoom:</strong> pinch, scroll the mouse wheel, or use the + / − buttons. Drag to pan when zoomed.
            </li>
            <li>
              <strong>Keyboard:</strong> 1–9 select people · arrows move · Enter places · X crosses · P / C / N switch mode · H hint · Ctrl+Z / Ctrl+Y undo & redo.
            </li>
            <li>
              <strong>Hints</strong> come in three steps: a nudge towards the right clue, the full deduction, then the placement itself. They're worked out from your current board by the solving engine.
            </li>
          </ul>
        </section>
        <section>
          <h3>Fair play</h3>
          <p>Every case is built from scratch when you ask for it, then checked by a separate solver to make sure there's one answer and you can reach it without guessing. If you ever find one that needs a guess, that's a bug and I'd like to hear about it.</p>
        </section>
      </div>
    </Modal>
  );
}

// ------------------------------------------------------------------ casebook

export function CasebookModal({ profile, onClose, onReplay }: { profile: Profile; onClose: () => void; onReplay: (code: string) => void }) {
  const [tab, setTab] = useState<'stats' | 'history' | 'awards'>('stats');
  const rank = rankOf(profile.xp);
  const total = DIFFICULTIES.reduce((a, d) => a + profile.stats[d].solved, 0);
  return (
    <Modal onClose={onClose} label="Casebook" wide className="casebook-modal">
      <h2 className="modal-title">
        <Icon name="book" /> Casebook
      </h2>
      <RankCard profile={profile} />
      <div className="tabs" role="tablist">
        {(
          [
            ['stats', 'Statistics', 'chart'],
            ['history', 'History', 'folder'],
            ['awards', 'Achievements', 'star'],
          ] as const
        ).map(([id, label, icon]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={'tab' + (tab === id ? ' on' : '')} onClick={() => setTab(id)}>
            <Icon name={icon} size={18} /> <span>{label}</span>
          </button>
        ))}
      </div>
      {tab === 'stats' && (
        <div className="stats">
          <div className="stat-tiles">
            <Tile label="Cases solved" value={String(total)} />
            <Tile label="Current streak" value={`${liveStreak(profile.streak)} day${liveStreak(profile.streak) === 1 ? '' : 's'}`} />
            <Tile label="Best streak" value={`${profile.streak.best} day${profile.streak.best === 1 ? '' : 's'}`} />
            <Tile label="Daily cases" value={String(Object.keys(profile.daily).length)} />
            <Tile label="Settings visited" value={`${Object.keys(profile.themes).length} / ${THEMES.length}`} />
            <Tile label="Rank" value={rank.name} />
          </div>
          <table className="diff-table">
            <thead>
              <tr>
                <th>Difficulty</th>
                <th>Solved</th>
                <th>Best time</th>
                <th>Average</th>
                <th>Unaided</th>
              </tr>
            </thead>
            <tbody>
              {DIFFICULTIES.map((d) => {
                const s = profile.stats[d];
                return (
                  <tr key={d}>
                    <td className="cap">{d}</td>
                    <td>{s.solved}</td>
                    <td>{s.solved ? fmtTime(s.bestMs) : '—'}</td>
                    <td>{s.solved ? fmtTime(s.totalMs / s.solved) : '—'}</td>
                    <td>{s.noHint}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {tab === 'history' && (
        <div className="history">
          {profile.history.length === 0 && <p className="muted">No closed cases yet. Your solved investigations will be filed here.</p>}
          {profile.history.map((h, i) => {
            const th = THEMES.find((t) => t.id === h.theme);
            return (
              <div key={i} className="hist-row">
                <div className="hist-main">
                  <div className="hist-title">{h.title}</div>
                  <div className="muted small">
                    {th?.short} · <span className="cap">{h.difficulty}</span> · {new Date(h.date).toLocaleDateString()} {h.daily ? '· Daily' : ''}
                  </div>
                  <div className="small">
                    {h.murderer} killed {h.victim}
                  </div>
                  <div className={'assist-tag assist-' + assistanceOf(h)}>{ASSIST_LABEL[assistanceOf(h)]}</div>
                </div>
                <div className="hist-stats small">
                  <span>
                    <Icon name="clock" size={14} /> {fmtTime(h.ms)}
                  </span>
                  <span>
                    <Icon name="hint" size={14} /> {h.hints}
                  </span>
                  <span>+{h.xp} XP</span>
                </div>
                <button className="btn ghost sm" onClick={() => onReplay(h.code)} title="Play this case again">
                  <Icon name="restart" size={16} /> {h.code}
                </button>
              </div>
            );
          })}
        </div>
      )}
      {tab === 'awards' && (
        <div className="awards">
          {ACHIEVEMENTS.map((a) => {
            const got = profile.achievements[a.id];
            return (
              <div key={a.id} className={'award' + (got ? ' got' : '')}>
                <span className="award-icon">
                  <Icon name={a.icon} size={26} />
                </span>
                <div>
                  <div className="award-name">{a.name}</div>
                  <div className="small muted">{a.desc}</div>
                  {got && <div className="small gold">Unlocked {new Date(got).toLocaleDateString()}</div>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="tile">
      <div className="tile-v">{value}</div>
      <div className="tile-l">{label}</div>
    </div>
  );
}

export function RankCard({ profile, compact }: { profile: Profile; compact?: boolean }) {
  const r = rankOf(profile.xp);
  return (
    <div className={'rank-card' + (compact ? ' compact' : '')}>
      <RankBadge index={r.index} />
      <div className="rank-info">
        <div className="rank-name">{r.name}</div>
        <div className="xp-bar" aria-label={`${profile.xp} experience points`}>
          <div className="xp-fill" style={{ width: `${Math.round(r.progress * 100)}%` }} />
        </div>
        <div className="small muted">{r.next ? `${profile.xp} XP · ${r.next.xp - profile.xp} to ${r.next.name}` : `${profile.xp} XP · highest rank`}</div>
      </div>
    </div>
  );
}

export function RankBadge({ index, size = 54 }: { index: number; size?: number }) {
  const stars = index;
  return (
    <svg className="rank-badge" width={size} height={size} viewBox="0 0 60 60" aria-label={RANKS[index].name} role="img">
      <path d="M30 3l22 8v17c0 14-9 23-22 29C17 51 8 42 8 28V11z" fill="#2a2119" stroke="var(--gold)" strokeWidth={2.5} />
      <path d="M30 9l16 6v13c0 10-6 17-16 22-10-5-16-12-16-22V15z" fill="none" stroke="var(--gold)" strokeOpacity={0.45} strokeWidth={1.2} />
      <circle cx={30} cy={26} r={8} fill="none" stroke="var(--gold)" strokeWidth={2.4} />
      <path d="M36 32l6 6" stroke="var(--gold)" strokeWidth={3} strokeLinecap="round" />
      {Array.from({ length: stars }, (_, i) => {
        const x = 30 + (i - (stars - 1) / 2) * 8;
        return <path key={i} d={`M${x} 40l1.4 2.9 3.1.4-2.3 2.1.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.1 3.1-.4z`} fill="var(--gold)" />;
      })}
    </svg>
  );
}

// ------------------------------------------------------------------ share / code

export function ShareModal({ code, title, onClose }: { code: string; title: string; onClose: () => void }) {
  let framed = false;
  try {
    framed = window.top !== window.self;
  } catch {
    framed = true;
  }
  const link = framed ? '' : `${location.href.split('#')[0]}#case-${code}`;
  const invite = link ? `Can you solve "${title}"? Case ${code} on MurderGrid: ${link}` : `Can you solve "${title}"? Open MurderGrid, choose "Case code" and enter ${code}.`;
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      audio.play('click');
    } catch {
      setCopied('manual');
    }
  };
  return (
    <Modal onClose={onClose} label="Share this case">
      <h2 className="modal-title">
        <Icon name="share" /> Challenge a friend
      </h2>
      <p>
        Anyone who enters this case code gets exactly the same investigation: <em>{title}</em>.
      </p>
      <div className="code-big" aria-label={`Case code ${code}`}>
        {code}
      </div>
      <div className="modal-actions">
        <button className="btn" onClick={() => copy(code, 'code')}>
          <Icon name="copy" size={18} /> Copy code
        </button>
        <button className="btn primary" onClick={() => copy(invite, 'invitation')}>
          <Icon name="share" size={18} /> Copy invitation
        </button>
      </div>
      {copied && copied !== 'manual' && <p className="gold small center">Copied the {copied} to your clipboard.</p>}
      {copied === 'manual' && (
        <div>
          <p className="small muted">This page won't let me copy for you, so select the text below and copy it manually:</p>
          <input className="code-input" readOnly value={link || invite} onFocus={(e) => e.currentTarget.select()} />
        </div>
      )}
    </Modal>
  );
}

export function CodeModal({ onClose, onOpen, error }: { onClose: () => void; onOpen: (code: string) => void; error: string | null }) {
  const [v, setV] = useState('');
  return (
    <Modal onClose={onClose} label="Open a case by code">
      <h2 className="modal-title">
        <Icon name="key" /> Open a case file
      </h2>
      <p className="muted">Enter a case code from a friend, e.g. M4-1A2B3C.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onOpen(v);
        }}
      >
        <input className="code-input" value={v} onChange={(e) => setV(e.target.value.toUpperCase())} placeholder="X0-XXXXXX" autoFocus aria-label="Case code" autoCapitalize="characters" autoComplete="off" spellCheck={false} />
        {error && <p className="warn small">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary" disabled={v.trim().length < 4}>
            Open case
          </button>
        </div>
      </form>
    </Modal>
  );
}
