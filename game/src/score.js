// score.js — one job: turn a word into points.
// Rare letters pay 8-10, a gold tile doubles its letter, a hot streak multiplies
// the whole word (x2 at 3 in a row, x3 at 5), and the EXTRA EDITION doubles all.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 10, K: 8, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 10,
  Y: 4, Z: 10,
};

export function letterValue(ch) {
  return LETTER_VALUES[ch.toUpperCase()] ?? 1;
}

export function streakMultiplier(streak) {
  if (streak >= 5) return 3;
  if (streak >= 3) return 2;
  return 1;
}

// cells: [{r, c}] the traced tiles, in word order. gold: Set of "r,c" keys.
// streak: the streak count INCLUDING this word. edition: 1, or 2 in EXTRA EDITION.
export function scoreWord(word, cells, gold, streak, edition) {
  const upper = word.toUpperCase();
  let base = 0;
  let goldLetters = 0;
  for (let i = 0; i < upper.length; i++) {
    let value = letterValue(upper[i]);
    const cell = cells ? cells[i] : null;
    if (gold && cell && gold.has(cell.r + ',' + cell.c)) {
      value *= 2;
      goldLetters++;
    }
    base += value;
  }
  const mult = streakMultiplier(streak);
  const total = base * mult * edition;
  return { base, goldLetters, mult, edition, total };
}
