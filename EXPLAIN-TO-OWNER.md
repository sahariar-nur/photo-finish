# How to defend Photo Finish

## A one-minute walkthrough

- **Show the dispute.** Click the one-microsecond link. COVE’s earliest tick is AERO’s latest. A strict win needs one more tick, which AERO cannot supply. Allow the tie, then show both timestamps. A witness gives one possible world. Certainty requires ruling out every counterexample.
- **Show the hard case.** Open Missing second place. Two fixed rivals change from zero ahead to two ahead at the same instant. That skips second place even though first and third are both attainable.
- **Explain the architecture.** The parser and exact solver run in engine.js. The UI displays timestamp vectors from that solver. The reference enumerator sorts actual assignments and counts ranks. The interface can ask it to recheck small races. Run `node --test` to reproduce the full suite.
- **State the limits.** Every combination of inclusive integer windows is assumed feasible. Shared clock errors, fractional ticks, actual motion and probabilities are outside the model. The animation stretches time. Read the exact timestamps when two wheels are too close to distinguish.
- **Explain authorship accurately.** You selected the concept after brainstorming with ChatGPT and directed the project’s development. ChatGPT assisted with ideation, strategy and development prompts. OpenAI Codex generated the mathematical analysis, implementation, artwork, tests and documentation. Before presenting, review the proof and source yourself. Do not claim independent human validation until you have done it.

## The question we can answer

If we trust the stated timing windows, could this result have happened? A **witness** is one complete set of timestamps that proves yes. A single such example can overturn a claim of certainty. It cannot tell us how likely that result was.

Try the opening race. AERO can finish at 9,911,998 µs and win alone. COVE's earliest finish is 9,912,002 µs, exactly AERO's latest. Choose that time for both, put BOLT at 9,912,003 and DUSK at 9,912,008. Now COVE shares first. Moving COVE ahead of AERO would require leaving at least one window. Ask for COVE > AERO > BOLT > DUSK to see the conflict.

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

### Solving for time at a fixed rank

The lab also asks which ticks allow a particular place. For rank k + 1, sort the other riders’ lower endpoints into L and their upper endpoints into U, independently. Use one-based indices.

- To have at least k eligible rivals, the focus time t must be greater than L[k]. On the integer grid the lower bound is L[k] + 1. Omit it for k = 0.
- To have at most k forced rivals, t must be at most U[k + 1]. Omit it when every rival is ahead.
- Intersect both constraints with the focus rider’s own window. An empty intersection rules out the place. Every tick in a nonempty intersection works because all forced rivals are eligible and we can move just enough optional rivals ahead.

For example, two rivals fixed at 1 require t ≥ 2 and t ≤ 1 for second. Both must switch sides together. More generally, at a jump from tick t to t + 1 the newly forced count beyond the previous eligible count comes from rivals fixed at t, less any flexible rivals whose windows span both ticks. That is why the map can name a tied block at a gap.

**Check ranks** in Proof recomputes these intervals in rank-check.js, compares each set with the event sweep and checks the time vector for each reported rank by sorting it and finding the rider’s first equal position. It works for 16 riders. It shares the parsed input and checks individual ranks. **Run oracle** additionally checks winner classifications and the checked finish order on small fields. Neither procedure establishes the accuracy of the input measurements.

### A whole finish order

Read > as finishes before. Each = group needs a single common time. Start the previous time at −1. For each group choose the larger of the group's greatest lower endpoint and the previous time plus one. Reject if the result exceeds any group member's upper endpoint.

For the induction proof, the first group cannot go earlier than its largest lower endpoint. If no feasible prefix finishes earlier than our prefix, every extension needs at least our next tick and must satisfy the new lower endpoints. Thus this choice is earliest at every step. Failure cannot be repaired by delaying another group. Success is a concrete assignment. Individual best ranks alone do not establish a joint order.

### Exactness and cost

The largest endpoint is 999,999,999,999,999. Even adding two allowed input fields or advancing one tick stays below 2^53, so JavaScript Number represents all integer operations here exactly. Lexical checks precede conversion. Fractional arithmetic occurs only in presentation. Sorting by unique ASCII ID fixes output and witness choices. No clock, random seed or locale enters the engine.

For n riders, each profile sees at most 2n−1 events. Each costs O(n) plus copying O(n) new witnesses of n timestamps across the entire profile. Total time and returned witness space are O(n³), including all profiles. Group checking adds at most O(n log n) for canonical sorting. No loop scales with interval width in production.

## Code walkthrough

1. In engine.js, parse validates the entire text. profile constructs proofs and witnesses. challenge validates all IDs before testing feasibility. analyze composes the report. evidence serializes it. Browser and Node load the same functions.
2. race.js supplies eight editable cases and adapts the solver for replay. It collects one witness for every achievable rank of each rider, then asks the engine to solve the orders at the two corners where everyone finishes at their lower or upper endpoint. Drop exact duplicate vectors. The selectors offer examples. They do not enumerate all possible orders. The judge can test any complete order separately.
3. replay.js draws the synthetic opening from the first sample. The presentation fixes that race so edits cannot change the introduction. The two live panels use a common time scale. Let a and b be the earliest and latest times across both vectors. Map a timestamp t to slider coordinate 650 + 300 × (t − a) / max(1, b − a). The bicycle's front is at 72% of the lane when the slider reaches that coordinate. Subtraction comes before scaling, so adjacent ticks near the supported maximum retain their difference. The opening and panels use different illustrative camera scales. The front rim is the alignment marker.
4. The animation samples time at screen refreshes. Very close events can look identical. Selecting a timestamp snaps both panels to that exact crossing, comparing integer times to mark the riders already across. The slider thumb is approximate. The actual integer witness and labels stay fixed even if motion is disabled. The opening clock stops at the earliest finish in the opening vector.
5. app.js validates raw edits on input. Add copies the selected bounds into a new, uniquely named record. Remove preserves at least one rider. Applying a draft validates the new bounds before replacing a measurement. Select a rider to load its best witness into A. Choosing a rank changes the timestamp vector for the whole field. Distinct witnesses may have the same order.
6. The tie challenge takes a rider who can only share first and moves that rider into a leading group alone, preserving the other riders’ ordering from the witness. The solver determines feasibility. The claim builder appends IDs and separators. Changing the order clears the checked verdict. Both the JSON download and proof table use sorted rider IDs. Browser JSON adds both selected vectors to the core report. Reproduce it with the same evidence, checked order and vectors. Import reads a bounded browser export. It regenerates the report, validates the vectors against the available witnesses and compares the full serialization before changing anything. Edits or a new challenge cancel pending reads. The comparison gives no proof of authorship.
7. oracle.js separately sorts every tuple in a small box. The UI caps this at six riders and 20,000 assignments. It compares rank sets, both winner statuses, witness legality and checked order feasibility, with synthetic letters mapped to the actual sorted IDs. Counts describe possibilities, never odds. The verifier checks parsed bounds. An error in parsing could affect both sides. The release review also checks independent BigInt inputs, rank subsets and pairwise order constraints. Both implementations are AI-authored.
8. The landmark controls work as native links, buttons, selectors and sliders. With reduced motion enabled, playback is suppressed and navigation is immediate. index.html holds the vector rider and controls, stadium.svg draws the environment and style.css handles composition and sizing.

## Before presenting

Explain the touching endpoints by hand. Show the one-tick contradiction, repair it with a tie and run enumeration. Derive the missing rank example without the app. Try a duplicate ID and reversed interval. Inspect a downloaded vector in sorted ID order. Explain why a valid assignment cannot tell you the probability of any finish. Review the source personally before attesting that you can explain it.
