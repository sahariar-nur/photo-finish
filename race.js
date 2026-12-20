"use strict";

// Presentation adapter. Only the solver produces verdicts and timestamps.
const Race = (() => {
  const solver = typeof module !== "undefined" ? require("./engine.js") : PhotoFinish;
  const cases = [
    ["Close call", "AERO 9912000 +/- 2\nBOLT 9912001 +/- 2\nCOVE 9912003 +/- 1\nDUSK 9912007 +/- 1", "AERO=COVE>BOLT>DUSK"],
    ["Missing second place", "AERO 0..2\nBOLT 1..1\nCOVE 1..1", "BOLT>AERO>COVE"],
    ["Dead heat", "AERO 100 +/- 0\nBOLT 100 +/- 0\nCOVE 101..102", "AERO=BOLT>COVE"],
    ["One microsecond", "AERO 100..100\nBOLT 101..101\nCOVE 102..102", "AERO>BOLT>COVE"],
    ["Nested intervals", "AERO 6..14\nBOLT 7..12\nCOVE 8..10\nDUSK 9..9", "AERO>BOLT>COVE>DUSK"],
    ["Overlap", "AERO 5..9\nBOLT 8..12\nCOVE 10..14", "BOLT>AERO>COVE"],
    ["Impossible order", "AERO 1..2\nBOLT 1..2\nCOVE 1..2", "AERO>BOLT>COVE"],
    ["Upper limit", "AERO 999999999999997..999999999999999\nBOLT 999999999999998..999999999999999", "BOLT>AERO"]
  ];

  function outcomes(report) {
    const choices = new Map();
    const add = times => {
      const key = times.join(",");
      if (!choices.has(key)) {
        const label = String(choices.size + 1).padStart(2,"0") + " · " + order(times).join(" > ");
        choices.set(key, {label, times});
      }
    };
    function order(times) {
      return [...new Set(times)].sort((a,b) => a-b).map(t =>
        report.riders.filter((_,i) => times[i] === t).map(r => r.id).join("="));
    }
    for (const row of report.results) {
      for (const w of row.ranks) add(w.times);
    }
    // Ask the solver for the orders induced by the two endpoint assignments.
    for (const side of ["lo","hi"]) {
      const times = report.riders.map(r => r[side]);
      const solved = solver.analyze(asText(report.riders), order(times).join(">")).challenge;
      add(solved.times);
    }
    return [...choices.values()];
  }

  function asText(riders) {
    return riders.map(r => r.id + " " + (r.measured === undefined ?
      r.lo + ".." + r.hi : r.measured + " +/- " + r.radius)).join("\n");
  }

  // Common zero and scale across BOTH panels. Subtract before scaling, especially
  // when 15-digit timestamps differ by a single tick. The rim meets x=72 at p=cross.
  function timeline(a, b) {
    const all = a.concat(b);
    const start = Math.min(...all), end = Math.max(...all);
    const span = Math.max(1, end - start);
    const crossing = time => 650 + (time - start) / span * 300;
    return { start, end, crossing };
  }
  const front = (progress, cross) => 72 + (progress - cross) * 0.065;

  function verify(report, oracle) {
    const boxes = report.riders.map(r => [r.lo,r.hi]);
    const count = boxes.reduce((n,[a,b]) => n * (b-a+1),1);
    if (boxes.length > 6 || count > 20000) return {supported:false};
    const { total, outcomes, orders } = oracle(boxes);
    const status = n => n === total ? "guaranteed" : n ? "possible" : "impossible";
    const inside = times => Array.isArray(times) && times.length === boxes.length && boxes.every(([a,b],i) =>
      Number.isSafeInteger(times[i]) && a <= times[i] && times[i] <= b);
    const rank = (times,i) => times.filter(t => t < times[i]).length + 1;
    const ok = Array.isArray(report.results) && report.results.length === outcomes.length && outcomes.every((o,i) => {
      const r = report.results[i];
      const ranks = [...o.ranks].sort((a,b) => a-b);
      if (!r || r.id !== report.riders[i].id || status(o.wins) !== r.first?.status ||
          status(o.solos) !== r.solo?.status || !Array.isArray(r.ranks) ||
          !Array.isArray(r.gaps) || ranks[0] !== r.best ||
          ranks.at(-1) !== r.worst || ranks.length !== r.ranks.length) return false;
      let gaps = 0;
      for (const [k,expected] of ranks.entries()) {
        const w = r.ranks[k];
        if (!w || w.rank !== expected || !inside(w.times) || rank(w.times,i) !== expected) return false;
        // A tied first doesn't demonstrate sole first when a solo win is feasible.
        if (expected === 1 && o.solos && w.times.some((t,j) => i !== j && t === w.times[i])) return false;
        if (k > 0 && expected > ranks[k-1] + 1) {
          const gap = r.gaps[gaps++];
          if (!gap || gap.from !== ranks[k-1]+1 || gap.to !== expected-1 ||
              !Number.isSafeInteger(gap.tick) || gap.tick <= boxes[i][0] || gap.tick > boxes[i][1] ||
              o.observations.some(({value,rank}) => value < gap.tick ? rank >= gap.from : rank <= gap.to)) return false;
        }
      }
      return r.gaps.length === gaps;
    });
    const matches = ok && checkOrder(report, orders, inside);
    return {supported:true, total, orders:orders.size, matches};
  }

  // Translate ID groups into the oracle's alphabetical rider indices. Require
  // a permutation, with canonical ordering within each tied group.
  function checkOrder({challenge, riders}, orders, inside) {
    if (challenge === null) return true;
    if (typeof challenge?.claim !== "string") return false;
    const {claim, possible, times} = challenge;
    const letters = riders.map((_, i) => String.fromCharCode(65 + i));
    const byId = new Map(riders.map((rider, i) => [rider.id, letters[i]]));
    const groups = claim.split(">").map(group => group.split("=").map(id => byId.get(id)));
    const tokens = groups.flat().sort();
    if (tokens.length !== letters.length || tokens.some((id, i) => id !== letters[i])) return false;
    if (groups.some(group => group.some((id, i) => i > 0 && id <= group[i - 1]))) return false;

    const normalized = groups.map(group => group.join("=")).join(">");
    if (orders.has(normalized) !== possible) return false;
    if (!possible) return times === undefined;
    if (!inside(times)) return false;

    const ticks = [...new Set(times)].sort((a, b) => a - b);
    const realized = ticks.map(t => letters.filter((_, i) => times[i] === t).join("="));
    return realized.join(">") === normalized;
  }

  const fileLimit = 256 * 1024;
  function proof(text, order, A, B) {
    const result = solver.analyze(text,order);
    result.replays = {A,B};
    return JSON.stringify(result,null,2) + "\n";
  }

  // Only accept a canonical browser export. Rebuilding from the inputs catches
  // stale results, duplicate object keys and numbers rounded during JSON parsing.
  function restore(raw) {
    if (typeof raw !== "string" || raw.length > fileLimit) throw Error("Proof exceeds 256 KiB.");
    let file;
    try { file = JSON.parse(raw); }
    catch { throw Error("Invalid JSON. Choose an exported Photo Finish proof."); }
    if (file?.model !== "photo-finish/1" || !Array.isArray(file.riders) ||
        !file.riders.length || file.riders.length > 16 ||
        file.riders.some(r => typeof r?.id !== "string" ||
          !Number.isSafeInteger(r.lo) || !Number.isSafeInteger(r.hi) ||
          (r.measured !== undefined && (!Number.isSafeInteger(r.measured) || !Number.isSafeInteger(r.radius))))) {
      throw Error("Invalid model or rider records.");
    }
    const text = asText(file.riders);
    const order = file.challenge === null ? "" : file.challenge?.claim;
    if (typeof order !== "string") throw Error("Invalid order record.");
    const report = solver.analyze(text,order);
    const candidates = outcomes(report).map(o=>o.times);
    if (report.challenge?.possible) candidates.push(report.challenge.times);
    const vectors = ["A","B"].map(key => {
      const values = file.replays?.[key];
      const match = Array.isArray(values) && candidates.find(times =>
        times.length === values.length && times.every((t,i) => t === values[i]));
      if (!match) throw Error("Replay " + key + " is missing or cannot be reproduced.");
      return match;
    });
    if (proof(text,order,...vectors) !== raw.replace(/\r\n/g,"\n")) {
      throw Error("Proof differs from the recomputed export. Use the original JSON without edits.");
    }
    return {text,order,vectors};
  }
  return {cases, outcomes, asText, timeline, front, verify, fileLimit, proof, restore};
})();
if (typeof module !== "undefined") module.exports = Race;
