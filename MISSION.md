# Winter 2026 · Decision record

Checked 20 December 2026 UTC. [Official rules and scoring](https://codeolympics.com/winter-2026/), [brief](https://codeolympics.com/winter-2026/brief/) and [actual form](https://tally.so/r/YjOzrd).

## Release gates

- Build all project code from 18 Dec 18:00 through 21 Dec 18:00 UTC. No old project code. Show the build through normal commits. Internal freeze 21 Dec 12:00 UTC. Deadline snapshot counts. No late submissions.
- One project and discipline per team of 1–4. Everyone [registers](https://tally.so/r/5Xb5RQ) before submission. Minors require guardian email consent and prize handling. Entrants retain ownership. No license required.
- Precision permits any language and libraries. No Sprint budget. Judges run one documented test command from a clean checkout, inspect the suite and try empty, malformed, enormous and ambiguous inputs. Name edge cases and limits. Document decisions, run instructions, discipline and AI use. At least one human must explain everything.
- Before release, check for secrets, test a clone and verify public GitHub access signed out through at least 8 Jan 2027. Provide a separate account-free URL for a live demo, build or short video. No paid service needed.
- One person submits team name, contact, member names, project, discipline, short description, both links and test command. Brief requests each registered email too. Have them ready privately, verify current fields (form shows one contact). Latest entry counts, reuse team name and contact. No registration verified, publication or submission performed.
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
