"use strict";

// Only for small valid boxes supplied by tests or the inspector. No production imports.
function enumerate(boxes) {
  if (boxes.length > 6 || boxes.reduce((n, [a, b]) => n * (b - a + 1), 1) > 100000) {
    throw new Error("Oracle budget exceeded");
  }
  const outcomes = boxes.map(() => ({ ranks: new Set(), observations: [], wins: 0, solos: 0 }));
  const orders = new Set();
  let total = 0;
  function visit(prefix) {
    if (prefix.length < boxes.length) {
      const [lo, hi] = boxes[prefix.length];
      for (let value = lo; value <= hi; value++) visit([...prefix, value]);
      return;
    }
    total++;
    const sorted = [...prefix].sort((a, b) => a - b);
    const groups = [];
    for (const value of new Set(sorted)) {
      const names = [];
      prefix.forEach((time, i) => {
        if (time === value) names.push(String.fromCharCode(65 + i));
      });
      groups.push(names.join("="));
    }
    orders.add(groups.join(">"));
    prefix.forEach((value, i) => {
      const rank = sorted.indexOf(value) + 1;
      outcomes[i].ranks.add(rank);
      outcomes[i].observations.push({ value, rank });
      if (rank === 1) {
        outcomes[i].wins++;
        if (sorted[1] !== value) outcomes[i].solos++;
      }
    });
  }
  visit([]);
  return { total, outcomes, orders };
}
if (typeof module !== "undefined") module.exports = enumerate;
