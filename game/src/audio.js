// Ember Clash v3 — all seven sounds, synthesized live with WebAudio.
// No audio files are shipped: every sound is an oscillator or filtered noise
// burst built at run time, so the game stays fully offline and file-light.
// The seven sounds: punch, kick, block, jump, fireball, iceblast, bell.
export const SOUND_NAMES = ['punch', 'kick', 'block', 'jump', 'fireball', 'iceblast', 'bell'];

/** Create the sound board. The context is built lazily on the first gesture. */
export function createAudio() {
  let context = null;
  let master = null;

  function ensure() {
    if (context) {
      if (context.state === 'suspended') context.resume().catch(() => {});
      return context;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.35;
      master.connect(context.destination);
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, duration, type, volume, slideTo) {
    if (!context || !master) return;
    const now = context.currentTime;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain).connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration, volume, filterFreq) {
    if (!context || !master) return;
    const now = context.currentTime;
    const length = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = context.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    source.connect(filter).connect(gain).connect(master);
    source.start(now);
  }

  /** Play one of the seven named sounds; silent when audio is unavailable. */
  function play(name) {
    if (!context) return;
    try {
      if (name === 'punch') {
        noiseBurst(0.09, 0.9, 1400);
        tone(170, 0.12, 'sine', 0.8, 65);
      } else if (name === 'kick') {
        noiseBurst(0.12, 0.8, 900);
        tone(115, 0.2, 'sine', 0.9, 42);
      } else if (name === 'block') {
        tone(880, 0.06, 'square', 0.28);
        tone(1318, 0.05, 'square', 0.2);
        noiseBurst(0.05, 0.35, 5200);
      } else if (name === 'jump') {
        tone(290, 0.15, 'sine', 0.4, 640);
      } else if (name === 'fireball') {
        tone(240, 0.42, 'sawtooth', 0.5, 58);
        noiseBurst(0.4, 0.55, 900);
      } else if (name === 'iceblast') {
        tone(1150, 0.28, 'sine', 0.45, 1900);
        tone(1750, 0.2, 'triangle', 0.3, 2400);
        noiseBurst(0.18, 0.3, 6400);
      } else if (name === 'bell') {
        tone(659, 0.9, 'sine', 0.55);
        tone(988, 0.7, 'sine', 0.35);
        tone(1319, 0.5, 'sine', 0.2);
      }
    } catch {
      // A sound must never break the game loop.
    }
  }

  return { ensure, play, names: SOUND_NAMES };
}
