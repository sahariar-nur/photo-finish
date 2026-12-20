"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {analyze} = require("./engine");
const enumerate = require("./oracle");
const Race = require("./race");

test("agreement rejects missing or relabelled rows, false gaps and a tied solo witness", () => {
  for (const mutate of [
    r => r.results = [],
    r => delete r.results[0].ranks,
    r => delete r.results[0].gaps,
    r => delete r.results[0].first,
    r => delete r.results[0].solo,
    r => r.results[0].id = "Z",
    r => r.results[0].ranks[0].times = [0,0],
    r => r.results[0].gaps.push({from:1,to:1,tick:1}),
    r => r.results[0].ranks.reverse()
  ]) {
    const report = analyze("A 0..1\nB 0..1");
    mutate(report);
    assert.equal(Race.verify(report,enumerate).matches,false,mutate.toString());
  }
  const jumped = analyze("A 0..2\nB 1..1\nC 1..1");
  jumped.results[0].gaps[0].tick--;
  assert.equal(Race.verify(jumped,enumerate).matches,false);
  for (const malformed of ["B=A","A,B","A=A","Z>A",null]) {
    const blocked = analyze("A 0..0\nB 0..0","A>B");
    blocked.challenge.claim = malformed;
    assert.equal(Race.verify(blocked,enumerate).matches,false);
  }
});

// An alternative decision procedure. Guess the exact subset strictly ahead.
// Each such rival imposes t >= its minimum + 1. Every other rival imposes
// t <= its maximum. Intersect those conditions with the focal interval.
function subsets(boxes,i) {
  const ranks = new Set();
  const rivals = boxes.filter((_,j)=>j!==i);
  for (let mask=0; mask<2**rivals.length; mask++) {
    let [lo,hi] = boxes[i], rank = 1;
    rivals.forEach(([a,b],j) => {
      if (mask & (1<<j)) {
        rank++;
        if (a >= lo) lo = a+1n;
      } else if (b < hi) hi = b;
    });
    if (lo <= hi) ranks.add(rank);
  }
  return [...ranks].sort((a,b)=>a-b);
}

test("independent BigInt subset intersections across huge widths and one-tick gaps", () => {
  const top = 999999999999999n;
  const domain = [[0n,0n],[0n,top],[1n,1n],[1n,top-1n],[top-1n,top],[top,top]];
  const ids = ["A","A0","Z_9","Z_A"];
  for (let code=0; code<domain.length**4; code++) {
    const boxes = ids.map((_,i)=>domain[Math.floor(code/6**i)%6]);
    const input = boxes.map(([lo,hi],i)=>ids[i]+" "+lo+".."+hi).reverse().join("\r\n");
    const r = analyze(input);
    r.results.forEach((row,i)=>{
      assert.equal(row.id,ids[i]);
      assert.deepEqual(row.ranks.map(w=>w.rank),subsets(boxes,i));
      for (const {rank,times} of row.ranks) {
        const values = times.map(BigInt);
        values.forEach((v,k)=>assert.ok(boxes[k][0]<=v && v<=boxes[k][1]));
        assert.equal(values.sort((a,b)=>a<b?-1:a>b?1:0).indexOf(BigInt(times[i]))+1,rank);
      }
    });
  }
});

test("group constraints by every pair of endpoints, including a binding distant predecessor", () => {
  // Any group j needs at least j-i extra ticks after the lower limit of group i.
  // This checks every pair directly, without the forward scheduling recurrence.
  const groups = [["X","X1"],["Y"],["Z","Z0"],["Z1"]];
  const top = 999999999999999n;
  for (const base of [0n,top-10n]) {
    for (let x=0n; x<=5n; x++) for (let z=1n; z<=9n; z++) {
      const windows = [[x,9n],[0n,10n],[1n,9n],[0n,10n],[0n,z],[0n,z]]
        .map(([a,b])=>[base+a,base+b]);
      const ids = groups.flat();
      const level = ids.map(id=>groups.findIndex(g=>g.includes(id)));
      const possible = windows.every(([lo],i)=>windows.every(([,hi],j)=>
        level[j]<level[i] || lo+BigInt(level[j]-level[i])<=hi));
      const input = ids.map((id,i)=>id+" "+windows[i].join("..")).join("\n");
      const result = analyze(input,"X1 = X > Y > Z0 = Z > Z1").challenge;
      assert.equal(result.possible,possible,input);
      if (possible) {
        const values = result.times.map(BigInt);
        values.forEach((v,i)=>{
          assert.ok(windows[i][0]<=v && v<=windows[i][1]);
          values.forEach((w,j)=>assert.equal(Math.sign(Number(v-w)),Math.sign(level[i]-level[j])));
        });
      }
    }
  }
  const blocked = analyze("A 999999999999999..999999999999999\nB 0..999999999999999","A>B");
  assert.match(blocked.challenge.reason,/at least 1000000000000000 µs.*B must finish by 999999999999999/);
});

test("closed endpoints, literal limits and separator ambiguity", () => {
  const a = "Z_9999999999\t500000000000000 +/- 499999999999999";
  const r = analyze(a+"\nA 1..1","Z_9999999999=A");
  assert.equal(r.riders[1].lo,1);
  assert.equal(r.riders[1].hi,999999999999999);
  assert.equal(r.results[0].first.status,"guaranteed");
  assert.equal(r.results[0].solo.status,"possible");
  assert.equal(r.results[1].first.status,"possible");
  assert.equal(r.results[1].solo.status,"impossible");
  assert.deepEqual(r.challenge.times,[1,1]);
  const full = "A"+" ".repeat(4091)+"0..0";
  assert.equal(analyze(full,"A".padStart(512)).challenge.possible,true);
  assert.throws(()=>analyze(full+"\n"),/4096/);
  assert.throws(()=>analyze(full,"A".padStart(513)),/512/);
  for (const s of ["A 0..1\u2028","A\u00a00..1","A 0…1","A 1 +/- −1","A 0..1\r","A 1 +/- 000"]) {
    assert.throws(()=>analyze(s),/Line 1/);
  }
});

test("five import/export cycles preserve both replay choices and checked orders", () => {
  for (const [,text,claim] of Race.cases) {
    for (const order of ["",claim]) {
      const r = analyze(text,order);
      const choices = Race.outcomes(r);
      const a = r.challenge?.times ?? choices.at(-1).times;
      const raw = Race.proof(text,order,a,choices[0].times);
      let actual = raw;
      for (let i=0;i<5;i++) {
        const parsed = Race.restore(actual);
        actual = Race.proof(parsed.text,parsed.order,...parsed.vectors);
        assert.equal(actual,raw);
      }
    }
  }
  const widest = Array.from({length:16},(_,i)=>"LONGABCDEF"+(i+10)+" 0..999999999999999").join("\n");
  const choices = Race.outcomes(analyze(widest));
  const raw = Race.proof(widest,"",choices[0].times,choices.at(-1).times);
  assert.ok(Buffer.byteLength(raw) <= Race.fileLimit);
  assert.equal(Race.restore(raw).text,widest);
});

test("import rejects wrong models, altered outputs, ambiguous JSON and non-witness replays", () => {
  const raw = Race.proof("A 0..1\nB 0..1","A=B",[0,0],[1,0]);
  assert.doesNotThrow(()=>Race.restore(raw));
  for (const bad of ["", "null","{}",raw.slice(0,-4)," ".repeat(Race.fileLimit+1),
    raw.replace("photo-finish/1","other"),raw.replace("possible","impossible"),
    raw.replace('"lo": 0','"lo": -0'),raw.replace('"lo": 0','"lo": 1, "lo": 0'),
    raw.replace('"hi": 1','"hi": 1.00000000000000001'),
    Race.proof("A 0..1\nB 0..1","A=B",[2,2],[1,0])]) assert.throws(()=>Race.restore(bad));
});

test("import reconstructs measured windows and rejects partial or inconsistent records", () => {
  const text = "A 999999999999998 +/- 1\nB 999999999999999..999999999999999";
  const raw = Race.proof(text,"A=B",[999999999999999,999999999999999],
    [999999999999997,999999999999999]);
  const expected = Race.restore(raw);
  assert.equal(expected.text,text);
  assert.equal(expected.order,"A=B");
  assert.deepEqual(Race.restore(raw.replace(/\n/g,"\r\n")),expected);

  // These are plausible damaged/edited exports. Reconstructing from measured
  // time and uncertainty must still check the separately recorded endpoints.
  for (const [label,mutate] of [
    ["stale lower endpoint", r => r.riders[0].lo++],
    ["stale upper endpoint", r => r.riders[0].hi--],
    ["missing uncertainty", r => delete r.riders[0].radius],
    ["negative uncertainty", r => r.riders[0].radius = -1],
    ["fractional measured time", r => r.riders[0].measured = 0.5],
    ["numeric text", r => r.riders[0].lo = String(r.riders[0].lo)],
    ["missing rider", r => r.riders.pop()],
    ["reordered riders", r => r.riders.reverse()],
    ["missing results", r => delete r.results],
    ["missing unit", r => delete r.unit],
    ["missing replay", r => delete r.replays.B],
    ["truncated replay", r => r.replays.A.pop()],
    ["extra replay rider", r => r.replays.A.push(999999999999999)],
    ["missing checked order", r => delete r.challenge],
    ["stale checked witness", r => r.challenge.times[0]--]
  ]) {
    const file = JSON.parse(raw);
    mutate(file);
    assert.throws(()=>Race.restore(JSON.stringify(file,null,2)+"\n"),label);
  }
  // A failed import must not poison later reconstruction of the original file.
  assert.deepEqual(Race.restore(raw),expected);
});
