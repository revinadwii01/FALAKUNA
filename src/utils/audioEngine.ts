import { AudioSettings } from '../types/falakuna';

class FalakunaAudioEngine {
  private ctx: AudioContext | null = null;
  private bgInterval: number | null = null;
  private isMusicPlaying = false;
  private settings: AudioSettings = {
    soundEffects: true,
    backgroundMusic: false,
    voiceNarration: true,
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public updateSettings(next: AudioSettings) {
    this.settings = next;
    if (next.backgroundMusic && !this.isMusicPlaying) {
      this.startBackgroundMusic();
    } else if (!next.backgroundMusic && this.isMusicPlaying) {
      this.stopBackgroundMusic();
    }
    if (!next.voiceNarration) {
      this.stopSpeech();
    }
  }

  public getSettings(): AudioSettings {
    return this.settings;
  }

  public playClick() {
    if (!this.settings.soundEffects) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.06);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playSuccess() {
    if (!this.settings.soundEffects) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Warm uplifting Hijaz-inspired harmonic arpeggio (D4, F#4, A4, D5)
    const notes = [293.66, 369.99, 440.0, 587.33];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.48);
    });
  }

  public playError() {
    if (!this.settings.soundEffects) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.linearRampToValueAtTime(175, now + 0.18);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playBeduk() {
    if (!this.settings.soundEffects) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.32);

    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.58);
  }

  public startBackgroundMusic() {
    if (this.isMusicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isMusicPlaying = true;
    // Gentle meditative Hijaz-scale plucked notes (D4, Eb4, F#4, G4, A4, Bb4, D5)
    const scale = [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 587.33];
    const pattern = [0, 2, 4, 3, 2, 1, 0, 4, 6, 4, 2, 0];
    let step = 0;

    const playNote = () => {
      if (!this.isMusicPlaying || !this.settings.backgroundMusic) return;
      const c = this.ensureContext();
      if (!c) return;
      const now = c.currentTime;
      const freq = scale[pattern[step % pattern.length]];
      step++;

      const osc = c.createOscillator();
      const filter = c.createBiquadFilter();
      const gain = c.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.035, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.35);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 1.4);
    };

    playNote();
    this.bgInterval = window.setInterval(playNote, 950);
  }

  public stopBackgroundMusic() {
    this.isMusicPlaying = false;
    if (this.bgInterval !== null) {
      clearInterval(this.bgInterval);
      this.bgInterval = null;
    }
  }

  public speak(text: string, force = false) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!this.settings.voiceNarration && !force) return;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';
      utterance.rate = 0.98;
      utterance.pitch = 1.03;

      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => v.lang.toLowerCase().startsWith('id'));
      if (idVoice) {
        utterance.voice = idVoice;
      }
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore if speech synthesis is blocked
    }
  }

  public stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }
}

export const audioEngine = new FalakunaAudioEngine();
