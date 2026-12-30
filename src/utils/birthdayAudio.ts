export type BuiltInTrackId = "birthday-song" | "romantic-lullaby";

export interface TrackItem {
  id: string;
  title: string;
  artist: string;
  subtitle: string;
  kind: "builtin" | "upload";
  builtinId?: BuiltInTrackId;
  objectUrl?: string;
}

export const BUILTIN_TRACKS: TrackItem[] = [
  {
    id: "birthday-song",
    title: "Midnight Music-Box Birthday Song",
    artist: "For Bujjjukutty",
    subtitle: "Cheerful celesta & soft harp waltz",
    kind: "builtin",
    builtinId: "birthday-song",
  },
  {
    id: "romantic-lullaby",
    title: "Under the Crescent Moon",
    artist: "Starlight Lullaby",
    subtitle: "Romantic dreamy piano & chimes",
    kind: "builtin",
    builtinId: "romantic-lullaby",
  },
];

// Frequency helper (MIDI note number to Hz)
function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface ScheduledNote {
  midi: number;
  beat: number;
  duration: number;
  velocity?: number;
}

interface SynthScore {
  bpm: number;
  totalBeats: number;
  melody: ScheduledNote[];
  bass: ScheduledNote[];
  chords: { beat: number; midis: number[]; duration: number }[];
}

// "Happy Birthday to You" arranged sweetly in F major (3/4 waltz time)
const BIRTHDAY_SCORE: SynthScore = {
  bpm: 112,
  totalBeats: 28,
  melody: [
    // Phrase 1: Happy Birthday to you (C4 C4 D4 C4 F4 E4)
    { midi: 72, beat: 0, duration: 0.65, velocity: 0.8 },
    { midi: 72, beat: 0.68, duration: 0.32, velocity: 0.72 },
    { midi: 74, beat: 1, duration: 1, velocity: 0.9 },
    { midi: 72, beat: 2, duration: 1, velocity: 0.82 },
    { midi: 77, beat: 3, duration: 1, velocity: 0.95 },
    { midi: 76, beat: 4, duration: 2, velocity: 0.88 },

    // Phrase 2: Happy Birthday to you (C4 C4 D4 C4 G4 F4)
    { midi: 72, beat: 6.5, duration: 0.65, velocity: 0.8 },
    { midi: 72, beat: 7.18, duration: 0.32, velocity: 0.74 },
    { midi: 74, beat: 7.5, duration: 1, velocity: 0.92 },
    { midi: 72, beat: 8.5, duration: 1, velocity: 0.84 },
    { midi: 79, beat: 9.5, duration: 1, velocity: 0.96 },
    { midi: 77, beat: 10.5, duration: 2, velocity: 0.9 },

    // Phrase 3: Happy Birthday dear Akilesh (C4 C4 C5 A4 F4 E4 D4)
    { midi: 72, beat: 13, duration: 0.65, velocity: 0.82 },
    { midi: 72, beat: 13.68, duration: 0.32, velocity: 0.76 },
    { midi: 84, beat: 14, duration: 1.05, velocity: 1.0 },
    { midi: 81, beat: 15, duration: 1, velocity: 0.92 },
    { midi: 77, beat: 16, duration: 1, velocity: 0.88 },
    { midi: 76, beat: 17, duration: 1, velocity: 0.84 },
    { midi: 74, beat: 18, duration: 1.7, velocity: 0.88 },

    // Phrase 4: Happy Birthday to you (Bb4 Bb4 A4 F4 G4 F4)
    { midi: 82, beat: 20, duration: 0.65, velocity: 0.9 },
    { midi: 82, beat: 20.68, duration: 0.32, velocity: 0.84 },
    { midi: 81, beat: 21, duration: 1, velocity: 0.92 },
    { midi: 77, beat: 22, duration: 1, velocity: 0.86 },
    { midi: 79, beat: 23, duration: 1, velocity: 0.94 },
    { midi: 77, beat: 24, duration: 2.6, velocity: 0.96 },
  ],
  bass: [
    { midi: 53, beat: 1, duration: 2.2 }, // F
    { midi: 48, beat: 4, duration: 2.2 }, // C
    { midi: 48, beat: 7.5, duration: 2.2 }, // C
    { midi: 53, beat: 10.5, duration: 2.2 }, // F
    { midi: 53, beat: 14, duration: 2.2 }, // F
    { midi: 58, beat: 17, duration: 2.2 }, // Bb
    { midi: 53, beat: 21, duration: 1.5 }, // F
    { midi: 48, beat: 23, duration: 1.0 }, // C
    { midi: 53, beat: 24, duration: 3.0 }, // F
  ],
  chords: [
    { beat: 1, midis: [60, 65, 69], duration: 2.8 }, // F
    { beat: 4, midis: [58, 64, 67], duration: 2.8 }, // C7
    { beat: 7.5, midis: [60, 64, 67], duration: 2.8 }, // C
    { beat: 10.5, midis: [60, 65, 69], duration: 2.8 }, // F
    { beat: 14, midis: [60, 65, 69], duration: 2.8 }, // F7/F
    { beat: 17, midis: [62, 65, 70], duration: 2.6 }, // Bb
    { beat: 21, midis: [60, 65, 69], duration: 1.8 }, // F
    { beat: 23, midis: [58, 64, 67], duration: 1.0 }, // C7
    { beat: 24, midis: [60, 65, 69, 72], duration: 3.2 }, // Fmaj sparkle
  ],
};

// Romantic dreamy starlight lullaby in C major / Am / F / G
const LULLABY_SCORE: SynthScore = {
  bpm: 84,
  totalBeats: 24,
  melody: [
    { midi: 76, beat: 0, duration: 1.2, velocity: 0.72 }, // E5
    { midi: 79, beat: 1, duration: 1.0, velocity: 0.78 }, // G5
    { midi: 84, beat: 2, duration: 1.4, velocity: 0.85 }, // C6
    { midi: 83, beat: 3, duration: 1.0, velocity: 0.74 }, // B5
    { midi: 81, beat: 4, duration: 1.8, velocity: 0.76 }, // A5

    { midi: 79, beat: 6, duration: 1.2, velocity: 0.75 }, // G5
    { midi: 76, beat: 7, duration: 1.0, velocity: 0.72 }, // E5
    { midi: 77, beat: 8, duration: 1.4, velocity: 0.8 }, // F5
    { midi: 76, beat: 9, duration: 1.0, velocity: 0.72 }, // E5
    { midi: 74, beat: 10, duration: 1.8, velocity: 0.75 }, // D5

    { midi: 76, beat: 12, duration: 1.0, velocity: 0.76 }, // E5
    { midi: 77, beat: 13, duration: 1.0, velocity: 0.78 }, // F5
    { midi: 79, beat: 14, duration: 1.4, velocity: 0.84 }, // G5
    { midi: 81, beat: 15, duration: 1.0, velocity: 0.8 }, // A5
    { midi: 79, beat: 16, duration: 1.8, velocity: 0.78 }, // G5

    { midi: 76, beat: 18, duration: 1.0, velocity: 0.74 }, // E5
    { midi: 74, beat: 19, duration: 1.0, velocity: 0.72 }, // D5
    { midi: 72, beat: 20, duration: 3.4, velocity: 0.82 }, // C5
  ],
  bass: [
    { midi: 48, beat: 0, duration: 2.8 }, // C
    { midi: 45, beat: 3, duration: 2.8 }, // Am
    { midi: 41, beat: 6, duration: 2.8 }, // F
    { midi: 43, beat: 9, duration: 2.8 }, // G
    { midi: 48, beat: 12, duration: 2.8 }, // C
    { midi: 41, beat: 15, duration: 2.8 }, // F
    { midi: 43, beat: 18, duration: 2.0 }, // G
    { midi: 48, beat: 20, duration: 3.8 }, // C
  ],
  chords: [
    { beat: 0, midis: [60, 64, 67], duration: 2.8 },
    { beat: 3, midis: [57, 60, 64], duration: 2.8 },
    { beat: 6, midis: [57, 60, 65], duration: 2.8 },
    { beat: 9, midis: [59, 62, 67], duration: 2.8 },
    { beat: 12, midis: [60, 64, 67], duration: 2.8 },
    { beat: 15, midis: [57, 60, 65], duration: 2.8 },
    { beat: 18, midis: [59, 62, 67], duration: 2.0 },
    { beat: 20, midis: [60, 64, 67, 72], duration: 3.8 },
  ],
};

function createShimmerReverb(ctx: AudioContext): ConvolverNode {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * 2.1);
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let channel = 0; channel < 2; channel++) {
    const channelData = impulse.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      const decay = Math.pow(1 - i / length, 2.6);
      channelData[i] = (Math.random() * 2 - 1) * decay * 0.35;
    }
  }

  const convolver = ctx.createConvolver();
  convolver.buffer = impulse;
  return convolver;
}

class BirthdayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private frequencyData: Uint8Array<ArrayBuffer> | null = null;

  private loopTimer: number | null = null;
  private progressTimer: number | null = null;
  private currentBuiltinId: BuiltInTrackId = "birthday-song";
  private isPlayingSynth = false;
  private loopStartedAt = 0;
  private activeOscillators: OscillatorNode[] = [];

  private volume = 0.72;
  private muted = false;

  private mediaEl: HTMLAudioElement | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;
  private isPlayingUpload = false;

  private onProgressCallback: ((progress: number) => void) | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;
      this.frequencyData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 0.82;

      const reverb = createShimmerReverb(this.ctx);
      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = 0.36;

      this.dryGain.connect(this.masterGain);
      reverb.connect(this.wetGain);
      this.wetGain.connect(this.masterGain);

      // Connect reverb feed node helper via dryGain tap
      this.dryGain.connect(reverb);

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  public setOnProgress(cb: ((progress: number) => void) | null) {
    this.onProgressCallback = cb;
  }

  public setVolume(next: number) {
    this.volume = Math.max(0, Math.min(1, next));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
    if (this.mediaEl) {
      this.mediaEl.volume = 1; // routed through masterGain when Web Audio attached
      this.mediaEl.muted = this.muted;
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
    if (this.mediaEl) {
      this.mediaEl.muted = muted;
    }
  }

  public getFrequencyLevels(barCount = 32): number[] {
    if (!this.analyser || !this.frequencyData) {
      return new Array(barCount).fill(0.08);
    }
    this.analyser.getByteFrequencyData(this.frequencyData);
    const levels: number[] = [];
    const usableBins = Math.min(40, this.frequencyData.length);
    for (let i = 0; i < barCount; i++) {
      const idx = Math.floor((i / barCount) * usableBins);
      const val = this.frequencyData[idx] / 255;
      levels.push(Math.max(0.06, Math.min(1, val * 1.15)));
    }
    return levels;
  }

  private playBellNote(midi: number, startTime: number, duration: number, velocity = 0.8) {
    if (!this.ctx || !this.dryGain) return;
    const freq = midiToHz(midi);

    // Warm music-box fundamental
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    // Delicate bell overtone
    const overtone = this.ctx.createOscillator();
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    const env = this.ctx.createGain();
    const peak = 0.16 * velocity;
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(peak, startTime + 0.015);
    env.gain.exponentialRampToValueAtTime(peak * 0.42, startTime + 0.22);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.35, duration * 1.25));

    const overEnv = this.ctx.createGain();
    overEnv.gain.setValueAtTime(0.0001, startTime);
    overEnv.gain.exponentialRampToValueAtTime(peak * 0.24, startTime + 0.01);
    overEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.min(0.65, duration * 0.8));

    osc.connect(env);
    overtone.connect(overEnv);
    env.connect(this.dryGain);
    overEnv.connect(this.dryGain);

    osc.start(startTime);
    overtone.start(startTime);
    const stopAt = startTime + Math.max(0.4, duration * 1.35);
    osc.stop(stopAt);
    overtone.stop(stopAt);

    this.activeOscillators.push(osc, overtone);
    osc.onended = () => {
      this.activeOscillators = this.activeOscillators.filter((o) => o !== osc && o !== overtone);
    };
  }

  private playWarmPadNote(midi: number, startTime: number, duration: number, gainPeak = 0.038) {
    if (!this.ctx || !this.dryGain) return;
    const freq = midiToHz(midi);

    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(gainPeak, startTime + 0.14);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    env.connect(this.dryGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
    this.activeOscillators.push(osc);
    osc.onended = () => {
      this.activeOscillators = this.activeOscillators.filter((o) => o !== osc);
    };
  }

  private scheduleSynthLoop(score: SynthScore) {
    if (!this.ctx || !this.isPlayingSynth) return;
    const secPerBeat = 60 / score.bpm;
    const now = this.ctx.currentTime + 0.08;
    this.loopStartedAt = performance.now();

    for (const note of score.melody) {
      this.playBellNote(note.midi, now + note.beat * secPerBeat, note.duration * secPerBeat, note.velocity ?? 0.8);
    }

    for (const bassNote of score.bass) {
      this.playWarmPadNote(bassNote.midi, now + bassNote.beat * secPerBeat, bassNote.duration * secPerBeat, 0.07);
    }

    for (const chord of score.chords) {
      // Gentle broken harp arpeggio
      chord.midis.forEach((midi, idx) => {
        this.playWarmPadNote(
          midi,
          now + (chord.beat + idx * 0.18) * secPerBeat,
          chord.duration * secPerBeat,
          0.032
        );
      });
    }

    const totalMs = score.totalBeats * secPerBeat * 1000;
    this.loopTimer = window.setTimeout(() => {
      if (this.isPlayingSynth) {
        this.scheduleSynthLoop(score);
      }
    }, totalMs);

    if (this.progressTimer) window.clearInterval(this.progressTimer);
    this.progressTimer = window.setInterval(() => {
      if (!this.isPlayingSynth || !this.onProgressCallback) return;
      const elapsed = performance.now() - this.loopStartedAt;
      this.onProgressCallback(Math.min(1, (elapsed % totalMs) / totalMs));
    }, 120);
  }

  public playBuiltin(id: BuiltInTrackId) {
    this.stop();
    this.ensureContext();
    this.currentBuiltinId = id;
    this.isPlayingSynth = true;
    const score = id === "birthday-song" ? BIRTHDAY_SCORE : LULLABY_SCORE;
    this.scheduleSynthLoop(score);
  }

  public async playUpload(objectUrl: string) {
    this.stop();
    const ctx = this.ensureContext();

    if (!this.mediaEl) {
      this.mediaEl = new Audio();
      this.mediaEl.crossOrigin = "anonymous";
      this.mediaEl.loop = true;
      this.mediaEl.addEventListener("timeupdate", () => {
        if (this.mediaEl && this.mediaEl.duration > 0 && this.onProgressCallback && this.isPlayingUpload) {
          this.onProgressCallback(this.mediaEl.currentTime / this.mediaEl.duration);
        }
      });
    }

    if (!this.mediaSource && this.masterGain) {
      this.mediaSource = ctx.createMediaElementSource(this.mediaEl);
      this.mediaSource.connect(this.masterGain);
    }

    if (this.mediaEl.src !== objectUrl) {
      this.mediaEl.src = objectUrl;
    }

    this.mediaEl.muted = this.muted;
    this.isPlayingUpload = true;
    await this.mediaEl.play();
  }

  public stop() {
    this.isPlayingSynth = false;
    this.isPlayingUpload = false;

    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.progressTimer !== null) {
      window.clearInterval(this.progressTimer);
      this.progressTimer = null;
    }

    for (const osc of this.activeOscillators) {
      try {
        osc.stop();
      } catch {
        // already stopped
      }
    }
    this.activeOscillators = [];

    if (this.mediaEl && !this.mediaEl.paused) {
      this.mediaEl.pause();
    }
  }

  public getCurrentBuiltin(): BuiltInTrackId {
    return this.currentBuiltinId;
  }
}

export const birthdayAudio = new BirthdayAudioEngine();

// Pick the most natural, warm female voice available in the browser as fallback
export function pickBestFemaleVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const preferredNames = [
    "Samantha",
    "Google UK English Female",
    "Microsoft Aria Online (Natural)",
    "Microsoft Jenny Online (Natural)",
    "Ava",
    "Allison",
    "Moira",
    "Karen",
    "Victoria",
    "Tessa",
    "Fiona",
    "Microsoft Zira",
    "Google US English",
    "Veena",
  ];

  for (const name of preferredNames) {
    const exact = voices.find((v) => v.name.toLowerCase().includes(name.toLowerCase()));
    if (exact) return exact;
  }

  const femaleEnglish = voices.find(
    (v) =>
      v.lang.startsWith("en") &&
      /female|woman|girl|samantha|aria|jenny|karen|zira|susan|heera|neerja/i.test(v.name)
  );
  if (femaleEnglish) return femaleEnglish;

  return voices.find((v) => v.lang.startsWith("en")) || voices[0];
}
