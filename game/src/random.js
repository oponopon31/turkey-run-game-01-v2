// Gobble Run v2 — a tiny seeded random source so a run (and a screenshot)
// can be replayed exactly from one number. Mulberry32: small, fast, good
// enough for spawn patterns, and it never touches Math.random.
export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  function next() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    // A float in [min, max).
    range(min, max) { return min + next() * (max - min); },
    // An integer in [min, max] inclusive.
    int(min, max) { return min + Math.floor(next() * (max - min + 1)); },
    // True with probability p.
    chance(p) { return next() < p; },
    // One element of an array, uniformly.
    pick(list) { return list[Math.floor(next() * list.length)]; },
  };
}
