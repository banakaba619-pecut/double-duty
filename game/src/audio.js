// DOUBLE DUTY — WebAudio synth sounds, no audio files.
// Every effect is a few oscillators, so the game ships zero bytes of audio
// and never makes a network request. Created lazily on first user gesture
// (browsers block audio before interaction); silent until then.

let ctx = null;
let muted = false;

function audioCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

export function ensureAudio() {
  const ac = audioCtx();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = Boolean(value);
  return muted;
}

function tone({ freq = 440, freqEnd = null, dur = 0.12, type = 'sine', gain = 0.12, at = 0 }) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  try {
    const t0 = ac.currentTime + at;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    // Audio is decoration; a failure must never break the game.
  }
}

export function playClick() {
  tone({ freq: 660, dur: 0.06, type: 'triangle', gain: 0.06 });
}

export function playType() {
  tone({ freq: 520, dur: 0.045, type: 'triangle', gain: 0.05 });
}

export function playDing() {
  // Correct answer: bright two-note chime.
  tone({ freq: 880, dur: 0.14, type: 'sine', gain: 0.12 });
  tone({ freq: 1318.5, dur: 0.22, type: 'sine', gain: 0.1, at: 0.09 });
}

export function playPerfect() {
  // Perfect (first try): the chime plus a high sparkle.
  playDing();
  tone({ freq: 1760, dur: 0.25, type: 'sine', gain: 0.08, at: 0.18 });
}

export function playBuzz() {
  // Wrong answer: low descending buzz.
  tone({ freq: 220, freqEnd: 110, dur: 0.28, type: 'sawtooth', gain: 0.07 });
}

export function playTick() {
  tone({ freq: 980, dur: 0.04, type: 'square', gain: 0.035 });
}

export function playLevelClear() {
  // Little fanfare: ascending major arpeggio.
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => tone({ freq, dur: 0.22, type: 'triangle', gain: 0.11, at: i * 0.11 }));
}

export function playGameOver() {
  const notes = [392, 329.63, 261.63, 196];
  notes.forEach((freq, i) => tone({ freq, dur: 0.3, type: 'triangle', gain: 0.09, at: i * 0.16 }));
}
