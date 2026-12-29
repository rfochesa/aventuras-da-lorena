// Todos os sons são gerados na hora, sem arquivos. Quando houver gravações em
// public/sounds, basta trocar o conteúdo destes métodos.
const NOTE = (n) => 440 * 2 ** ((n - 69) / 12);

// Melodia calma em sol maior, no espírito de viola caipira. [nota, tempos]
const MELODY = [
  [74, 1], [79, 1], [78, 0.5], [79, 0.5], [81, 1], [83, 1.5], [81, 0.5], [79, 2],
  [76, 1], [79, 1], [83, 0.5], [81, 0.5], [79, 1], [78, 1.5], [76, 0.5], [74, 2],
  [72, 1], [76, 1], [79, 0.5], [76, 0.5], [79, 1], [83, 1.5], [79, 0.5], [74, 2],
  [81, 1], [79, 1], [78, 0.5], [76, 0.5], [78, 1], [79, 3], [null, 1],
];
const CHORDS = [[55, 59, 62], [55, 59, 62], [52, 55, 59], [50, 54, 57], [48, 52, 55], [55, 59, 62], [50, 54, 57], [55, 59, 62]];

export class AudioManager {
  constructor(state) {
    this.state = state;
    this.ctx = null;
    const wake = () => this.start();
    addEventListener('pointerup', wake);
    addEventListener('keydown', wake);
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend(); else this.ctx.resume().catch(() => {});
    });
  }

  // Navegadores só liberam som depois do primeiro toque.
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume().catch(() => {}); return; }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.state.data.sound ? 0.8 : 0;
    this.master.connect(this.ctx.destination);
    this.music = this.ctx.createGain();
    this.music.gain.value = 0.16;
    this.music.connect(this.master);
    this.nextNote = this.ctx.currentTime + 0.4;
    this.nextChord = this.nextNote;
    this.step = 0; this.bar = 0; this.arp = 0;
    this.nextBird = this.ctx.currentTime + 3;
    this.timer = setInterval(() => this.schedule(), 120);
  }

  toggle() {
    const sound = !this.state.data.sound;
    this.state.update({ sound });
    if (this.master) this.master.gain.setTargetAtTime(sound ? 0.8 : 0, this.ctx.currentTime, 0.05);
    return sound;
  }

  schedule() {
    if (this.ctx.state !== 'running') return;
    const ahead = this.ctx.currentTime + 0.35;
    const beat = 0.56;
    while (this.nextNote < ahead) {
      const [n, len] = MELODY[this.step++ % MELODY.length];
      if (n) this.pluck(NOTE(n), this.nextNote, 1.3, 0.55);
      this.nextNote += len * beat;
    }
    while (this.nextChord < ahead) {
      const chord = CHORDS[Math.floor(this.arp / 4) % CHORDS.length];
      this.pluck(NOTE(chord[[0, 2, 1, 2][this.arp % 4]]), this.nextChord, 1.1, 0.35);
      this.arp++;
      this.nextChord += beat;
    }
    if (this.nextBird < ahead) {
      const t = this.nextBird, f = 2400 + Math.random() * 1400;
      const n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) this.tone({ from: f, to: f * 1.25, at: t + i * 0.13, dur: 0.09, vol: 0.025 });
      this.nextBird = t + 4 + Math.random() * 7;
    }
  }

  pluck(freq, at, dur, vol) {
    const { ctx } = this;
    const g = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(freq * 7, at);
    f.frequency.exponentialRampToValueAtTime(freq * 1.5, at + 0.35);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, at + dur);
    f.connect(g).connect(this.music);
    // Duas cordas levemente desafinadas, como na viola.
    for (const d of [-4, 5]) {
      const o = ctx.createOscillator();
      o.type = 'triangle'; o.frequency.value = freq; o.detune.value = d;
      o.connect(f); o.start(at); o.stop(at + dur);
    }
  }

  tone({ from, to = from, at = this.ctx?.currentTime, dur = 0.15, vol = 0.2, type = 'sine' }) {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + dur);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, at + dur);
    o.connect(g).connect(this.master);
    o.start(at); o.stop(at + dur + 0.02);
  }

  // "Mééé": dente de serra tremida passando por dois formantes de vogal aberta.
  bleat(pitch = 1, vol = 0.5, { wait = 0, length = 0 } = {}) {
    const { ctx } = this;
    if (!ctx) return;
    const t = ctx.currentTime + wait, dur = length || 0.65 + Math.random() * 0.25, f0 = 330 * pitch;
    const osc = ctx.createOscillator(), trem = ctx.createOscillator();
    const tremGain = ctx.createGain(), vib = ctx.createGain(), amp = ctx.createGain(), out = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f0 * 0.85, t);
    osc.frequency.linearRampToValueAtTime(f0 * 1.08, t + 0.1);
    osc.frequency.linearRampToValueAtTime(f0 * 0.88, t + dur);
    trem.frequency.value = 11 + Math.random() * 3;
    tremGain.gain.value = 0.4; vib.gain.value = f0 * 0.035;
    amp.gain.value = 0.6;
    trem.connect(tremGain).connect(amp.gain);
    trem.connect(vib).connect(osc.frequency);
    for (const [freq, q, g] of [[650 * pitch, 5, 1], [1750 * pitch, 7, 0.7], [2700, 8, 0.25]]) {
      const b = ctx.createBiquadFilter(), bg = ctx.createGain();
      b.type = 'bandpass'; b.frequency.value = freq; b.Q.value = q; bg.gain.value = g;
      osc.connect(b).connect(bg).connect(amp);
    }
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(vol, t + 0.05);
    out.gain.setValueAtTime(vol, t + dur * 0.6);
    out.gain.linearRampToValueAtTime(0, t + dur);
    amp.connect(out).connect(this.master);
    osc.start(t); trem.start(t); osc.stop(t + dur); trem.stop(t + dur);
  }

  // Risada de cabrita: "mé-hé-hé-hé", vários balidos curtos descendo de tom.
  laugh(pitch = 1, vol = 0.3, wait = 0) {
    const n = 5 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) this.bleat(pitch * (1.18 - i * 0.05 + (i % 2) * 0.05), vol * (1 - i * 0.09), { wait: wait + (i ? 0.26 + (i - 1) * 0.17 : 0), length: i ? 0.14 : 0.24 });
  }

  click() { this.tone({ from: 520, to: 780, dur: 0.09, vol: 0.16, type: 'triangle' }); }
  hop() { this.tone({ from: 260, to: 520, dur: 0.14, vol: 0.05 }); }
  // Apito de dois tons, com o tremidinho da bolinha.
  whistle() {
    const { ctx } = this;
    if (!ctx) return;
    [[0, 0.22], [0.3, 0.5]].forEach(([d, dur]) => {
      const t = ctx.currentTime + d, o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain();
      o.frequency.setValueAtTime(1750, t); o.frequency.linearRampToValueAtTime(2050, t + dur);
      l.frequency.value = 26; lg.gain.value = 90; l.connect(lg).connect(o.frequency);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.02); g.gain.setValueAtTime(0.09, t + dur * 0.7); g.gain.linearRampToValueAtTime(0, t + dur);
      o.connect(g).connect(this.master); o.start(t); l.start(t); o.stop(t + dur); l.stop(t + dur);
    });
  }
  gate(open) { this.tone({ from: open ? 170 : 240, to: open ? 260 : 150, dur: 0.35, vol: 0.05, type: 'sawtooth' }); if (!open) this.tone({ from: 130, to: 70, at: this.ctx ? this.ctx.currentTime + 0.3 : 0, dur: 0.12, vol: 0.3, type: 'triangle' }); }
  coin() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone({ from: 988, at: t, dur: 0.12, vol: 0.12, type: 'triangle' });
    this.tone({ from: 1319, at: t + 0.09, dur: 0.4, vol: 0.14, type: 'triangle' });
  }
  fanfare() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [67, 71, 74, 79, 78, 79].forEach((n, i) => this.tone({ from: NOTE(n), at: t + i * 0.13, dur: i > 4 ? 0.7 : 0.22, vol: 0.16, type: 'triangle' }));
  }
}
