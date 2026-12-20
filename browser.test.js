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
    const large = Array.from({length:16}, (_, i) => "R" + i + " 0..999999999999999").join("\n");
    enter("data", large);
    get("checkRanks").click();
    expect(get("rankAudit").textContent.includes("256 witnesses verified"), "all riders attain all ranks");
    get("verify").click();
    expect(get("audit").textContent.includes("Outside"), "enumeration stays bounded");
    enter("data", "");
    expect(get("checkRanks").disabled && !get("rankAudit").textContent, "invalid evidence clears rank check");
    get("preset").selectedIndex = 0;
    get("preset").dispatchEvent(new Event("change"));
    expect(get("headline").textContent === "3 possible winners.", "opening");
    enter("data", "A 0..0\nB 1..1");
    document.querySelector(".unreachable").click();
    expect(get("rankDetail").textContent.includes("no rival can be ahead"), "worse than worst");
    get("rows").children[1].click();
    document.querySelector(".unreachable").click();
    expect(get("rankDetail").textContent.includes("finishes behind A"), "better than best");
    get("gapDemo").click();
    expect(document.activeElement.dataset.rank === "2" && get("rankDetail").textContent.includes("Rank 2 impossible"),
      "gap shortcut focuses the contradiction");
    get("tickDemo").click();
    expect(get("answer").textContent.includes("9912003") &&
      get("answer").textContent.includes("9912002"), "one-tick obstruction");
    get("tryTie").click();
    expect(get("answer").textContent.startsWith("Possible.") && get("claim").value === "AERO=COVE>BOLT>DUSK", "one-click tie repair");
    get("compare").click();
    const leaders = id => [...get(id).querySelectorAll(".lane")]
      .filter(lane => lane.querySelector("small").textContent === "FIRST")
      .map(lane => lane.querySelector("b").textContent);
    expect(leaders("track").join() === "AERO,COVE" && leaders("other").join() === "AERO",
      "starter comparison shows a tie against a solo win");
    const rejected = new DataTransfer();
    rejected.setData("text/plain","A\n>B");
    get("claim").dispatchEvent(new ClipboardEvent("paste",{clipboardData:rejected,cancelable:true}));
    expect(get("answer").textContent.startsWith("Possible.") && !get("compare").hidden,
      "rejected paste preserves checked verdict");
    expect(document.documentElement.scrollWidth <= innerWidth, "horizontal overflow");
    document.querySelectorAll(".row")[2].click();
    expect(get("proof").textContent.includes("Sole first is impossible"), "touching rival");
    expect(get("track").textContent.match(/FIRST/g).length === 2, "two leaders");
    enter("scrub", "300");
    expect(get("clock").value === "Slow motion", "scrubber");
    for (const [id,payload] of [["data","1".repeat(100000)],["claim","AERO\n>BOLT"]]) {
      const clipboardData = new DataTransfer();
      clipboardData.setData("text/plain",payload);
      const paste = new ClipboardEvent("paste",{clipboardData,cancelable:true});
      expect(!get(id).dispatchEvent(paste), "reject ambiguous or huge clipboard value");
    }
    for (let n=0; n<30; n++) {
      enter("data",n%2 ? "A 0..1\nB 0..1" : "A 1..0");
      expect(get("display").hidden === (n%2 === 0),"rapid edit visibility");
    }
    enter("data", "A 1..2\nB 2..2");
    enter("claim", "B=A");
    get("check").click();
    expect(get("answer").textContent.startsWith("Possible."), "shared endpoint");
    expect([...get("track").querySelectorAll("[data-time]")].every(node => node.textContent === "2 µs"), "witness time");
    enter("claim", "B>A");
    get("check").click();
    expect(get("answer").textContent.startsWith("Impossible."), "strict claim");
    enter("data", "A 2..1");
    expect(get("display").hidden && get("save").disabled && get("check").disabled, "stale result");
    expect(get("error").textContent.includes("Reversed"), "error");
    get("preset").selectedIndex = 1;
    get("preset").dispatchEvent(new Event("change"));
    expect(get("proof").textContent.includes("Rank 2 impossible"), "gap");
    const rankButtons = document.querySelectorAll(".choices button");
    expect(rankButtons.length === 3 && rankButtons[1].classList.contains("unreachable"), "gap between attainable ranks");
    const prior = get("left").value;
    rankButtons[1].click();
    expect(get("rankDetail").textContent.includes("BOLT and COVE are tied at 1 µs") && get("rankDetail").textContent.includes("at least 2 must") &&
      get("left").value === prior && rankButtons[1].getAttribute("aria-expanded") === "true", "inspect gap without changing replay");
    enter("lower", "1");
    rankButtons[2].click();
    expect(get("lower").value === "1" && get("data").value.includes("AERO 0..2"), "rank preserves unapplied draft");
    expect(get("rankDetail").textContent.includes("2 µs only"), "third requires tick two");
    expect(document.activeElement.dataset.rank === "3", "keyboard focus follows rank selection");
    expect(get("proof").textContent.includes("rank 3"), "rank selection");
    get("verify").click();
    expect(get("audit").textContent.includes("Agreement · 3 assignments"), "oracle");
    get("add").click();
    expect(get("data").value.includes("R1 0..2"), "add");
    get("lower").value = "3";
    get("apply").click();
    expect(!get("error").hidden && get("data").value.includes("R1 0..2"), "reject reversed draft");
    get("lower").value = "2";
    get("apply").click();
    expect(get("data").value.includes("R1 2..2"), "adjust");
    get("remove").click();
    expect(!get("data").value.includes("R1"), "remove");
    get("clear").click();
    for (const value of ["AERO",">","BOLT","=","COVE"]) {
      [...get("keys").children].find(k => k.textContent === value).click();
    }
    get("check").click();
    expect(get("answer").textContent.startsWith("Possible."), "order builder");
    const oldCreate = URL.createObjectURL, oldClick = HTMLAnchorElement.prototype.click;
    let exported;
    URL.createObjectURL = blob => { exported = blob; return "blob:mock"; };
    HTMLAnchorElement.prototype.click = () => {};
    get("save").click();
    URL.createObjectURL = oldCreate;
    HTMLAnchorElement.prototype.click = oldClick;
    expect(exported.type === "application/json", "JSON export");
    const expectedExport = PhotoFinish.analyze(get("data").value, get("claim").value);
    const visible = id => [...get(id).querySelectorAll("[data-time]")].map(el => Number(el.dataset.time));
    expectedExport.replays = { A:visible("track"), B:visible("other") };
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const expected = JSON.stringify(expectedExport,null,2) + "\n";
        expect(reader.result === expected, "export");
        async function upload(text) {
          const transfer = new DataTransfer();
          transfer.items.add(new File([text],"proof.json"));
          get("file").files = transfer.files;
          await get("file").onchange();
        }
        await upload(expected);
        expect(get("notice").textContent.includes("restored"),"reimport");
        expect(get("answer").textContent.startsWith("Possible."),"restored order");
        expect(visible("track").join() === expectedExport.replays.A.join() &&
          visible("other").join() === expectedExport.replays.B.join(), "restored vectors");
        const evidence = get("data").value;
        await upload(expected.replace('"rank": 1','"rank": 2'));
        expect(get("notice").textContent.includes("failed") && get("data").value === evidence,"atomic failure");
        const reading = upload(expected);
        enter("data","LAST 500..500");
        await reading;
        expect(get("data").value === "LAST 500..500","edit supersedes read");
        get("preset").selectedIndex = 0;
        get("preset").dispatchEvent(new Event("change"));
        const superseded = upload(expected);
        get("preset").selectedIndex = 3;
        get("preset").dispatchEvent(new Event("change"));
        await superseded;
        expect(get("data").value === Race.cases[3][1], "preset change supersedes pending import");
        get("preset").selectedIndex = 0;
        get("preset").dispatchEvent(new Event("change"));
        const stale = upload(expected);
        get("quick").click();
        await stale;
        expect(get("answer").textContent.startsWith("Impossible.") && get("claim").value.startsWith("COVE>"),
          "challenge supersedes read");
        document.body.textContent = "BROWSER_PASS";
      } catch (error) {
        document.body.textContent = "BROWSER_FAIL " + error.message;
      }
    };

    for (const [i,[,text,order]] of Race.cases.entries()) {
      get("preset").selectedIndex = i;
      get("preset").dispatchEvent(new Event("change"));
      expect(get("data").value === text, "preset evidence");
      get("check").click();
      const expected = PhotoFinish.analyze(text,order);
      expect(get("answer").textContent.startsWith(expected.challenge.possible ? "Possible." : "Impossible."), "verdict");
      get("verify").click();
      expect(get("audit").textContent.startsWith("Agreement"), "preset oracle");
      for (const [panel,select] of [["track","left"],["other","right"]]) {
        for (let j = 0; j < get(select).length; j++) {
          get(select).selectedIndex = j;
          get(select).dispatchEvent(new Event("change"));
          const cells = [...get(panel).querySelectorAll("[data-time]")];
          const vector = cells.map(c => Number(c.dataset.time));
          expect(vector.length === expected.riders.length, "panel size");
          expect(cells.every((c,k) => c.textContent === vector[k] + " µs"), "timestamp label");
          cells.forEach((cell,k) => {
            cell.click();
            expect(get("clock").value === cell.textContent, "exact time seek");
            expect(get("play").textContent.includes("Play"), "resume selected crossing");
            for (const lane of document.querySelectorAll(".lane")) {
              const time = Number(lane.querySelector(".tick").dataset.time);
              const sprite = lane.querySelector(".sprite");
              expect(sprite.classList.contains("across") === (time <= vector[k]), "crossing order");
              if (time === vector[k]) expect(sprite.style.left === "72%", "front wheel alignment");
            }
          });
          const candidates = Race.outcomes(expected).map(o => o.times);
          if (expected.challenge.possible) candidates.push(expected.challenge.times);
          expect(candidates.some(v => v.join() === vector.join()), "engine witness");
          expect([...get("matrix").querySelectorAll("tbody tr")].every((row,k) =>
            row.cells[panel === "track" ? 5 : 6].textContent === String(vector[k])), "proof consistency");
        }
      }
    }
    reader.readAsText(exported);
  } catch (error) {
    document.body.textContent = "BROWSER_FAIL " + error.message;
  }
}

test("offline browser · timeline, tie, scrub, challenge, invalidation, reset and rank gap", {
  skip: chrome ? false : "Chrome unavailable. Set CHROME_BIN to a Chromium executable."
}, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "finish-test-"));
  try {
    for (const file of ["engine.js", "rank-check.js", "oracle.js", "race.js", "replay.js", "app.js", "style.css", "stadium.svg", "mark.svg"]) {
      fs.copyFileSync(path.join(__dirname, file), path.join(dir, file));
    }
    const page = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
    const file = path.join(dir, "index.html");
    const script = '<script>addEventListener("DOMContentLoaded", ' + exercise.toString() + ')</script>';
    fs.writeFileSync(file, page.replace("</body>", script + "</body>"));
    const run = spawnSync(chrome, [
      "--headless", "--no-first-run", "--disable-background-networking", "--disable-extensions",
      "--user-data-dir=" + path.join(dir, "profile"), "--window-size=1366,768", "--virtual-time-budget=6000", "--dump-dom", pathToFileURL(file).href
    ], { encoding:"utf8", windowsHide:true, timeout:30000 });
    if (run.error) throw run.error;
    assert.equal(run.status, 0, run.stderr.slice(-500));
    assert.match(run.stdout.match(/<body>([^<]+)/)?.[1] || "No result", /BROWSER_PASS/);
  } finally {
    fs.rmSync(dir, {recursive:true,force:true,maxRetries:4});
  }
});
