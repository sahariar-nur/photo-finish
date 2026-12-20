# Winter 2026 · Decision record

Checked 20 December 2026 UTC. [Official rules and scoring](https://codeolympics.com/winter-2026/), [brief](https://codeolympics.com/winter-2026/brief/) and [actual form](https://tally.so/r/YjOzrd).

## Release gates

- Build all project code from 18 Dec 18:00 through 21 Dec 18:00 UTC. No old project code. Show the build through normal commits. Internal freeze 21 Dec 12:00 UTC. Deadline snapshot counts. No late submissions.
- One project and discipline per team of 1–4. Everyone [registers](https://tally.so/r/5Xb5RQ) before submission. Minors require guardian email consent and prize handling. Entrants retain ownership. No license required.
- Precision permits any language and libraries. No Sprint budget. Judges run one documented test command from a clean checkout, inspect the suite and try empty, malformed, enormous and ambiguous inputs. Name edge cases and limits. Document decisions, run instructions, discipline and AI use. At least one human must explain everything.
- Before release, check for secrets, test a clone and verify public GitHub access signed out through at least 8 Jan 2027. Provide a separate account-free URL for a live demo, build or short video. No paid service needed.
- One person submits team name, contact, member names, project, discipline, short description, both links and test command. Brief requests each registered email too. Have them ready privately, verify current fields (form shows one contact). Latest entry counts, reuse team name and contact. The owner confirmed successful registration during Mission 002. No publication or submission has been performed.
- Several judges score functionality 30%, lane mastery 30%, code quality 20%, innovation 20%. Highest overall can also win lane gold.

## Why this project

[Past podiums](https://codeolympics.com/winter-2026/) include Vist (2025 visual terminal tool) and [SENTINEL](https://codeolympics.com/2026/) (Summer 2026 system monitor). Iusup Izripov praised turning the import restriction into SENTINEL's design and a separate Rust readiness tool's ease of review. Hemanth Kumar Padakanti highlighted modularity and CI on a Python transcription project. Different rules then. Here, make trying to disprove an answer the main interaction.

Qualitative comparison under the four criteria, given roughly 32 hours to our freeze at kickoff of this work. These are engineering judgments.

| Idea | Functionality and story | Precision, depth and hostile cases | Code quality and delivery risk | Innovation and interaction |
|---|---|---|---|---|
| PHOTO FINISH | Replay conflicting finishes for timing education | Discrete intervals, tied groups, skipped ranks, malformed evidence. Enumerate small races. | Small pure solver, static page. Low risk. | Ask for a whole result, inspect its witness or obstruction. |
| Last Ferry | Scrub a storm evacuation map to see last guaranteed connections | Robust paths, simultaneous departures, transfer equality. Exhaust tiny schedules. | Correlated delays and unintended waiting rules threaten completion. | A stranded passenger explains each failed route. |
| Shard | Reassemble a shredded receipt with missing cents and rounded tax | Integer inverse rounding, multiple solutions, overflow. Exhaust small totals. | Many tax conventions need restrictive assumptions. Medium risk. | Reveal which damaged digits must be true. |
| Blind Spot | Place emergency beacons and expose uncovered corridor segments | Rational line intersections, tangency, coincident walls. Independent continuous oracle difficult. | Geometry degeneracies leave high review risk. | Strong spatial demo, weaker verification in time. |

PHOTO FINISH wins on the combination of educational utility, testability and immediate visual stakes. The event homepage itself has a photo finish effect, so the theme alone carries little novelty. [FinishLynx](https://www.finishlynx.com/product/finishlynx-results-software/) acquires line-scan timing evidence. [Rising](https://arxiv.org/abs/2107.03459) studied interval ranking and [rankUncertainty](https://rdrr.io/cran/rankUncertainty/man/isCompatible.html) already checks ranking compatibility. Our contribution is a discrete, tie-aware counterexample lab with reproducible alternative finishes. No claim of a first or of official timing authority.

## Brand and signature experience

PHOTO FINISH · When the clock cannot decide. The mark is a pair of cobalt wheel traces beside a thin vermilion finish line. Bright white paper, an ice-blue timing grid, navy type and four jersey colors distinguish the evidence. Slanted typography suggests motion. The upright line stays fixed. No official marks, commercial team designs, image downloads or external fonts.

Mission 001 delivers a freeze frame, two-second illustrative approach, witness switching, timeline, proof inspector, live evidence edits, order challenge and export. Native controls preserve keyboard access. The reduced-motion path opens directly at the finish and leaves the scrubber available.

### Priorities recorded at the end of Mission 001

1. Have the participant defend the proof and the oracle. Try to falsify the published grammar, tie semantics, gap explanations and exported witnesses from a fresh checkout.
2. Build a short, skippable opening around COVE's one-tick contradiction. Cut from two wheels on the line to the exact touching endpoints. Offer side-by-side replays with the same scale and a static equivalent. Keep all motion clearly illustrative.
3. Test actual keyboard navigation, focus, screen readers, 200% zoom, touch and a second browser. Improve long-field navigation at 16 riders. Check the target laptop in normal use without repeating GPU benchmarks.
4. Freeze the demo, prepare a small downloadable static build or captioned video and complete the release gates above only with publication authorization.

## Mission 002 · Signature experience

The owner confirmed registration. The implementation preserves the math and replaces the opening illustration with an original stadium scene. A linked two-panel viewer, selectable exact crossings, editable timing laboratory, order constructor, verifier and eight adversarial presets now work offline. A silent local video and screenshots are under media/. No optional sound was added. The opening stays fixed to the synthetic starter race. The panels respond to changes in evidence.

At the end of Mission 002, the remaining priorities were owner review, screen reader and physical-device checks, a second browser and a final release rehearsal. The participant later confirmed physical Android testing. See [the verification record](VERIFICATION.md). Publication and submission still required separate owner authorization at that stage. The 12:00 UTC internal target on 21 December remains distinct from the 18:00 UTC official cutoff.

## Mission 003 · Local release candidate

The competition page, brief and submission form linked above were rechecked on 20 December 2026 UTC. The build window, 30/30/20/20 rubric, one-command suite, public repository through at least 8 January, explanation requirement, account-free demo and latest-entry deadline still apply. Owner registration is confirmed by the owner. See [the review and release checklist](REVIEW.md) for the remaining distinction between a local candidate and a submitted entry.
