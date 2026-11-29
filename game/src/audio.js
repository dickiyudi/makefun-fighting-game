// Ember Clash — synthesized sound effects (WebAudio, no audio files).
// Everything is generated at run time; the game ships no sound assets.

export class Sfx {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch (err) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  _tone(freq, dur, type, gain, slideTo) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  }

  _noise(dur, gain, lowFreq) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.ctx.destination);
    src.start(t);
  }

  punch() {
    this._noise(0.09, 0.5, 900);
    this._tone(160, 0.08, 'sine', 0.4, 70);
  }

  kick() {
    this._noise(0.14, 0.6, 600);
    this._tone(110, 0.14, 'sine', 0.5, 45);
  }

  block() {
    this._tone(720, 0.07, 'square', 0.16, 520);
    this._noise(0.05, 0.25, 3200);
  }

  ko() {
    this._noise(0.5, 0.7, 400);
    this._tone(90, 0.5, 'sine', 0.6, 30);
    this._tone(440, 0.25, 'sawtooth', 0.12, 110);
  }

  bell() {
    this._tone(880, 0.35, 'sine', 0.3);
    this._tone(1320, 0.3, 'sine', 0.15);
  }

  click() {
    this._tone(520, 0.06, 'square', 0.12, 660);
  }
}
