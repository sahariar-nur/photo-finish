"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const {analyze} = require("./engine");
const Race = require("./race");
const enumerate = require("./oracle");

test("every replay has legal timestamps and the displayed finish order", t => {
  let count = 0;
  for (const [,text,claim] of Race.cases) {
    const report = analyze(text,claim);
    assert.deepEqual(analyze(Race.asText(report.riders),claim),report);
    const choices = Race.outcomes(report);
    const ids = report.riders.map(p => p.id);
    for (const {times,label} of choices) {
      count++;
      assert.equal(times.length, ids.length);
      times.forEach((v,i) => {
        const {lo,hi} = report.riders[i];
        assert.ok(Number.isSafeInteger(v) && lo <= v && v <= hi);
      });
      const order = label.split(" · ")[1];
      const groups = order.split(" > ").map(g => g.split("="));
      assert.deepEqual(groups.flat().sort(),ids);
      let last = -1;
      for (const group of groups) {
        const tied = group.map(id => times[ids.indexOf(id)]);
        assert.equal(new Set(tied).size,1);
        assert.ok(tied[0] > last);
        last = tied[0];
      }
    }
    for (const r of report.results) {
      for (const w of r.ranks) assert.ok(choices.some(c => c.times.join() === w.times.join()));
    }
  }
  t.diagnostic(count + " distinct preset vectors across 8 races");
});

test("both replay panels share an affine crossing scale, including adjacent high ticks", () => {
  for (const [,source] of Race.cases) {
    const choices = Race.outcomes(analyze(source));
    for (const a of choices) for (const b of choices) {
      const {crossing,start,end} = Race.timeline(a.times,b.times);
      const sorted = [...a.times,...b.times].sort((x,y)=>x-y);
      assert.equal(start, sorted[0]);
      assert.equal(end, sorted.at(-1));
      sorted.forEach((time,i) => {
        const p = crossing(time);
        assert.equal(Race.front(p,p),72);
        assert.ok(Race.front(p-1,p) < 72 && Race.front(p+1,p) > 72);
        if (i) assert.equal(Math.sign(p-crossing(sorted[i-1])),Math.sign(time-sorted[i-1]));
        if (start !== end) assert.ok(Math.abs((p-650)/300 - (time-start)/(end-start)) < 1e-12);
      });
    }
  }
});

test("browser oracle checks agreement and catches corrupted claims, ranks and witnesses", () => {
  for (const [,source,order] of Race.cases) {
    const report = analyze(source,order);
    assert.equal(Race.verify(report,enumerate).matches,true);
    const corrupt = mutate => {
      const copy = structuredClone(report);
      mutate(copy);
      assert.equal(Race.verify(copy,enumerate).matches,false);
    };
    corrupt(r => r.results[0].first.status = "invalid");
    corrupt(r => r.results[0].ranks[0].times[0] = -1);
    corrupt(r => r.results[0].ranks[0].rank = 0);
    for (const value of [false, 0, "", undefined]) corrupt(r => r.challenge = value);
    corrupt(r => r.challenge.possible = !r.challenge.possible);
    if (report.challenge.possible) corrupt(r => r.challenge.times[0] = -1);
  }
});

test("oracle limit is inclusive and huge boxes never reach enumeration", () => {
  const fail = () => assert.fail("outside oracle budget");
  assert.equal(Race.verify(analyze("A 0..19999"),enumerate).total,20000);
  for (const s of ["A 0..20000","A 0..999999999999999","A 1..1\nB 1..1\nC 1..1\nD 1..1\nE 1..1\nF 1..1\nG 1..1"]) {
    assert.equal(Race.verify(analyze(s),fail).supported,false);
  }
});
