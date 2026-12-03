// state.js — one job: the game itself, as pure state.
// The ladder: each printed word must be exactly one letter longer than the
// last (3, 4, 5, 6, 7, 8), then the EXTRA EDITION restarts the ladder at 3
// with every point doubled. Mabel Quick files against Baroness Brisk, par 400.
import { createRng } from './random.js';
import { dealBoard, traceCellsToWord } from './board.js';
import { isWord } from './words.js';
import { scoreWord } from './score.js';
import { createTimer } from './timer.js';

export const PAR = 400;
export const RUNGS = [3, 4, 5, 6, 7, 8];
export const START_SECONDS = 90;

const RIVAL_LINES = [
  'Baroness Brisk files from the docks!',
  'Brisk scoops the mayoral race!',
  'The Baroness smells a front page!',
  'Brisk dictates 40 words a minute!',
  'The Baroness beats the noon deadline!',
];

export function endRank(score) {
  if (score >= PAR) return 'EDITOR-IN-CHIEF';
  if (score >= 300) return 'STAR REPORTER';
  if (score >= 200) return 'STAFF WRITER';
  if (score >= 100) return 'CUB REPORTER';
  return 'COPY BOY';
}

export function createGame(seed) {
  const rng = createRng(seed);
  const timer = createTimer(START_SECONDS);
  const game = {
    seed,
    phase: 'howto', // howto -> playing -> over
    edition: 1,
    rung: 3,
    score: 0,
    streak: 0,
    bestWord: null,
    bestPoints: 0,
    wordsPlayed: [],
    usedWords: new Set(),
    board: dealBoard(rng, 3),
    timer,
    rivalScore: 0,
    rivalName: 'Baroness Brisk',
    log: ['Mabel Quick takes the desk. The press clock reads 01:30.'],

    begin() {
      if (game.phase === 'howto') game.phase = 'playing';
      return game;
    },
    nextRungLength() { return game.rung; },
    isOver() { return game.phase === 'over' || timer.isOut(); },

    submitTrace(cells) {
      if (!cells || cells.length === 0) return { accepted: false, reason: 'empty' };
      const word = traceCellsToWord(game.board.grid, cells);
      return game.submitWord(word, cells);
    },

    submitWord(word, cells = []) {
      const upper = String(word).toUpperCase();
      if (game.usedWords.has(upper)) {
        game.streak = 0;
        timer.addReject();
        game.log.push(`"${upper}" already printed — the editor strikes it. -3s.`);
        return { accepted: false, reason: 'repeat', word: upper };
      }
      if (upper.length < game.rung) {
        game.streak = 0;
        timer.addReject();
        game.log.push(`"${upper}" is too short — the ladder wants ${game.rung} letters. -3s.`);
        return { accepted: false, reason: 'too-short', word: upper };
      }
      if (upper.length > game.rung) {
        game.streak = 0;
        timer.addReject();
        game.log.push(`"${upper}" is too long — the ladder wants ${game.rung} letters. -3s.`);
        return { accepted: false, reason: 'too-long', word: upper };
      }
      if (!isWord(upper)) {
        game.streak = 0;
        timer.addReject();
        game.log.push(`"${upper}" is not in the dictionary — the typesetter laughs. -3s.`);
        return { accepted: false, reason: 'not-a-word', word: upper };
      }
      // Accepted: score it, wind the clock, climb the ladder.
      const newStreak = game.streak + 1;
      const scored = scoreWord(upper, cells, game.board.gold, newStreak, game.edition);
      game.streak = newStreak;
      game.score += scored.total;
      game.usedWords.add(upper);
      game.wordsPlayed.push({ word: upper, points: scored.total, edition: game.edition });
      if (scored.total > game.bestPoints) {
        game.bestPoints = scored.total;
        game.bestWord = upper;
      }
      timer.addAccept(upper.length);
      game.rivalScore += 14 + rng.int(28);
      if (game.wordsPlayed.length % 2 === 0) {
        game.log.push(rng.pick(RIVAL_LINES) + ` Brisk: ${game.rivalScore}.`);
      }
      game.log.push(`"${upper}" prints! +${scored.total} points${scored.mult > 1 ? ` (streak x${scored.mult})` : ''}${scored.goldLetters > 0 ? `, gold tile x2` : ''}. +${3 + upper.length}s.`);
      // Climb the ladder, or open the EXTRA EDITION.
      if (game.rung === 8) {
        game.edition = 2;
        game.rung = 3;
        game.log.push('EXTRA EDITION! The ladder restarts at 3 letters — every point doubled!');
      } else {
        game.rung += 1;
      }
      game.board = dealBoard(rng, game.rung, game.usedWords);
      if (timer.isOut()) game.phase = 'over';
      return { accepted: true, word: upper, points: scored.total, streak: game.streak, edition: game.edition };
    },

    tick(dt) {
      if (game.phase !== 'playing') return;
      timer.tick(dt);
      if (timer.isOut()) {
        game.phase = 'over';
        game.log.push(`Time! Mabel files ${game.score} points against par ${PAR}.`);
      }
    },
  };
  return game;
}
