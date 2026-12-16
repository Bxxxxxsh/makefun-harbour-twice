// Tiny synthesized harbour sounds — no audio files, everything is an
// oscillator with a short envelope. Created lazily on the first click so
// the browser's autoplay rules stay happy.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export const sounds = {
  found(streak = 1) {
    const base = 660 + Math.min(streak - 1, 6) * 60;
    tone(base, 0, 0.18, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.24, 'sine', 0.14);
  },
  miss() { tone(174, 0, 0.22, 'triangle', 0.14); },
  hint() { tone(1180, 0, 0.3, 'sine', 0.1); tone(1560, 0.12, 0.34, 'sine', 0.08); },
  bell() {
    // The harbour bell when a round is won.
    tone(880, 0, 0.7, 'sine', 0.16);
    tone(1320, 0, 0.5, 'sine', 0.07);
    tone(880, 0.32, 0.9, 'sine', 0.14);
    tone(1760, 0.32, 0.6, 'sine', 0.05);
  },
  foghorn() { tone(110, 0, 0.8, 'sawtooth', 0.07); tone(165, 0, 0.8, 'sawtooth', 0.04); },
};
