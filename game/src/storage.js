// DOUBLE DUTY — best score in localStorage, nothing else.
// Key is namespaced so it never collides with another game on the machine.

export const BEST_KEY = 'double-duty.best';

export function loadBest() {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    if (raw === null) return 0;
    const n = Number.parseInt(raw, 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

export function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(Math.max(0, Math.floor(score))));
    return true;
  } catch {
    return false;
  }
}

// Returns true when this score beats the stored best (and stores it).
export function recordScore(score) {
  const best = loadBest();
  if (score > best) {
    saveBest(score);
    return true;
  }
  return false;
}
