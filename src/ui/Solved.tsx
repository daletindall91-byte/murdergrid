import { EndingReport, endingLines } from './Noir';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Portrait } from '../art/portrait';
import { audio } from '../audio/audio';
import { buildConfession } from '../engine/confession';
import { caseExplanation } from '../engine/hints';
import { cellName } from '../engine/model';
import { theme as getTheme } from '../engine/themes';
import type { Puzzle } from '../engine/types';
import { ASSIST_LABEL, rankOf, type SolveResult } from '../state/progress';
import { Board, personColor, roomOutline } from './Board';
import { fmtTime } from './Game';
import { Icon } from './icons';
import { ReadAloud } from './ReadAloud';
import { RankBadge } from './Panels';

interface Props {
  puzzle: Puzzle;
  elapsed: number;
  hints: number;
  mistakes: number;
  result: SolveResult | null;
  reduceMotion: boolean;
  gruesome: boolean;
  /** Recent motives to steer away from (free play). */
  storyAvoid?: string[];
  onNext: () => void;
  onMenu: () => void;
  onShare: () => void;
}

export function Solved({ puzzle: p, elapsed, hints, mistakes, result, reduceMotion, gruesome, storyAvoid = [], onNext, onMenu, onShare }: Props) {
  // -1 the scene of the crime (who shared the victim's room) and an optional replay,
  // 0 eyebrow, 1 portrait, 2 the confession (stays until the player closes it), 3 results
  const [phase, setPhase] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const m = p.people[p.murderer];
  const v = p.people[p.victim];
  const th = getTheme(p.theme);
  const vRoom = p.rooms[p.cells[p.solution[p.victim]].room];
  const confession = useMemo(() => buildConfession(p, gruesome, storyAvoid), [p, gruesome, storyAvoid]);
  const steps = useMemo(() => caseExplanation(p), [p]);

  const started = phase >= 0;
  useEffect(() => {
    if (!started) return;
    if (reduceMotion) {
      setPhase((x) => Math.max(x, 2));
      return;
    }
    const t1 = setTimeout(() => setPhase((x) => Math.max(x, 1)), 900);
    const t2 = setTimeout(() => setPhase((x) => Math.max(x, 2)), 2300);
    return () => [t1, t2].forEach(clearTimeout);
  }, [reduceMotion, started]);

  const goTo = (n: number) => {
    setPhase(n);
    rootRef.current?.scrollTo({ top: 0 });
  };

  const rankAfter = result ? rankOf(result.after) : null;
  const rankBefore = result ? rankOf(result.before) : null;

  return (
    <div className="solved" ref={rootRef}>
      {phase === -1 && <Finale p={p} steps={steps} reduceMotion={reduceMotion} onContinue={() => goTo(0)} />}
      {phase >= 0 && phase < 3 && (
      <section className={'reveal phase-' + phase} aria-live="polite">
        <div className="reveal-eyebrow">{phase >= 1 ? 'The murderer was…' : 'Case closed'}</div>
        <div className="reveal-card" style={{ ['--pc' as string]: personColor(p, p.murderer) }}>
          <div className="spot" />
          <div className="reveal-portrait">
            <Portrait look={m.look} className="portrait" />
          </div>
          <div className="reveal-name">{m.name}</div>
          <div className="reveal-role">{m.role}</div>
        </div>
        {phase >= 2 && (
          <article className="confession">
            <div className="evidence-tags">
              <div className="ev-tag">
                <span className="ev-k">Victim</span>
                <span className="ev-v">{v.name}, {v.role.toLowerCase()}</span>
              </div>
              <div className="ev-tag">
                <span className="ev-k">Weapon</span>
                <span className="ev-v">{confession.weapon}</span>
              </div>
              <div className="ev-tag">
                <span className="ev-k">Scene</span>
                <span className="ev-v">The {vRoom.name}</span>
              </div>
              <div className="ev-tag">
                <span className="ev-k">Motive</span>
                <span className="ev-v">{confession.motive}</span>
              </div>
            </div>
            <h3>{m.name}'s confession</h3>
            <ReadAloud
              label="Read the confession to me"
              lines={[
                { who: 'narrator', text: `The murderer was ${m.name}, the ${m.role.toLowerCase()}. ${v.name} died in the ${vRoom.name}. The weapon: ${confession.weapon.toLowerCase().startsWith('colt') ? confession.weapon : confession.weapon.charAt(0).toLowerCase() + confession.weapon.slice(1)}.` },
                ...confession.paragraphs.map((text) => ({ who: 'narrator' as const, text })),
                { who: 'narrator', text: `${m.name} had one last thing to say.` },
                { who: 'character', pronoun: m.look.feminine ? 'she' : 'he', text: confession.quote },
                ...endingLines(p, gruesome).map((text) => ({ who: 'narrator' as const, text })),
              ]}
            />
            {confession.paragraphs.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
            <blockquote>
              “{confession.quote}”
              <cite>{m.name}, under arrest</cite>
            </blockquote>
            <EndingReport p={p} graphic={gruesome} />
            <button
              className="btn primary wide"
              onClick={() => {
                audio.play('click');
                goTo(3);
              }}
              autoFocus
            >
              <Icon name="check" size={20} /> Close the case file
            </button>
          </article>
        )}
        {phase < 2 && (
          <button className="btn ghost sm skip" onClick={() => setPhase(2)}>
            Skip
          </button>
        )}
      </section>
      )}

      {phase >= 3 && (
        <div className="solved-body">
          <div className="solved-stats">
            {result && (
              <div className={'assist-badge assist-' + result.assist}>
                <Icon name={result.assist === 'unassisted' ? 'star' : result.assist === 'tutorial' ? 'badge' : 'hint'} size={18} />
                <span>{ASSIST_LABEL[result.assist]}</span>
              </div>
            )}
            <div className="stat-tiles">
              <div className="tile">
                <div className="tile-v">{fmtTime(elapsed)}</div>
                <div className="tile-l">Time</div>
              </div>
              <div className="tile">
                <div className="tile-v">{hints}</div>
                <div className="tile-l">Hints</div>
              </div>
              <div className="tile">
                <div className="tile-v">{mistakes}</div>
                <div className="tile-l">Mistakes</div>
              </div>
              <div className="tile">
                <div className="tile-v cap">{p.difficulty}</div>
                <div className="tile-l">{th.short}</div>
              </div>
            </div>
            {result && (
              <div className="xp-panel">
                <div className="xp-total">+{result.xp.total} XP</div>
                <ul className="xp-parts">
                  {result.xp.parts.map((x, i) => (
                    <li key={i}>
                      <span>{x.label}</span>
                      <span className={x.value < 0 ? 'neg' : 'pos'}>
                        {x.value > 0 ? '+' : ''}
                        {x.value}
                      </span>
                    </li>
                  ))}
                </ul>
                {rankAfter && (
                  <div className="rank-line">
                    <RankBadge index={rankAfter.index} size={46} />
                    <div className="rank-info">
                      <div className="rank-name">{result.rankUp ? `Promoted to ${result.rankUp}!` : rankAfter.name}</div>
                      <div className="xp-bar">
                        <div className="xp-fill anim" style={{ width: `${Math.round(rankAfter.progress * 100)}%`, ['--from' as string]: `${rankBefore && rankBefore.index === rankAfter.index ? Math.round(rankBefore.progress * 100) : 0}%` }} />
                      </div>
                      <div className="small muted">{rankAfter.next ? `${result.after} XP · ${rankAfter.next.xp - result.after} to ${rankAfter.next.name}` : `${result.after} XP`}</div>
                    </div>
                  </div>
                )}
                {result.unlocked.length > 0 && (
                  <div className="unlocked">
                    {result.unlocked.map((a) => (
                      <div key={a.id} className="award got">
                        <span className="award-icon">
                          <Icon name={a.icon} size={22} />
                        </span>
                        <div>
                          <div className="award-name">Achievement: {a.name}</div>
                          <div className="small muted">{a.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="solved-actions">
              <button
                className="btn primary wide"
                onClick={() => {
                  audio.play('click');
                  onNext();
                }}
                autoFocus
              >
                <Icon name="dice" size={20} /> New case
              </button>
              <button className="btn ghost" onClick={onShare}>
                <Icon name="share" size={18} /> Share
              </button>
              <button className="btn ghost" onClick={() => goTo(2)}>
                <Icon name="book" size={18} /> Confession
              </button>
              <button className="btn ghost" onClick={onMenu}>
                <Icon name="menu" size={18} /> Menu
              </button>
            </div>
          </div>

          <div className="solved-scene">
            <h3>The crime scene</h3>
            <div className="scene-board">
              <SceneBoard p={p} />
            </div>
          </div>

          <div className="solved-expl">
            <h3>How the evidence fits together</h3>
            <ol className="expl-list">
              {steps.map((s, i) => (
                <li key={i} className={s.person === p.murderer && i === steps.length - 1 ? 'final' : ''}>
                  {s.person !== null && (
                    <span className="mini-initial" style={{ background: p.people[s.person].victim ? '#5a0f14' : personColor(p, s.person) }} title={p.people[s.person].name}>
                      {p.people[s.person].initial}
                    </span>
                  )}
                  <span>
                    {s.text}
                    {s.cell !== null && i !== steps.length - 1 && <span className="muted small"> ({cellName(p.cols, s.cell)})</span>}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}

function SceneBoard({ p }: { p: Puzzle }) {
  const vRoom = p.cells[p.solution[p.victim]].room;
  const state = useMemo(() => ({ placements: p.solution.slice(), crosses: p.cells.map(() => 0), notes: p.cells.map(() => 0) }), [p]);
  return (
    <div className="scene-wrap">
      <Board puzzle={p} state={state} selected={p.murderer} cursor={null} hlRow={null} hlCol={null} hlRoom={null} hintCells={[]} wrongPeople={new Set()} assist={false} showCoords={false} highContrast={false} cellPx={85} dragging={null} />
      <svg className="scene-overlay" viewBox={`${-54} ${-54} ${p.cols * 100 + 108} ${p.rows * 100 + 108}`} aria-hidden>
        <path d={roomOutline(p, vRoom)} stroke="#ffd36b" strokeWidth={10} strokeLinecap="round" fill="none" className="glow" />
      </svg>
    </div>
  );
}

type ExplStep = { text: string; person: number | null; cell: number | null; level: number };

/**
 * Before the confession: the victim's room, the two people in it and why the
 * other one must be the killer, with an optional step-by-step replay.
 */
function Finale({ p, steps, reduceMotion, onContinue }: { p: Puzzle; steps: ExplStep[]; reduceMotion: boolean; onContinue: () => void }) {
  const [replay, setReplay] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const v = p.people[p.victim];
  const m = p.people[p.murderer];
  const roomId = p.cells[p.solution[p.victim]].room;
  const room = p.rooms[roomId];
  const occupants = p.solution.map((c, i) => (p.cells[c].room === roomId ? i : -1)).filter((i) => i >= 0);
  const placeSteps = steps.filter((s) => s.person !== null && s.cell !== null);
  const last = steps.length - 1;

  useEffect(() => {
    if (!playing || replay === null || reduceMotion) return;
    if (replay >= last) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setReplay((r) => (r === null ? 0 : r + 1)), 2400);
    return () => clearTimeout(t);
  }, [playing, replay, last, reduceMotion]);

  const shown = replay === null ? last : replay;
  const placements = p.people.map(() => -1);
  if (replay === null) p.solution.forEach((c, i) => (placements[i] = c));
  else steps.slice(0, shown + 1).forEach((s) => s.person !== null && s.cell !== null && (placements[s.person] = s.cell));
  const cur = steps[shown];
  const state = { placements, crosses: p.cells.map(() => 0), notes: p.cells.map(() => 0) };
  const finalView = replay === null || shown === last;
  return (
    <section className="finale" aria-label="How the case was solved">
      <div className="eyebrow">Case closed</div>
      <h2>{finalView ? `The ${room.name}` : `Step ${shown + 1} of ${steps.length}`}</h2>
      <div className="finale-board" style={{ ['--fa' as string]: String((p.cols * 100 + 108) / (p.rows * 100 + 108)) }}>
        <Board
          puzzle={p}
          state={state}
          selected={finalView ? p.murderer : null}
          cursor={null}
          hlRow={null}
          hlCol={null}
          hlRoom={null}
          hintCells={!finalView && cur?.cell !== null && cur?.cell !== undefined ? [cur.cell] : []}
          wrongPeople={new Set()}
          assist={false}
          showCoords={false}
          highContrast={false}
          cellPx={60}
          dragging={null}
          mark={finalView ? { cells: room.cells, style: 'area' } : null}
        />
      </div>
      {finalView ? (
        <div className="finale-text">
          <div className="occupants">
            {occupants.map((i) => (
              <div key={i} className={'occupant' + (i === p.victim ? ' victim' : ' killer')}>
                <span className="occ-face" style={{ ['--pc' as string]: i === p.victim ? '#5a0f14' : personColor(p, i) }}>
                  <Portrait look={p.people[i].look} victim={i === p.victim} className="portrait" small />
                </span>
                <span>
                  <strong>{p.people[i].name}</strong>
                  <span className="muted small">{i === p.victim ? 'the victim' : p.people[i].role}</span>
                </span>
              </div>
            ))}
          </div>
          <p>
            {v.name} was in the <strong>{room.name}</strong>. Only one other person was there: <strong>{m.name}</strong>.
          </p>
          <p>The victim shared their room with exactly one other person. That person is the murderer, so it has to be {m.name}.</p>
        </div>
      ) : (
        <div className="finale-text">
          <p className="replay-step">
            {cur?.person !== null && cur?.person !== undefined && (
              <span className="mini-initial" style={{ background: p.people[cur.person].victim ? '#5a0f14' : personColor(p, cur.person) }}>
                {p.people[cur.person].initial}
              </span>
            )}{' '}
            {cur?.text}
          </p>
          <p className="muted small">
            {placeSteps.filter((s) => steps.indexOf(s) <= shown).length} of {p.people.length} people placed
          </p>
        </div>
      )}
      <div className="finale-actions">
        {replay === null ? (
          <button
            className="btn ghost"
            onClick={() => {
              setReplay(0);
              setPlaying(!reduceMotion);
            }}
          >
            <Icon name="replay" size={18} /> Replay the solution step by step
          </button>
        ) : (
          <div className="replay-ctl" role="group" aria-label="Replay controls">
            <button className="btn ghost sm" onClick={() => { setPlaying(false); setReplay(Math.max(0, shown - 1)); }} disabled={shown === 0} aria-label="Previous step">
              <Icon name="chevL" size={18} /> Back
            </button>
            {!reduceMotion && (
              <button className="btn ghost sm" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause replay' : 'Play replay'}>
                {playing ? 'Pause' : 'Play'}
              </button>
            )}
            <button className="btn ghost sm" onClick={() => { setPlaying(false); setReplay(Math.min(last, shown + 1)); }} disabled={shown >= last} aria-label="Next step">
              Next <Icon name="chevR" size={18} />
            </button>
            <button className="btn ghost sm" onClick={() => { setPlaying(false); setReplay(null); }}>
              Skip to the end
            </button>
          </div>
        )}
        <button className="btn primary wide" onClick={onContinue} autoFocus>
          Reveal the murderer
        </button>
      </div>
    </section>
  );
}
