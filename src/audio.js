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
    const tempo = frost > 0.45 ? 0.42 : 0.28;
    this.musicTimer += dt;
    if (this.musicTimer >= tempo) {
      this.musicTimer -= tempo;
      this.playMusicStep(this.step++, frost);
    }
  }

  playMusicStep(step, frost) {
    const t = this.now();
    const melody = frost > 0.45
      ? [523, 587, 659, 587, 494, 523, 440, 494]
      : [659, 784, 880, 784, 698, 659, 587, 659, 784, 988, 880, 784, 698, 659, 587, 523];
    const bass = frost > 0.45
      ? [130, 130, 146, 146, 110, 110, 123, 123]
      : [130, 164, 196, 164, 146, 174, 196, 220];
    const note = melody[step % melody.length];
    const b = bass[Math.floor(step / 2) % bass.length];

    const marimba = this.ctx.createOscillator();
    marimba.type = 'triangle';
    marimba.frequency.value = note;
    const mg = this.ctx.createGain();
    mg.gain.setValueAtTime(0.0001, t);
    mg.gain.exponentialRampToValueAtTime(frost > 0.45 ? 0.08 : 0.14, t + 0.01);
    mg.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    marimba.connect(mg);
    mg.connect(this.musicGain);
    marimba.start(t);
    marimba.stop(t + 0.26);

    if (step % 2 === 0) {
      const bassOsc = this.ctx.createOscillator();
      bassOsc.type = 'sine';
      bassOsc.frequency.value = b;
      const bg = this.ctx.createGain();
      bg.gain.setValueAtTime(0.0001, t);
      bg.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
      bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      bassOsc.connect(bg);
      bg.connect(this.musicGain);
      bassOsc.start(t);
      bassOsc.stop(t + 0.42);
    }

    if (step % 4 === 2) {
      const hat = this.ctx.createBufferSource();
      const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.05, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      hat.buffer = buffer;
      const hg = this.ctx.createGain();
      hg.gain.value = 0.04;
      hat.connect(hg);
      hg.connect(this.musicGain);
      hat.start(t);
    }
  }
}
