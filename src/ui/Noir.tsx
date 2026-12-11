import { useMemo } from 'react';
import { buildEnding, buildScene } from '../engine/noir';
import type { Puzzle } from '../engine/types';
import { Portrait } from '../art/portrait';

/** The crime scene, forensic notes and (optionally) everyone's statements. Shown before the case is solved. */
export function SceneReport({ p, graphic, statements = 'open' }: { p: Puzzle; graphic: boolean; statements?: 'open' | 'closed' | 'none' }) {
  const s = useMemo(() => buildScene(p, graphic), [p, graphic]);
  return (
    <div className="noir">
      <h4 className="noir-h">The scene</h4>
      <p>{s.scene}</p>
      <p className="noir-msg">
        Left at the scene, {s.messageHow}: <strong className="scrawl">{s.message}</strong>
      </p>
      <p className="noir-small">Also found: {s.belongings.join('; ')}.</p>
      <details className="noir-details" open>
        <summary>Forensic notes</summary>
        <ul>
          {s.forensics.map((f, i) => (
            <li key={i}>{f}</li>
          ))}
        </ul>
      </details>
      {statements !== 'none' && (
        <details className="noir-details" open={statements === 'open'}>
          <summary>Statements (unverified)</summary>
          <p className="noir-small muted">What people said when questioned. Anyone may be lying. Only the evidence cards are verified facts.</p>
          <ul className="statements">
            {s.statements.map((st) => {
              const pr = p.people[st.person];
              return (
                <li key={st.person}>
                  <Portrait look={pr.look} className="portrait sm" />
                  <div>
                    <div className="st-head">
                      <strong>{pr.name}</strong> <span className="st-mood">{st.mood}</span>
                    </div>
                    <q>{st.text}</q>
                  </div>
                </li>
              );
            })}
          </ul>
        </details>
      )}
      <p className="brief-facts noir-small">
        <strong>Statements may be lies, but every evidence card is a verified fact.</strong> Bloodstains and debris on the map are atmosphere, not clues, and a room in someone's colour is only their own room, not where they were.
      </p>
    </div>
  );
}

/** Lines for the read-aloud button. */
export function sceneLines(p: Puzzle, graphic: boolean): string[] {
  const s = buildScene(p, graphic);
  return [s.scene, `Left at the scene, ${s.messageHow}: ${s.message.toLowerCase()}.`];
}

/** After the confession: the victim's secret, what everyone else was hiding, how the evidence fits and how it ended. */
export function EndingReport({ p, graphic }: { p: Puzzle; graphic: boolean }) {
  const e = useMemo(() => buildEnding(p, graphic), [p, graphic]);
  const v = p.people[p.victim];
  return (
    <div className="noir-ending">
      <h3>What {v.name} was hiding</h3>
      <p>{e.victimSecret}</p>
      {e.secrets.length > 0 && (
        <>
          <h3>What the others were hiding</h3>
          <ul className="secrets">
            {e.secrets.map((s) => (
              <li key={s.person}>
                <Portrait look={p.people[s.person].look} className="portrait sm" />
                <p>{s.text}</p>
              </li>
            ))}
          </ul>
        </>
      )}
      <h3>How the evidence fits</h3>
      {e.connects.map((c, i) => (
        <p key={i} className="connect">
          {c}
        </p>
      ))}
      <h3>Afterwards</h3>
      <p className="tone">{e.tone}</p>
      <p>{e.ending}</p>
    </div>
  );
}

export function endingLines(p: Puzzle, graphic: boolean): string[] {
  const e = buildEnding(p, graphic);
  return [`What ${p.people[p.victim].name} was hiding. ${e.victimSecret}`, ...e.secrets.map((s) => s.text), e.ending];
}
