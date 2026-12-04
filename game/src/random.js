// DOUBLE DUTY — mulberry32 seeded RNG.
// Deterministic shuffles: the same seed always deals the same pairs,
// so screenshots are reproducible and a bug can be replayed exactly.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fisher-Yates shuffle that consumes only the given RNG — never Math.random.
export function shuffled(array, rng) {
  const out = array.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

// A seed from the URL (?seed=) or from the clock for a fresh run.
export function seedFromQuery(search) {
  const params = new URLSearchParams(search || '');
  const raw = params.get('seed');
  if (raw !== null && raw !== '' && Number.isFinite(Number(raw))) {
    return Number(raw) >>> 0;
  }
  return (Date.now() % 2147483647) >>> 0;
}
