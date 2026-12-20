"use strict";
const $ = id => document.getElementById(id);
const palette = ["#164af7", "#ea461a", "#00897f", "#8351bd"];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const bike = '<svg viewBox="0 0 400 242" preserveAspectRatio="xMaxYMid" aria-hidden="true"><use href="#rider" width="400" height="242"/></svg>';

function node(tag, content, parent, cls = "") {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = content;
  parent.append(el);
  return el;
}

function player(slider, button, duration, draw, reverse) {
  let frame, direction = 1;
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = null;
    button.textContent = reverse ? (slider.value === "1000" ? "▶ Replay" : "▶ Play") : "↻";
    button.setAttribute("aria-label", reverse ? "Play forward" : "Play opening");
    if (reverse) {
      reverse.textContent = "◀";
      reverse.setAttribute("aria-label","Play backward");
    }
  };
  const seek = value => {
    slider.value = value;
    draw(Number(slider.value));
  };
  function play(sign) {
    const pause = frame != null && direction === sign;
    stop();
    if (pause || reduced.matches) return;
    direction = sign;
    let start = Number(slider.value);
    if (sign > 0 && start === 1000) start = 0;
    if (sign < 0 && start === 0) start = 1000;
    const then = performance.now();
    button.textContent = reverse ? "Ⅱ Pause" : "Ⅱ";
    button.setAttribute("aria-label","Pause");
    if (reverse && sign < 0) {
      reverse.textContent = "Ⅱ";
      reverse.setAttribute("aria-label","Pause reverse playback");
    }
    function step(now) {
      if (reduced.matches) return finish();
      const value = start + sign * Math.max(0, now - then) * 1000 / duration;
      seek(value);
      if (value <= 0 && sign < 0 || value >= 1000 && sign > 0) stop();
      else frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }
  slider.oninput = () => { stop(); seek(slider.value); };
  button.onclick = () => frame == null ? play(1) : stop();
  if (reverse) reverse.onclick = () => play(-1);
  const finish = () => { seek(1000); stop(); };
  reduced.addEventListener("change", finish);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  return { play, finish, stop };
}

function intro() {
  const report = PhotoFinish.analyze(Race.cases[0][1]);
  const times = report.results[0].ranks[0].times;
  const first = Math.min(...times);
  const spread = Math.max(...times) - first;
  const riders = times.map((time,i) => {
    const el = node("div", "", $("pack"), "athlete");
    el.style.color = palette[i];
    el.innerHTML = bike;
    el.style.left = (90 - 44 * (time - first) / spread) + "%";
    return el;
  });
  const pan = document.querySelector(".pan");
  const opening = player($("introSeek"), $("introPlay"), 4200, progress => {
    const p = progress / 1000;
    const remaining = (1-p) ** 2 * .84 + (1-p) * .16;
    $("wheelSpin").setAttribute("transform","rotate(" + (-remaining * 470) + ")");
    pan.style.transform = "scale(" + (1 + .18 * remaining) + ")";
    riders.forEach(el => {
      el.style.transform = "translate3d(calc(-100% - " + remaining * 54 + "vw),0,0)";
    });
    $("introTime").value = progress === 1000 ? first + " µs" : "SLOW MOTION";
    $("opening").classList.toggle("frozen", progress === 1000);
  });
  opening.finish();
  if (!reduced.matches && !location.hash && scrollY === 0) opening.play(1);
  return opening;
}

function comparison() {
  let marks = [], timeline;
  const control = player($("scrub"), $("play"), 5100, progress => {
    for (const mark of marks) {
      mark.el.style.left = Race.front(progress, mark.cross) + "%";
      mark.el.classList.toggle("across", progress >= mark.cross);
    }
    $("clock").value = progress === 1000 ? "Finish" : "Slow motion";
  }, $("reverse"));

  function mount(report, a, b) {
    timeline = Race.timeline(a,b);
    marks = [];
    [a,b].forEach((times,side) => {
      const track = $(side ? "other" : "track");
      track.replaceChildren();
      track.classList.toggle("long",report.riders.some(r => r.hi >= 100000000 || r.id.length > 7));
      const earliest = Math.min(...times);
      report.riders.forEach((r,i) => {
        const lane = node("div","",track,"lane");
        const label = node("div","",lane);
        node("b",r.id,label);
        node("small",times[i] === earliest ? "FIRST" : "+" + (times[i]-earliest) + " µs",label);
        const road = node("div","",lane,"road");
        const el = node("div","",road,"sprite");
        el.style.color = palette[i%4];
        el.innerHTML = bike;
        const cross = timeline.crossing(times[i]);
        marks.push({el,cross,time:times[i]});
        const output = node("button",times[i] + " µs",lane,"tick");
        output.dataset.time = times[i];
        output.setAttribute("aria-label","Freeze both replays at " + r.id + " crossing, " + times[i] + " microseconds");
        output.onclick = () => {
          $("scrub").value = cross;
          control.stop();
          // A range thumb has limited resolution. Keep the selected integer instant
          // separate so its rounding cannot change a crossing decision.
          $("clock").value = times[i] + " µs";
          for (const m of marks) {
            m.el.style.left = Race.front(cross,m.cross) + "%";
            m.el.classList.toggle("across",times[i] >= m.time);
          }
        };
      });
    });
    $("scale").textContent = "Shared crossing window · " + timeline.start + " – " + timeline.end + " µs";
    control.finish();
  }
  return { mount, stop:control.stop };
}
