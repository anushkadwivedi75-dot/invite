/**
 * AUDIO ENGINE FOR HIMALAYAN WEDDING INVITATION
 * ==============================================
 * Attempts immediate playback on page load (starts automatically in browsers/sessions
 * that allow unmuted autoplay). Whenever a browser enforces gesture-before-audio,
 * keeps unlock listeners active across click/touchend/pointerup/keydown until
 * playback actually succeeds, while letting the user mute anytime via the pill.
 */

export type AudioStatus = 'playing' | 'awaiting-gesture' | 'muted';

class MountainAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private awaitingGesture: boolean = false;
  private userMuted: boolean = false;
  private timerId: number | null = null;
  private gainNode: GainNode | null = null;
  private customAudio: HTMLAudioElement | null = null;
  private customAudioUrl: string = "";
  private listeners: Set<(status: AudioStatus) => void> = new Set();
  private unlockAttached: boolean = false;

  // Pentatonic mountain raga frequencies (Raga Bhupali)
  private notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
  private melodySeq = [0, 1, 2, 4, 3, 2, 4, 5, 4, 2, 1, 0, 2, 4, 3, 1];
  private step = 0;

  constructor() {}

  public getStatus(): AudioStatus {
    if (this.userMuted) return 'muted';
    if (this.isPlaying) return 'playing';
    return this.awaitingGesture ? 'awaiting-gesture' : 'muted';
  }

  public subscribe(listener: (status: AudioStatus) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    const status = this.getStatus();
    this.listeners.forEach((cb) => cb(status));
  }

  private handleUnlockGesture = () => {
    if (this.userMuted) {
      this.detachUnlockListeners();
      return;
    }
    this.attemptCustomAudioPlay();
  };

  private attachUnlockListeners() {
    if (this.unlockAttached || typeof window === 'undefined') return;
    this.unlockAttached = true;
    // Listen to click, touchend, pointerup, and keydown so iOS Safari, Android Chrome,
    // and desktop browsers unlock on the very first valid activation gesture.
    // Keep listeners attached until .play() actually resolves!
    window.addEventListener('click', this.handleUnlockGesture, { capture: true, passive: true });
    window.addEventListener('touchend', this.handleUnlockGesture, { capture: true, passive: true });
    window.addEventListener('pointerup', this.handleUnlockGesture, { capture: true, passive: true });
    window.addEventListener('keydown', this.handleUnlockGesture, { capture: true, passive: true });
  }

  private detachUnlockListeners() {
    if (!this.unlockAttached || typeof window === 'undefined') return;
    this.unlockAttached = false;
    window.removeEventListener('click', this.handleUnlockGesture, { capture: true });
    window.removeEventListener('touchend', this.handleUnlockGesture, { capture: true });
    window.removeEventListener('pointerup', this.handleUnlockGesture, { capture: true });
    window.removeEventListener('keydown', this.handleUnlockGesture, { capture: true });
  }

  private attemptCustomAudioPlay() {
    if (!this.customAudio || !this.customAudioUrl || this.userMuted) return;

    if (!this.customAudio.paused) {
      this.isPlaying = true;
      this.awaitingGesture = false;
      this.detachUnlockListeners();
      this.notifyListeners();
      return;
    }

    this.customAudio
      .play()
      .then(() => {
        if (this.userMuted) {
          this.customAudio?.pause();
          return;
        }
        this.isPlaying = true;
        this.awaitingGesture = false;
        this.detachUnlockListeners();
        this.notifyListeners();
      })
      .catch(() => {
        if (!this.userMuted) {
          this.isPlaying = false;
          this.awaitingGesture = true;
          this.attachUnlockListeners();
          this.notifyListeners();
        }
      });
  }

  public init(customUrl?: string, autoStart: boolean = true) {
    if (customUrl && this.customAudioUrl !== customUrl) {
      if (this.customAudio) {
        this.customAudio.pause();
      }
      this.customAudioUrl = customUrl;
      const audio = new Audio(customUrl);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.65;
      audio.setAttribute('playsinline', 'true');
      audio.onerror = () => {
        if (!this.userMuted) {
          this.startSynthMelody();
        }
      };
      this.customAudio = audio;
    }

    if (autoStart && !this.userMuted) {
      this.play();
    }
  }

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.setValueAtTime(0.18, this.ctx.currentTime);
      this.gainNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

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

    if (this.customAudio && this.customAudioUrl) {
      this.attemptCustomAudioPlay();
      return;
    }

    this.isPlaying = true;
    this.awaitingGesture = false;
    this.notifyListeners();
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
    this.awaitingGesture = false;
    this.detachUnlockListeners();
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.customAudio) {
      this.customAudio.pause();
    }
    this.notifyListeners();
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
