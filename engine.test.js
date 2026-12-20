"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { analyze, evidence } = require("./engine");
const enumerate = require("./oracle");
const RankCheck = require("./rank-check");
const name = i => String.fromCharCode(65 + i);
const input = boxes => boxes.map(([lo, hi], i) => name(i) + " " + lo + ".." + hi).join("\n");
const status = (hits, total) => hits === 0 ? "impossible" : hits === total ? "guaranteed" : "possible";

function checkTimes(times, boxes) {
  assert.equal(times.length, boxes.length);
  boxes.forEach(([lo, hi], i) => {
    assert.ok(Number.isSafeInteger(times[i]) && lo <= times[i] && times[i] <= hi);
  });
}

function compare(boxes, claims = []) {
  const source = input(boxes);
  const expected = enumerate(boxes);
  const report = analyze(source);
  assert.equal(report.results.length, boxes.length);
  assert.ok(RankCheck.verify(report), source);
  expected.outcomes.forEach(({ ranks, wins, solos, observations }, i) => {
    const row = report.results[i];
    assert.equal(row.id, name(i));
    assert.equal(row.best, Math.min(...ranks), source);
    assert.equal(row.worst, Math.max(...ranks), source);
    assert.equal(row.first.status, status(wins, expected.total), source);
    assert.equal(row.solo.status, status(solos, expected.total), source);
    assert.deepEqual(row.ranks.map(w => w.rank), [...ranks].sort((a,b) => a-b), source);
    // Independently recover every tick at which the rider has each place.
    // Checking the set catches interior holes as well as endpoint errors.
    for (const {rank, earliest, latest} of RankCheck.windows(report.riders, i)) {
      const actual = new Set(observations.filter(o => o.rank === rank).map(o => o.value));
      assert.equal(actual.size, Math.max(0, latest - earliest + 1), source);
      for (const t of actual) assert.ok(earliest <= t && t <= latest, source);
    }
    const missing = [];
    for (let r = row.best; r <= row.worst; r++) if (!ranks.has(r)) missing.push(r);
    const explained = [];
    for (const gap of row.gaps) {
      const before = observations.filter(o => o.value < gap.tick);
      const after = observations.filter(o => o.value >= gap.tick);
      assert.equal(Math.max(...before.map(o => o.rank)), gap.from - 1);
      assert.equal(Math.min(...after.map(o => o.rank)), gap.to + 1);
      // The explanation names the rivals tied on the tick just before the gap.
      const fixed = boxes.filter(([lo, hi], j) => j !== i && lo === hi && hi === gap.tick - 1);
      assert.ok(fixed.length >= gap.to - gap.from + 2);
      for (let r = gap.from; r <= gap.to; r++) explained.push(r);
    }
    assert.deepEqual(explained, missing);
    for (const { rank, times } of row.ranks) {
      checkTimes(times, boxes);
      assert.equal(1 + times.filter(t => t < times[i]).length, rank, source);
      if (rank === 1 && solos) assert.equal(times.filter(t => t === times[i]).length, 1);
    }
  });
  for (const order of claims) {
    const result = analyze(source, order).challenge;
    assert.equal(result.possible, expected.orders.has(order), source + "\n" + order);
    if (!result.possible) {
      assert.match(result.reason, /must finish by/);
      continue;
    }
    checkTimes(result.times, boxes);
    const groups = order.split(">").map(g => g.split("="));
    let previous = -1;
    for (const group of groups) {
      const times = group.map(id => result.times[id.charCodeAt(0) - 65]);
      assert.equal(new Set(times).size, 1);
      assert.ok(times[0] > previous);
      previous = times[0];
    }
  }
}

for (const [label, boxes] of Object.entries({
  "one rider": [[0,0]],
  "forced dead heat": [[7,7],[7,7],[9,9]],
  "touching closed endpoints": [[0,1],[1,2]],
  "overlap and nesting": [[2,8],[3,4],[4,6]],
  "disjoint intervals": [[9,11],[2,4],[5,8]],
  "two fixed rivals force a jump over second": [[0,2],[1,1],[1,1]],
  "last two supported ticks": [[999999999999998,999999999999999],[999999999999999,999999999999999]]
})) test(label, () => compare(boxes));

test("zero radius matches fixed endpoints, tied leaders skip place 2", () => {
  const report = analyze("B 4 +/- 0\r\nA 4 +/- 0\r\nC 5 +/- 0\r\n");
  assert.deepEqual(report.results, analyze("A 4..4\nB 4..4\nC 5..5").results);
  assert.deepEqual(report.results.map(p => p.best), [1,1,3]);
  assert.equal(report.results[0].first.status, "guaranteed");
  assert.equal(report.results[0].solo.status, "impossible");
  assert.match(report.results[2].first.reason, /A finishes by 4/);
});

test("separate groups of fixed riders can force multiple gaps", () => {
  compare([[0,4],[1,1],[1,1],[1,1],[3,3],[3,3]]);
});

test("all 1554 ordered races with 1–4 riders on 0..2 and every weak order", t => {
  const domain = [[0,0],[0,1],[0,2],[1,1],[1,2],[2,2]];
  let races = 0, orders = 0;
  for (let n = 1; n <= 4; n++) {
    // Every ordering of n riders has at most n groups, so these ticks realize them all.
    const claims = enumerate(Array(n).fill([0,n-1])).orders;
    assert.equal(claims.size, [0,1,3,13,75][n]);
    for (let index = 0; index < 6 ** n; index++) {
      const boxes = Array.from({length:n}, (_, i) => domain[Math.floor(index / 6 ** i) % 6]);
      compare(boxes, claims);
      races++;
      orders += claims.size;
    }
  }
  assert.equal(races, 1554);
  t.diagnostic(races + " races, " + orders + " complete claims");
});

test("500 seeded races, witness validity, permutation and translation", () => {
  let seed = 20261220;
  function draw(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * n);
  }
  for (let k = 0; k < 500; k++) {
    const boxes = Array.from({ length: 1 + draw(6) }, () => {
      const a = draw(12);
      return [a, a + draw(4)];
    });
    const order = boxes.map((_, i) => name(i)).reverse().join(">");
    compare(boxes, [order]);
    const text = input(boxes);
    assert.equal(evidence(text,order), evidence(text.split("\n").reverse().join("\n"),order));
    const shift = 999999999999900;
    const moved = boxes.map(pair => pair.map(t => t + shift));
    const project = (report, offset) => report.results.map(r => [
      r.id, r.first.status, r.solo.status, r.best, r.worst,
      r.ranks.map(w => [w.rank, w.times.map(t => t - offset)])
    ]);
    assert.deepEqual(project(analyze(input(moved)), shift), project(analyze(text), 0));
  }
});

test("16 full-width intervals and a strict chain needing one tick per rider", () => {
  const boxes = Array(16).fill([0,999999999999999]);
  const order = boxes.map((_, i) => name(i)).join(">");
  const report = analyze(input(boxes), order);
  assert.deepEqual(report.challenge.times, Array.from({length:16}, (_,i) => i));
  report.results.forEach((p, i) => {
    assert.equal(p.ranks.length, 16);
    p.ranks.forEach(({times, rank}) => {
      checkTimes(times, boxes);
      assert.equal(rank, times.filter(t => t < times[i]).length + 1);
    });
  });
  assert.equal(analyze(input(Array(16).fill([0,14])), order).challenge.possible, false);
});

test("canonical export preserves measurements, assumptions, units and tied claim", () => {
  const a = evidence("B 5..8\nA 4 +/- 1","B = A");
  assert.equal(a, evidence("A 4 +/- 1\nB 5..8","A=B"));
  const record = JSON.parse(a);
  assert.deepEqual(record.riders[0], {id:"A",measured:4,radius:1,lo:3,hi:5});
  assert.deepEqual(record.challenge.times,[5,5]);
  assert.equal(record.unit,"µs");
  assert.match(record.assumptions,/Independent/);
});

test("malformed, ambiguous, duplicate, missing and oversized evidence", () => {
  for (const value of [null, undefined, {}, [], 0, "", " ", "\n", "A 0..1\n\n", "A 1..0",
    "A 0..1\nA 2..3", "a 1..2", "A! 1..2", "ABCDEFGHIJKLM 0..1", "__proto__ 1..1",
    "A 2 +/- 3", "A 999999999999999 +/- 1", "A 0..1000000000000000",
    "A 1 +/- 1 more", "A 1..2..3", "A 1 ± 0", "A 1..2 ", "A 0..0\r",
    "A ".repeat(500000), input(Array(17).fill([0,1]))]) assert.throws(() => analyze(value), Error);
  for (const token of ["","01","-1","-0","+1","1.2","1e2","NaN","Infinity","0x10","１","1\0","9".repeat(3000)]) {
    for (const line of ["A " + token + " +/- 0","A 2 +/- " + token,"A 0.." + token]) {
      assert.throws(() => analyze(line), /Line 1/);
    }
  }
  assert.throws(() => analyze("A 1..1\nB 4..3"), /Line 2.*Reversed/);
  assert.throws(() => analyze("A 1..1\nA 2..2"), /Duplicate ID A/);
});

test("orders must cover every rider exactly once, even after an impossible prefix", () => {
  for (const order of [null, [], 1, " ", "A", "A>A", "B>A>C", "A>>B", "A<B", "A=B=", "B>A>A", "A".repeat(513)]) {
    assert.throws(() => analyze("A 1..1\nB 2..2", order), /order|Missing/);
  }
});
