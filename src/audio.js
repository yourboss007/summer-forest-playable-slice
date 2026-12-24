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
    this.ensureLoop();
  }

  async ensureLoop() {
    if (!this.ctx || this.loopSource || this.renderingLoop) return;
    this.renderingLoop = true;
    try {
      this.loopBuffer = await this.renderHomeworldLoop();
      if (!this.musicOn || !this.ctx) return;
      const source = this.ctx.createBufferSource();
      source.buffer = this.loopBuffer;
      source.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 4200;
      source.connect(filter);
      filter.connect(this.musicGain);
      source.start();
      this.loopSource = source;
      this.loopFilter = filter;
    } finally {
      this.renderingLoop = false;
    }
  }

  pianoTone(ctx, dest, freq, when, duration, peak) {
    const partials = [
      [1, 1],
      [2.003, 0.42],
      [3.01, 0.16],
      [4.04, 0.07],
      [5.08, 0.03],
    ];
    partials.forEach(([ratio, amp]) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, when);
      const gain = ctx.createGain();
      const level = Math.max(0.0002, peak * amp);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(level, when + 0.008);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, level * 0.32), when + duration * 0.28);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(when);
      osc.stop(when + duration + 0.03);
    });

    const hammer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.03), ctx.sampleRate);
    const data = hammer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const noise = ctx.createBufferSource();
    noise.buffer = hammer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = Math.min(4200, freq * 6);
    filter.Q.value = 0.8;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(peak * 0.18, when);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.03);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(dest);
    noise.start(when);
  }

  harpTone(ctx, dest, freq, when, duration, peak) {
    [1, 2, 3].forEach((ratio, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq * ratio, when);
      const gain = ctx.createGain();
      const level = Math.max(0.0002, peak * [1, 0.28, 0.08][i]);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(level, when + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(when);
      osc.stop(when + duration + 0.02);
    });
  }

  async renderHomeworldLoop() {
    const sampleRate = 22050;
    const seconds = 24;
    const offline = new OfflineAudioContext(2, sampleRate * seconds, sampleRate);
    const master = offline.createGain();
    master.gain.value = 0.86;
    const left = offline.createGain();
    const right = offline.createGain();
    left.gain.value = 1;
    right.gain.value = 1;
    const merger = offline.createChannelMerger(2);
    master.connect(left);
    master.connect(right);
    left.connect(merger, 0, 0);
    right.connect(merger, 0, 1);
    merger.connect(offline.destination);

    const chords = [
      [262, 330, 392, 494],
      [220, 262, 330, 392],
      [247, 294, 370, 440],
      [196, 247, 294, 370],
      [262, 330, 392, 523],
      [175, 220, 262, 330],
    ];
    const melody = [523, 587, 659, 587, 523, 494, 440, 494, 523, 659, 587, 494, 440, 392, 440, 494, 523, 494, 440, 392, 440, 494, 523, 587];
    const bass = [131, 110, 123, 98, 131, 87];
    const harp = [784, 659, 880, 740, 698, 587];

    const air = offline.createBuffer(1, sampleRate * seconds, sampleRate);
    const airData = air.getChannelData(0);
    for (let i = 0; i < airData.length; i++) airData[i] = (Math.random() * 2 - 1) * 0.035;
    const airSrc = offline.createBufferSource();
    airSrc.buffer = air;
    const airFilter = offline.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.value = 680;
    const airGain = offline.createGain();
    airGain.gain.value = 0.22;
    airSrc.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(master);
    airSrc.start(0);

    for (let bar = 0; bar < 6; bar++) {
      const t0 = bar * 4;
      chords[bar].forEach((freq, i) => {
        const osc = offline.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.detune.value = i % 2 === 0 ? -6 : 5;
        const gain = offline.createGain();
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.032, t0 + 0.55);
        gain.gain.setValueAtTime(0.032, t0 + 3.15);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 4);
        osc.connect(gain);
        gain.connect(master);
        osc.start(t0);
        osc.stop(t0 + 4.02);
      });
      this.pianoTone(offline, master, bass[bar], t0, 2.6, 0.15);
      this.pianoTone(offline, master, bass[bar] * 1.5, t0 + 2, 2.1, 0.08);
      this.harpTone(offline, master, harp[bar], t0 + 1.15, 1.6, 0.045);
      this.harpTone(offline, master, harp[bar] * 1.25, t0 + 2.7, 1.4, 0.035);
    }

    melody.forEach((freq, i) => {
      this.pianoTone(offline, master, freq, i * 1.0, 1.55, 0.1);
    });

    const rendered = await offline.startRendering();
    const fade = Math.floor(sampleRate * 1.2);
    for (let ch = 0; ch < rendered.numberOfChannels; ch++) {
      const data = rendered.getChannelData(ch);
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        const end = data.length - fade + i;
        data[end] = data[end] * (1 - t) + data[i] * t;
      }
    }
    return rendered;
  }

  update(dt, frost = 0) {
    if (!this.ctx || !this.musicOn) return;
    this.frostMix = frost;
    this.streakTimer = Math.max(0, this.streakTimer - dt);
    if (this.loopSource) {
      this.loopSource.playbackRate.value = frost > 0.45 ? 0.86 : 1;
    }
    if (this.loopFilter) {
      this.loopFilter.frequency.value = frost > 0.45 ? 1400 : 4200;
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
