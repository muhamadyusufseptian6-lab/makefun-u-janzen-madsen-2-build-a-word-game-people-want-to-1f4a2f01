// board.js — one job: deal the 6x6 letter board and trace words across it.
// The board always hides one real word of the rung's length along a winding
// path (so the rung is always solvable); the other tiles are frequency filler.
import { COMMON } from './words.js';

export const ROWS = 6;
export const COLS = 6;

// Rough English letter frequency, for filler tiles.
const FILLER_BAG = 'AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRRSSSSTTTTTTUUUUVVWWXYYZ';

export function cellKey(cell) { return cell.r + ',' + cell.c; }

export function areAdjacent(a, b) {
  return Math.abs(a.r - b.r) <= 1 && Math.abs(a.c - b.c) <= 1 && !(a.r === b.r && a.c === b.c);
}

// A random walk of `length` cells on the 6x6 grid, never revisiting a cell.
function randomWalk(rng, length) {
  for (let attempt = 0; attempt < 300; attempt++) {
    const path = [{ r: rng.int(ROWS), c: rng.int(COLS) }];
    const seen = new Set([cellKey(path[0])]);
    while (path.length < length) {
      const last = path[path.length - 1];
      const neighbours = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = last.r + dr, nc = last.c + dc;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
          if (seen.has(nr + ',' + nc)) continue;
          neighbours.push({ r: nr, c: nc });
        }
      }
      if (neighbours.length === 0) break;
      const step = rng.pick(neighbours);
      path.push(step);
      seen.add(cellKey(step));
    }
    if (path.length === length) return path;
  }
  // Fallback (never reached in practice): a straight row.
  const row = rng.int(ROWS);
  const path = [];
  for (let i = 0; i < length; i++) path.push({ r: row, c: i });
  return path;
}

export function dealBoard(rng, length, banned = new Set()) {
  // The hidden word is one the player has not printed yet, so the rung is
  // always solvable with a fresh word (falls back to the full list if every
  // common word of this length is already used).
  const fresh = COMMON[length].filter((w) => !banned.has(w));
  const pool = fresh.length > 0 ? fresh : COMMON[length];
  const hiddenWord = rng.pick(pool);
  const path = randomWalk(rng, length);
  const grid = [];
  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) row.push(FILLER_BAG[rng.int(FILLER_BAG.length)]);
    grid.push(row);
  }
  for (let i = 0; i < path.length; i++) grid[path[i].r][path[i].c] = hiddenWord[i];
  // Two gold tiles sit ON the hidden word's path, so the seeded word can strike gold.
  const gold = new Set();
  const goldSpots = rng.shuffle(path.slice()).slice(0, 2);
  for (const spot of goldSpots) gold.add(cellKey(spot));
  return { grid, hiddenWord, path, gold, length };
}

export function traceCellsToWord(grid, cells) {
  return cells.map((cell) => grid[cell.r][cell.c]).join('');
}

// Depth-first search for a trace spelling `word` on the grid (8-way, no reuse).
export function findTrace(grid, word) {
  const target = word.toUpperCase();
  const rows = grid.length, cols = grid[0].length;
  const used = new Set();
  function dfs(r, c, i, trail) {
    if (grid[r][c] !== target[i]) return null;
    const next = trail.concat([{ r, c }]);
    if (i === target.length - 1) return next;
    used.add(r + ',' + c);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (used.has(nr + ',' + nc)) continue;
        const found = dfs(nr, nc, i + 1, next);
        if (found) return found;
      }
    }
    used.delete(r + ',' + c);
    return null;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== target[0]) continue;
      used.clear();
      const found = dfs(r, c, 0, []);
      if (found) return found;
    }
  }
  return null;
}
