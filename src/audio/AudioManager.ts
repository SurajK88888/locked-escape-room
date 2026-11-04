export class AudioManager {
  private ctx: AudioContext | null = null;
  private ambientGain: GainNode | null = null;
  private isMuted: boolean = false;
  private volume: number = 0.7;
  private ambientStarted: boolean = false;
  private platformForceMuted: boolean = false;

  public unlockAndStartAmbient(): void {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (!this.ambientStarted && this.ctx) {
        this.startAmbientDrone();
      }
    } catch {
      // Audio failures must never block gameplay
    }
  }

  private startAmbientDrone(): void {
    if (!this.ctx || this.ambientStarted) return;
    try {
      this.ambientStarted = true;
      const now = this.ctx.currentTime;

      const masterGain = this.ctx.createGain();
      masterGain.gain.setValueAtTime(this.getEffectiveGain(0.045), now);
      masterGain.connect(this.ctx.destination);
      this.ambientGain = masterGain;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(55, now);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(82.41, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(160, now);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(masterGain);

      osc1.start(now);
      osc2.start(now);
    } catch {
      // Ignore audio errors
    }
  }

  private getEffectiveGain(base: number): number {
    if (this.isMuted || this.platformForceMuted) return 0;
    return Math.max(0, Math.min(1, base * this.volume));
  }

  private updateAmbientGain(): void {
    if (!this.ctx || !this.ambientGain) return;
    try {
      this.ambientGain.gain.setTargetAtTime(
        this.getEffectiveGain(0.045),
        this.ctx.currentTime,
        0.08,
      );
    } catch {
      // Ignore
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    this.updateAmbientGain();
  }

  public setPlatformMuted(muted: boolean): void {
    this.platformForceMuted = muted;
    this.updateAmbientGain();
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    this.updateAmbientGain();
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getVolume(): number {
    return this.volume;
  }

  public playSelectSound(): void {
    this.playTone(420, 580, 0.09, 'triangle', 0.14);
  }

  public playHoverSound(): void {
    this.playTone(310, 340, 0.035, 'sine', 0.04);
  }

  public playBackSound(): void {
    this.playTone(460, 290, 0.08, 'sine', 0.11);
  }

  public playDrawerSound(): void {
    this.playTone(140, 195, 0.18, 'sawtooth', 0.09);
  }

  public playWheelClickSound(): void {
    this.playTone(680, 520, 0.045, 'square', 0.08);
  }

  public playKeyPickupSound(): void {
    this.playChord([783.99, 987.77, 1318.51], 0.05, 0.22, 'triangle', 0.15);
  }

  public playCorrectPuzzleSound(): void {
    this.playChord([440, 554.37, 659.25, 880], 0.07, 0.35, 'sine', 0.17);
  }

  public playIncorrectAnswerSound(): void {
    this.playChord([196, 185], 0.09, 0.24, 'sawtooth', 0.12);
  }

  public playHiddenCompartmentSound(): void {
    this.playTone(110, 220, 0.42, 'triangle', 0.16);
  }

  public playMechanicalAlignSound(): void {
    this.playTone(520, 640, 0.07, 'triangle', 0.12);
  }

  public playDoorUnlockSound(): void {
    this.playChord([293.66, 369.99, 440, 587.33], 0.08, 0.45, 'triangle', 0.18);
  }

  public playVictorySound(): void {
    this.playChord(
      [440, 554.37, 659.25, 880, 1108.73],
      0.1,
      0.65,
      'sine',
      0.2,
    );
  }

  public playClueDiscoveredSound(): void {
    this.playChord([440, 554.37, 659.25], 0.07, 0.28, 'sine', 0.14);
  }

  private playChord(
    notes: number[],
    stepDelay: number,
    duration: number,
    type: OscillatorType,
    baseGain: number,
  ): void {
    if (!this.ctx || this.isMuted || this.platformForceMuted) return;
    try {
      const now = this.ctx.currentTime;
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + idx * stepDelay);
        gain.gain.setValueAtTime(0.0001, now + idx * stepDelay);
        gain.gain.exponentialRampToValueAtTime(
          Math.max(0.001, this.getEffectiveGain(baseGain)),
          now + idx * stepDelay + 0.02,
        );
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          now + idx * stepDelay + duration,
        );
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * stepDelay);
        osc.stop(now + idx * stepDelay + duration + 0.02);
      });
    } catch {
      // Ignore
    }
  }

  private playTone(
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    baseGain: number,
  ): void {
    if (!this.ctx || this.isMuted || this.platformForceMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        now + duration,
      );

      const targetGain = Math.max(0.0001, this.getEffectiveGain(baseGain));
      gain.gain.setValueAtTime(targetGain, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch {
      // Ignore
    }
  }
}
