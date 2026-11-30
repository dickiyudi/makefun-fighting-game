// Ember Clash — all sound, made with WebAudio oscillators and noise.
// No audio files anywhere: every thud, whoosh, clang and bell is synthesised here.
let audioCtx = null;
let masterGain = null;
let muted = false;

/** Create (or resume) the audio context. Call from a user gesture first. */
export function ensureAudio() {
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.35;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return true;
  } catch {
    return false;
  }
}

export function setMuted(value) {
  muted = !!value;
  if (masterGain) masterGain.gain.value = muted ? 0 : 0.35;
}

function tone(freqStart, freqEnd, duration, type, volume, delay = 0) {
  if (!audioCtx || !masterGain || muted) return;
  const t0 = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t0 + duration);
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

function noiseBurst(duration, volume, filterFreq, delay = 0) {
  if (!audioCtx || !masterGain || muted) return;
  const t0 = audioCtx.currentTime + delay;
  const len = Math.max(1, Math.floor(audioCtx.sampleRate * duration));
  const buffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  src.start(t0);
}

/** Short low thud for a punch landing. */
export function playPunch() {
  tone(160, 55, 0.12, 'sine', 0.9);
  noiseBurst(0.08, 0.5, 900);
}

/** Airy whoosh plus a heavier thud for a kick landing. */
export function playKick() {
  noiseBurst(0.16, 0.45, 2400);
  tone(120, 40, 0.18, 'sine', 1.0, 0.05);
  noiseBurst(0.1, 0.6, 700, 0.05);
}

/** Bright metallic clang for a blocked hit. */
export function playBlock() {
  tone(1180, 900, 0.1, 'square', 0.22);
  tone(1760, 1500, 0.14, 'triangle', 0.25, 0.01);
  noiseBurst(0.05, 0.25, 5200);
}

/** Big gong for a knockout, with a low boom underneath. */
export function playKo() {
  tone(520, 480, 0.9, 'triangle', 0.5);
  tone(780, 740, 0.7, 'sine', 0.35, 0.02);
  tone(90, 30, 0.8, 'sine', 1.0);
  noiseBurst(0.35, 0.5, 500);
}

/** Round-start bell. */
export function playBell() {
  tone(880, 860, 0.5, 'sine', 0.5);
  tone(1320, 1300, 0.4, 'sine', 0.25, 0.01);
}

/** Soft tick when the timer hits its last seconds. */
export function playTick() {
  tone(1000, 1000, 0.05, 'square', 0.12);
}

/** Rising whoosh for a jump. */
export function playJump() {
  noiseBurst(0.12, 0.2, 1600);
}

/** Cheerful arpeggio for the winner screen. */
export function playWin() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => tone(freq, freq, 0.28, 'triangle', 0.35, i * 0.11));
}
