// input.js — one job: turn clicks and keystrokes into a traced word.
// Click a tile to add it (it must touch the last tile); click the last tile
// again to take it back. Typing a letter picks the matching tile next to the
// trace. Enter prints the word, Backspace takes a letter back, Esc clears.
import { areAdjacent, cellKey } from './board.js';

export function createInput(game, els, hooks) {
  let selection = [];

  function clearSelection() {
    selection = [];
    hooks.onChange();
  }
  function popSelection() {
    selection.pop();
    hooks.onChange();
  }
  function pushCell(cell) {
    if (selection.length === 0) {
      selection.push(cell);
      hooks.onChange();
      return;
    }
    const last = selection[selection.length - 1];
    if (last.r === cell.r && last.c === cell.c) {
      popSelection();
      return;
    }
    if (selection.some((s) => s.r === cell.r && s.c === cell.c)) return;
    if (!areAdjacent(last, cell)) {
      hooks.onBadPick();
      return;
    }
    selection.push(cell);
    hooks.onChange();
  }

  function typeLetter(ch) {
    const upper = ch.toUpperCase();
    const last = selection.length > 0 ? selection[selection.length - 1] : null;
    const candidates = [];
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        if (game.board.grid[r][c] !== upper) continue;
        if (selection.some((s) => s.r === r && s.c === c)) continue;
        const cell = { r, c };
        if (!last || areAdjacent(last, cell)) candidates.push(cell);
      }
    }
    if (candidates.length === 0) {
      hooks.onBadPick();
      return;
    }
    // Prefer a gold tile when the player types its letter.
    candidates.sort((a, b) => (game.board.gold.has(cellKey(b)) ? 1 : 0) - (game.board.gold.has(cellKey(a)) ? 1 : 0));
    pushCell(candidates[0]);
  }

  function submit() {
    if (selection.length === 0) return;
    const result = game.submitTrace(selection.slice());
    selection = [];
    hooks.onSubmit(result);
  }

  els.submitBtn.addEventListener('click', submit);
  els.clearBtn.addEventListener('click', clearSelection);
  document.addEventListener('keydown', (event) => {
    if (game.phase !== 'playing') return;
    if (/^[a-zA-Z]$/.test(event.key)) {
      typeLetter(event.key);
      event.preventDefault();
    } else if (event.key === 'Enter') {
      submit();
      event.preventDefault();
    } else if (event.key === 'Backspace') {
      popSelection();
      event.preventDefault();
    } else if (event.key === 'Escape') {
      clearSelection();
      event.preventDefault();
    }
  });

  return {
    getSelection() { return selection.slice(); },
    clearSelection,
    pushCell,
    submit,
    // Staging helper for screenshots: trace the first n letters of a word
    // through the game's own board, using the real trace rules.
    stageTrace(cells) {
      selection = [];
      for (const cell of cells) pushCell(cell);
    },
  };
}
