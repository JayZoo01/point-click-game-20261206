// Synthesized sound: no audio files, no network. A tiny WebAudio kit —
// a soft chime for picking something up, a low thunk for a lock, a warm
// chord when the lamp catches, and a distant horn when the light returns.
// Audio only starts after the player's first click, as browsers require.

let audioCtx = null;
let muted = false;

function ensure() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function tone(freq, at, dur, type, gain) {
  const ac = audioCtx;
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, ac.currentTime + at);
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

// kind: pickup | unlock | talk | error | light | win
export function chime(kind) {
  if (muted) return;
  if (!ensure()) return;
  if (kind === 'pickup') {
    tone(660, 0, 0.18, 'sine', 0.12);
    tone(990, 0.07, 0.22, 'sine', 0.1);
  } else if (kind === 'unlock') {
    tone(220, 0, 0.12, 'square', 0.06);
    tone(330, 0.09, 0.16, 'square', 0.06);
    tone(440, 0.18, 0.2, 'sine', 0.09);
  } else if (kind === 'talk') {
    tone(392, 0, 0.12, 'triangle', 0.07);
    tone(523, 0.06, 0.14, 'triangle', 0.06);
  } else if (kind === 'error') {
    tone(160, 0, 0.16, 'sawtooth', 0.05);
  } else if (kind === 'light') {
    tone(523, 0, 0.3, 'sine', 0.1);
    tone(659, 0.1, 0.3, 'sine', 0.1);
    tone(784, 0.2, 0.5, 'sine', 0.12);
  } else if (kind === 'win') {
    tone(196, 0, 0.9, 'sine', 0.12);
    tone(294, 0.05, 0.9, 'sine', 0.1);
    tone(392, 0.1, 1.1, 'sine', 0.1);
    tone(523, 0.2, 1.2, 'sine', 0.11);
    tone(659, 0.35, 1.4, 'sine', 0.09);
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
