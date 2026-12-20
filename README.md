# PHOTO FINISH

**When the clock cannot decide.** · Code Olympics Winter 2026 · Precision

Can a rider share first place yet have no chance of winning alone? Can someone finish first or third but never second? Give each rider a bounded time window and inspect the exact finishes that settle both questions.

## Run offline

Open [index.html](index.html) directly in a modern browser. On Windows, run `Start-Process .\index.html` from PowerShell in this directory. No server, install, network, API key or build step. The examples are fictional.

**Run all tests** from the repository root with Node.js (tested on 26.13.1).

```sh
node --test
```

The browser smoke test needs a local Chrome, Chromium or Edge executable. It looks at common locations. If necessary set `CHROME_BIN` to the executable path before testing. Without one, Node reports that test as skipped. The mathematical suite requires only Node. See [verification](VERIFICATION.md).

![Opening sample in Chrome at 1366 by 768. Three riders can finish first including ties.](preview.png)

## Try to break the result

1. Select **COVE**. Its earliest time matches AERO's latest. The two front wheels meet at the line. Select a different rank or rider to change the witness. Replay stops at the first crossing. The colored bars are closed intervals, the dots are the chosen times.
2. In **Judge challenge**, try `AERO=COVE>BOLT>DUSK`, then `COVE>AERO>BOLT>DUSK`. One character turns a valid tie into an impossible claim. The first order allows both leaders at 9914000 µs. In the second, AERO would need at least 9914001 µs.
3. Choose **Missing second place**. AERO can finish ahead of two fixed riders, tie them or finish behind both. Select rank 3. Try changing COVE to `COVE 2..2` and watch rank 2 appear.
4. Reverse an interval or repeat an ID. Invalid evidence clears the display and disables export until corrected. **Export proof** saves the whole analysis and the last checked order if still current.

Tab to a control and use Enter or Space on a button. Arrow keys adjust the replay slider. Reduced motion hides playback and keeps the scrubber. Everything needed to check an answer is available as text.

## Input contract

```text
AERO 9912000 +/- 2000
BOLT 9913000 +/- 2000
COVE 9914000..9916000
DUSK 9918000..9920000
```

- 1–16 records on separate lines. LF or CRLF, one optional final line ending. At most 4096 UTF-16 code units. Use spaces or tabs between fields, no surrounding whitespace or empty rows.
- Unique IDs match `[A-Z][A-Z0-9_]{0,11}`. Each time, uncertainty and derived endpoint is an unsigned decimal integer from 0 through 999999999999999 µs. No leading zeros except 0. No clipping, rounding or exponent syntax.
- Supply a measured time and symmetric radius with literal `+/-`, or inclusive endpoints joined by `..`. Same origin for all times. Every combination inside the windows is allowed. Rank counts strictly earlier riders plus one. Ties give 1, 1, 3. The headline includes shared first. The inspector tests sole first separately.
- A complete order uses each ID once, `=` inside tied groups and `>` between groups from earliest to latest. Spaces and tabs around IDs are optional. Limit 512 UTF-16 code units. Invalid syntax is distinct from an impossible order.
- For Node, `require("./engine.js").analyze(text, order)` returns the report, and `evidence(text, order)` returns its deterministic JSON with a final LF. Omit the order or pass an empty string for analysis only. Timestamp vectors follow sorted rider IDs. Every attainable rank has a witness. The export contains input values, bounds, assumptions, reasons and any checked claim. Replay position and unsubmitted edits to the claim are excluded.

## What the result means

A feasible witness demonstrates consistency with the assumptions. A guarantee requires every allowed assignment to agree. The time grid can create gaps, so the engine checks changes in the number of earlier riders instead of interpolating between best and worst. A separate greedy check solves complete orders. See [mathematical proof and owner walkthrough](EXPLAIN-TO-OWNER.md).

The finish camera is illustrative. Motion and spacing are invented and stretched. Read the timestamp text when pixels coincide. This is an educational analysis tool. It cannot resolve real camera footage, estimate probabilities, validate hardware accuracy, model correlated errors or drift, combine conflicting measurements, handle disqualifications or apply official sports rules. No partial orders or fractional microseconds. A tie has exactly equal ticks.

## AI and authorship

The participant proposed the project, name, tagline and mission. Codex (GPT-6.3 Astra) produced the research, design, mathematical derivations, implementation, original SVG artwork, tests, verification work and documentation under that direction. No AI runs in the application. [AI disclosure](AI-USAGE.md) · [Competition research and decision record](MISSION.md)
