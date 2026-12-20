# PHOTO FINISH

**When the clock cannot decide.** · Code Olympics Winter 2026 · Precision

Can a rider share first place yet have no chance of winning alone? Can someone finish first or third but never second? Give each rider a bounded time window and inspect the exact finishes that settle both questions.

[Open the live release](https://sahariar-nur.github.io/photo-finish/) · [Guided demo](https://sahariar-nur.github.io/photo-finish/demo.html)

GitHub Pages serves main. For a branch under review, open its local index.html.

**Start here** · [37-second video](media/photo-finish.webm) · [One-microsecond challenge](#the-one-microsecond-challenge) · [Mathematical specification](EXPLAIN-TO-OWNER.md) · [বাংলা মহড়া](OWNER-BN.md)

## Run offline

Clone the repository or download and extract the ZIP. Open [index.html](index.html) directly in a modern browser. On Windows, run `Start-Process .\index.html` from PowerShell in this directory. No server, install, network, API key or build step. The examples are fictional. Open [demo.html](demo.html) locally for a silent walkthrough with six selectable moments and a text explanation of each.

**Run all tests** from the repository root with Node.js (tested on 26.13.1).

```sh
node --test
```

The browser smoke test needs a local Chrome, Chromium or Edge executable. It looks at common locations. If necessary set `CHROME_BIN` to the executable path before testing. Without one, Node reports that test as skipped. The mathematical suite requires only Node. See [verification](VERIFICATION.md).

![Illustrative finish in Chrome at 1366 by 768](preview.png)

[Compare replays](media/replays.png) · [Inspect the contradiction](media/contradiction.png) · [See a valid order](media/challenge.png) · [Try the lab](media/laboratory.png) · [Check the proof](media/proof.png) · [Mobile view](media/mobile.png)

## The one-microsecond challenge

1. Select **Can COVE win alone?** on the opening screen. COVE cannot finish before 9912002 µs. If COVE beat AERO, AERO would need at least 9912003 µs. Its window ends one tick earlier.
2. Choose **Allow a tie instead**. Both leaders can finish at 9912002. Select **Replay this order** and compare it with a solo win by AERO. Click any timestamp to freeze both panels at the same instant. Try constructing a different full order in **Challenge**.
3. In **Proof**, run the oracle. The starter evidence has 5 × 5 × 3 × 3 = 225 assignments and eight distinct orders. The verifier compares every rank set, both kinds of winner, the rank witnesses, skipped rank boundaries and the checked claim. The table scrolls horizontally on narrow screens.
4. In **Evidence**, select **Why can’t AERO finish second?** AERO can finish ahead of two fixed riders, tie them or finish behind both. Select rank 3. Try changing COVE to `COVE 2..2` and watch rank 2 appear.
5. Select any rider to inspect every rank, including impossible ranks. Choose an attainable rank to load its witness into replay A. In **Proof**, select **Check ranks** for an independent check of every rank set and witness from the parsed windows. Edit the raw text, apply exact endpoint changes, add a rider with the selected interval or remove the selection. Applying bounds changes the input to a direct interval. Invalid raw evidence hides results and disables export. Invalid drafts leave the prior evidence in force and show an error.
6. In **Evidence**, select **Verify a 16-rider field**. Each rider has 10¹⁵ timing choices, for 10²⁴⁰ complete assignments. Every rider can occupy every place. The second algorithm checks all 256 positions and their witnesses using sorted endpoints. Try **Run oracle** to see its enumeration limit.

Use Tab, Enter or Space on buttons, arrow keys on the scrubbers and native selectors, and the navigation links to skip directly to any scene. Forward and backward playback share a pause control. Reduced motion suppresses autoplay, play controls and smooth scrolling. All timestamp controls, sliders and numerical answers remain available. The eight presets and the full field example are editable. Loading an example replaces current evidence. Re-select a case to reset the evidence.

## Repeat a result offline

Use **Export proof** and then **Proof → Import proof** to restore a browser download, including the two selected timestamp vectors and the last checked claim. The application recomputes the report before replacing the evidence. A mismatch leaves the current race in place. Use the original UTF-8 browser export, up to 256 KiB. The exact serialization is required, with LF or CRLF line endings. Hand-edited or reformatted JSON and the smaller Node-only report are unsupported. This checks consistency. It cannot authenticate who produced the data or establish that the measurements were accurate.

## Demo transcript

The 37-second recording shows the earlier release. The current rank map adds a × for each impossible place. Select one for the contradiction, or select a possible place to see the complete range of feasible finish times.

| Time | What to check |
|---|---|
| 0–5 s | The four cyclists approach the line. Only a finish time is known in this illustrative witness. |
| 5–14 s | COVE winning alone fails by one tick. Sharing first with AERO satisfies both windows. |
| 14–23 s | The replay compares a tie with an outright win using the same evidence. |
| 23–31 s | AERO can place first or third. Move one fixed rival from tick 1 to 2 and second becomes possible. |
| 31–37 s | Return to the opening evidence and compare the answer against all 225 assignments. |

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

## Claims and tests

| Claim | Evidence |
|---|---|
| Earliest and latest ticks for each place agree with enumerated assignments | `engine.test.js` |
| Exact ranks include gaps, ties and sole versus shared wins | `engine.test.js`, `certificate.test.js`, `review.test.js` |
| Small races agree with exhaustive enumeration | `engine.test.js`, `race.test.js` |
| Large intervals and one-tick boundaries have valid witnesses and contradictions | `certificate.test.js`, `review.test.js` |
| Replay timestamps stay in bounds and panels share a scale | `race.test.js` |
| Proof imports preserve choices and reject altered evidence | `review.test.js` |
| Offline controls, invalidation and reset work in Chromium | `browser.test.js` |

The browser enumerator accepts up to six riders and 20,000 assignments. Large-interval tests check mathematical certificates. Tests share an AI author with the implementation and do not replace human review.

## What the result means

A feasible witness demonstrates consistency with the assumptions. A guarantee requires every allowed assignment to agree. The time grid can create gaps, so the engine checks changes in the number of earlier riders instead of interpolating between best and worst. A separate greedy check solves complete orders. See [mathematical proof and owner walkthrough](EXPLAIN-TO-OWNER.md).

The finish camera is illustrative. Motion and spacing are invented and stretched. Read the timestamp text when pixels coincide. This is an educational analysis tool. It cannot resolve real camera footage, estimate probabilities, validate hardware accuracy, model correlated errors or drift, combine conflicting measurements, handle disqualifications or apply official sports rules. No partial orders or fractional microseconds. A tie has exactly equal ticks.

## AI and authorship

Sahariar Islam Nur defined the project’s goals and requirements, chose and refined the concept, and led creative and development decisions. He reviewed outputs, requested improvements, approved the championship release and confirmed that he personally tested the application on a physical Android device. ChatGPT assisted with brainstorming, concept refinement, competition strategy and development planning. OpenAI Codex translated the participant’s requirements into the mathematical algorithms, implementation, visual design, automated tests and technical documentation. No AI model is used at runtime. [AI disclosure](AI-USAGE.md) · [Competition research and decision record](MISSION.md)

## License

The [evaluation license](LICENSE) permits personal study, judging, demonstration and local changes for testing. See the license for restrictions on redistribution and commercial use.
