"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {analyze} = require("./engine");

const RankCheck = require("./rank-check");

const top = 999999999999999n;
const ids = Array.from({length:16}, (_, i) => String.fromCharCode(65 + i));
const cmp = (a,b) => a < b ? -1 : a > b ? 1 : 0;
const min = (a,b) => a < b ? a : b;
const max = (a,b) => a > b ? a : b;
const input = boxes => boxes.map(([lo,hi],i) => ids[i] + " " + lo + ".." + hi).reverse().join("\n");

function verifyVector(times, boxes) {
  assert.equal(times.length, boxes.length);
  return times.map((time,i) => {
    assert.ok(Number.isSafeInteger(time));
    const t = BigInt(time);
    assert.ok(boxes[i][0] <= t && t <= boxes[i][1]);
    return t;
  });
}

function verifyProfile(row, i, boxes) {
  const [lo,hi] = boxes[i];
  const peers = boxes.filter((_,j) => i !== j);
  const lows = peers.map(p => p[0]).sort(cmp);
  const highs = peers.map(p => p[1]).sort(cmp);
  // For exactly k ahead, k rival minima must be below t, and at most k
  // maxima may be below t. Every forced rival is already eligible, so
  // filling the other slots from the eligible set realizes exactly k.
  const ranks = [];
  const expectedGaps = [];
  for (let k = 0; k <= peers.length; k++) {
    const firstTick = k === 0 ? lo : max(lo, lows[k-1]+1n);
    const lastTick = k === peers.length ? hi : min(hi, highs[k]);
    if (firstTick > lastTick) continue;
    if (ranks.length && ranks.at(-1) < k) {
      expectedGaps.push({from:ranks.at(-1)+1, to:k, tick:Number(firstTick)});
    }
    ranks.push(k+1);
  }
  assert.deepEqual(row.ranks.map(w => w.rank), ranks);
  assert.equal(row.best, ranks[0]);
  assert.equal(row.worst, ranks.at(-1));
  assert.deepEqual(row.gaps.map(({from,to,tick}) => ({from,to,tick})), expectedGaps);
  assert.equal(row.id, ids[i]);
  for (const {rank,times} of row.ranks) {
    const v = verifyVector(times, boxes);
    assert.equal(1 + v.filter(t => t < v[i]).length, rank);
  }
  // Count actual winners in the two assignments most and least favorable
  // to the focal rider. Monotonicity extends these bounds to every assignment.
  const placements = [true,false].map(favorable => {
    const v = boxes.map(([a,b],j) => (j === i) === favorable ? a : b);
    const winningTick = v.reduce(min);
    const winners = v.filter(t => t === winningTick);
    return [v[i] === winners[0], v[i] === winners[0] && winners.length === 1];
  });
  [row.first,row.solo].forEach(({status},j) => {
    assert.equal(status, placements[1][j] ? "guaranteed" : placements[0][j] ? "possible" : "impossible");
  });
}

test("16-rider order statistics certify every rank, hole, winner status and witness", () => {
  const pin = t => [t,t];
  const tied = [[0n,top], ...Array(4).fill(pin(0n)), ...Array(5).fill(pin(top/2n)),
    ...Array(6).fill(pin(top-1n))];
  const cases = [tied, tied.map(([a,b]) => [top-b,top-a]),
    [pin(0n), ...Array(15).fill([1n,top])]];
  const points = [0n,1n,2n,top/2n,top/2n+1n,top-2n,top-1n,top];
  let state = 711;
  function point() {
    state = (Math.imul(1664525,state) + 1013904223) >>> 0;
    return points[state >>> 29];
  }
  for (let n = 0; n < 96; n++) {
    cases.push(ids.map(() => [point(),point()].sort(cmp)));
  }
  for (const boxes of cases) {
    const report = analyze(input(boxes));
    assert.ok(RankCheck.verify(report));
    const {results} = report;
    assert.equal(results.length, boxes.length);
    results.forEach((row,i) => verifyProfile(row,i,boxes));
  }
});

test("16-rider tie blocks certify the first impossible prefix and its stated bound", () => {
  // Backward feasibility packs each prefix as late as possible under all its
  // deadlines. The first prefix that cannot fit identifies the blocking group.
  function prefixFits(groups,boxes) {
    let latest = top+1n;
    for (const group of groups.slice().reverse()) {
      latest = group.map(i => boxes[i][1]).reduce(min,latest-1n);
      if (group.some(i => boxes[i][0] > latest)) return false;
    }
    return true;
  }
  const groups = [[15,0],[14],[1,13],[2],[12,3],[4],[11,5],[6],[10,7],[8,9]];
  const claim = groups.map(g => g.map(i => ids[i]).join("=")).join(">");
  for (const base of [0n,top-9n]) {
    for (let stop = 0; stop < groups.length; stop++) {
      for (const slack of [-1n,0n,1n]) {
        const boxes = ids.map(() => [0n,top]);
        boxes[15][0] = base+1n;
        const deadline = min(top,base+1n+BigInt(stop)+slack);
        boxes[groups[stop].at(-1)][1] = deadline;
        const result = analyze(input(boxes),claim).challenge;
        const fail = groups.findIndex((_,j) => !prefixFits(groups.slice(0,j+1),boxes));
        assert.equal(result.possible, fail < 0);
        if (fail < 0) {
          const times = verifyVector(result.times, boxes);
          const ticks = groups.map(g => {
            assert.ok(g.every(i => times[i] === times[g[0]]));
            return times[g[0]];
          });
          assert.ok(ticks.every((t,j) => j === 0 || t > ticks[j-1]));
        } else {
          const blocked = groups[fail];
          const match = /^([A-P=]+) needs at least (\d+) µs .*\. ([A-P]) must finish by (\d+) µs\.$/.exec(result.reason);
          assert.ok(match, result.reason);
          assert.equal(match[1], blocked.map(i => ids[i]).sort().join("="));
          const blocker = ids.indexOf(match[3]);
          assert.ok(blocked.includes(blocker));
          assert.equal(BigInt(match[4]), boxes[blocker][1]);
          // The only positive release is in the first group. Every group
          // thereafter needs one more tick, even across a wide-open window.
          assert.equal(BigInt(match[2]), base+1n+BigInt(fail));
          assert.ok(BigInt(match[2]) > BigInt(match[4]));
        }
      }
    }
  }
});

test("rank verification rejects wrong places, incomplete profiles and invalid witnesses", () => {
  const original = analyze("A 0..2\nB 1..1\nC 1..1");
  for (const damage of [
    r => r.results.pop(),
    r => r.results[0].worst = 2,
    r => r.results[0].ranks[1].rank = 2,
    r => r.results[0].ranks.pop(),
    r => r.results[0].ranks[0].times = [2, 1, 1],
    r => r.results[0].ranks[0].times = [0, 1, 2],
    r => r.results[0].ranks[0].times = [0.5, 1, 1]
  ]) {
    const copy = structuredClone(original);
    damage(copy);
    assert.equal(RankCheck.verify(copy), false, damage.toString());
  }
});

test("16 riders with two ticks each agree with all 131072 assignments across both boundaries", () => {
  // Stream the assignments. Only the observed (rank, tick) pairs need storage.
  for (const base of [0n, top - 4n]) {
    const boxes = ids.map((_, i) => {
      const start = base + BigInt(i % 4);
      return [start, start + 1n];
    });
    const seen = ids.map(() => new Set());
    for (let mask = 0; mask < 2 ** ids.length; mask++) {
      const times = boxes.map((pair, i) => pair[(mask >> i) & 1]);
      const sorted = times.slice().sort(cmp);
      times.forEach((tick, i) => seen[i].add((sorted.indexOf(tick) + 1) + "/" + tick));
    }

    const report = analyze(input(boxes));
    assert.ok(RankCheck.verify(report));
    boxes.forEach(([lo, hi], i) => {
      const predicted = new Set();
      for (const {rank, earliest, latest} of RankCheck.windows(report.riders, i)) {
        if (earliest > latest) continue;
        assert.ok(lo <= BigInt(earliest) && BigInt(latest) <= hi);
        for (let tick = earliest; tick <= latest; tick++) predicted.add(rank + "/" + tick);
      }
      assert.deepEqual(predicted, seen[i]);
    });
  }
});
