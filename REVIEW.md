# Release candidate review · 20 December 2026 UTC

Baseline 3b579a9, tagged mission-002. The mathematical implementation in engine.js, the enumeration algorithm in oracle.js and the original engine.test.js remain unchanged. [Owner walkthrough](EXPLAIN-TO-OWNER.md) · [Test record](VERIFICATION.md) · [AI disclosure](AI-USAGE.md)

## Independent mathematical checks

The question is conditional. All assignments of integer microseconds inside the supplied closed windows are allowed. Independence here is a modeling choice. Real sensor bias, common synchronization errors or timing rules could restrict assignments and invalidate a witness outside this model.

- The largest possible sum of two input fields is 1,999,999,999,999,998. An order blocked at the maximum can require tick 1,000,000,000,000,000. Both fit below 2⁵³. The solver rejects out-of-range endpoints, never rounds and never treats the blocking tick as an admissible timestamp.
- Earliest self versus latest rivals is optimal for winning. Latest self versus earliest rivals is worst. Equality preserves first place but blocks an outright win. For A fixed at 1 and B in [1,2], A is always first, sometimes alone. B can only share first. COVE demonstrates the same boundary at larger values.
- **Alternative rank check.** For each rider, guess every exact subset of rivals ahead. For a rival ahead, the focal time must exceed that rival's lower bound. For everyone else, it must be at most their upper bound. Intersect the resulting bounds using BigInt. If nonempty, assign earlier rivals their minima and the rest their maxima. This gives an independent necessary and sufficient decision without an endpoint sweep. It agreed on 1,296 ordered four-rider boxes built from six ranges reaching both extremes, including one-tick gaps.
- **Alternative order check.** For every pair of groups i ≤ j, every lower endpoint in i plus j−i must fit under every upper endpoint in j. Necessity follows from the mandatory tick between neighboring groups. Sufficiency follows by taking, in each group j, the maximum of all preceding lower endpoints plus their distance to j, including j itself. This is inside the group and strictly increases. The pairwise BigInt check agreed in 108 cases including tied groups and distant constraints. A separate upper-limit case checks the exact contradiction.
- **Shared assumptions.** The browser oracle consumes already parsed windows. A shared parsing bug could survive agreement. Tests therefore supply literal text, exact expected bounds, malformed tokens and known endpoints. The oracle compares ranks via sorted assignments. The additional subset test avoids enumerating timestamps, making very wide intervals practical to check. No finite suite proves all inputs.
- Production work is O(n³) including returned vectors, independent of window width. Limits are 16 riders, 4,096 evidence code units and 512 order code units. The UI enumerates at most 20,000 combinations and six riders. The UI bounds proof files at 256 KiB. There is no solver network path.

## Confirmed defects and corrections

| Reproduction | Correction and regression |
|---|---|
| An empty result list, changed ID, fabricated rank gap or tied witness replacing a feasible solo win passed agreement. Swapped tied tokens and a comma could also falsely support an impossible verdict in a modified report. | race.js checks row identity, completeness, rank order, gap boundaries, solo proof, canonical tokens and challenge witness. review.test.js mutates outputs. These were checker failures under corruption. No natural solver counterexample was found. |
| The selected crossing showed Replay even though playback would resume in the middle. Long order labels were clipped on phones. | Set the slider before refreshing the button and expose full order captions, stacked long labels and sticky proof row IDs. Test time jumps and control state in browser.test.js. |
| During development a rejected multiline paste cleared a valid claim, and a pending proof read overwrote a newer challenge triggered by a link. | Isolate the warning from state, invalidate pending reads on newer interactions and check both reproductions in the real browser suite. |
| Downloaded results had no return path. The one-tick example took several steps to discover. | Strict local proof reconstruction, immediate challenge link, one-click tied alternative and direct verification. Five cycles for each of eight cases, both with and without a checked order. |

## Release checklist

[Official event](https://codeolympics.com/winter-2026/) · [Brief](https://codeolympics.com/winter-2026/brief/) · [Submission fields](https://tally.so/r/YjOzrd)

- [x] Owner reports successful registration. Every additional participant, if any, must register separately.
- [x] Precision and the one-command suite are identified in the README. No package installation or account is needed to use the app.
- [x] Local history begins during the official build window, 18 Dec 18:00 through 21 Dec 18:00 UTC. Inspected author and committer dates. Local observations cannot independently certify authorship or origin. The project uses original app code and vector artwork with no vendored libraries.
- [x] AI use, design decisions, proof obligations, limitations and owner rehearsal are documented. A silent 37-second video, text transcript and screenshots are included.
- [x] Reviewed tracked paths and checked common credential patterns in text history. No hits or unrelated tracked files found. Pattern scans cannot guarantee absence of secrets.
- [ ] Human participant personally reviews and can explain the code and tests.
- [ ] After authorization, make GitHub public through at least 8 January 2027, verify access signed out and verify the final account-free demo or build URL. No remote configured here.
- [ ] One participant submits the latest entry before 21 Dec 18:00 UTC. Confirm team details and registered emails privately. Internal freeze target is 12:00 UTC.

No publication, form submission or independent human certification took place.
