import { setRoomColours } from './Board';
import { buildConfession } from '../engine/confession';
import { useCallback, useEffect, useRef, useState } from 'react';
import { audio } from '../audio/audio';
import { decodeCode, layoutSignature } from '../engine/generator';
import { THEMES } from '../engine/themes';
import type { Difficulty, Puzzle } from '../engine/types';
import { dailyParams, freshCase, generateCase, prefetchCase, takePrefetched } from '../state/gen';
import { savedGameSummary, useGame } from '../state/game';
import { startCloudSync } from '../state/storage';
import { defaultProfile, loadProfile, loadSettings, recordSolve, rememberPuzzle, saveProfile, saveSettings, type Profile, type Settings, type SolveResult } from '../state/progress';
import { Game } from './Game';
import { Icon } from './icons';
import { Logo, Menu } from './Menu';
import { CasebookModal, CodeModal, RulesModal, SettingsModal, ShareModal } from './Panels';
import { Solved } from './Solved';

type Screen = 'menu' | 'loading' | 'game' | 'solved';
type ModalId = 'settings' | 'rules' | 'casebook' | 'share' | 'code' | null;

const LOADING_LINES = ['Sketching the floorplan', 'Dragging the furniture about', 'Rounding up the guests', 'Deciding who stood where', 'Taking statements', 'Catching someone in a fib', 'Double-checking there is only one answer'];

export function App() {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  setRoomColours(settings.roomColours);
  const [profile, setProfile] = useState<Profile>(loadProfile);
  const [screen, setScreen] = useState<Screen>('menu');
  const [modal, setModal] = useState<ModalId>(null);
  const [loadMsg, setLoadMsg] = useState(0);
  const [loadInfo, setLoadInfo] = useState<{ difficulty: Difficulty; theme: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [solved, setSolved] = useState<{ p: Puzzle; elapsed: number; hints: number; mistakes: number; result: SolveResult | null; storyAvoid: string[] } | null>(null);
  const [saved, setSaved] = useState(savedGameSummary);
  const puzzle = useGame((s) => s.puzzle);
  const loadToken = useRef(0);

  // ------------------------------------------------------------ settings side-effects
  const update = useCallback((s: Partial<Settings>) => {
    setSettings((cur) => {
      const next = { ...cur, ...s };
      saveSettings(next);
      return next;
    });
  }, []);

  // keep progress in the player's own cloud save when running in claude.ai
  useEffect(() => {
    void startCloudSync(() => {
      setSettings(loadSettings());
      setProfile(loadProfile());
      setSaved(savedGameSummary());
    });
  }, []);

  useEffect(() => {
    const b = document.body.classList;
    b.toggle('dyslexic', settings.dyslexic);
    b.toggle('large-text', settings.largeText);
    b.toggle('high-contrast', settings.highContrast);
    b.toggle('reduce-motion', settings.reduceMotion);
    audio.setLevels(settings.sfx, settings.music, settings.muted);
    useGame.getState().setMistakeCheck(settings.mistakeCheck);
  }, [settings]);

  // prepare the next case of the same kind in the background
  useEffect(() => {
    if (screen !== 'game' || !puzzle) return;
    const t = window.setTimeout(() => {
      const recentThemes = [puzzle.theme, ...profile.history.slice(0, 3).map((h) => h.theme)];
      prefetchCase(puzzle.difficulty, settings.lastTheme, [puzzle.fingerprint, ...profile.recentFp], profile.recentLayouts, recentThemes);
    }, 4000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, puzzle?.fingerprint]);

  // music follows the screen
  useEffect(() => {
    if (screen === 'game' && puzzle) audio.startMusic(puzzle.theme);
    else if (screen === 'menu') audio.startMusic('haunted');
  }, [screen, puzzle]);

  useEffect(() => {
    const unlock = () => {
      audio.unlock();
      if (screen === 'menu') audio.startMusic('haunted');
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [screen]);

  // ------------------------------------------------------------ starting cases
  const begin = useCallback(
    (p: Puzzle, opts: { daily: string | null; tutorial: boolean; storyAvoid?: string[] }) => {
      useGame.getState().start(p, { ...opts, mistakeCheck: settings.mistakeCheck });
      setProfile((pr) => {
        const next = { ...pr };
        rememberPuzzle(next, p.fingerprint, layoutSignature(p));
        return next;
      });
      try {
        history.replaceState(null, '', location.pathname + location.search);
      } catch {
        /* ignore */
      }
      setScreen('game');
    },
    [settings.mistakeCheck],
  );

  const load = useCallback(async (difficulty: Difficulty, theme: string, make: () => Promise<Puzzle>, opts: { daily: string | null; tutorial: boolean; storyAvoid?: string[] }) => {
    const token = ++loadToken.current;
    setLoadInfo({ difficulty, theme });
    setError(null);
    setLoadMsg(0);
    setScreen('loading');
    setModal(null);
    try {
      const p = await make();
      if (token !== loadToken.current) return;
      begin(p, opts);
    } catch (e) {
      if (token !== loadToken.current) return;
      setError(String((e as Error).message ?? e));
    }
  }, [begin]);

  const startNew = useCallback(
    (d: Difficulty, themeChoice: string, tutorial = false) => {
      const recentThemes = profile.history.slice(0, 4).map((h) => h.theme);
      const ready = takePrefetched(d, themeChoice);
      const seen = new Set(profile.recentFp);
      void load(
        d,
        themeChoice,
        async () => {
          if (ready) {
            try {
              const p = await ready;
              if (!seen.has(p.fingerprint)) return p;
            } catch {
              /* fall through to a fresh generation */
            }
          }
          return freshCase(d, themeChoice, profile.recentFp, profile.recentLayouts, recentThemes);
        },
        // free play: steer the story away from motives seen in the last few cases
        { daily: null, tutorial, storyAvoid: profile.history.slice(0, 12).flatMap((h) => (h.motive ? [h.motive] : [])) },
      );
    },
    [load, profile],
  );

  const startCode = useCallback(
    (code: string, daily: string | null = null) => {
      const dec = decodeCode(code);
      if (!dec) return false;
      void load(dec.difficulty, dec.theme, () => generateCase(dec.difficulty, dec.theme, dec.seed, dec.rules), { daily, tutorial: false });
      return true;
    },
    [load],
  );

  const startDaily = useCallback(() => {
    const d = dailyParams();
    startCode(d.code, d.key);
  }, [startCode]);

  // deep link: #case-CODE
  useEffect(() => {
    const m = /^#case-([A-Za-z0-9-]+)$/.exec(location.hash);
    if (m) startCode(m[1]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // loading messages
  useEffect(() => {
    if (screen !== 'loading') return;
    const id = setInterval(() => setLoadMsg((i) => Math.min(LOADING_LINES.length - 1, i + 1)), 900);
    return () => clearInterval(id);
  }, [screen]);

  // ------------------------------------------------------------ solving
  const onSolved = useCallback(() => {
    const g = useGame.getState();
    const p = g.puzzle;
    if (!p) return;
    const next: Profile = JSON.parse(JSON.stringify(profile));
    let result: SolveResult | null = null;
    result = recordSolve(next, {
      code: p.code,
      title: p.story.title,
      theme: p.theme,
      difficulty: p.difficulty,
      ms: g.elapsed,
      hints: g.hintsUsed,
      mistakes: g.mistakes,
      daily: g.tutorial ? null : g.daily,
      assist: g.tutorial ? 'tutorial' : g.hintsUsed > 0 ? 'hinted' : g.checkUsed ? 'checked' : 'unassisted',
      murderer: p.people[p.murderer].name,
      victim: p.people[p.victim].name,
      motive: buildConfession(p, false, g.storyAvoid).motive,
    });
    const storyAvoid = g.storyAvoid;
    setProfile(next);
    setSolved({ p, elapsed: g.elapsed, hints: g.hintsUsed, mistakes: g.mistakes, result, storyAvoid });
    setSaved(null);
    setScreen('solved');
  }, [profile]);

  const toMenu = useCallback(() => {
    setSaved(savedGameSummary());
    setModal(null);
    setScreen('menu');
    loadToken.current++;
  }, []);

  // ------------------------------------------------------------ render
  const modalEl = (() => {
    switch (modal) {
      case 'settings':
        return (
          <SettingsModal
            settings={settings}
            update={update}
            onClose={() => setModal(null)}
            inGame={screen === 'game'}
            onResetProgress={() => {
              const p = defaultProfile();
              saveProfile(p);
              setProfile(p);
            }}
          />
        );
      case 'rules':
        return <RulesModal onClose={() => setModal(null)} />;
      case 'casebook':
        return (
          <CasebookModal
            profile={profile}
            onClose={() => setModal(null)}
            onReplay={(code) => {
              setModal(null);
              startCode(code);
            }}
          />
        );
      case 'share': {
        const p = screen === 'solved' ? solved?.p : puzzle;
        return p ? <ShareModal code={p.code} title={p.story.title} onClose={() => setModal(null)} /> : null;
      }
      case 'code':
        return (
          <CodeModal
            error={codeError}
            onClose={() => {
              setModal(null);
              setCodeError(null);
            }}
            onOpen={(c) => {
              if (!startCode(c)) setCodeError("That doesn't look like a valid case code. Codes look like M4-1A2B3C.");
              else setCodeError(null);
            }}
          />
        );
      default:
        return null;
    }
  })();

  if (!settings.adult) return <AgeGate onAccept={() => update({ adult: true })} />;

  return (
    <div className="app">
      {screen === 'menu' && (
        <Menu
          profile={profile}
          settings={settings}
          saved={saved}
          updateSettings={update}
          onContinue={() => {
            if (useGame.getState().puzzle?.code === saved?.code && useGame.getState().status === 'playing') setScreen('game');
            else if (useGame.getState().restore()) setScreen('game');
            else setSaved(null);
          }}
          onNew={(d, t, tut) => startNew(d, t, tut)}
          onDaily={startDaily}
          onCode={() => setModal('code')}
          onCasebook={() => setModal('casebook')}
          onRules={() => setModal('rules')}
          onSettings={() => setModal('settings')}
        />
      )}
      {screen === 'loading' && (
        <div className="loading" role="status" aria-live="polite">
          <div className="loading-card">
            <div className={'loader' + (settings.reduceMotion ? ' still' : '')}>
              <Logo size={96} />
            </div>
            {!error ? (
              <>
                <h2>Hang on, I'm setting the scene</h2>
                {loadInfo && (
                  <p className="muted cap">
                    {loadInfo.difficulty} · {loadInfo.theme === 'random' ? 'a surprise setting' : THEMES.find((t) => t.id === loadInfo.theme)?.name}
                  </p>
                )}
                <ul className="load-steps">
                  {LOADING_LINES.slice(0, loadMsg + 1).map((l, i) => (
                    <li key={i} className={i === loadMsg ? 'cur' : 'done'}>
                      {i < loadMsg ? <Icon name="check" size={14} /> : <span className="spin-dot" />} {l}
                    </li>
                  ))}
                </ul>
                <button className="btn ghost sm" onClick={toMenu}>
                  Cancel
                </button>
              </>
            ) : (
              <>
                <h2>The trail went cold</h2>
                <p className="muted">{error}</p>
                <button className="btn primary" onClick={toMenu}>
                  Back to menu
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {screen === 'game' && puzzle && (
        <Game
          settings={settings}
          paused={modal !== null}
          onMenu={toMenu}
          onSettings={() => setModal('settings')}
          onRules={() => setModal('rules')}
          onShare={() => setModal('share')}
          onSolved={onSolved}
        />
      )}
      {screen === 'solved' && solved && (
        <Solved
          puzzle={solved.p}
          elapsed={solved.elapsed}
          hints={solved.hints}
          mistakes={solved.mistakes}
          result={solved.result}
          reduceMotion={settings.reduceMotion}
          gruesome={settings.gruesome}
          storyAvoid={solved.storyAvoid}
          onNext={() => startNew(solved.p.difficulty, settings.lastTheme)}
          onMenu={toMenu}
          onShare={() => setModal('share')}
        />
      )}
      {modalEl}
    </div>
  );
}

/** Shown once, before the first visit. The answer is remembered with the other settings. */
function AgeGate({ onAccept }: { onAccept: () => void }) {
  const [declined, setDeclined] = useState(false);
  return (
    <div className="age-gate" role="dialog" aria-modal="true" aria-labelledby="age-title">
      <div className="age-card">
        <div className="age-badge" aria-hidden="true">18+</div>
        <h2 id="age-title">MurderGrid is for adults</h2>
        {declined ? (
          <p>Sorry, MurderGrid is only for players aged 18 and over. Come back when you are.</p>
        ) : (
          <>
            <p>These cases contain graphic violence and gore, disturbing crime scenes, strong language, sexual themes, drug and alcohol abuse, and suicide.</p>
            <p>You can tone down the gore and swearing at any time in Settings, but the stories stay adult.</p>
            <button className="btn primary wide" onClick={onAccept} autoFocus>
              I'm 18 or over. Enter
            </button>
            <button className="btn ghost wide" onClick={() => setDeclined(true)}>
              I'm under 18
            </button>
          </>
        )}
      </div>
    </div>
  );
}
