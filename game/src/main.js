// main.js — one job: start the game and keep it running.
// Wires state, board, input, sound and paint together; runs the press clock;
// stages the demo states the screenshots are taken from (?demo=cover|combo|end
// plays the real game to that state, then freezes the clock).
import { createGame } from './state.js';
import { findTrace } from './board.js';
import { buildBoardEl, paintBoard, render } from './render.js';
import { createInput } from './input.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '7');
const demo = params.get('demo') || '';

const game = createGame(seed);
let frozen = false;
let lastPlay = null;
let lastPlayTimer = 0;

const els = {
  score: document.getElementById('score'),
  clock: document.getElementById('clock'),
  streak: document.getElementById('streak'),
  edition: document.getElementById('edition'),
  rival: document.getElementById('rival'),
  par: document.getElementById('par'),
  mabelBar: document.getElementById('mabel-bar'),
  briskBar: document.getElementById('brisk-bar'),
  ladder: document.getElementById('ladder'),
  tray: document.getElementById('tray'),
  printed: document.getElementById('printed'),
  log: document.getElementById('log'),
  pop: document.getElementById('pop'),
  submitBtn: document.getElementById('submit-btn'),
  clearBtn: document.getElementById('clear-btn'),
  howto: document.getElementById('howto'),
  startBtn: document.getElementById('start-btn'),
  endScreen: document.getElementById('end'),
  endScore: document.getElementById('end-score'),
  endRank: document.getElementById('end-rank'),
  endBest: document.getElementById('end-best'),
  endRival: document.getElementById('end-rival'),
  endVerdict: document.getElementById('end-verdict'),
  againBtn: document.getElementById('again-btn'),
};

const buttons = buildBoardEl(document.getElementById('board'), (cell) => {
  if (game.phase !== 'playing') return;
  input.pushCell(cell);
  sfx.click();
});

function paint() {
  paintBoard(buttons, game, input.getSelection());
  render(game, els, input.getSelection(), lastPlay);
}

const input = createInput(game, els, {
  onChange() { paint(); },
  onBadPick() { sfx.badPick(); },
  onSubmit(result) {
    if (result.accepted) {
      lastPlay = result;
      lastPlayTimer = 2.5;
      sfx.accept();
    } else {
      sfx.reject();
    }
    paint();
  },
});

els.startBtn.addEventListener('click', () => {
  game.begin();
  els.howto.classList.remove('show');
  sfx.click();
  paint();
});
els.againBtn.addEventListener('click', () => window.location.reload());

// ---- demo staging: the real game, played to a chosen moment, clock frozen ----
function playWords(n) {
  for (let i = 0; i < n; i++) {
    const trace = findTrace(game.board.grid, game.board.hiddenWord);
    if (!trace) break;
    game.submitTrace(trace);
  }
}
function windClockTo(seconds) {
  let guard = 0;
  while (game.timer.timeLeft > seconds && guard++ < 600) game.timer.tick(1);
}
function stagePartial(word, letters) {
  const trace = findTrace(game.board.grid, word);
  if (trace) input.stageTrace(trace.slice(0, letters));
}

if (demo === 'cover') {
  game.begin();
  els.howto.classList.remove('show');
  playWords(3);
  windClockTo(67);
  stagePartial(game.board.hiddenWord, 3);
  frozen = true;
} else if (demo === 'combo') {
  game.begin();
  els.howto.classList.remove('show');
  playWords(5);
  windClockTo(41);
  stagePartial(game.board.hiddenWord, 4);
  frozen = true;
} else if (demo === 'end') {
  game.begin();
  els.howto.classList.remove('show');
  playWords(6);
  windClockTo(0);
  game.tick(0);
  frozen = true;
  if (game.phase === 'over') sfx.fanfare();
}
// The how-to screen is the default: the overlay shows over a fresh board.

// ---- the press clock ----
let lastTickSecond = -1;
let prev = performance.now();
function frame(now) {
  const dt = Math.min(0.25, (now - prev) / 1000);
  prev = now;
  if (!frozen && game.phase === 'playing') {
    game.tick(dt);
    const whole = Math.ceil(game.timer.timeLeft);
    if (whole !== lastTickSecond) {
      lastTickSecond = whole;
      if (whole <= 10 && whole > 0) sfx.tick();
    }
  }
  if (lastPlayTimer > 0) {
    lastPlayTimer -= dt;
    if (lastPlayTimer <= 0) lastPlay = null;
  }
  paint();
  requestAnimationFrame(frame);
}

paint();
requestAnimationFrame(frame);

window.__LEXICON__ = { game, input, paint };
