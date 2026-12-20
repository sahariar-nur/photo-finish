"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { spawnSync } = require("node:child_process");

const chrome = process.env.CHROME_BIN || [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium"
].find(file => fs.existsSync(file));

// Runs inside a temporary copy of the page after the ordinary deferred scripts.
function exercise() {
  const get = id => document.getElementById(id);
  const expect = (ok, message) => { if (!ok) throw new Error(message); };
  function enter(id, text) {
    get(id).value = text;
    get(id).dispatchEvent(new Event("input"));
  }
  try {
    expect(get("headline").textContent === "3 possible winners.", "opening");
    expect(document.documentElement.scrollWidth <= innerWidth, "horizontal overflow");
    document.querySelectorAll(".row")[2].click();
    expect(get("proof").textContent.includes("Sole first is impossible"), "touching rival");
    expect(get("track").textContent.match(/FIRST/g).length === 2, "two leaders");
    enter("scrub", "300");
    expect(get("clock").value === "Slow motion", "scrubber");
    enter("data", "A 1..2\nB 2..2");
    enter("claim", "B=A");
    get("check").click();
    expect(get("answer").textContent.startsWith("Possible."), "shared endpoint");
    expect(get("clock").value === "2 µs", "witness time");
    enter("claim", "B>A");
    get("check").click();
    expect(get("answer").textContent.startsWith("Impossible."), "strict claim");
    enter("data", "A 2..1");
    expect(get("display").hidden && get("save").disabled && get("check").disabled, "stale result");
    expect(get("error").textContent.includes("Reversed"), "error");
    get("preset").selectedIndex = 1;
    get("preset").dispatchEvent(new Event("change"));
    expect(get("proof").textContent.includes("Rank 2 impossible"), "gap");
    document.querySelectorAll(".choices button")[1].click();
    expect(get("scene").textContent.includes("rank 3"), "rank selection");
    document.body.textContent = "BROWSER_PASS";
  } catch (error) {
    document.body.textContent = "BROWSER_FAIL " + error.message;
  }
}

test("offline browser · timeline, tie, scrub, challenge, invalidation, reset and rank gap", {
  skip: chrome ? false : "Chrome unavailable. Set CHROME_BIN to a Chromium executable."
}, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "finish-test-"));
  try {
    for (const file of ["engine.js", "app.js", "style.css"]) {
      fs.copyFileSync(path.join(__dirname, file), path.join(dir, file));
    }
    const page = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
    const file = path.join(dir, "index.html");
    const script = '<script>addEventListener("DOMContentLoaded", ' + exercise.toString() + ')</script>';
    fs.writeFileSync(file, page.replace("</body>", script + "</body>"));
    const run = spawnSync(chrome, [
      "--headless", "--no-first-run", "--disable-background-networking", "--disable-extensions",
      "--user-data-dir=" + path.join(dir, "profile"), "--window-size=1366,768", "--dump-dom", pathToFileURL(file).href
    ], { encoding:"utf8", windowsHide:true, timeout:30000 });
    if (run.error) throw run.error;
    assert.equal(run.status, 0, run.stderr.slice(-500));
    assert.match(run.stdout, /<body>BROWSER_PASS<\/body>/);
  } finally {
    fs.rmSync(dir, {recursive:true,force:true,maxRetries:4});
  }
});
