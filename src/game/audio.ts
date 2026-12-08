class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'square',
    gainVal = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        now + duration
      );
    }

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public jump() {
    this.tone(280, 560, 0.12, 'square', 0.07);
  }

  public bounce() {
    this.tone(240, 820, 0.22, 'triangle', 0.11);
  }

  public phonePickup() {
    this.tone(740, 987, 0.08, 'square', 0.06, 0);
    this.tone(987, 1318, 0.12, 'square', 0.06, 0.06);
  }

  public flagshipPickup() {
    this.tone(523.25, 523.25, 0.09, 'triangle', 0.1, 0);
    this.tone(659.25, 659.25, 0.09, 'triangle', 0.1, 0.08);
    this.tone(783.99, 783.99, 0.09, 'triangle', 0.1, 0.16);
    this.tone(1046.5, 1046.5, 0.26, 'triangle', 0.12, 0.24);
  }

  public heartPickup() {
    this.tone(440, 660, 0.14, 'sine', 0.1, 0);
    this.tone(660, 880, 0.16, 'sine', 0.1, 0.1);
  }

  public secretFound() {
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, idx) => {
      this.tone(n, n, 0.12, 'triangle', 0.09, idx * 0.07);
    });
  }

  public stomp() {
    this.tone(360, 140, 0.1, 'sawtooth', 0.08);
    this.tone(420, 620, 0.1, 'square', 0.06, 0.05);
  }

  public hurt() {
    this.tone(220, 75, 0.22, 'sawtooth', 0.11);
  }

  public switchClick() {
    this.tone(600, 900, 0.08, 'square', 0.07);
  }

  public levelClear() {
    const melody = [
      { f: 523.25, d: 0.1, t: 0 },
      { f: 659.25, d: 0.1, t: 0.1 },
      { f: 783.99, d: 0.1, t: 0.2 },
      { f: 1046.5, d: 0.28, t: 0.3 },
      { f: 783.99, d: 0.1, t: 0.56 },
      { f: 1046.5, d: 0.35, t: 0.68 },
    ];
    melody.forEach((m) => this.tone(m.f, m.f, m.d, 'triangle', 0.1, m.t));
  }

  public gameOver() {
    const melody = [
      { f: 392, d: 0.16, t: 0 },
      { f: 349.23, d: 0.16, t: 0.16 },
      { f: 329.63, d: 0.16, t: 0.32 },
      { f: 261.63, d: 0.38, t: 0.48 },
    ];
    melody.forEach((m) => this.tone(m.f, m.f * 0.95, m.d, 'sawtooth', 0.07, m.t));
  }

  public uiClick() {
    this.tone(660, 880, 0.05, 'sine', 0.05);
  }
}

export const sound = new SoundEngine();
