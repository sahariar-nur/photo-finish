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
