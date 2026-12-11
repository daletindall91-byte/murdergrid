import { drawObject } from '../art/traced';
import { useEffect, useMemo, useState } from 'react';
import { ART } from '../art/objects';
import { FLOORS } from '../art/floors';
import { KINDS } from '../engine/catalog';
import { generate } from '../engine/generator';
import { THEMES } from '../engine/themes';
import { DIFFICULTIES, type Difficulty, type Puzzle } from '../engine/types';
import { audio } from '../audio/audio';
import { dailyParams } from '../state/gen';
import { liveStreak, type Profile, type Settings } from '../state/progress';
import { onSaveModeChange, saveMode } from '../state/storage';
import { Board } from './Board';
import { fmtTime } from './Game';
import { Icon } from './icons';
import { RankCard } from './Panels';

export const DIFF_INFO: Record<Difficulty, { label: string; people: string; desc: string }> = {
  beginner: { label: 'Beginner', people: '4–5 people', desc: 'Small maps and direct clues. A good place to learn, with a walkthrough if you want one.' },
  easy: { label: 'Easy', people: '6–7 people', desc: 'Several areas. Simple eliminations along rows and columns.' },
  medium: { label: 'Medium', people: '8–9 people', desc: 'Larger estates, directional and relational clues that must be cross-referenced.' },
  hard: { label: 'Hard', people: '10–12 people', desc: 'Complex area restrictions and multi-stage deductions.' },
  expert: { label: 'Expert', people: '12–16 people', desc: 'Vast maps with empty rows, interlocking clues and few obvious starts.' },
};

const SIGNATURE: Record<string, string> = {
  victorian: 'piano',
  castle: 'throne',
  pirate: 'helm',
  egypt: 'sarcophagus',
  western: 'horse',
  cruise: 'lifeboat',
  haunted: 'coffin',
  estate: 'fountain',
  hotel: 'luggage',
  casino: 'roulette',
  village: 'well',
  arctic: 'snowmobile',
  island: 'palm',
  roman: 'fountain',
  space: 'console',
};

export function ThemeArt({ id }: { id: string }) {
  const th = THEMES.find((t) => t.id === id)!;
  const kindId = SIGNATURE[id] && KINDS[SIGNATURE[id]] ? SIGNATURE[id] : th.rooms[0].objs[0]?.kind;
  const room = th.rooms.find((r) => r.objs.some((o) => o.kind === kindId)) ?? th.rooms[0];
  const k = KINDS[kindId];
  const art = k ? ART[k.art] : null;
  const pid = `tt-${id}`;
  const s = k ? Math.min(1.3, 140 / (k.h * 100), 250 / (k.w * 100)) : 1;
  const w = k ? k.w * 100 * s : 0,
    h = k ? k.h * 100 * s : 0;
  return (
    <svg viewBox="0 0 300 160" className="theme-art" aria-hidden preserveAspectRatio="xMidYMid slice">
      <defs>
        {(FLOORS[room.floor] ?? FLOORS.wood)(pid, room.tint)}
        <filter id={pid + '-sh'} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="4" dy="6" stdDeviation="4" floodColor="#100804" floodOpacity="0.5" />
        </filter>
        <radialGradient id={pid + '-vg'} cx="50%" cy="50%" r="70%">
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.6" />
        </radialGradient>
      </defs>
      <rect width={300} height={160} fill={`url(#${pid})`} />
      {art && k && (
        <g transform={`translate(${150 - w / 2} ${80 - h / 2}) scale(${s})`} filter={`url(#${pid}-sh)`}>
          {drawObject(k.art, { w: k.w, h: k.h, v: 1, acc: th.accent, th: id })}
        </g>
      )}
      <rect width={300} height={160} fill={`url(#${pid}-vg)`} />
    </svg>
  );
}

function Backdrop({ reduceMotion }: { reduceMotion: boolean }) {
  const p: Puzzle | null = useMemo(() => {
    try {
      const t = THEMES[Math.floor(Math.random() * THEMES.length)].id;
      return generate({ difficulty: 'easy', theme: t, seed: Math.floor(Math.random() * 1e9) });
    } catch {
      return null;
    }
  }, []);
  if (!p) return null;
  const state = { placements: p.people.map(() => -1), crosses: p.cells.map(() => 0), notes: p.cells.map(() => 0) };
  return (
    <div className={'backdrop' + (reduceMotion ? '' : ' drift')} aria-hidden>
      <Board puzzle={p} state={state} selected={null} cursor={null} hlRow={null} hlCol={null} hlRoom={null} hintCells={[]} wrongPeople={new Set()} assist={false} showCoords={false} highContrast={false} cellPx={60} dragging={null} />
    </div>
  );
}

interface MenuProps {
  profile: Profile;
  settings: Settings;
  saved: { title: string; code: string; difficulty: string; theme: string; placed: number; total: number; elapsed: number } | null;
  onContinue: () => void;
  onNew: (d: Difficulty, theme: string, tutorial: boolean) => void;
  onDaily: () => void;
  onCode: () => void;
  onCasebook: () => void;
  onRules: () => void;
  onSettings: () => void;
  updateSettings: (s: Partial<Settings>) => void;
}

export function Menu(props: MenuProps) {
  const { profile, settings, saved } = props;
  const [panel, setPanel] = useState<'home' | 'new'>('home');
  const daily = dailyParams();
  const dailyDone = profile.daily[daily.key];
  const dailyTheme = THEMES.find((t) => t.id === daily.theme)!;
  const streak = liveStreak(profile.streak);
  return (
    <div className="menu">
      <Backdrop reduceMotion={settings.reduceMotion} />
      <div className="menu-veil" />
      <div className="menu-content">
        <header className="brand">
          <Logo />
          <h1>
            Murder<span>Grid</span>
          </h1>
          <p className="tagline">Somebody's dead. Somebody else knows why.</p>
        </header>

        {panel === 'home' && (
          <div className="menu-grid">
            <div className="menu-col">
              {saved && (
                <button
                  className="menu-btn continue"
                  onClick={() => {
                    audio.unlock();
                    props.onContinue();
                  }}
                >
                  <Icon name="play" size={26} />
                  <span>
                    <strong>Resume investigation</strong>
                    <small>
                      {saved.title} · <span className="cap">{saved.difficulty}</span> · {saved.placed}/{saved.total} placed · {fmtTime(saved.elapsed)}
                    </small>
                  </span>
                </button>
              )}
              <button
                className="menu-btn primary"
                onClick={() => {
                  audio.unlock();
                  audio.play('page');
                  setPanel('new');
                }}
              >
                <Icon name="dice" size={26} />
                <span>
                  <strong>New case</strong>
                  <small>Pick how hard and where, or leave it to chance</small>
                </span>
              </button>
              <button
                className="menu-btn"
                onClick={() => {
                  audio.unlock();
                  props.onDaily();
                }}
              >
                <Icon name="calendar" size={26} />
                <span>
                  <strong>Daily case {dailyDone && <em className="done-tag">Solved</em>}</strong>
                  <small>
                    {dailyTheme.short} · <span className="cap">{daily.difficulty}</span> · the same mystery for everyone today
                    {dailyDone ? ` · your time ${fmtTime(dailyDone.ms)}` : ''}
                  </small>
                </span>
              </button>
              <div className="menu-row">
                <button className="menu-btn small" onClick={props.onCode}>
                  <Icon name="key" />
                  <span>
                    <strong>Case code</strong>
                  </span>
                </button>
                <button className="menu-btn small" onClick={props.onCasebook}>
                  <Icon name="book" />
                  <span>
                    <strong>Casebook</strong>
                  </span>
                </button>
                <button className="menu-btn small" onClick={props.onRules}>
                  <Icon name="info" />
                  <span>
                    <strong>How to play</strong>
                  </span>
                </button>
                <button className="menu-btn small" onClick={props.onSettings}>
                  <Icon name="gear" />
                  <span>
                    <strong>Settings</strong>
                  </span>
                </button>
              </div>
            </div>
            <div className="menu-col side-col">
              <button className="rank-button" onClick={props.onCasebook} aria-label="Open casebook">
                <RankCard profile={profile} />
              </button>
              <div className="streak-line">
                <Icon name="flame" size={20} />
                <span>
                  {streak > 0 ? (
                    <>
                      <strong>{streak}-day streak</strong>. Crack one today to keep it alive.
                    </>
                  ) : (
                    <>Solve a case each day to build a streak.</>
                  )}
                </span>
              </div>
              <SaveStatus />
            </div>
          </div>
        )}

        {panel === 'new' && <NewCase settings={settings} onBack={() => setPanel('home')} onStart={props.onNew} updateSettings={props.updateSettings} profile={profile} />}
      </div>
    </div>
  );
}

function NewCase({ settings, onBack, onStart, updateSettings, profile }: { settings: Settings; onBack: () => void; onStart: (d: Difficulty, theme: string, tutorial: boolean) => void; updateSettings: (s: Partial<Settings>) => void; profile: Profile }) {
  const [diff, setDiff] = useState<Difficulty>(settings.lastDifficulty);
  const [theme, setTheme] = useState<string>(settings.lastTheme);
  const neverPlayed = profile.stats.beginner.solved === 0;
  const [tutorial, setTutorial] = useState(neverPlayed);
  return (
    <div className="newcase">
      <div className="nc-head">
        <button className="icon-btn" onClick={onBack} aria-label="Back">
          <Icon name="back" />
        </button>
        <h2>Open a new case</h2>
      </div>
      <h3 className="nc-label">Difficulty</h3>
      <div className="diff-grid" role="radiogroup" aria-label="Difficulty">
        {DIFFICULTIES.map((d, i) => (
          <button key={d} role="radio" aria-checked={diff === d} className={'diff-card' + (diff === d ? ' on' : '')} onClick={() => setDiff(d)}>
            <span className="pips" aria-hidden>
              {Array.from({ length: 5 }, (_, j) => (
                <span key={j} className={'pip' + (j <= i ? ' on' : '')} />
              ))}
            </span>
            <strong>{DIFF_INFO[d].label}</strong>
            <small>{DIFF_INFO[d].people}</small>
            <span className="diff-desc">{DIFF_INFO[d].desc}</span>
          </button>
        ))}
      </div>
      {diff === 'beginner' && (
        <label className="toggle-row inline">
          <span className="t-text">
            <span className="t-label">Guided tutorial</span>
            <span className="t-desc">A coach walks you through every deduction.</span>
          </span>
          <input type="checkbox" role="switch" checked={tutorial} onChange={(e) => setTutorial(e.target.checked)} />
          <span className="switch" aria-hidden>
            <span className="knob" />
          </span>
        </label>
      )}
      <h3 className="nc-label">Setting</h3>
      <div className="theme-grid" role="radiogroup" aria-label="Setting">
        <button role="radio" aria-checked={theme === 'random'} className={'theme-card random' + (theme === 'random' ? ' on' : '')} onClick={() => setTheme('random')}>
          <span className="theme-thumb dice-thumb">
            <Icon name="dice" size={44} />
          </span>
          <span className="theme-name">Surprise me</span>
          <span className="theme-era">Any of the 15 settings</span>
        </button>
        {THEMES.map((t) => (
          <button key={t.id} role="radio" aria-checked={theme === t.id} className={'theme-card' + (theme === t.id ? ' on' : '')} onClick={() => setTheme(t.id)} title={t.blurb}>
            <span className="theme-thumb">
              <ThemeArt id={t.id} />
            </span>
            <span className="theme-name">{t.name}</span>
            <span className="theme-era">{t.era}</span>
            {profile.themes[t.id] ? <span className="theme-count">{profile.themes[t.id]} solved</span> : null}
          </button>
        ))}
      </div>
      <div className="nc-foot">
        <button
          className="btn primary wide big"
          onClick={() => {
            audio.unlock();
            updateSettings({ lastDifficulty: diff, lastTheme: theme });
            onStart(diff, theme, diff === 'beginner' && tutorial);
          }}
        >
          <Icon name="lens" size={22} /> Begin investigation
        </button>
      </div>
    </div>
  );
}

export function Logo({ size = 72 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <linearGradient id="lg-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0d79a" />
          <stop offset="1" stopColor="#a8823e" />
        </linearGradient>
      </defs>
      <rect x="10" y="10" width="62" height="62" rx="4" fill="#1d1813" stroke="url(#lg-gold)" strokeWidth="3" />
      <path d="M30.7 10v62M51.3 10v62M10 30.7h62M10 51.3h62" stroke="url(#lg-gold)" strokeOpacity="0.45" strokeWidth="1.6" />
      <path d="M10 41h20.7V72" stroke="url(#lg-gold)" strokeWidth="3.4" fill="none" />
      <circle cx="61.6" cy="20.3" r="6" fill="#8e1b22" stroke="#1d1813" strokeWidth="1.5" />
      <circle cx="58" cy="58" r="20" fill="none" stroke="url(#lg-gold)" strokeWidth="6" />
      <circle cx="58" cy="58" r="16.5" fill="#f3e9d2" fillOpacity="0.12" />
      <path d="M72.5 72.5L90 90" stroke="url(#lg-gold)" strokeWidth="9" strokeLinecap="round" />
      <path d="M49 52a11 11 0 0110-6" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

const SAVE_TEXT: Record<string, string> = {
  checking: 'Checking for saved progress…',
  cloud: 'Progress saved to your Claude account. It follows you to any device where you\'re signed in.',
  device: 'Progress saved on this device.',
  none: 'This browser won\'t let the game save. Sign in to claude.ai, or install the app, to keep your progress.',
};

function SaveStatus() {
  const [mode, setMode] = useState(saveMode);
  useEffect(() => onSaveModeChange(() => setMode(saveMode())), []);
  return (
    <div className={'save-line ' + mode} role="status">
      <Icon name={mode === 'none' ? 'info' : 'check'} size={18} />
      <span>{SAVE_TEXT[mode]}</span>
    </div>
  );
}
