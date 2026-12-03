# THE MORNING LEXICON — 90 seconds, 6 rungs, 1 front page

[![Bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/muhamadyusufseptian6-lab/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/muhamadyusufseptian6-lab/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A 1927 newspaper word game. You are **Mabel Quick**, cub reporter on the morning desk, racing **Baroness Brisk** — par is 400 points, and the press clock never waits.

## The twist

Words must grow. Print a 3-letter word, then 4, then 5, 6, 7, 8 — each word exactly one letter longer than the last. Finish the ladder and the **EXTRA EDITION** opens: the ladder restarts at 3 letters with every point doubled.

## The press clock

90 seconds on the clock. A printed word winds it **+3 seconds, plus its length**; a rejected word — too short, too long, already printed, not in the dictionary — costs **3 seconds**. At zero, the edition closes.

## The scoring

- Common letters pay 1; rare letters pay dearly — **J Q X Z pay 10, K pays 8**.
- **Gold tiles pay double** their letter.
- Streaks multiply the whole word: **×2 at 3 in a row, ×3 at 5**.

## How to play

Serve `game/` with any static server and open `index.html` in desktop Chrome — no install, no network. Click tiles that touch each other to trace a word, then **PRINT IT**. Or type letters, **Enter** to print, **Backspace** to take a letter back, **Esc** to clear. The board always hides one real word of the length the ladder wants.

## Files

- `game/index.html` — the page; `game/src/` — one file per job: `state.js` (the game), `board.js` (the 6×6 deal), `words.js` (the dictionary), `score.js` (the points), `timer.js` (the press clock), `render.js` (the paint), `input.js` (clicks and keys), `audio.js` (the newsroom sounds), `random.js` (the seeded deal), `main.js` (the wiring), `style.css` (the 1927 paper).
- `main.ts` — the hand-in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — four real renders of the game: mid-action cover, how-to-play, big combo, end of round.
