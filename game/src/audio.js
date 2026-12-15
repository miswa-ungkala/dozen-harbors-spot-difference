// Tiny WebAudio chimes — synthesized, so the game ships zero audio files
// and works fully offline. Created lazily on the first user gesture.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, gain) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain || 0.12, ac.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export const sfx = {
  found(combo) { tone(660 + combo * 60, 0, 0.16); tone(990 + combo * 60, 0.07, 0.2); },
  wrong() { tone(180, 0, 0.22, 'square', 0.06); },
  hint() { tone(880, 0, 0.14, 'triangle'); tone(1174, 0.1, 0.18, 'triangle'); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle')); },
  click() { tone(520, 0, 0.06, 'triangle', 0.05); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
