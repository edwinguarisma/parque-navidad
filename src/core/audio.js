/* =========================================================================
   Audio procedural: viento nocturno, grillos y una melodía navideña suave.
   Sin archivos externos; se activa con el primer gesto del usuario.
   ========================================================================= */

const N = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
};

// Jingle Bells — dominio público, arreglo sencillo.
const MELODY = [
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["G4", 1], ["C4", 1.5], ["D4", 0.5], ["E4", 4],
  ["F4", 1], ["F4", 1], ["F4", 1.5], ["F4", 0.5],
  ["F4", 1], ["E4", 1], ["E4", 1], ["E4", 0.5], ["E4", 0.5],
  ["E4", 1], ["D4", 1], ["D4", 1], ["E4", 1],
  ["D4", 2], ["G4", 2],
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["G4", 1], ["C4", 1.5], ["D4", 0.5], ["E4", 4],
  ["F4", 1], ["F4", 1], ["F4", 1.5], ["F4", 0.5],
  ["F4", 1], ["E4", 1], ["E4", 1], ["E4", 0.5], ["E4", 0.5],
  ["G4", 1], ["G4", 1], ["F4", 1], ["D4", 1],
  ["C4", 4],
];

export class ParkAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.started = false;
    this.musicTimer = null;
    this.bellBus = null;
    this.nextNote = 0;
    this.noteIndex = 0;
    this.tempo = 0.42; // segundos por pulso
    this.noiseNodes = [];
    this.cricketTimer = null;
    this._scheduler = null;
  }

  async ensure() {
    if (this.started) {
      if (this.ctx && this.ctx.state === "suspended") await this.ctx.resume();
      return;
    }
    if (this._starting) return;
    this._starting = true;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) { this._starting = false; return; }
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.55;
    this.master.connect(this.ctx.destination);

    // eco suave para la melodía
    const delay = this.ctx.createDelay(1.0);
    delay.delayTime.value = 0.28;
    const fb = this.ctx.createGain();
    fb.gain.value = 0.25;
    const wet = this.ctx.createGain();
    wet.gain.value = 0.3;
    delay.connect(fb).connect(delay);
    delay.connect(wet).connect(this.master);
    this.bellBus = this.ctx.createGain();
    this.bellBus.gain.value = 0.09;
    this.bellBus.connect(this.master);
    this.bellBus.connect(delay);

    this.startWind();
    this.startCrickets();
    this.nextNote = this.ctx.currentTime + 0.8;
    this.noteIndex = 0;
    this._scheduler = setInterval(() => this.scheduleMusic(), 120);
    this.started = true;
    this._starting = false;
    this.startWatch();
  }

  startWind() {
    const ctx = this.ctx;
    const len = 4;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    const g = ctx.createGain();
    g.gain.value = 0.16;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.08;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.06;
    lfo.connect(lfoGain).connect(g.gain);
    src.connect(filter).connect(g).connect(this.master);
    src.start();
    lfo.start();
    this.noiseNodes.push(src, lfo);
  }

  startCrickets() {
    const chirp = () => {
      if (!this.ctx || this.muted) return;
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 4100 + Math.random() * 900;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.012, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc.connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.11);
    };
    this.cricketTimer = setInterval(() => {
      if (Math.random() < 0.55) chirp();
      if (Math.random() < 0.25) setTimeout(chirp, 140);
    }, 420);
  }

  scheduleMusic() {
    if (!this.ctx || this.muted) return;
    const horizon = this.ctx.currentTime + 0.6;
    while (this.nextNote < horizon) {
      const [name, beats] = MELODY[this.noteIndex % MELODY.length];
      const freq = N[name] || 440;
      this.playBell(freq, this.nextNote, beats * this.tempo);
      this.nextNote += beats * this.tempo;
      this.noteIndex++;
    }
  }

  playBell(freq, when, dur) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.connect(this.bellBus);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.5, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(0.35, dur * 1.6));
    const o1 = ctx.createOscillator();
    o1.type = "triangle";
    o1.frequency.value = freq;
    const o2 = ctx.createOscillator();
    o2.type = "sine";
    o2.frequency.value = freq * 2.01;
    const g2 = ctx.createGain();
    g2.gain.value = 0.25;
    o1.connect(g);
    o2.connect(g2).connect(g);
    o1.start(when);
    o2.start(when);
    o1.stop(when + dur * 2.2 + 0.5);
    o2.stop(when + dur * 2.2 + 0.5);
  }

  startWatch() {
    if (this._watch) return;
    this._watch = setInterval(() => {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      if (this.nextNote < t) {
        // si la pestaña se suspendió, reanclar el planificador
        this.nextNote = t + 0.2;
      }
    }, 1000);
  }

  toggle() {
    this.muted = !this.muted;
    if (this.master) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.linearRampToValueAtTime(this.muted ? 0 : 0.55, now + 0.25);
    }
    return this.muted;
  }

  setMuted(muted) {
    if (this.muted !== muted) this.toggle();
  }

  tone(freq, dur = 0.25, type = "sine", vol = 0.08, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  ui() {
    this.tone(540, 0.08, "sine", 0.045);
    this.tone(810, 0.1, "sine", 0.032, 0.035);
  }

  chime() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.42, "sine", 0.06, i * 0.065));
  }
}
