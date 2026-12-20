"use strict";

// Separate from the production event sweep. Both procedures use the same
// parsed windows. This one solves for time at each fixed rank.
const RankCheck = (() => {
  function windows(riders, index) {
    const peers = riders.filter((_, i) => i !== index);
    const starts = peers.map(p => p.lo).sort((a, b) => a - b);
    const ends = peers.map(p => p.hi).sort((a, b) => a - b);
    const {lo, hi} = riders[index];

    // Exactly k ahead requires k starts < t and at most k ends < t.
    // All forced finishers are eligible, so the remaining slots can be
    // filled independently. A lower bound above the upper proves a gap.
    return riders.map((_, k) => ({
      rank: k + 1,
      earliest: k === 0 ? lo : Math.max(lo, starts[k - 1] + 1),
      latest: k === peers.length ? hi : Math.min(hi, ends[k])
    }));
  }

  function verify({riders, results}) {
    if (!Array.isArray(results) || results.length !== riders.length) return false;
    return riders.every((rider, i) => {
      const row = results[i];
      const allowed = windows(riders, i).filter(w => w.earliest <= w.latest);
      if (row?.id !== rider.id || row.best !== allowed[0].rank ||
          row.worst !== allowed.at(-1).rank || !Array.isArray(row.ranks) || row.ranks.length !== allowed.length) return false;

      return allowed.every(({rank}, j) => {
        const witness = row.ranks[j];
        const times = witness?.times;
        if (witness?.rank !== rank || !Array.isArray(times) || times.length !== riders.length) return false;
        if (!riders.every(({lo, hi}, k) =>
          Number.isSafeInteger(times[k]) && lo <= times[k] && times[k] <= hi)) return false;
        const sorted = [...times].sort((a, b) => a - b);
        return sorted.indexOf(times[i]) + 1 === rank;
      });
    });
  }

  return { windows, verify };
})();
if (typeof module !== "undefined") module.exports = RankCheck;
