"use strict";

const opening = intro();
const replay = comparison();
let report, selected, options, checked = "", selectedTimes;
const rankAt = (times,i) => 1 + times.filter(t => t < times[i]).length;
const same = (a,b) => a.join() === b.join();

function tieOnlyWinner() {
  return report.results.find(row => row.best === 1 && row.solo.status === "impossible");
}

function mountReplays() {
  const a = options[$("left").selectedIndex], b = options[$("right").selectedIndex];
  replay.mount(report,a.times,b.times);
  [a,b].forEach((o,i) => {
    const caption = $(i ? "orderB" : "orderA");
    caption.textContent = o.label.replaceAll("="," = ");
    caption.classList.toggle("extended",o.label.length > 35);
  });
  selectedTimes = a.times;
  const n = report.results.filter(r => r.best === 1).length;
  const tieOnly = tieOnlyWinner();
  $("breakTie").hidden = !tieOnly;
  if (tieOnly) {
    $("breakTie").textContent = "Give " + tieOnly.id + " a solo win? Test it ↓";
    $("breakTie").onclick = () => {
      // Keep the order among the other riders from the shared-first witness.
      const times = tieOnly.ranks[0].times;
      const groups = [...new Set(times)].sort((x,y) => x-y).map(t =>
        report.riders.filter((r,i) => times[i] === t && r.id !== tieOnly.id).map(r => r.id).join("="));
      $("claim").value = [tieOnly.id,...groups].join(">");
      $("challenge").requestSubmit();
      $("tryTie").hidden = false;
      $("tryTie").onclick = () => {
        const leaders = report.riders.filter((_,i)=>times[i] === Math.min(...times));
        $("claim").value = [leaders.map(r=>r.id).join("="),...groups.slice(1)].join(">");
        $("challenge").requestSubmit();
        $("compare").focus({preventScroll:true});
      };
    };
  }
  const message = tieOnly ? tieOnly.id + " can share first but cannot win alone." :
    n === 1 ? "One rider must finish first." : n + " riders can finish first, including ties.";
  const comparisonText = same(a.times, b.times) ? "Both panels show the same witness." :
    sameOrder(a.times, b.times) ? "Same finishing order, different times." :
    "Compare two valid orders from the same evidence.";
  $("question").textContent = message + " " + comparisonText;
  paintProfile();
  matrix();
}

function sameOrder(a, b) {
  return a.every((_, i) => rankAt(a, i) === rankAt(b, i));
}

function choose(times) {
  const left = options.findIndex(o => same(times,o.times));
  $("left").selectedIndex = left;
  if ($("right").selectedIndex === left && options.length > 1) {
    $("right").selectedIndex = left === 0 ? 1 : 0;
  }
  mountReplays();
}

function populate(extra) {
  options = Race.outcomes(report);
  if (extra && !options.some(o => same(o.times,extra))) {
    options.push({times:extra,label:"Judge · " + report.challenge.claim.replaceAll(">"," > ")});
  }
  for (const id of ["left","right"]) {
    $(id).replaceChildren();
    options.forEach(o => $(id).add(new Option(o.label)));
  }
  const shared = tieOnlyWinner();
  // Two different timestamp vectors can represent the very same finish order.
  // Compare against the accepted claim when it is about to become panel A.
  const primary = extra ?? options[0].times;
  const differentOrder = times => !sameOrder(times, primary);
  const alternate = shared && differentOrder(shared.ranks[0].times)
    ? options.findIndex(o => same(o.times,shared.ranks[0].times))
    : options.findIndex(o => differentOrder(o.times));
  $("right").selectedIndex = alternate < 0 ? Math.min(1,options.length-1) : alternate;
}

function impossibleRank(row, rider, rank) {
  const peers = report.riders.filter(p => p !== rider);
  if (rank < row.best) {
    const ahead = peers.filter(p => p.hi < rider.lo).map(p => p.id);
    return "Even at " + rider.lo + " µs, " + rider.id + " finishes behind " +
      ahead.join(", ") + ". Best rank is " + row.best + ".";
  }
  if (rank > row.worst) {
    const count = row.worst - 1;
    return "By " + rider.id + "’s latest finish at " + rider.hi + " µs, " +
      (count === 0 ? "no rival can be ahead." : "at most " + count + " can be ahead.") +
      " Rank " + rank + " requires " + (rank - 1) + " ahead.";
  }
  const gap = row.gaps.find(g => g.from <= rank && rank <= g.to);
  // Crossing this boundary moves a block of fixed-time rivals ahead at once.
  const tick = gap.tick - 1;
  const fixed = peers.filter(p => p.lo === tick && p.hi === tick);
  const names = new Intl.ListFormat("en").format(fixed.map(p => p.id));
  const before = gap.from === 2 ? "no one can be ahead" : "at most " + (gap.from - 2) + " can be ahead";
  return names + " are tied at " + tick + " µs. Through that tick, " + before +
    ". From " + gap.tick + " µs, at least " + gap.to + " must be ahead.";
}

function rankMap(proof, row, rider) {
  const ranges = RankCheck.windows(report.riders, selected);
  const active = rankAt(selectedTimes, selected);
  const legend = node("div", "", proof, "rankLegend");
  node("span", "Rank map", legend);
  node("small", "Select a rank for proof · × impossible", legend);
  const choices = node("div", "", proof, "choices");
  choices.setAttribute("role", "group");
  choices.setAttribute("aria-label", rider.id + " ranks");
  const detail = node("p", "", proof);
  detail.id = "rankDetail";

  function inspect(rank) {
    for (const button of choices.querySelectorAll(".unreachable")) {
      button.setAttribute("aria-expanded", Number(button.dataset.rank) === rank);
    }
    detail.className = "bad";
    detail.textContent = "Rank " + rank + " impossible. " + impossibleRank(row, rider, rank);
  }

  for (const {rank} of ranges) {
    const witness = row.ranks.find(w => w.rank === rank);
    const button = node("button", witness ? rank : rank + " ×", choices);
    button.dataset.rank = rank;
    button.setAttribute("aria-controls", "rankDetail");
    if (witness) {
      button.setAttribute("aria-pressed", rank === active);
      button.setAttribute("aria-label", "Show " + rider.id + " at rank " + rank);
      button.onclick = () => {
        choose(witness.times);
        document.querySelector(".choices").children[rank - 1].focus({preventScroll:true});
      };
    } else {
      button.className = "unreachable";
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-label", "Explain why " + rider.id + " cannot finish at rank " + rank);
      button.onclick = () => inspect(rank);
    }
  }

  const {earliest, latest} = ranges[active - 1];
  const interval = earliest === latest ? earliest + " µs only" : earliest + "–" + latest + " µs inclusive";
  detail.textContent = "Rank " + active + " · feasible times " + interval + ".";
  if (row.gaps.length) {
    detail.textContent += " " + row.gaps.map(({from, to}) =>
      from === to ? "Rank " + from + " impossible." : "Ranks " + from + "–" + to + " impossible."
    ).join(" ");
  }
}

// A new report creates fresh rider objects. Changing only the replay must
// preserve unfinished bounds and validation feedback for the current rider.
let editingRider;
function showBounds(rider) {
  if (editingRider === rider) return;
  editingRider = rider;
  $("lower").value = rider.lo;
  $("upper").value = rider.hi;
  $("error").hidden = true;
  $("remove").textContent = "Remove " + rider.id;
}

function paintProfile() {
  const {riders,results} = report;
  const row = results[selected], rider = riders[selected];
  const lo = Math.min(...riders.map(r => r.lo)), hi = Math.max(...riders.map(r => r.hi));
  const pos = t => hi === lo ? 50 : (t-lo)/(hi-lo)*100;
  $("rows").replaceChildren();
  riders.forEach((r,i) => {
    const button = node("button","",$("rows"),"row");
    const label = results[i].first.status;
    button.setAttribute("aria-pressed", i === selected);
    button.setAttribute("aria-label",r.id + ", window " + r.lo + " to " + r.hi + " microseconds, first " + label + ". Show best rank.");
    node("strong",r.id,button);
    const bar = node("span","",button,"interval");
    bar.style.color = palette[i%4];
    const line = node("i","",bar);
    line.style.left = pos(r.lo)+"%";
    line.style.width = pos(r.hi)-pos(r.lo)+"%";
    node("b","",bar).style.left = pos(selectedTimes[i])+"%";
    node("span",label,button);
    button.onclick = () => {
      selected = i;
      choose(results[i].ranks[0].times);
      $("rows").children[i].focus({preventScroll:true});
    };
  });
  $("axis").replaceChildren();
  for (const value of [lo + " µs","● A",hi + " µs"]) node("span",value,$("axis"));
  showBounds(rider);
  const proof = $("proof");
  proof.replaceChildren();
  node("h3",row.id + " · [" + rider.lo + ", " + rider.hi + "] µs",proof);
  rankMap(proof, row, rider);
  node("p","Sole first is " + row.solo.status + ". " + row.solo.reason,proof);
  if (row.solo.status !== row.first.status) node("p","Including ties · " + row.first.reason,proof);
  node("p","Replay A · " + rider.id + " at " + selectedTimes[selected] + " µs · rank " +
    rankAt(selectedTimes,selected),proof,"accent");
}

function matrix() {
  const box = $("matrix");
  box.replaceChildren();
  const table = node("table","",box);
  const head = node("tr","",node("thead","",table));
  for (const title of ["Rider","Interval (µs)","Ranks","First incl. ties","Sole first","Witness A (µs)","Witness B (µs)"]) {
    node("th",title,head);
  }
  const body = node("tbody","",table);
  report.results.forEach((r,i) => {
    const p = report.riders[i];
    const tr = node("tr","",body);
    node("th",r.id,tr);
    const right = options[$("right").selectedIndex].times[i];
    for (const v of ["["+p.lo+", "+p.hi+"]", r.ranks.map(w=>w.rank).join(", "),r.first.status,
      r.solo.status,selectedTimes[i],right]) {
      const cell = node("td",v,tr);
      if (v === r.first.status || v === r.solo.status) cell.dataset.status = v;
    }
  });
}

function resetVerdict() {
  $("pasteWarning").textContent = "";
  if (checked && report && report.challenge?.possible) {
    populate();
    mountReplays();
  }
  checked = "";
  if (report) report.challenge = null;
  $("compare").hidden = true;
  $("tryTie").hidden = $("checkProof").hidden = true;
  $("answer").textContent = "Enter a complete order to test it against every timing window.";
  $("answer").className = "";
  $("audit").textContent = "";
}

function claimKeys() {
  $("keys").replaceChildren();
  for (const value of [...report.riders.map(r=>r.id),">","="]) {
    const key = node("button",value,$("keys"));
    key.type = "button";
    key.onclick = () => {
      resetVerdict();
      $("claim").value += value;
      $("claim").scrollLeft = $("claim").scrollWidth;
    };
  }
}

function update(id, presetClaim) {
  replay.stop();
  report = null;
  resetVerdict();
  let problem;
  try {
    report = PhotoFinish.analyze($("data").value);
  } catch (e) { problem = e.message; }
  for (const key of ["display","analysis","matrix","keys"]) $(key).hidden = !report;
  $("rankAudit").textContent = "";
  for (const key of ["checkRanks","save","download","adjust","check","claim","clear","verify","add","remove"]) {
    $(key).disabled = !report;
  }
  $("error").hidden = !!report;
  $("error").textContent = problem || "";
  $("data").setAttribute("aria-invalid",!report);
  const starter = $("data").value === Race.cases[0][1];
  $("quick").textContent = starter ? "Can COVE win alone? Test the 1 µs gap ↓" :
    report ? "Compare finishes ↓" : "Check the evidence ↓";
  $("quick").href = starter ? "#judge" : report ? "#race" : "#lab";
  $("quick").onclick = starter ? () => $("breakTie").click() : null;
  if (!report) {
    $("breakTie").hidden = true;
    $("headline").textContent = "Check the evidence.";
    $("question").textContent = $("answer").textContent = $("audit").textContent = problem;
    $("lower").value = $("upper").value = "";
    $("remove").textContent = "Remove selected";
    return;
  }
  const eligible = report.results.filter(r=>r.best === 1);
  selected = report.riders.findIndex(r=>r.id === id);
  if (selected < 0) selected = report.results.indexOf(eligible[0]);
  $("headline").textContent = eligible.length === 1 ? "One guaranteed winner." : eligible.length + " possible winners.";
  $("add").disabled = report.riders.length === 16;
  $("remove").disabled = report.riders.length === 1;
  $("claim").value = presetClaim || report.riders.map(r=>r.id).join(">");
  claimKeys();
  populate();
  choose(report.results[selected].ranks[0].times);
}

function edit(text, id) {
  $("preset").selectedIndex = Race.cases.length;
  $("data").value = text;
  update(id);
}
$("data").oninput = () => {
  $("preset").selectedIndex = Race.cases.length;
  update(report?.riders[selected].id);
};
// Avoid inserting huge clipboard values into the text controls. A single-line
// input would also silently merge IDs from different lines.
for (const [id,limit] of [["data",4096],["claim",512],["lower",15],["upper",15]]) {
  $(id).onpaste = event => {
    const raw = event.clipboardData?.getData("text/plain");
    if (!raw) return;
    const field = $(id);
    const remaining = field.value.length - (field.selectionEnd - field.selectionStart);
    const multiline = id !== "data" && /[\r\n]/.test(raw);
    if (!multiline && raw.length <= 2*limit && remaining + raw.replace(/\r\n/g,"\n").length <= limit) return;
    event.preventDefault();
    const message = multiline ? "Paste one line here." : "Limit is " + limit + " characters.";
    const alert = $(id === "claim" ? "pasteWarning" : "error");
    alert.hidden = false;
    alert.textContent = "Paste rejected. " + message;
  };
}
$("add").onclick = () => {
  let n = 1;
  while (report.riders.some(r=>r.id === "R"+n)) n++;
  const id = "R"+n;
  const {lo,hi} = report.riders[selected];
  edit(Race.asText([...report.riders,{id,lo,hi}]),id);
};
$("remove").onclick = () => edit(Race.asText(report.riders.filter((_,i)=>i!==selected)));
$("apply").onclick = () => {
  const id = report.riders[selected].id;
  const lower = $("lower").value, upper = $("upper").value;
  const lines = Race.asText(report.riders).split("\n");
  lines[selected] = id + " " + lower + ".." + upper;
  try {
    if (!/^[0-9]+$/.test(lower) || !/^[0-9]+$/.test(upper)) throw Error("Use unsigned decimal bounds.");
    PhotoFinish.analyze(lines.join("\n"));
    edit(lines.join("\n"),id);
  } catch (error) {
    $("error").hidden = false;
    $("error").textContent = "Not applied. " + error.message;
  }
};

$("challenge").onsubmit = event => {
  event.preventDefault();
  resetVerdict();
  try {
    const order = $("claim").value;
    if (!order) throw Error("Enter an order to challenge.");
    const result = PhotoFinish.analyze($("data").value,order).challenge;
    checked = order;
    report.challenge = result;
    $("checkProof").hidden = false;
    const answer = $("answer");
    answer.replaceChildren();
    node("h3",result.possible ? "Possible." : "Impossible.",answer,result.possible ? "accent" : "bad");
    node("p",result.claim,answer,"mono");
    if (result.possible) {
      populate(result.times);
      selected = result.times.indexOf(Math.min(...result.times));
      choose(result.times);
      $("compare").hidden = false;
    } else node("p",result.reason,answer);
    node("small",result.possible ? "RIDER · WINDOW · WITNESS (µs)" : "RIDER · WINDOW (µs)",answer);
    report.riders.forEach((r,i) => {
      const line = node("div","",answer,"trace");
      node("strong",r.id,line);
      node("span","["+r.lo+", "+r.hi+"]",line);
      if (result.possible) node("b",result.times[i]+" µs",line);
    });
  } catch (error) {
    $("answer").textContent = error.message;
    $("answer").className = "bad";
  }
};
$("claim").oninput = resetVerdict;
$("clear").onclick = () => {
  resetVerdict();
  $("claim").value = "";
  $("claim").focus();
};
$("compare").onclick = () => choose(report.challenge.times);
$("checkRanks").onclick = () => {
  const count = report.results.reduce((sum, row) => sum + row.ranks.length, 0);
  $("rankAudit").textContent = RankCheck.verify(report)
    ? "Agreement · " + report.riders.length ** 2 + " rank positions checked · " + count + " witnesses verified."
    : "Mismatch between the rank map and the sorted bounds.";
};
$("verify").onclick = () => {
  const audit = Race.verify(report,enumerate);
  $("audit").textContent = !audit.supported ? "Outside the enumeration limit. Try a smaller case." :
    (audit.matches ? "Agreement" : "Mismatch") + " · " + audit.total + " assignments · " + audit.orders + " distinct orders.";
};
$("save").onclick = $("download").onclick = () => {
  const text = Race.proof($("data").value,checked,selectedTimes,options[$("right").selectedIndex].times);
  const blob = new Blob([text], {type:"application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "photo-finish.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),1000);
};
// Ignore a slow file read if another edit or import has superseded it.
let revision = 0;
function supersede() {
  revision++;
  $("notice").textContent = "";
}
document.addEventListener("input",supersede,true);
document.addEventListener("submit",supersede,true);
document.addEventListener("change", event => {
  if (event.target.matches("select")) supersede();
}, true);
document.addEventListener("click",event => {
  if (event.target.closest("button, #quick, #breakTie, #compare")) supersede();
},true);
$("load").onclick = () => $("file").click();
$("file").onchange = async () => {
  const file = $("file").files[0];
  if (!file) return;
  $("file").value = "";
  const request = ++revision;
  try {
    if (file.size > Race.fileLimit) throw Error("Proof exceeds 256 KiB.");
    const raw = await file.text();
    if (revision !== request) return;
    const {text,order,vectors} = Race.restore(raw);
    edit(text);
    if (order) {
      $("claim").value = order;
      $("challenge").requestSubmit();
    }
    ["left","right"].forEach((id,i) => {
      $(id).selectedIndex = options.findIndex(o => same(o.times,vectors[i]));
    });
    mountReplays();
    $("notice").className = "accent";
    $("notice").textContent = "Proof recomputed. Both replays restored.";
  } catch (error) {
    if (revision !== request) return;
    $("notice").className = "bad";
    $("notice").textContent = "Import failed. " + error.message;
  }
};
$("left").onchange = $("right").onchange = mountReplays;
for (const [name] of Race.cases) $("preset").add(new Option(name));
$("preset").add(new Option("Custom evidence"));
$("preset").lastChild.disabled = true;
$("preset").onchange = () => {
  const [,text,order] = Race.cases[$("preset").selectedIndex];
  $("data").value = text;
  update(null,order);
};
function loadExample(index) {
  $("preset").selectedIndex = index;
  $("preset").onchange();
}
$("gapDemo").onclick = () => {
  loadExample(1);
  const gap = document.querySelector(".choices .unreachable");
  gap.click();
  gap.focus({preventScroll:true});
  $("proof").scrollIntoView({block:"center"});
};
$("tickDemo").onclick = () => {
  loadExample(0);
  $("quick").click();
  $("tryTie").focus({preventScroll:true});
};
$("fieldDemo").onclick = () => {
  // Each rider can take any of 10^15 ticks. Enumeration is infeasible.
  const field = Array.from({length:16}, (_, i) =>
    "R" + String(i + 1).padStart(2, "0") + " 0..999999999999999");
  edit(field.join("\n"));
  $("checkRanks").click();
  $("checkRanks").focus({preventScroll:true});
  $("rankAudit").scrollIntoView({block:"center"});
};
loadExample(0);
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener("click", () => {
  if (a.hash !== "#opening") opening.finish();
  if (a.hash !== "#race") replay.stop();
}));
