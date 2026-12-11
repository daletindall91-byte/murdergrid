import { theme as getTheme, type MusicSpec } from '../engine/themes';

/**
 * Synthesised sound: all effects and the per-theme ambient score are built
 * with the Web Audio API at runtime, so there are no audio files to load.
 * The context is only created/resumed from a user gesture.
 */

export type Sfx = 'place' | 'pick' | 'cross' | 'note' | 'undo' | 'hint' | 'error' | 'accuse' | 'solve' | 'page' | 'wrong' | 'click';

class AudioEngine {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  sfxBus: GainNode | null = null;
  musicBus: GainNode | null = null;
  delay: DelayNode | null = null;
  noise: AudioBuffer | null = null;
  sfxVol = 0.7;
  musicVol = 0.35;
  muted = false;
  musicTheme: string | null = null;
  musicTimer: number | null = null;
  musicNodes: AudioNode[] = [];
  step = 0;

  /** Call from a click/tap handler. */
  unlock(): void {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        this.sfxBus = this.ctx.createGain();
        this.musicBus = this.ctx.createGain();
        this.sfxBus.connect(this.master);
        this.musicBus.connect(this.master);
        // simple echo for a sense of space
        this.delay = this.ctx.createDelay(1);
        this.delay.delayTime.value = 0.32;
        const fb = this.ctx.createGain();
        fb.gain.value = 0.32;
        const wet = this.ctx.createGain();
        wet.gain.value = 0.35;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2400;
        this.delay.connect(lp);
        lp.connect(fb);
        fb.connect(this.delay);
        lp.connect(wet);
        wet.connect(this.musicBus);
        const n = this.ctx.sampleRate;
        this.noise = this.ctx.createBuffer(1, n, n);
        const d = this.noise.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        this.apply();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  setLevels(sfx: number, music: number, muted: boolean): void {
    this.sfxVol = sfx;
    this.musicVol = music;
    this.muted = muted;
    this.apply();
  }

  private ducked = false;
  /** Lower the music while a story is being read aloud. */
  setDuck(on: boolean): void {
    this.ducked = on;
    this.apply();
  }

  private apply() {
    if (!this.ctx || !this.master || !this.sfxBus || !this.musicBus) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.muted ? 0 : 1, t, 0.05);
    this.sfxBus.gain.setTargetAtTime(this.sfxVol, t, 0.05);
    this.musicBus.gain.setTargetAtTime(this.musicVol * 0.5 * (this.ducked ? 0.25 : 1), t, 0.4);
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, when = 0, bus?: AudioNode, attack = 0.005, glide?: number) {
    const ctx = this.ctx!;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(bus ?? this.sfxBus!);
    o.start(t);
    o.stop(t + dur + 0.05);
    return g;
  }

  private burst(dur: number, freq: number, q: number, vol: number, when = 0, type: BiquadFilterType = 'bandpass') {
    const ctx = this.ctx!;
    const t = ctx.currentTime + when;
    const s = ctx.createBufferSource();
    s.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(this.sfxBus!);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.02);
  }

  play(s: Sfx): void {
    if (!this.ctx || this.muted || this.sfxVol <= 0) return;
    try {
      switch (s) {
        case 'place':
          this.tone(180, 0.09, 'triangle', 0.5, 0, undefined, 0.002, 90);
          this.burst(0.05, 1800, 1.2, 0.25);
          break;
        case 'pick':
          this.tone(420, 0.07, 'triangle', 0.25, 0, undefined, 0.002, 520);
          break;
        case 'cross':
          this.burst(0.08, 3200, 2, 0.35);
          this.burst(0.08, 2600, 2, 0.3, 0.07);
          break;
        case 'note':
          this.burst(0.05, 4200, 3, 0.25);
          break;
        case 'undo':
          this.tone(520, 0.08, 'sine', 0.2, 0, undefined, 0.004, 360);
          break;
        case 'click':
          this.tone(900, 0.03, 'square', 0.06);
          break;
        case 'page':
          this.burst(0.22, 1400, 0.6, 0.18);
          break;
        case 'hint':
          [880, 1320, 1760].forEach((f, i) => this.tone(f, 0.9, 'sine', 0.12, i * 0.05, undefined, 0.01));
          break;
        case 'error':
          this.tone(110, 0.25, 'sawtooth', 0.12, 0, undefined, 0.005, 80);
          break;
        case 'wrong':
          this.tone(196, 0.5, 'triangle', 0.25, 0);
          this.tone(185, 0.6, 'triangle', 0.22, 0.18);
          this.tone(98, 0.9, 'sine', 0.3, 0.1);
          break;
        case 'accuse':
          [65.4, 98, 130.8, 155.6].forEach((f) => this.tone(f, 2.2, 'sawtooth', 0.06, 0, undefined, 0.02));
          this.burst(1.4, 120, 0.7, 0.5, 0, 'lowpass');
          break;
        case 'solve':
          [261.6, 329.6, 392, 523.3, 659.3, 784].forEach((f, i) => this.tone(f, 1.6, 'triangle', 0.16, i * 0.11, undefined, 0.01));
          [130.8, 196].forEach((f) => this.tone(f, 3, 'sine', 0.2, 0.5, undefined, 0.3));
          break;
      }
    } catch {
      /* ignore */
    }
  }

  // ------------------------------------------------------------ music

  startMusic(themeId: string): void {
    if (!this.ctx) return;
    if (this.musicTheme === themeId && this.musicTimer !== null) return;
    this.stopMusic();
    this.musicTheme = themeId;
    const spec = getTheme(themeId).music;
    this.startDrone(spec);
    const beat = 60 / spec.tempo;
    this.step = 0;
    const tick = () => {
      if (!this.ctx) return;
      if (this.musicVol > 0 && !this.muted) this.musicStep(spec);
      this.step++;
    };
    this.musicTimer = window.setInterval(tick, beat * 1000);
  }

  private voice(spec: MusicSpec, freq: number, dur: number, vol: number) {
    const bus = this.musicBus!;
    const t = this.ctx!.currentTime;
    const send = (g: GainNode) => g.connect(this.delay!);
    switch (spec.voice) {
      case 'pluck':
        send(this.tone(freq, dur * 0.8, 'triangle', vol, 0, bus, 0.004));
        this.tone(freq * 2, dur * 0.3, 'sine', vol * 0.3, 0, bus, 0.004);
        break;
      case 'bell':
      case 'glass':
        send(this.tone(freq * 2, dur * 1.6, 'sine', vol * 0.8, 0, bus, 0.003));
        this.tone(freq * 5.4, dur * 0.5, 'sine', vol * 0.12, 0, bus, 0.003);
        break;
      case 'marimba':
        send(this.tone(freq, dur * 0.5, 'sine', vol, 0, bus, 0.002));
        this.tone(freq * 4, dur * 0.12, 'sine', vol * 0.25, 0, bus, 0.002);
        break;
      case 'organ':
        send(this.tone(freq, dur * 1.2, 'sine', vol * 0.6, 0, bus, 0.05));
        this.tone(freq * 2, dur * 1.2, 'sine', vol * 0.25, 0, bus, 0.05);
        this.tone(freq * 3, dur * 1.2, 'sine', vol * 0.12, 0, bus, 0.05);
        break;
      case 'pad':
      default:
        send(this.tone(freq, dur * 2, 'sine', vol * 0.6, 0, bus, 0.4));
        break;
    }
    void t;
  }

  private musicStep(spec: MusicSpec) {
    const s = this.step;
    const sc = spec.scale;
    // a slow, wandering motif: phrases of 8 beats, rests on beats 3 and 7
    const pos = s % 8;
    if (pos === 3 || pos === 7) return;
    const phrase = Math.floor(s / 8);
    const contour = [0, 2, 4, 3, 1, 5, 2, 0];
    const deg = (contour[pos] + phrase * 3 + (Math.sin(phrase * 1.7) > 0 ? 1 : 0)) % (sc.length * 2);
    const oct = Math.floor(deg / sc.length);
    const midi = spec.root + 12 + sc[deg % sc.length] + oct * 12;
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    this.voice(spec, f, (60 / spec.tempo) * 1.6, 0.11);
    if (pos === 0 && phrase % 2 === 0) {
      const bassMidi = spec.root - 12 + sc[(phrase * 4) % sc.length];
      this.tone(440 * Math.pow(2, (bassMidi - 69) / 12), (60 / spec.tempo) * 6, 'sine', 0.14, 0, this.musicBus!, 0.3);
    }
  }

  private startDrone(spec: MusicSpec) {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 4);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 600;
    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();
    lfo.frequency.value = 0.07;
    lfoG.gain.value = 250;
    lfo.connect(lfoG);
    lfoG.connect(f.frequency);
    const base = 440 * Math.pow(2, (spec.root - 12 - 69) / 12);
    const oscs = [1, 1.5, 2.003].map((m) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = base * m;
      o.connect(f);
      o.start();
      return o;
    });
    f.connect(g);
    g.connect(this.musicBus!);
    lfo.start();
    this.musicNodes = [...oscs, lfo, g, f, lfoG];
  }

  stopMusic(): void {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
    this.musicTheme = null;
    const ctx = this.ctx;
    const nodes = this.musicNodes;
    this.musicNodes = [];
    if (!ctx) return;
    const g = nodes.find((n) => n instanceof GainNode) as GainNode | undefined;
    if (g) g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4);
    setTimeout(() => {
      for (const n of nodes) {
        try {
          if (n instanceof OscillatorNode) n.stop();
          n.disconnect();
        } catch {
          /* ignore */
        }
      }
    }, 2000);
  }
}

export const audio = new AudioEngine();
