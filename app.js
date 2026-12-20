"use strict";
const $ = id => document.getElementById(id);
const samples = [
  "AERO 9912000 +/- 2000\nBOLT 9913000 +/- 2000\nCOVE 9915000 +/- 1000\nDUSK 9919000 +/- 1000",
  "AERO 0..2\nBOLT 1..1\nCOVE 1..1",
  "AERO 100 +/- 0\nBOLT 100 +/- 0\nCOVE 101..102",
  "AERO 100..102\nBOLT 103..105\nCOVE 104..108\nDUSK 107..110"
];
const colors = ["#214afa", "#cf3f13", "#007d71", "#7247b8"];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let report, times, frame, activeClaim = "", showingClaim = false;

function node(tag, content, parent) {
  const child = document.createElement(tag);
  child.textContent = content;
  parent.append(child);
  return child;
}

function stop() {
  cancelAnimationFrame(frame);
  frame = null;
  $("play").textContent = "▶ Replay";
}

function draw() {
  // Spatial gaps are stretched for legibility. Only the endpoint is a solved instant.
  const progress = Number($("scrub").value) / 1000;
  const first = Math.min(...times);
  const span = Math.max(1, Math.max(...times) - first);
  document.querySelectorAll(".lane svg").forEach((bike, i) => {
    const lag = (times[i] - first) / span;
    bike.style.left = (76 - lag * 38 - (1 - progress) * 82) + "%";
  });
  $("clock").value = progress === 1 ? first + " µs" : "Slow motion";
}

function play() {
  if (frame != null) return stop();
  if (reduced.matches) return;
  if ($("scrub").value === "1000") $("scrub").value = 0;
  const start = performance.now() - 2 * Number($("scrub").value);
  $("play").textContent = "Ⅱ Pause";
  function step(now) {
    $("scrub").value = Math.min(1000, (now - start) / 2);
    draw();
    if ($("scrub").value === "1000") stop();
    else frame = requestAnimationFrame(step);
  }
  frame = requestAnimationFrame(step);
}

function show(index, witness, custom = false) {
  stop();
  if (!custom && activeClaim && showingClaim) {
    $("answer").textContent = "Possible. Check again to replay this order.";
  }
  showingClaim = custom;
  times = witness.times;
  const row = report.results[index];
  const rider = report.riders[index];
  const rank = 1 + times.filter(t => t < times[index]).length;
  const first = Math.min(...times);
  $("scene").textContent = custom ? "Judge’s order" : row.id + " · rank " + rank;
  $("scrub").value = 1000;
  const lo = Math.min(...report.riders.map(r => r.lo));
  const hi = Math.max(...report.riders.map(r => r.hi));
  const position = t => hi === lo ? 50 : 100 * (t - lo) / (hi - lo);
  $("track").replaceChildren();
  $("rows").replaceChildren();
  report.riders.forEach((r, i) => {
    const lane = node("div", "", $("track"));
    lane.className = "lane";
    lane.style.color = colors[i % colors.length];
    node("b", String(i + 1).padStart(2, "0"), lane);
    lane.insertAdjacentHTML("beforeend",
      '<svg viewBox="0 0 190 112" preserveAspectRatio="xMaxYMid"><use href="#rider" width="190" height="112"/></svg>');
    const label = node("div", r.id, lane);
    node("small", (times[i] === first ? "FIRST" : "+" + (times[i] - first) + " µs"), label);
    const button = node("button", "", $("rows"));
    button.className = "row";
    button.setAttribute("aria-pressed", i === index);
    const status = report.results[i].first.status;
    button.setAttribute("aria-label", r.id + ", first " + status + ", interval " + r.lo + " to " +
      r.hi + ", witness " + times[i] + " microseconds. Show best rank.");
    node("strong", r.id, button).style.color = lane.style.color;
    const scale = node("span", "", button);
    scale.className = "scale";
    scale.style.color = lane.style.color;
    const windowBar = node("i", "", scale);
    windowBar.style.left = position(r.lo) + "%";
    windowBar.style.width = position(r.hi) - position(r.lo) + "%";
    node("b", "", scale).style.left = position(times[i]) + "%";
    node("span", status[0].toUpperCase() + status.slice(1), button);
    button.onclick = () => {
      show(i, report.results[i].ranks[0]);
      $("rows").children[i].focus({preventScroll:true});
    };
  });
  $("axis").replaceChildren();
  for (const label of [lo + " µs", "● WITNESS", hi + " µs"]) node("span", label, $("axis"));
  const proof = $("proof");
  proof.replaceChildren();
  node("strong", row.id + "  ·  [" + rider.lo + ", " + rider.hi + "] µs", proof);
  const choices = node("div", "Possible ranks", proof);
  choices.className = "choices";
  row.ranks.forEach((w, k) => {
    const button = node("button", w.rank, choices);
    button.setAttribute("aria-pressed", rank === w.rank);
    button.setAttribute("aria-label", "Show " + row.id + " at rank " + w.rank);
    button.onclick = () => {
      show(index, w);
      document.querySelectorAll(".choices button")[k].focus({preventScroll:true});
    };
  });
  for (const gap of row.gaps) {
    const label = gap.from === gap.to ? "Rank " + gap.from : "Ranks " + gap.from + "–" + gap.to;
    node("p", label + " impossible. " + gap.reason, proof);
  }
  node("p", "Sole first is " + row.solo.status + ". " + row.solo.reason, proof);
  if (row.first.status !== row.solo.status || row.first.status === "impossible") {
    node("p", "Including ties · " + row.first.reason, proof);
  }
  node("p", "Witness (µs) · " + report.riders.map((p,i) => p.id + " " + times[i]).join(" · "), proof);
  draw();
}

function clearClaim() {
  activeClaim = "";
  $("answer").textContent = "";
  if (showingClaim && report) {
    const i = report.results.findIndex(r => r.best === 1);
    show(i, report.results[i].ranks[0]);
  }
}
function update() {
  stop();
  showingClaim = false;
  clearClaim();
  $("source").textContent = $("preset").selectedIndex === 4 ? "USER INPUT / TRACK CYCLING" : "SYNTHETIC RACE / TRACK CYCLING";
  try {
    report = PhotoFinish.analyze($("data").value);
  } catch (error) {
    report = null;
    $("display").hidden = $("save").disabled = $("check").disabled = true;
    $("error").hidden = false;
    $("error").textContent = error.message;
    $("headline").textContent = "Check the evidence.";
    return;
  }
  $("display").hidden = $("save").disabled = $("check").disabled = false;
  $("error").hidden = true;
  const count = report.results.filter(r => r.first.status !== "impossible").length;
  $("headline").textContent = count === 1 ? "One guaranteed winner." : count + " possible winners.";
  const index = report.results.findIndex(r => r.best === 1);
  show(index, report.results[index].ranks[0]);
}

function loadCase() {
  $("data").value = samples[$("preset").selectedIndex];
  update();
  $("claim").value = report.riders.map(r => r.id).join(" > ");
}
$("challenge").onsubmit = event => {
  event.preventDefault();
  clearClaim();
  $("answer").className = "bad";
  try {
    const order = $("claim").value;
    if (!order) throw new Error("Enter an order to challenge.");
    const result = PhotoFinish.analyze($("data").value, order).challenge;
    activeClaim = order;
    if (result.possible) {
      $("answer").className = "blue";
      $("answer").textContent = "Possible. The camera shows the earliest valid finish for each group.";
      show(result.times.indexOf(Math.min(...result.times)), result, true);
    } else {
      $("answer").textContent = "Impossible. " + result.reason;
    }
  } catch (error) {
    $("answer").textContent = error.message;
  }
};
$("save").onclick = () => {
  const blob = new Blob([PhotoFinish.evidence($("data").value, activeClaim)], {type:"application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "photo-finish.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("data").oninput = () => { $("preset").selectedIndex = 4; update(); };
$("claim").oninput = clearClaim;
$("preset").onchange = loadCase;
$("play").onclick = play;
$("scrub").oninput = () => { stop(); draw(); };
reduced.onchange = () => { stop(); $("scrub").value = 1000; if (report) draw(); };
loadCase();
