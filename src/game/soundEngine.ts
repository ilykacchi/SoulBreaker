// Procedural Retro Arcade Web Audio Synthesizer for SOUL BREAKER
// Zero external audio files — 100% deterministic Web Audio API synthesis

class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private musicEnabled = true;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmMode: 'hub' | 'arena' | 'boss' | null = null;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) {
      this.stopBgm();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopBgm();
    }
  }

  private getCtx(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public unlock() {
    this.getCtx();
  }

  public tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.04,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;
    try {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freqStart), start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);
      gain.gain.setValueAtTime(Math.max(0.0001, volume), start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.015);
    } catch {
      // ignore Web Audio edge errors
    }
  }

  public noise(duration: number, volume = 0.045, filterFreq = 900, delay = 0) {
    const ctx = this.getCtx();
    if (!ctx) return;
    try {
      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const start = ctx.currentTime + delay;
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq, start);
      filter.frequency.exponentialRampToValueAtTime(120, start + duration);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(start);
      src.stop(start + duration + 0.01);
    } catch {
      // ignore Web Audio edge errors
    }
  }

  // --- UI & Screen Chimes ---
  public playTitleStart() {
    this.tone(440, 440, 0.07, 'square', 0.045, 0);
    this.tone(554.37, 554.37, 0.07, 'square', 0.045, 0.06);
    this.tone(659.25, 659.25, 0.07, 'square', 0.045, 0.12);
    this.tone(880, 1174.66, 0.22, 'triangle', 0.06, 0.18);
  }

  public playMenuMove() {
    this.tone(380, 520, 0.04, 'triangle', 0.025);
  }

  public playMenuSelect() {
    this.tone(540, 920, 0.07, 'triangle', 0.04);
  }

  public playMenuBack() {
    this.tone(380, 210, 0.06, 'triangle', 0.03);
  }

  public playPurchase() {
    this.tone(660, 660, 0.06, 'square', 0.04, 0);
    this.tone(880, 880, 0.06, 'square', 0.04, 0.06);
    this.tone(1320, 1760, 0.16, 'triangle', 0.055, 0.12);
  }

  public playError() {
    this.tone(190, 110, 0.12, 'sawtooth', 0.045);
  }

  // --- Combat & Gameplay FX ---
  public playPlayerFire(pitchStart: number, pitchEnd: number, wave: OscillatorType, level: number) {
    this.tone(pitchStart + level * 32, pitchEnd, 0.055, wave, 0.026);
    this.noise(0.028, 0.014, 2400);
  }

  public playDash(hasShockwave = false) {
    this.tone(620, 1480, 0.11, 'triangle', 0.045);
    this.noise(0.11, 0.025, 1800);
    if (hasShockwave) {
      this.tone(920, 280, 0.18, 'sawtooth', 0.04, 0.02);
    }
  }

  public playEnemyHit() {
    this.tone(340, 170, 0.035, 'triangle', 0.022);
    this.noise(0.025, 0.015, 1200);
  }

  public playEnemyKill(tier = 1) {
    const base = Math.max(120, 240 - tier * 18);
    this.tone(base, 42, 0.16, 'sawtooth', 0.045);
    this.noise(0.16, 0.045, 950);
  }

  public playEnemyAbility(kind: 'laser' | 'warp' | 'split' | 'mine' | 'shield' | 'gravity') {
    if (kind === 'laser') {
      this.tone(880, 1320, 0.09, 'sawtooth', 0.025);
    } else if (kind === 'warp') {
      this.tone(520, 1240, 0.09, 'sine', 0.03);
    } else if (kind === 'split') {
      this.tone(420, 760, 0.08, 'square', 0.03);
    } else if (kind === 'mine') {
      this.tone(300, 140, 0.12, 'square', 0.03);
      this.noise(0.1, 0.03, 700);
    } else if (kind === 'shield') {
      this.tone(740, 520, 0.05, 'triangle', 0.028);
    } else {
      this.tone(160, 95, 0.14, 'sine', 0.035);
    }
  }

  public playPickup(kind: 'credit' | 'repair' | 'overdrive') {
    if (kind === 'repair') {
      this.tone(523.25, 659.25, 0.07, 'triangle', 0.045, 0);
      this.tone(783.99, 1046.5, 0.12, 'triangle', 0.05, 0.06);
    } else if (kind === 'overdrive') {
      this.tone(587.33, 880, 0.06, 'square', 0.04, 0);
      this.tone(880, 1174.66, 0.06, 'square', 0.04, 0.05);
      this.tone(1174.66, 1760, 0.14, 'square', 0.045, 0.1);
    } else {
      this.tone(987.77, 1318.51, 0.07, 'square', 0.028);
    }
  }

  public playPlayerHit() {
    this.tone(175, 48, 0.22, 'sawtooth', 0.075);
    this.noise(0.22, 0.065, 700);
  }

  public playPlayerDeath() {
    this.tone(260, 32, 0.48, 'sawtooth', 0.085);
    this.noise(0.45, 0.08, 600);
    this.tone(140, 28, 0.5, 'square', 0.06, 0.15);
  }

  public playDetermination() {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, idx) => {
      this.tone(n, n * 1.02, 0.12, 'triangle', 0.05, idx * 0.055);
    });
  }

  public playWaveStart() {
    this.tone(330, 440, 0.08, 'triangle', 0.035, 0);
    this.tone(440, 660, 0.12, 'triangle', 0.04, 0.08);
  }

  public playBossIntro(bossIndex = 1) {
    // Twin warning klaxon + ominous low synth + heroic chord
    const root = 110 + (bossIndex % 5) * 14;
    this.tone(480, 240, 0.22, 'sawtooth', 0.055, 0);
    this.tone(480, 240, 0.22, 'sawtooth', 0.055, 0.26);
    this.tone(root, root * 0.98, 0.45, 'square', 0.05, 0.52);
    this.tone(root * 1.5, root * 1.5, 0.42, 'sawtooth', 0.04, 0.56);
    this.tone(root * 2, root * 2.5, 0.5, 'triangle', 0.045, 0.64);
    this.noise(0.35, 0.045, 650, 0.5);
  }

  public playBossDefeat() {
    this.noise(0.55, 0.09, 800, 0);
    this.tone(220, 40, 0.45, 'sawtooth', 0.08, 0);
    const fanfare = [523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((n, idx) => {
      this.tone(n, n, 0.16, 'square', 0.04, 0.35 + idx * 0.09);
    });
  }

  // --- Subtle Retro Arcade Pulse Loop ---
  public startBgm(mode: 'hub' | 'arena' | 'boss') {
    if (!this.enabled || !this.musicEnabled || typeof window === 'undefined') return;
    if (this.bgmMode === mode && this.bgmTimer !== null) return;
    this.stopBgm();
    this.bgmMode = mode;
    this.bgmStep = 0;

    const intervalMs = mode === 'boss' ? 155 : mode === 'arena' ? 185 : 280;
    const arenaBass = [110, 110, 130.81, 110, 146.83, 130.81, 98, 130.81];
    const bossBass = [92.5, 92.5, 110, 123.47, 92.5, 138.59, 110, 82.41];
    const hubArp = [220, 261.63, 329.63, 392, 329.63, 261.63, 196, 293.66];

    this.bgmTimer = window.setInterval(() => {
      if (!this.enabled || !this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const step = this.bgmStep++;
      if (this.bgmMode === 'hub') {
        const note = hubArp[step % hubArp.length];
        this.tone(note, note * 0.99, 0.14, 'triangle', 0.011);
      } else if (this.bgmMode === 'boss') {
        const bass = bossBass[step % bossBass.length];
        this.tone(bass, bass * 0.96, 0.11, 'sawtooth', 0.016);
        if (step % 4 === 0) {
          this.noise(0.04, 0.01, 500);
        }
      } else {
        const bass = arenaBass[step % arenaBass.length];
        this.tone(bass, bass * 0.97, 0.1, 'triangle', 0.015);
        if (step % 2 === 1) {
          this.tone(bass * 2, bass * 2, 0.05, 'square', 0.006);
        }
      }
    }, intervalMs);
  }

  public stopBgm() {
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
    }
    this.bgmTimer = null;
    this.bgmMode = null;
  }
}

export const soundEngine = new RetroSoundEngine();
