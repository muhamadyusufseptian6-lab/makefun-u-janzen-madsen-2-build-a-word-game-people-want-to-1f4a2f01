// timer.js — one job: the press clock.
// Ninety seconds on the clock. A printed word buys 3 seconds plus its length;
// a rejected word costs 3 seconds. At zero the edition closes.
export function createTimer(startSeconds) {
  let timeLeft = startSeconds;
  return {
    get timeLeft() { return timeLeft; },
    tick(dt) {
      timeLeft = Math.max(0, timeLeft - dt);
    },
    addAccept(wordLength) {
      timeLeft += 3 + wordLength;
    },
    addReject() {
      timeLeft = Math.max(0, timeLeft - 3);
    },
    isOut() {
      return timeLeft <= 0;
    },
  };
}

export function formatClock(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
