/**
 * AUDIO ENGINE FOR HIMALAYAN WEDDING INVITATION
 * ==============================================
 * Starts the configured soundtrack automatically on page load using a DOM-mounted
 * <audio autoplay loop> element, falling back to silent gesture-unlock listeners
 * only if the visitor's browser blocks unmuted autoplay prior to interaction.
 */

class MountainAudioEngine {
  private ctx: AudioContext | null = null;
  private isEnabled: boolean = true;
  private userMuted: boolean = false;
  private timerId: number | null = null;
  private gainNode: GainNode | null = null;
  private customAudio: HTMLAudioElement | null = null;
  private customAudioUrl: string = "";
  private listeners: Set<(playing: boolean) => void> = new Set();
  private unlockAttached: boolean = false;

  // Pentatonic mountain raga frequencies (Raga Bhupali)
  private notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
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
    this.listeners.forEach((cb) => cb(this.isEnabled && !this.userMuted));
  }

  private handleUnlockGesture = () => {
    if (this.userMuted) {
      this.detachUnlockListeners();
      return;
    }
    this.tryPlayCustomAudio();
  };

  private attachUnlockListeners() {
    if (this.unlockAttached || typeof window === 'undefined') return;
    this.unlockAttached = true;
    window.addEventListener('click', this.handleUnlockGesture, { capture: true, passive: true });
    window.addEventListener('touchend', this.handleUnlockGesture, { capture: true, passive: true });
    window.addEventListener('pointerup', this.handleUnlockGesture, { capture: true, passive: true });
    window.addEventListener('keydown', this.handleUnlockGesture, { capture: true, passive: true });
    window.addEventListener('wheel', this.handleUnlockGesture, { capture: true, passive: true });
  }

  private detachUnlockListeners() {
    if (!this.unlockAttached || typeof window === 'undefined') return;
    this.unlockAttached = false;
    window.removeEventListener('click', this.handleUnlockGesture, { capture: true });
    window.removeEventListener('touchend', this.handleUnlockGesture, { capture: true });
    window.removeEventListener('pointerup', this.handleUnlockGesture, { capture: true });
    window.removeEventListener('keydown', this.handleUnlockGesture, { capture: true });
    window.removeEventListener('wheel', this.handleUnlockGesture, { capture: true });
  }

  private tryPlayCustomAudio() {
    if (!this.customAudio || this.userMuted) return;
    if (!this.customAudio.paused) {
      this.detachUnlockListeners();
      return;
    }

    this.customAudio
      .play()
      .then(() => {
        if (this.userMuted) {
          this.customAudio?.pause();
          return;
        }
        this.detachUnlockListeners();
      })
      .catch(() => {
        // Browser enforced autoplay policy before first interaction; stay armed silently
        if (!this.userMuted) {
          this.attachUnlockListeners();
        }
      });
  }

  public attachAudioElement(audioEl: HTMLAudioElement | null, customUrl?: string) {
    if (!audioEl || !customUrl) return;
    this.customAudioUrl = customUrl;
    this.customAudio = audioEl;
    this.customAudio.volume = 0.65;
    this.customAudio.loop = true;

    if (!this.userMuted) {
      this.isEnabled = true;
      this.notifyListeners();
      this.tryPlayCustomAudio();
    }
  }

  public init(customUrl?: string, autoStart: boolean = true) {
    if (customUrl && this.customAudioUrl !== customUrl && !this.customAudio) {
      this.customAudioUrl = customUrl;
      const audio = new Audio(customUrl);
      audio.loop = true;
      audio.autoplay = true;
      audio.preload = 'auto';
      audio.volume = 0.65;
      audio.setAttribute('playsinline', 'true');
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
    this.isEnabled = true;
    this.notifyListeners();

    if (this.customAudio && this.customAudioUrl) {
      this.tryPlayCustomAudio();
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
      if (!this.isEnabled || this.userMuted) return;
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
    this.isEnabled = false;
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
    if (this.getIsPlaying()) {
      this.pause();
      return false;
    } else {
      this.play();
      return true;
    }
  }

  public getIsPlaying(): boolean {
    return this.isEnabled && !this.userMuted;
  }
}

export const audioEngine = new MountainAudioEngine();
