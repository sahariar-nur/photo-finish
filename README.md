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

![Illustrative finish in Chrome at 1366 by 768](preview.png)

[Watch the 33-second browser demo](media/photo-finish.webm) · [Compare replays](media/replays.png) · [Inspect the contradiction](media/contradiction.png) · [See a valid order](media/challenge.png) · [Try the lab](media/laboratory.png) · [Check the proof](media/proof.png) · [Mobile view](media/mobile.png)

## The one-microsecond challenge

1. Select **Compare finishes**. The opening is always the synthetic Close call race. Both editable panels use the same evidence. AERO wins alone in A. In B, click COVE’s **9912002 µs** to freeze both panels. Two front wheels reach the line together in B.
2. Select **Give COVE a solo win?**. COVE cannot finish before 9912002. Strictly beating AERO would require AERO to finish at 9912003 or later. That is one tick outside AERO’s window. Change the order to `AERO=COVE>BOLT>DUSK` and check it. Use **Replay this order** to see the exact witness.
3. In **Proof**, run the oracle. The opening evidence has 5 × 5 × 3 × 3 = 225 timestamp assignments. Check the interval, rank set, possible first, solo first and both complete witnesses in each row. The table scrolls horizontally on narrow screens.
4. In **Evidence**, try **Missing second place**. AERO can finish ahead of two fixed riders, tie them or finish behind both. Select rank 3. Try changing COVE to `COVE 2..2` and watch rank 2 appear.
5. Select any rider to inspect its best rank, then choose any attainable rank for replay A. Edit the raw text, apply exact endpoint changes, add a rider with the selected interval or remove the selection. Applying bounds changes the input to a direct interval. Invalid raw evidence hides results and disables export. Invalid drafts leave the prior evidence in force and show an error.

Use Tab, Enter or Space on buttons, arrow keys on the scrubbers and native selectors, and the navigation links to skip directly to any scene. Forward and backward playback share a pause control. Reduced motion suppresses autoplay, play controls and smooth scrolling. All timestamp controls, sliders and numerical answers remain available. The eight cases are editable. Re-select a case to reset the evidence.

## Input contract

```text
AERO 9912000 +/- 2
BOLT 9912001 +/- 2
COVE 9912003 +/- 1
DUSK 9912007 +/- 1
```

- 1–16 records on separate lines. LF or CRLF, one optional final line ending. At most 4096 UTF-16 code units. Use spaces or tabs between fields, no surrounding whitespace or empty rows.
- Unique IDs match `[A-Z][A-Z0-9_]{0,11}`. Each time, uncertainty and derived endpoint is an unsigned decimal integer from 0 through 999999999999999 µs. No leading zeros except 0. No clipping, rounding or exponent syntax.
- Supply a measured time and symmetric radius with literal `+/-`, or inclusive endpoints joined by `..`. Same origin for all times. Every combination inside the windows is allowed. Rank counts strictly earlier riders plus one. Ties give 1, 1, 3. The headline includes shared first. The inspector tests sole first separately.
- A complete order uses each ID once, `=` inside tied groups and `>` between groups from earliest to latest. Spaces and tabs around IDs are optional. Limit 512 UTF-16 code units. Invalid syntax is distinct from an impossible order.
- For Node, `require("./engine.js").analyze(text, order)` returns the report, and `evidence(text, order)` returns its deterministic JSON with a final LF. Omit the order or pass an empty string for analysis only. Timestamp vectors follow sorted rider IDs. Every attainable rank has a witness. The export contains input values, bounds, assumptions, reasons and any checked claim. Browser downloads extend the report with `replays.A` and `replays.B` in the same ID order. Replay position and unsubmitted edits to the claim are excluded. A checked impossible order is exported with its contradiction.

## What the result means

A feasible witness demonstrates consistency with the assumptions. A guarantee requires every allowed assignment to agree. The time grid can create gaps, so the engine checks changes in the number of earlier riders instead of interpolating between best and worst. A separate greedy check solves complete orders. See [mathematical proof and owner walkthrough](EXPLAIN-TO-OWNER.md).

The finish camera is illustrative. Motion and spacing are invented and stretched. Read the timestamp text when pixels coincide. This is an educational analysis tool. It cannot resolve real camera footage, estimate probabilities, validate hardware accuracy, model correlated errors or drift, combine conflicting measurements, handle disqualifications or apply official sports rules. No partial orders or fractional microseconds. A tie has exactly equal ticks.

## AI and authorship

The participant proposed the project, name, tagline and mission. Codex (GPT-6.3 Astra) produced the research, design, mathematical derivations, implementation, original SVG artwork, tests, verification work and documentation under that direction. No AI runs in the application. [AI disclosure](AI-USAGE.md) · [Competition research and decision record](MISSION.md)
