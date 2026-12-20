# PHOTO FINISH · Winter 2026

[Official brief](https://codeolympics.com/winter-2026/brief/) · [Submit on Tally](https://tally.so/r/YjOzrd) · [বাংলা মহড়া](OWNER-BN.md)

Reviewed 20 December 2026. Owner target **21 December at 12:00 UTC**. Official deadline **21 December at 18:00 UTC**. Keep personal details out of this tracked template. Enter them privately on the form.

## Form copy

| Field | Entry |
| --- | --- |
| Team name | [Registered team name or solo name / handle] |
| Project name | PHOTO FINISH |
| Contact email | [Registered contact email] |
| Team members | [Certificate names of all 1–4 members, including yourself] |
| Discipline | B · Precision |
| Public GitHub repository | https://github.com/sahariar-nur/photo-finish |
| Live link, build or short video | https://sahariar-nur.github.io/photo-finish/ |
| Command that runs your tests | `node --test` |
| Sprint line count | Leave blank |

**What it does**

Can a rider tie for first yet be unable to win alone? PHOTO FINISH turns uncertain race times into exact attainable ranks and lets you challenge any finishing order with a set of timestamps that proves it possible or a contradiction as small as one microsecond.

**Anything the judges should know**

Open “Can COVE win alone?” and allow a tie. Compare the replays, then run the oracle in Proof to check all 225 assignments. Try Missing second place and move COVE to tick 2. Open index.html offline or watch the 37-second guide in demo.html. Tests use Node.js and a local Chrome, Chromium or Edge for the browser test. I selected the concept after brainstorming with ChatGPT and directed the project’s development. ChatGPT assisted with ideation, strategy and development prompts. OpenAI Codex generated the mathematical analysis, implementation, artwork, tests and documentation. No AI runs in the app.

## Supporting detail

**Detailed description** · Each fictional rider has an inclusive window of whole microseconds. Edit the windows, propose a complete order with ties and see which outcomes hold in every allowed race. The two replays illustrate valid timestamp assignments from the same evidence. Export a proof and reimport it to recompute the result offline. The model assumes independent timing windows on one clock. It makes no probability or real-world officiating claims.

**Technical innovation** · A rider can finish first or third with no way to finish second. The solver tracks when the counts of compulsory and optional earlier finishers change, preserving these gaps even across enormous windows. It constructs timestamps for each attainable rank. A separate earliest-time pass checks tied groups in a full order and pinpoints the first missed deadline. On small races an exhaustive oracle independently counts orders from the parsed windows. See the [proof](EXPLAIN-TO-OWNER.md) and [AI disclosure](AI-USAGE.md).

**Video** · [Silent browser recording](media/photo-finish.webm), 37 seconds, 1366 × 768. The [six-step guide](demo.html) explains each scene. The recording shows the oracle. Try the proof round trip in the live app. The form accepts a single account-free demonstration link.

## Submission checklist

- [x] Owner confirmed receipt of the official solo registration email. Enter your registered email privately on the form and list yourself as the sole participant.
- [x] The approved evaluation license, source, tests, documentation and media are public. GitHub Pages serves the demo without a login. Keep the repository public through at least **8 January 2027**.
- [ ] Confirm from your work records that all project code was written between **18 December 18:00 UTC** and **21 December 18:00 UTC**, 2026.
- [ ] Read the official brief and rehearse the code and mathematical proof. Personally confirm all four declarations. Obtain guardian consent by email if under 18.
- [ ] Submit one Precision entry by **21 December 2026 at 18:00 UTC**. If you send a correction before the deadline, use the same team name and contact email. Judges use the latest entry.
