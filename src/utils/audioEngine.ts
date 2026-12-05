/**
 * AUDIO ENGINE FOR HIMALAYAN WEDDING INVITATION
 * ==============================================
 * Plays the configured wedding soundtrack by default (with seamless first-gesture
 * unlock when browsers block unmuted autoplay before interaction) and provides
 * sound effects for interactive cards, scavenger hunt, and reveals.
 */

class MountainAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private userMuted: boolean = false;
  private timerId: number | null = null;
  private gainNode: GainNode | null = null;
  private customAudio: HTMLAudioElement | null = null;
  private customAudioUrl: string = "";
  private listeners: Set<(playing: boolean) => void> = new Set();
  private unlockAttached: boolean = false;

  // Pentatonic mountain raga frequencies (Raga Bhupali: Sa, Re, Ga, Pa, Dha)
  private notes = [
    261.63, // C4
    293.66, // D4
    329.63, // E4
    392.00, // G4
    440.00, // A4
    523.25, // C5
    587.33, // D5
    659.25, // E5
  ];

  private melodySeq = [0, 1, 2, 4, 3, 2, 4, 5, 4, 2, 1, 0, 2, 4, 3, 1];
  private step = 0;

  constructor() {}

  public subscribe(listener: (playing: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((cb) => cb(this.isPlaying));
  }

  private handleFirstGesture = () => {
    this.detachUnlockListeners();
    if (!this.userMuted && this.isPlaying && this.customAudio && this.customAudio.paused) {
      this.customAudio.play().catch(() => {});
    }
  };

  private attachUnlockListeners() {
    if (this.unlockAttached || typeof window === 'undefined') return;
    this.unlockAttached = true;
    window.addEventListener('pointerdown', this.handleFirstGesture, { passive: true });
    window.addEventListener('touchstart', this.handleFirstGesture, { passive: true });
    window.addEventListener('keydown', this.handleFirstGesture, { passive: true });
  }

  private detachUnlockListeners() {
    if (!this.unlockAttached || typeof window === 'undefined') return;
    this.unlockAttached = false;
    window.removeEventListener('pointerdown', this.handleFirstGesture);
    window.removeEventListener('touchstart', this.handleFirstGesture);
    window.removeEventListener('keydown', this.handleFirstGesture);
  }

  public init(customUrl?: string, autoStart: boolean = true) {
    if (customUrl && this.customAudioUrl !== customUrl) {
      if (this.customAudio) {
        this.customAudio.pause();
      }
      this.customAudioUrl = customUrl;
      this.customAudio = new Audio(customUrl);
      this.customAudio.loop = true;
      this.customAudio.preload = 'auto';
      this.customAudio.volume = 0.65;
      this.customAudio.onerror = () => {
        // Only fall back to synth if audio file itself fails to load
        if (this.isPlaying && !this.userMuted) {
          this.startSynthMelody();
        }
      };
    }

    if (autoStart && !this.userMuted) {
      this.play();
    }
  }

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.setValueAtTime(0.18, this.ctx.currentTime);
      this.gainNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Soft mountain flute note generator
  private playFluteNote(freq: number, duration: number = 2.0) {
    if (!this.ctx || !this.gainNode) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const vibrato = this.ctx.createOscillator();
    const vibratoGain = this.ctx.createGain();
    vibrato.frequency.setValueAtTime(5, now);
    vibratoGain.gain.setValueAtTime(freq * 0.015, now);
    vibrato.connect(vibratoGain);
    vibratoGain.connect(osc.frequency);
    vibrato.start(now);
    vibrato.stop(now + duration);

    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.3, now + 0.4);
    noteGain.gain.exponentialRampToValueAtTime(0.15, now + duration * 0.6);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(noteGain);
    osc2.connect(noteGain);
    noteGain.connect(this.gainNode);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration);
    osc2.stop(now + duration);
  }

  // Santoor / Bell pluck
  public playPluck(freq: number = 523.25) {
    this.ensureContext();
    if (!this.ctx || !this.gainNode) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const pluckGain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    pluckGain.gain.setValueAtTime(0.3, now);
    pluckGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

    osc.connect(pluckGain);
    pluckGain.connect(this.gainNode);

    osc.start(now);
    osc.stop(now + 1.2);
  }

  // Diya discovery sound
  public playDiyaChime() {
    this.ensureContext();
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playPluck(freq);
      }, idx * 120);
    });
  }

  // Confetti celebration fan-fare
  public playCelebrationChime() {
    this.ensureContext();
    if (!this.ctx) return;
    const chord = [392.0, 493.88, 587.33, 783.99];
    chord.forEach((freq, idx) => {
      setTimeout(() => {
        this.playPluck(freq);
      }, idx * 80);
    });
  }

  public play() {
    this.userMuted = false;

    if (!this.isPlaying) {
      this.isPlaying = true;
      this.notifyListeners();
    }

    if (this.customAudio && this.customAudioUrl) {
      if (!this.customAudio.paused) return;
      this.customAudio.play().then(() => {
        this.detachUnlockListeners();
      }).catch(() => {
        // Browser blocked pre-interaction autoplay; keep ON state and start on first tap/key
        if (this.isPlaying && !this.userMuted) {
          this.attachUnlockListeners();
        }
      });
      return;
    }

    if (!this.timerId) {
      this.startSynthMelody();
    }
  }

  private startSynthMelody() {
    this.ensureContext();
    this.step = 0;

    const playNext = () => {
      if (!this.isPlaying) return;
      const noteIdx = this.melodySeq[this.step % this.melodySeq.length];
      const freq = this.notes[noteIdx];
      this.playFluteNote(freq, 2.4);
      this.step++;
      this.timerId = window.setTimeout(playNext, 1800);
    };

    playNext();
  }

  public pause() {
    this.userMuted = true;
    this.isPlaying = false;
    this.detachUnlockListeners();
    this.notifyListeners();
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.customAudio) {
      this.customAudio.pause();
    }
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.pause();
      return false;
    } else {
      this.play();
      return true;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export const audioEngine = new MountainAudioEngine();
