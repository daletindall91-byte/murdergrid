/**
 * Reads story text aloud. Uses the best voice available, in this order:
 *  1. Claude's own voices, when the game runs inside claude.ai and the viewer
 *     offers reading aloud there;
 *  2. the phone's text-to-speech engine, in the Android/iOS app;
 *  3. the browser's speech voices (on iPhone and Mac these are Apple's).
 * The text always stays on screen as well.
 */
import { useEffect, useRef, useState } from 'react';
import { audio } from './audio';

export interface StoryLine {
  text: string;
  /** narrator, or a character speaking (their pronoun picks a contrasting voice) */
  who: 'narrator' | 'character';
  pronoun?: 'he' | 'she' | 'they';
}

export type NarrationState = 'idle' | 'starting' | 'speaking' | 'paused';

interface Engine {
  kind: 'claude' | 'native' | 'browser';
  play(lines: StoryLine[], onState: (s: NarrationState) => void): Promise<void>;
  pause(): void;
  resume(): void;
  stop(): void;
  canPause: boolean;
}

// ------------------------------------------------------------ Claude voices

interface ClaudeTts {
  speak(what: { text: string; voice?: string; rate?: number; language?: string }[], o?: { language?: string }): Promise<unknown>;
  stop(): Promise<void>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  onState(h: (e: { state: NarrationState; reason?: string }) => void): () => void;
}

function claudeEngine(t: ClaudeTts, onGone: () => void): Engine {
  let listener: ((s: NarrationState) => void) | null = null;
  t.onState((e) => {
    listener?.(e.state);
    if (e.state === 'idle' && (e.reason === 'not_granted' || e.reason === 'unavailable')) onGone();
  });
  return {
    kind: 'claude',
    canPause: true,
    async play(lines, onState) {
      listener = onState;
      try {
        await t.speak(
          lines.map((l) => ({
            text: l.text,
            // a warm narrator, and a different voice for the killer's own words
            voice: l.who === 'narrator' ? 'buttery' : l.pronoun === 'she' ? 'airy' : 'rounded',
            rate: l.who === 'narrator' ? 0.95 : 0.9,
          })),
          { language: 'en' },
        );
      } catch (e) {
        const code = (e as { code?: string }).code;
        if (code === 'not_granted' || code === 'unavailable') onGone();
        onState('idle');
      }
    },
    pause: () => void t.pause().catch(() => {}),
    resume: () => void t.resume().catch(() => {}),
    stop: () => void t.stop().catch(() => {}),
  };
}

// ------------------------------------------------------------ phone app

interface NativeTts {
  speak(o: { text: string; lang?: string; rate?: number; pitch?: number; volume?: number; category?: string; queueStrategy?: number }): Promise<void>;
  stop(): Promise<void>;
}

function nativeEngine(t: NativeTts): Engine {
  let token = 0;
  let at = 0;
  let lines: StoryLine[] = [];
  let cb: (s: NarrationState) => void = () => {};
  const run = async (my: number) => {
    cb('speaking');
    while (at < lines.length && my === token) {
      const l = lines[at];
      try {
        await t.speak({ text: l.text, lang: 'en-GB', rate: l.who === 'narrator' ? 0.92 : 0.88, pitch: l.who === 'narrator' ? 0.95 : l.pronoun === 'she' ? 1.15 : 0.8, category: 'playback' });
      } catch {
        break;
      }
      if (my !== token) return;
      at++;
    }
    if (my === token) cb('idle');
  };
  return {
    kind: 'native',
    canPause: true,
    async play(ls, onState) {
      lines = ls;
      at = 0;
      cb = onState;
      await run(++token);
    },
    // the engine can't hold mid-sentence, so pausing stops and resume restarts the current paragraph
    pause() {
      token++;
      void t.stop().catch(() => {});
      cb('paused');
    },
    resume() {
      void run(++token);
    },
    stop() {
      token++;
      at = lines.length;
      void t.stop().catch(() => {});
      cb('idle');
    },
  };
}

// ------------------------------------------------------------ browser voices

/** Rank the browser's English voices: natural/neural/premium ones first, British English slightly preferred. */
function rankVoices(): SpeechSynthesisVoice[] {
  const vs = window.speechSynthesis.getVoices().filter((v) => /^en(-|_|$)/i.test(v.lang));
  const score = (v: SpeechSynthesisVoice) =>
    (/natural|neural|premium|enhanced|online/i.test(v.name) ? 40 : 0) +
    (/google uk english|daniel|arthur|serena|kate|oliver|martha|sonia|ryan|libby|stephanie/i.test(v.name) ? 20 : 0) +
    (/en[-_]gb/i.test(v.lang) ? 10 : 0) +
    (v.localService ? 0 : 3) -
    (/compact|novelty|whisper|bells|bad news|boing|bubbles|cellos|zarvox|trinoids|albert|jester|organ|superstar|wobble|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley/i.test(v.name) ? 100 : 0);
  const ok = vs.filter((v) => score(v) > -50);
  return (ok.length ? ok : vs).sort((a, b) => score(b) - score(a));
}

const FEMALE = /female|woman|serena|kate|martha|sonia|libby|stephanie|samantha|karen|moira|tessa|fiona|victoria|susan|zira|hazel|catherine|aria|jenny|emma|sara|ava|allison|zoe/i;

function browserEngine(): Engine {
  const synth = window.speechSynthesis;
  let token = 0;
  let cb: (s: NarrationState) => void = () => {};
  return {
    kind: 'browser',
    canPause: true,
    async play(lines, onState) {
      cb = onState;
      const my = ++token;
      synth.cancel();
      const ranked = rankVoices();
      const narrator = ranked[0];
      const pickFor = (p?: string) => ranked.find((v) => v !== narrator && (p === 'she' ? FEMALE.test(v.name) : !FEMALE.test(v.name))) ?? narrator;
      onState('starting');
      for (const l of lines) {
        if (my !== token) return;
        await new Promise<void>((res) => {
          const u = new SpeechSynthesisUtterance(l.text);
          const v = l.who === 'narrator' ? narrator : pickFor(l.pronoun);
          if (v) {
            u.voice = v;
            u.lang = v.lang;
          } else u.lang = 'en-GB';
          u.rate = l.who === 'narrator' ? 0.95 : 0.9;
          u.pitch = l.who === 'narrator' ? 0.95 : l.pronoun === 'she' ? 1.1 : 0.85;
          u.onstart = () => my === token && cb('speaking');
          u.onend = () => res();
          u.onerror = () => res();
          synth.speak(u);
        });
      }
      if (my === token) cb('idle');
    },
    pause() {
      synth.pause();
      cb('paused');
    },
    resume() {
      synth.resume();
      cb('speaking');
    },
    stop() {
      token++;
      synth.cancel();
      cb('idle');
    },
  };
}

// ------------------------------------------------------------ choosing one

let enginePromise: Promise<Engine | null> | null = null;
let gone = false;

async function findEngine(): Promise<Engine | null> {
  const w = window as unknown as {
    claude?: { use(n: string): Promise<unknown> };
    Capacitor?: { isNativePlatform?: () => boolean };
  };
  if (w.Capacitor?.isNativePlatform?.()) {
    try {
      const mod = await import('@capacitor-community/text-to-speech');
      return nativeEngine(mod.TextToSpeech as unknown as NativeTts);
    } catch {
      /* fall through */
    }
  }
  if (w.claude?.use) {
    // wait a while for the viewer; if it can't read aloud here, fall back to the browser's voices
    const t = (await Promise.race([w.claude.use('tts'), new Promise((r) => setTimeout(() => r(null), 8000))])) as ClaudeTts | null;
    if (t) return claudeEngine(t, () => (gone = true));
  }
  if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
    // some browsers load their voice list late
    if (!window.speechSynthesis.getVoices().length) await new Promise((r) => setTimeout(r, 400));
    return browserEngine();
  }
  return null;
}

function getEngine(): Promise<Engine | null> {
  if (!enginePromise) enginePromise = findEngine().catch(() => null);
  return enginePromise;
}

/** React hook: a read-aloud control for some lines of story. */
export function useNarrator() {
  const [engine, setEngine] = useState<Engine | null>(null);
  const [state, setState] = useState<NarrationState>('idle');
  const [hidden, setHidden] = useState(false);
  const live = useRef(engine);
  live.current = engine;

  useEffect(() => {
    let on = true;
    void getEngine().then((e) => on && setEngine(e));
    return () => {
      on = false;
      // leaving the screen ends the reading
      live.current?.stop();
      audio.setDuck(false);
    };
  }, []);

  useEffect(() => {
    audio.setDuck(state === 'speaking' || state === 'starting');
  }, [state]);

  return {
    available: !!engine && !hidden && !gone,
    state,
    kind: engine?.kind,
    play(lines: StoryLine[]) {
      if (!engine) return;
      setState('starting');
      void engine.play(lines, (s) => {
        setState(s);
        if (gone) setHidden(true);
      });
    },
    pause: () => engine?.pause(),
    resume: () => engine?.resume(),
    stop: () => engine?.stop(),
  };
}
