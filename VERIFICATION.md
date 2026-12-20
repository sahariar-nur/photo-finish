# Mission 003 verification

20 December 2026 UTC. The local integrated run on Node 26.13.1 reported **26 passed, 0 failed, 0 skipped**. Run `node --test` at the repository root. See [release review](REVIEW.md) for the two independent mathematical checks, limits, regressions and outstanding gates. Earlier sections describe earlier versions.

- Headless Chrome 159.0.8154.108 and Edge 159.0.4402.72 ran on the available Windows HP EliteBook 840 G2. Both passed the browser test. Direct browser checks exercised Tab, Enter, Space, ArrowLeft, reduced motion at reload, pause, reverse and a real disk download followed by file reimport and serialization comparison. No app console errors or uncaught exceptions were observed in those runs.
- Tested viewport widths 320, 390, 768 and 1366 including 16 long IDs near the upper time limit. No page-wide overflow was observed. The proof table has intentional horizontal scrolling. The browser test alternates invalid and valid edits and checks that rejected paste and slow file reads preserve newer state.
- Calculated contrast against white for primary blue (6.72:1), secondary text (7.15:1) and error text (6.88:1). Adjusted input outlines from 1.67:1 to 3.58:1 against white. These are solid color checks, not a full accessibility audit.
- The 33.4-second Mission 002 demo was reviewed at multiple timestamps. The replacement puts the one-tick failure first and shows the repair, synchronized freeze, skipped rank, evidence change and oracle comparison. It consists of 370 recorded browser frames encoded at 10 fps in a 1366×768 VP9 WebM. Verified the 37-second file played to completion in Chrome. The README includes a text equivalent.
- No Firefox, Safari, physical phone, screen reader or hands-on input testing is claimed. Chrome and Edge share Chromium. The machine was used through automation. The reference oracle shares parsed windows and the AI-assisted development process with the solver.

---

# Mission 002 verification

20 December 2026 UTC · local Windows · Node 26.13.1 · headless Chrome · no install or server. Run `node --test` from the root. Integrated suite result was **20 passed, 0 failed, 0 skipped**. engine.js and engine.test.js are unchanged from 27a4bb4. The oracle gained a conditional Node export so the same enumeration runs in the browser.

- **Mathematics.** The original suite below remains in force. race.test.js also checks all 45 preset replay vectors across eight cases, labeled group order, bounds, crossing alignment, common scaling, ties and adjacent ticks at the upper limit. It corrupts statuses, rank entries, witnesses and orders to check that the verifier actually detects disagreement. Large cases are rejected before enumeration.
- **Integration.** browser.test.js uses a fresh Chrome profile and a temporary copy of the offline page. It checks preset verdicts, rank selection, input errors, rejected draft bounds, add/remove, the order builder, both panel selectors, every timestamp jump, the proof table, oracle and JSON Blob. Chrome gets virtual time for FileReader completion. If Chromium is absent this test is explicitly skipped.
- **Direct browser checks.** Sent keyboard Tab, Enter, Space and ArrowLeft events through Chrome. Checked the evidence jump, row selection, slider movement and successful order validation. Emulated reduced motion before reloading. Both playback buttons were hidden and the solved opening time was 9911998 µs. With motion enabled, forward progress paused and then decreased during reverse. A real downloaded JSON file matched an independently assembled expected serialization of the engine report and displayed A/B vectors. No Chrome runtime exceptions, console errors or browser log errors were observed in these checks.
- **Responsive review.** Checked 1366×768, 768×1024, 390×844 and 320×720 layouts. Also checked a 16-rider case with maximum-length IDs near the upper timing limit at 320, 390, 768 and 1366 widths. No page-wide horizontal overflow observed. The proof table scrolls within its own region.
- **Artifacts.** preview.png and media/*.png are actual browser captures. media/photo-finish.webm is a silent scripted capture of the live local app in Chrome, encoded from browser frames with the locally available FFmpeg VP9 encoder. It played to completion in Chrome with 334 frames at 1366×768, 10 fps, 33.4 seconds. Capture cadence is independent of application frame rate.

No physical device, assistive technology, alternate browser or human review is implied. Automated tests do not certify general accessibility, performance or correctness beyond the specified model.

---

# Mission 001 verification

20 December 2026 UTC · local Windows · Node 26.13.1 · Chrome headless. Run `node --test` in the repository root. Local run recorded 16 passed, 0 failed, 0 skipped. Counts describe the bounded checks below. No coverage percentage inferred.

| Risk | Independent expectation |
|---|---|
| First, sole first, exact ties, nesting, disjoint and touching windows | oracle.js walks every timestamp tuple in small boxes, sorts the actual finish times and uses first index for rank. Count zero, some or all wins. |
| Rank gaps | Compare the complete observed rank set. At each reported jump, compare both claimed limits with the extrema of enumerated ranks before and after the tick. |
| Joint orders | For n riders, ticks 0 through n−1 can represent every ordered partition. Form the candidate list from that unrestricted space and compare each answer with the set actually observed in the bounded race. Counts for n=1..4 are 1, 3, 13, 75 from summing surjections onto ordered groups. |
| Completeness | Six intervals on 0..2 give 6 + 36 + 216 + 1296 = 1554 ordered races. Multiplying each count by the number of candidate orders gives 100122 checks. |
| Witness integrity | Check integer membership and recount strictly earlier rivals for each rank witness. If any solo win exists, the first witness must be solo. For accepted orders check every group equality and strict boundary. |
| Invariance | Seed 20261220, 500 cases with 1–6 riders and widths 0–3. Compare with enumeration, reverse the lines for identical JSON, then translate near the maximum and subtract the shift from witnesses. |
| Extremes | One rider wins vacuously. A 16-rider strict order needs 16 different ticks. Full-width boxes allow every rank by putting any chosen number ahead. Test uppermost ticks separately. |
| Hostile input | Reject empty, oversized, duplicate, missing, mixed syntax, reversed, negative, overflow, nondecimal, whitespace, extra fields and malformed claims according to the README grammar. Invalid claims are validated even after impossible prefixes. |
| Browser | In an isolated temporary Chrome profile exercise the opening, tie-only winner, scrubber, order checks, invalidation, preset reset and missing rank interaction. No production test hook. |

Additional local observations outside the automated suite include screenshots at 1366×768 and 375×812, a 320×720 stress case with 16 long IDs, playback progress and finish, reduced-motion playback suppression and a downloaded JSON file matching the Node serializer byte for byte. These are headless checks. No physical EliteBook, touch device, screen reader, cross-browser, GPU or performance certification. The oracle receives numeric boxes directly. Input syntax is tested separately. Exhaustive agreement on the small domain does not prove all larger inputs.
