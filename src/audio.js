export class GameAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.muted = false;
    this.musicOn = false;
    this.musicTimer = 0;
    this.step = 0;
    this.streak = 0;
    this.streakTimer = 0;
    this.frostMix = 0;
  }

  async unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.22;
      this.sfxGain.gain.value = 0.55;
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.musicGain.connect(this.master);
      this.sfxGain.connect(this.master);
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    if (!this.musicOn) this.startMusic();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.9;
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  now() {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  envGain(duration, peak = 0.3, attack = 0.01) {
    const g = this.ctx.createGain();
    const t = this.now();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    g.connect(this.sfxGain);
    return g;
  }

  tone(freq, duration, type = 'sine', peak = 0.22, dest = null) {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const g = dest || this.envGain(duration, peak);
    o.connect(g);
    o.start();
    o.stop(this.now() + duration + 0.02);
  }

  noise(duration, peak = 0.12, hp = 800) {
    if (!this.ctx) return;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * duration, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = hp;
    const g = this.envGain(duration, peak, 0.005);
    src.connect(filter);
    filter.connect(g);
    src.start();
  }

  gem(value = 1) {
    if (!this.ctx) return;
    this.streak = this.streakTimer > 0 ? this.streak + 1 : 0;
    this.streakTimer = 0.55;
    const base = 740 + Math.min(this.streak, 8) * 55 + value * 6;
    this.tone(base, 0.12, 'triangle', 0.2);
    this.tone(base * 1.5, 0.16, 'sine', 0.12);
    if (this.streak > 0 && this.streak % 3 === 0) {
      this.tone(base * 2, 0.18, 'sine', 0.1);
    }
  }

  flame() {
    this.noise(0.18, 0.16, 400);
    this.tone(180, 0.16, 'sawtooth', 0.05);
  }

  charge() {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator();
    o.type = 'sawtooth';
    const t = this.now();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.18);
    const g = this.envGain(0.22, 0.12);
    o.connect(g);
    o.start();
    o.stop(t + 0.24);
    this.noise(0.16, 0.08, 200);
  }

  flap() {
    this.noise(0.08, 0.07, 600);
    this.tone(220, 0.08, 'triangle', 0.05);
  }

  jump() {
    this.tone(320, 0.1, 'square', 0.06);
    this.tone(480, 0.12, 'triangle', 0.05);
  }

  hover() {
    this.tone(520, 0.14, 'sine', 0.1);
    this.tone(780, 0.18, 'triangle', 0.08);
  }

  shatter() {
    this.noise(0.28, 0.18, 900);
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.22, 'triangle', 0.16), i * 70);
    });
  }

  zoe() {
    [880, 1174, 1568, 2093].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.16, 'sine', 0.12), i * 50);
    });
  }

  portal() {
    this.tone(196, 0.4, 'sine', 0.1);
    this.tone(294, 0.5, 'triangle', 0.08);
    this.noise(0.4, 0.05, 1200);
  }

  egg() {
    [659, 784, 988, 1318].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.2, 'triangle', 0.14), i * 80);
    });
  }

  wall() {
    this.noise(0.25, 0.2, 300);
    this.tone(90, 0.2, 'square', 0.08);
  }

  hurt() {
    this.tone(180, 0.16, 'sawtooth', 0.08);
  }

  startMusic() {
    this.musicOn = true;
    this.step = 0;
    this.musicTimer = 0;
  }

  update(dt, frost = 0) {
    if (!this.ctx || !this.musicOn) return;
    this.frostMix = frost;
    this.streakTimer = Math.max(0, this.streakTimer - dt);
    const tempo = frost > 0.45 ? 0.72 : 0.52;
    this.musicTimer += dt;
    if (this.musicTimer >= tempo) {
      this.musicTimer -= tempo;
      this.playMusicStep(this.step++, frost);
    }
  }

  piano(freq, duration, peak, when = this.now()) {
    const partials = [
      [1, 1],
      [2, 0.38],
      [3, 0.14],
      [4.02, 0.06],
    ];
    partials.forEach(([ratio, amp]) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, when);
      const gain = this.ctx.createGain();
      const level = Math.max(0.0001, peak * amp);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(level, when + 0.012);
      gain.gain.exponentialRampToValueAtTime(level * 0.35, when + duration * 0.28);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(when);
      osc.stop(when + duration + 0.02);
    });
  }

  pad(freqs, duration, peak, when = this.now()) {
    freqs.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, when);
      osc.detune.setValueAtTime(i % 2 === 0 ? -4 : 5, when);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(peak, when + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(when);
      osc.stop(when + duration + 0.02);
    });
  }

  playMusicStep(step, frost) {
    const t = this.now();
    const icy = frost > 0.45;
    const melody = icy
      ? [392, 440, 494, 440, 370, 392, 330, 370]
      : [523, 587, 659, 784, 659, 587, 523, 494, 523, 659, 587, 494, 440, 494, 523, 587];
    const bass = icy
      ? [98, 98, 110, 110, 87, 87, 98, 98]
      : [131, 147, 165, 147, 131, 123, 131, 147];
    const chords = icy
      ? [[196, 233, 294], [175, 220, 262], [196, 247, 294], [165, 208, 247]]
      : [[262, 330, 392], [220, 262, 330], [247, 294, 370], [196, 247, 294]];

    const note = melody[step % melody.length];
    this.piano(note, icy ? 1.15 : 0.95, icy ? 0.07 : 0.11, t);

    if (step % 2 === 0) {
      this.piano(bass[Math.floor(step / 2) % bass.length], 1.35, icy ? 0.08 : 0.1, t);
    }

    if (step % 4 === 0) {
      this.pad(chords[Math.floor(step / 4) % chords.length], 2.1, icy ? 0.025 : 0.035, t);
    }

    if (!icy && step % 8 === 6) {
      this.piano(note * 2, 0.55, 0.04, t + 0.18);
    }
  }
}
