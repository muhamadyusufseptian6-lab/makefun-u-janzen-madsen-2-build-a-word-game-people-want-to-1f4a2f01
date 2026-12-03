// audio.js — one job: the newsroom's small sounds, made with WebAudio.
// A pencil tap for a tile, a two-note chime for a printed word, a low buzz
// for a rejection, a tick when the press clock runs low. Silent when the
// browser has no audio (headless screenshots stay quiet).
let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, seconds, type, gainValue, when = 0) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue, ac.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + seconds);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + seconds);
  } catch {
    // A sound is never worth breaking the game over.
  }
}

export const sfx = {
  click() { tone(660, 0.06, 'square', 0.04); },
  badPick() { tone(180, 0.08, 'square', 0.03); },
  accept() { tone(523, 0.12, 'triangle', 0.08); tone(784, 0.18, 'triangle', 0.08, 0.09); },
  reject() { tone(110, 0.25, 'sawtooth', 0.06); },
  tick() { tone(880, 0.04, 'square', 0.03); },
  fanfare() { tone(523, 0.15, 'triangle', 0.08); tone(659, 0.15, 'triangle', 0.08, 0.12); tone(784, 0.3, 'triangle', 0.08, 0.24); },
};
