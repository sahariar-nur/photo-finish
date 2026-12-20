"use strict";

// One implementation for a file:// page and the Node test runner.
const PhotoFinish = (() => {
  const LIMIT = 999_999_999_999_999;
  const ID = /^[A-Z][A-Z0-9_]{0,11}$/;
  const decimal = /^(0|[1-9][0-9]{0,14})$/;

  function integer(token, label) {
    if (!decimal.test(token)) {
      throw new Error(label + " must be 0 or up to 15 digits without leading zeros.");
    }
    return Number(token);
  }

  function parse(text) {
    if (typeof text !== "string" || text.length > 4096) {
      throw new Error("Evidence must be text of at most 4096 characters.");
    }
    const lines = text.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n");
    if (!text || lines.length > 16) throw new Error("Enter 1 to 16 riders.");
    const seen = new Set();
    return lines.map((line, index) => {
      const at = "Line " + (index + 1) + " · ";
      const parts = line.split(/[ \t]+/);
      const id = parts[0];
      if (!ID.test(id)) throw new Error(at + "Use a 1–12 character ID, starting A–Z, then A–Z, 0–9 or _.");
      if (seen.has(id)) throw new Error(at + "Duplicate ID " + id + ".");
      seen.add(id);
      if (parts.length === 4 && parts[2] === "+/-") {
        const measured = integer(parts[1], at + "Time");
        const radius = integer(parts[3], at + "Uncertainty");
        const lo = measured - radius, hi = measured + radius;
        if (lo < 0 || hi > LIMIT) throw new Error(at + "Uncertainty extends outside 0–" + LIMIT + " µs.");
        return { id, measured, radius, lo, hi };
      }
      if (parts.length === 2 && parts[1].split("..").length === 2) {
        const [left, right] = parts[1].split("..");
        const lo = integer(left, at + "Lower bound"), hi = integer(right, at + "Upper bound");
        if (lo > hi) throw new Error(at + "Reversed interval. Lower bound exceeds upper bound.");
        return { id, lo, hi };
      }
      throw new Error(at + "Expected ID 100 +/- 2 or ID 98..102.");
    }).sort((a, b) => a.id < b.id ? -1 : 1);
  }

  // Moving the focus later or a rival earlier can only increase its rank number.
  function profile(rider, all) {
    const peers = all.filter(p => p !== rider);
    const earliest = peers.reduce((a, b) => !a || b.lo < a.lo ? b : a, null);
    const tightest = peers.reduce((a, b) => !a || b.hi < a.hi ? b : a, null);
    function first(strict) {
      if (!tightest) return { status: "guaranteed", reason: "Only rider." };
      const label = strict ? "sole first" : "first including ties";
      const guaranteed = strict ? rider.hi < earliest.lo : rider.hi <= earliest.lo;
      if (guaranteed) return {
        status: "guaranteed",
        reason: "Latest " + rider.hi + (strict ? " < " : " ≤ ") + earliest.lo + ", the earliest rival bound."
      };
      if (strict ? rider.lo >= tightest.hi : rider.lo > tightest.hi) return {
        status: "impossible",
        reason: tightest.id + " finishes by " + tightest.hi + " µs. " + rider.id +
          " starts its window at " + rider.lo + " µs, ruling out " + label + "."
      };
      return {
        status: "possible",
        reason: "At " + rider.lo + " µs, " + label + " is feasible. At " + rider.hi +
          " µs, " + earliest.id + " can finish at " + earliest.lo + " µs and prevent it."
      };
    }

    // The sets of forced and optional earlier riders change only at endpoint + 1.
    const events = new Set([rider.lo]);
    for (const p of peers) {
      for (const t of [p.lo + 1, p.hi + 1]) {
        if (t >= rider.lo && t <= rider.hi) events.add(t);
      }
    }
    const witnesses = new Map();
    const gaps = [];
    let previousMax = null;
    for (const t of [...events].sort((a, b) => a - b)) {
      let rank = 1 + peers.filter(p => p.hi < t).length;
      // Both bounds are nondecreasing. A jump over the preceding maximum
      // certifies that no earlier or later tick can realize the missing ranks.
      if (previousMax !== null && rank > previousMax + 1) {
        gaps.push({
          from: previousMax + 1, to: rank - 1, tick: t,
          reason: "Before " + t + " µs, at most " + (previousMax - 1) +
            " can finish ahead. From that tick, at least " + (rank - 1) + " must."
        });
      }
      const times = all.map(p => p === rider ? t : p.hi);
      if (!witnesses.has(rank)) witnesses.set(rank, times.slice());
      all.forEach((p, j) => {
        if (p !== rider && p.lo < t && t <= p.hi) {
          times[j] = p.lo;
          rank++;
          if (!witnesses.has(rank)) witnesses.set(rank, times.slice());
        }
      });
      previousMax = rank;
    }
    const ranks = [...witnesses.keys()].sort((a, b) => a - b);
    return {
      id: rider.id, first: first(false), solo: first(true),
      best: ranks[0], worst: ranks[ranks.length - 1], gaps,
      ranks: ranks.map(rank => ({ rank, times: witnesses.get(rank) }))
    };
  }

  function challenge(order, riders) {
    if (typeof order !== "string" || !order.length || order.length > 512) {
      throw new Error("Use a finish order of 1–512 characters.");
    }
    const remaining = new Map(riders.map(r => [r.id, r]));
    const groups = order.split(">").map(group => group.split("=").map(token => {
      const id = token.replace(/^[ \t]+|[ \t]+$/g, "");
      if (!ID.test(id) || !remaining.has(id)) throw new Error("Unknown, empty or repeated ID in finish order.");
      const rider = remaining.get(id);
      remaining.delete(id);
      return rider;
    }).sort((a, b) => a.id < b.id ? -1 : 1));
    if (remaining.size) throw new Error("Missing from order · " + [...remaining.keys()].join(", "));
    const claim = groups.map(g => g.map(r => r.id).join("=")).join(">");
    const chosen = new Map();
    let last = -1;
    for (const group of groups) {
      const t = Math.max(last + 1, ...group.map(p => p.lo));
      const blocker = group.find(p => t > p.hi);
      if (blocker) {
        return { claim, possible: false, reason: group.map(r => r.id).join("=") +
          " needs at least " + t + " µs to satisfy the windows and order. " +
          blocker.id + " must finish by " + blocker.hi + " µs." };
      }
      for (const p of group) chosen.set(p.id, t);
      last = t;
    }
    return { claim, possible: true, times: riders.map(p => chosen.get(p.id)) };
  }

  function analyze(text, order = "") {
    const riders = parse(text);
    return {
      model: "photo-finish/1", unit: "µs",
      assumptions: "Independent closed integer intervals. Rank = 1 + strictly earlier riders. Times follow riders in ID order.",
      riders, results: riders.map(r => profile(r, riders)),
      challenge: order === "" ? null : challenge(order, riders)
    };
  }

  function evidence(text, order = "") {
    return JSON.stringify(analyze(text, order), null, 2) + "\n";
  }
  return { analyze, evidence };
})();
if (typeof module !== "undefined") module.exports = PhotoFinish;
