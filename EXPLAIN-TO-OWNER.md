# How to defend Photo Finish

## The question we can answer

If we trust the stated timing windows, could this result have happened? A **witness** is one complete set of timestamps that proves yes. A single such example can overturn a claim of certainty. It cannot tell us how likely that result was.

Try the opening race. AERO can finish at 9,910,000 µs and win alone. COVE's earliest finish is 9,914,000 µs, exactly AERO's latest. Choose that time for both, put BOLT at 9,915,000 and DUSK at 9,920,000. Now COVE shares first. Moving COVE ahead of AERO would require leaving at least one window. Ask for COVE > AERO > BOLT > DUSK to see the conflict.

## Mathematical specification · photo-finish/1

All times are elapsed integer microseconds on the same clock. A measurement m with symmetric error e gives [m−e,m+e]. Direct endpoints [L,U] are also accepted. Every endpoint is included. A valid race is a Cartesian product of these sets. Every combination is admissible. The independence assumption describes feasibility and assigns no distribution. Time increases to the right. A common unknown shift cancels in comparisons provided translated values remain in range.

A rider i at time t has rank 1 + the number of rivals j with time strictly below t. Equal times share the same rank. A possible event holds in at least one assignment. A guaranteed event holds in all of them. The interface labels a possible but unguaranteed event “Possible”. An impossible event has no assignment.

### First place

Let H be the smallest rival upper endpoint and E the smallest rival lower endpoint. A single rider always wins outright. Otherwise the following conditions are necessary and sufficient.

| Claim | Including ties | Sole first |
|---|---|---|
| Can win | Lᵢ ≤ H | Lᵢ < H |
| Must win | Uᵢ ≤ E | Uᵢ < E |

For possibility, give i its earliest time and all others their latest. No change can improve i against a rival. If this fails, the rival supplying H blocks the win. For a guarantee, give i its latest time and everyone else their earliest. If this fails, the rider supplying E is a counterexample. The rank-one witness uses the favorable endpoints, so it proves a solo win whenever one exists.

### Every rank, including holes

For a fixed legal time t of rider i, count only other riders.

- F(t) counts rivals with Uⱼ < t. They must be ahead.
- P(t) counts rivals with Lⱼ < t. They can be ahead.
- The exact rank set at t is every integer from 1 + F(t) to 1 + P(t). Start with all rivals at upper endpoints. Move eligible rivals with Lⱼ < t ≤ Uⱼ to their lower endpoints one by one. Each move adds exactly one to the rank. This construction supplies a timestamp vector for each rank.

Both counts are nondecreasing. Best is 1 + F(Lᵢ) and worst is 1 + P(Uᵢ). **Intermediate ranks can be missing.** Both counts are constant between changes at Lⱼ+1 and Uⱼ+1 on the integer grid. Visit Lᵢ and each such change in the window. Keep the first witness for each rank. If the new minimum exceeds the previous maximum by more than one, all skipped ranks are impossible by monotonicity. With A at 0..2 and B and C fixed at 1, A has no one ahead through tick 1 and two ahead from tick 2. No tick gives second.

### A whole finish order

Read > as finishes before. Each = group needs a single common time. Start the previous time at −1. For each group choose the larger of the group's greatest lower endpoint and the previous time plus one. Reject if the result exceeds any group member's upper endpoint.

For the induction proof, the first group cannot go earlier than its largest lower endpoint. If no feasible prefix finishes earlier than our prefix, every extension needs at least our next tick and must satisfy the new lower endpoints. Thus this choice is earliest at every step. Failure cannot be repaired by delaying another group. Success is a concrete assignment. Individual best ranks alone do not establish a joint order.

### Exactness and cost

The largest endpoint is 999,999,999,999,999. Even adding two allowed input fields or advancing one tick stays below 2^53, so JavaScript Number represents all integer operations here exactly. Lexical checks precede conversion. Fractional arithmetic occurs only in presentation. Sorting by unique ASCII ID fixes output and witness choices. No clock, random seed or locale enters the engine.

For n riders, each profile sees at most 2n−1 events. Each costs O(n) plus copying O(n) new witnesses of n timestamps across the entire profile. Total time and returned witness space are O(n³), including all profiles. Group checking adds at most O(n log n) for canonical sorting. No loop scales with interval width in production.

## Code walkthrough

1. In engine.js, parse validates the entire text. profile constructs proofs and witnesses. challenge validates all IDs before testing feasibility. analyze composes the report. evidence serializes it. Browser and Node load the same functions.
2. In app.js, update invalidates bad data, show binds a complete witness to the diagram, and draw moves the SVG front rims toward the first crossing. It stretches gaps linearly within the selected outcome. Distances cannot be compared between replays. The clock displays a solved time only at the stop. Styles and vector paths live in style.css and index.html.
3. oracle.js counts actual finishes by sorting every small timestamp combination. engine.test.js compares those counts, orders and gap boundaries with production. browser.test.js loads a temporary local page in Chromium and exercises controls. A second algorithm by the same AI reduces shared logic risk. Human review is still needed.

## Before presenting

Explain why touching endpoints permit a tie, derive the missing rank example by hand, and show why delaying a tied group cannot fix a failed order. Try a duplicate ID and a negative error. Inspect an exported vector in ID order. Review the code personally before attesting that you can explain it.
