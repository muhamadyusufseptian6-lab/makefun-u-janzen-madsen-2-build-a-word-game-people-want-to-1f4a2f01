// render.js — one job: paint the game state onto the page.
// No game logic here: it reads the state and writes text and classes only.
import { formatClock } from './timer.js';
import { endRank, PAR } from './state.js';
import { cellKey } from './board.js';

export function buildBoardEl(gridEl, onTile) {
  gridEl.innerHTML = '';
  const buttons = [];
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tile';
      b.dataset.r = String(r);
      b.dataset.c = String(c);
      b.addEventListener('click', () => onTile({ r, c }));
      gridEl.appendChild(b);
      buttons.push(b);
    }
  }
  return buttons;
}

export function paintBoard(buttons, game, selection) {
  const selected = new Set(selection.map(cellKey));
  buttons.forEach((b) => {
    const r = Number(b.dataset.r), c = Number(b.dataset.c);
    const letter = game.board.grid[r][c];
    b.textContent = letter;
    b.classList.toggle('gold', game.board.gold.has(r + ',' + c));
    b.classList.toggle('picked', selected.has(r + ',' + c));
    b.classList.toggle('last', selection.length > 0 && selection[selection.length - 1].r === r && selection[selection.length - 1].c === c);
  });
}

export function render(game, els, selection, lastPlay) {
  const clock = game.timer.timeLeft;
  els.score.textContent = String(game.score);
  els.clock.textContent = formatClock(clock);
  els.clock.classList.toggle('low', clock <= 15 && game.phase === 'playing');
  els.streak.textContent = game.streak >= 3
    ? `STREAK ${game.streak} — x${game.streak >= 5 ? 3 : 2}`
    : `STREAK ${game.streak}`;
  els.streak.classList.toggle('hot', game.streak >= 3);
  els.edition.textContent = game.edition === 2 ? 'EXTRA EDITION — POINTS x2' : 'MORNING EDITION';
  els.rival.textContent = `BARONESS BRISK ${game.rivalScore}`;
  els.par.textContent = `PAR ${PAR}`;
  els.mabelBar.style.width = Math.min(100, (game.score / PAR) * 100) + '%';
  els.briskBar.style.width = Math.min(100, (game.rivalScore / PAR) * 100) + '%';

  // The ladder: 3 -> 4 -> 5 -> 6 -> 7 -> 8, current rung inked in.
  els.ladder.innerHTML = '';
  [3, 4, 5, 6, 7, 8].forEach((n, i) => {
    const span = document.createElement('span');
    span.className = 'rung' + (n === game.rung ? ' now' : '') + (n < game.rung || game.edition === 2 ? ' done' : '');
    span.textContent = String(n);
    els.ladder.appendChild(span);
    if (i < 5) {
      const arrow = document.createElement('span');
      arrow.className = 'rung-arrow';
      arrow.textContent = '→';
      els.ladder.appendChild(arrow);
    }
  });

  // The word being traced, letter by letter.
  els.tray.innerHTML = '';
  const word = selection.map((cell) => game.board.grid[cell.r][cell.c]).join('');
  if (word.length === 0) {
    els.tray.textContent = `Trace ${game.rung} letters — click tiles or type`;
    els.tray.classList.add('hint');
  } else {
    els.tray.classList.remove('hint');
    for (const ch of word) {
      const s = document.createElement('span');
      s.className = 'tray-letter';
      s.textContent = ch;
      els.tray.appendChild(s);
    }
    const need = document.createElement('span');
    need.className = 'tray-need';
    need.textContent = ` ${word.length}/${game.rung}`;
    els.tray.appendChild(need);
  }

  // Words already printed, newest first.
  els.printed.innerHTML = '';
  const recent = game.wordsPlayed.slice(-6).reverse();
  if (recent.length === 0) {
    els.printed.textContent = 'No words printed yet — the front page waits.';
  } else {
    for (const entry of recent) {
      const li = document.createElement('li');
      li.textContent = `${entry.word} — +${entry.points}${entry.edition === 2 ? ' (x2 edition)' : ''}`;
      els.printed.appendChild(li);
    }
  }

  // The wire: the newsroom ticker, last four lines.
  els.log.innerHTML = '';
  for (const line of game.log.slice(-4)) {
    const li = document.createElement('li');
    li.textContent = line;
    els.log.appendChild(li);
  }

  // The last play, big: what the last word earned.
  if (lastPlay && lastPlay.word) {
    els.pop.textContent = `+${lastPlay.points} — "${lastPlay.word}"`;
    els.pop.classList.add('show');
  } else {
    els.pop.classList.remove('show');
  }

  // End of the round.
  if (game.phase === 'over') {
    els.endScore.textContent = String(game.score);
    els.endRank.textContent = endRank(game.score);
    els.endBest.textContent = game.bestWord ? `"${game.bestWord}" — +${game.bestPoints}` : '—';
    els.endRival.textContent = `Baroness Brisk filed ${game.rivalScore}. Par was ${PAR}.`;
    els.endVerdict.textContent = game.score >= PAR
      ? 'Mabel beats the Baroness — the front page is hers!'
      : game.score >= game.rivalScore
        ? 'Mabel outscoops the Baroness, but par stands. Tomorrow, then.'
        : 'The Baroness takes the front page. Mabel sharpens her pencil.';
    els.endScreen.classList.add('show');
  } else {
    els.endScreen.classList.remove('show');
  }
}
