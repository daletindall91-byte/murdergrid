import { useEffect, useMemo, useRef, useState } from 'react';
import { audio } from '../audio/audio';
import { KINDS } from '../engine/catalog';
import { besideRule, cardSegs, WINDOW_RULE } from '../engine/clues';
import { computeHint, evidenceCells, modelOf, openSquares } from '../engine/hints';
import type { Atom, Puzzle } from '../engine/types';
import { useGame } from '../state/game';
import { Segs } from './CaseFile';
import { useCoach } from './coachStore';
import { Icon } from './icons';

/** One short sentence explaining the rule behind a kind of clue. */
export function ruleFor(p: Puzzle, a: Atom): string {
  switch (a.t) {
    case 'on':
    case 'onlyOn': {
      const k = KINDS[a.kind];
      return `Seats, beds and rugs can hold a person. "${k.verb} ${k.article} ${k.name}" means the person's own square is part of ${k.article} ${k.name}.`;
    }
    case 'beside':
    case 'notBeside':
      return besideRule(p.rules);
    case 'window':
      return WINDOW_RULE;
    case 'inRoom':
    case 'notInRoom':
      return 'Thick walls divide the map into rooms. "In the ' + p.rooms[a.room].name + '" means any square inside those walls.';
    case 'inTag':
      return 'Some clues name a type of area. Every room of that type counts.';
    case 'corner':
      return "A corner square has its own room's walls on two touching sides.";
    case 'edge':
      return 'This means a square on the outer edge of the whole map.';
    case 'alone':
      return 'Alone means nobody else was anywhere in the same room.';
    case 'standing':
      return 'An empty square has no furniture in it at all.';
    case 'dir':
      return 'North means any row higher up the map, in any column. South, east and west work the same way.';
    case 'rowGap':
      return '"Exactly 2 rows north" means precisely two rows up, in any column.';
    case 'sameRoom':
    case 'diffRoom':
      return 'These clues compare which rooms two people were in.';
    case 'diag':
      return 'Diagonally next to means touching only at a corner.';
    default:
      return 'Every evidence card is a verified fact.';
  }
}

type Lesson = 'welcome' | 'facts' | 'play';

/**
 * Interactive guided tutorial. It lives outside the board, can be collapsed
 * at any time without losing its place, teaches the idea before showing an
 * answer, and only reveals a square when the player asks.
 */
export function Tutorial({ onAccuse }: { onAccuse: () => void }) {
  const p = useGame((s) => s.puzzle)!;
  const placements = useGame((s) => s.placements);
  const selected = useGame((s) => s.selected);
  const notes = useGame((s) => s.notes);
  const mode = useGame((s) => s.mode);
  const coach = useCoach();
  const [lesson, setLesson] = useState<Lesson>(() => (placements.some((c) => c >= 0) ? 'play' : 'welcome'));
  const [open, setOpen] = useState(true);
  const [show, setShow] = useState<{ cands: boolean; why: boolean; answer: boolean }>({ cands: false, why: false, answer: false });
  const [taught, setTaught] = useState<{ rows: boolean; notes: boolean | 'active' }>({ rows: false, notes: false });
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const prev = useRef(placements);

  const m = modelOf(p);
  const hint = useMemo(() => computeHint(p, placements), [p, placements]);
  const target = hint.kind === 'step' ? hint.person : -1;
  const open2 = useMemo(() => (target >= 0 ? openSquares(p, m, placements, target) : null), [p, m, placements, target]);

  // feedback after each placement, using only the evidence and the player's board
  useEffect(() => {
    const before = prev.current;
    prev.current = placements;
    if (lesson !== 'play') return;
    const moved = placements.findIndex((c, i) => c >= 0 && c !== before[i]);
    if (moved < 0) return;
    setShow({ cands: false, why: false, answer: false });
    const name = p.people[moved].name;
    if (placements[moved] === p.solution[moved]) {
      setFeedback({ ok: true, text: `Well reasoned. ${name} fits ${p.people[moved].pronoun === 'they' ? 'their' : p.people[moved].pronoun === 'he' ? 'his' : 'her'} evidence and nothing else could go there.` });
      audio.play('place');
    } else setFeedback(null);
  }, [placements, lesson, p]);

  // timer pauses while a teaching card is up
  useEffect(() => {
    coach.set({ teaching: lesson !== 'play' });
    return () => coach.set({ teaching: false, mark: null, cands: [] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson]);

  // what the tutorial points at on the map (never the answer unless asked)
  const notesLesson = taught.notes === 'active';
  useEffect(() => {
    const st = useGame.getState();
    if (lesson !== 'play') {
      coach.set({ mark: null, cands: [] });
      st.setCoachCells([]);
      return;
    }
    if (hint.kind === 'done') {
      const room = m.room[placements[p.victim]];
      coach.set({ mark: { cells: m.roomCells[room], style: 'area' }, cands: [] });
      st.setCoachCells([]);
      return;
    }
    if (hint.kind === 'mistake') {
      coach.set({ mark: null, cands: [] });
      st.setCoachCells(hint.cells);
      return;
    }
    if (target < 0) return;
    const ev = selected === target ? evidenceCells(p, target) : [];
    const objectish = p.cards[target].atoms.some((a) => 'kind' in a || a.t === 'window');
    coach.set({ mark: ev.length ? { cells: ev, style: objectish ? 'object' : 'area' } : null, cands: (show.cands || notesLesson) && open2 ? open2.cells : [] });
    st.setCoachCells(show.answer ? [hint.cell] : []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson, hint, selected, show, target, open2, notesLesson]);

  // notes lesson: offered once, when a person still has several possible squares
  const noteCount = target >= 0 ? notes.filter((mask) => mask & (1 << target)).length : 0;
  useEffect(() => {
    if (taught.notes === 'active' && open2 && noteCount >= Math.min(2, open2.cells.length)) {
      setTaught((t) => ({ ...t, notes: true }));
      useGame.getState().setMode('place');
      setFeedback({ ok: true, text: 'Pencil notes stay on the map until you rub them out. Back in Place mode now.' });
    }
  }, [noteCount, taught.notes, open2]);

  const collapse = (
    <button className="tut-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="tut-body">
      <Icon name={open ? 'chevD' : 'chevU'} size={18} />
      <span>{open ? 'Hide' : 'Show'}</span>
    </button>
  );

  let title = '';
  let body: React.ReactNode = null;
  let actions: React.ReactNode = null;

  if (lesson === 'welcome') {
    title = 'Welcome, Detective';
    body = <p>Work out where everyone was standing when the murder happened, then name the killer. The timer is paused while you read.</p>;
    actions = (
      <button className="btn" onClick={() => setLesson('facts')}>
        Next
      </button>
    );
  } else if (lesson === 'facts') {
    title = 'The rules in brief';
    body = (
      <ul className="tut-list">
        <li>Each person stands on exactly one square.</li>
        <li>No two people share a row or a column.</li>
        <li>Every evidence card is a verified fact.</li>
        <li>The victim shared their room with exactly one other person. That person is the murderer.</li>
      </ul>
    );
    actions = (
      <button className="btn" onClick={() => setLesson('play')}>
        Start investigating
      </button>
    );
  } else if (hint.kind === 'mistake') {
    title = 'Not quite';
    body = (
      <>
        <p>{hint.stage2}</p>
        <p className="muted small">The squares involved are outlined on the map.</p>
      </>
    );
    actions = (
      <button
        className="btn"
        onClick={() => {
          useGame.getState().undo();
          audio.play('undo');
        }}
      >
        <Icon name="undo" size={18} /> Undo that move
      </button>
    );
  } else if (hint.kind === 'done') {
    const v = p.people[p.victim];
    title = 'Name the murderer';
    body = (
      <>
        <p>Everyone is in place. The victim shared their room with exactly one other person. That person is the murderer.</p>
        <p>{v.name}'s room is outlined. Who else is inside it?</p>
      </>
    );
    actions = (
      <button className="btn primary" onClick={onAccuse}>
        <Icon name="gavel" size={18} /> Make the accusation
      </button>
    );
  } else if (target >= 0) {
    const t = p.people[target];
    const first = placements.every((c) => c < 0);
    const card = p.cards[target];
    if (selected !== target) {
      title = `Next: ${t.name}`;
      body = (
        <>
          {feedback && <p className={'tut-fb ' + (feedback.ok ? 'ok' : 'no')}>{feedback.ok ? '✓ ' : ''}{feedback.text}</p>}
          <p>{first ? `Start by selecting a person. Tap ${t.name}'s portrait (marked with a pointer) in the strip below the map.` : `Tap ${t.name}'s portrait to select ${t.pronoun === 'they' ? 'them' : t.pronoun === 'he' ? 'him' : 'her'}.`}</p>
          {!first && !taught.rows && <p className="muted small">Notice the hatched squares: once someone is placed, nobody else may use their row or column.</p>}
        </>
      );
      actions = (
        <button className="btn ghost sm" onClick={() => useGame.getState().select(target)}>
          Select {t.name} for me
        </button>
      );
    } else if (notesLesson) {
      title = 'Pencil in the possibilities';
      body = (
        <>
          <p>When a person could still be in more than one place, jot their initial into the possible squares.</p>
          <p>
            {mode === 'note' ? `Note mode is on. Tap ${open2 && open2.cells.length > 1 ? 'two of the circled squares' : 'the circled square'} to pencil in ${t.initial}.` : `Choose Note in the tools, then tap ${open2 && open2.cells.length > 1 ? 'two of the circled squares' : 'the circled square'}.`}
          </p>
        </>
      );
      actions = (
        <>
          {mode !== 'note' && (
            <button className="btn" onClick={() => useGame.getState().setMode('note')}>
              <Icon name="pencil" size={18} /> Note mode
            </button>
          )}
          <button
            className="btn ghost sm"
            onClick={() => {
              setTaught((x) => ({ ...x, notes: true }));
              useGame.getState().setMode('place');
            }}
          >
            Skip this lesson
          </button>
        </>
      );
    } else {
      const atom = card.atoms.find((a) => a.t !== 'victim') ?? card.atoms[0];
      title = `Where was ${t.name}?`;
      body = (
        <>
          {feedback && <p className={'tut-fb ' + (feedback.ok ? 'ok' : 'no')}>{feedback.ok ? '✓ ' : ''}{feedback.text}</p>}
          <p className="tut-clue">
            <Icon name="folder" size={16} /> <Segs segs={cardSegs(p, t, card.atoms)} />
          </p>
          <p className="tut-rule">{ruleFor(p, atom)}</p>
          <p>
            {show.answer
              ? `The answer is marked on the map. Tap it to place ${t.name}.`
              : `The squares the clue talks about are outlined. Tap the square where you think ${t.name} was.`}
          </p>
          {show.cands && open2 && <p className="muted small">{open2.label}</p>}
          {show.why && <p className="tut-why">{hint.stage2}</p>}
        </>
      );
      actions = (
        <>
          {!show.cands && (
            <button className="btn ghost sm" onClick={() => setShow((x) => ({ ...x, cands: true }))}>
              Show possible squares
            </button>
          )}
          {show.cands && !show.why && (
            <button className="btn ghost sm" onClick={() => setShow((x) => ({ ...x, why: true }))}>
              Explain the deduction
            </button>
          )}
          {!taught.notes && open2 && !first && (
            <button className="btn ghost sm" onClick={() => setTaught((x) => ({ ...x, notes: 'active' }))}>
              Teach me notes
            </button>
          )}
          {(show.why || show.cands) && !show.answer && (
            <button className="btn ghost sm" onClick={() => setShow((x) => ({ ...x, answer: true }))}>
              Reveal the answer
            </button>
          )}
        </>
      );
    }
  } else {
    title = 'Keep going';
    body = <p>{hint.stage2}</p>;
  }

  // mark the rows lesson as seen once a second person is in play
  useEffect(() => {
    if (placements.filter((c) => c >= 0).length >= 2 && !taught.rows) setTaught((x) => ({ ...x, rows: true }));
  }, [placements, taught.rows]);

  return (
    <section className={'tutorial' + (open ? '' : ' collapsed')} aria-label="Guided tutorial">
      <header className="tut-head">
        <span className="eyebrow">Tutorial</span>
        <strong className="tut-title">{title}</strong>
        {collapse}
      </header>
      {open && (
        <div id="tut-body" className="tut-body">
          {body}
          {actions && <div className="tut-actions">{actions}</div>}
        </div>
      )}
    </section>
  );
}

/** The person the tutorial wants selected next (for the pointer in the portrait strip). */
export function tutorialTarget(p: Puzzle, placements: number[]): number {
  const h = computeHint(p, placements);
  return h.kind === 'step' ? h.person : -1;
}
