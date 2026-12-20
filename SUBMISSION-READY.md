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
| Public GitHub repository | [Verified public repository URL after authorization] |
| Live link, build or short video | [Verified account-free live demo URL after authorization] |
| Command that runs your tests | `node --test` |
| Sprint line count | Leave blank |

**What it does**

Can a rider tie for first yet be unable to win alone? PHOTO FINISH turns uncertain race times into exact attainable ranks and lets you challenge any finishing order with a set of timestamps that proves it possible or a contradiction as small as one microsecond.

**Anything the judges should know**

Open “Can COVE win alone?” and allow a tie. Compare the replays, then run the oracle in Proof to check all 225 assignments. Try Missing second place and move COVE to tick 2. Open index.html offline or watch the 37-second guide in demo.html. Tests use Node.js and a local Chrome, Chromium or Edge for the browser test. I supplied the concept and direction. OpenAI Codex generated the mathematics, code, artwork, tests and documentation. No AI runs in the app.

## Supporting detail

**Detailed description** · Each fictional rider has an inclusive window of whole microseconds. Edit the windows, propose a complete order with ties and see which outcomes hold in every allowed race. The two replays illustrate valid timestamp assignments from the same evidence. Export a proof and reimport it to recompute the result offline. The model assumes independent timing windows on one clock. It makes no probability or real-world officiating claims.

**Technical innovation** · A rider can finish first or third with no way to finish second. The solver tracks when the counts of compulsory and optional earlier finishers change, preserving these gaps even across enormous windows. It constructs timestamps for each attainable rank. A separate earliest-time pass checks tied groups in a full order and pinpoints the first missed deadline. On small races an exhaustive oracle independently counts orders from the parsed windows. See the [proof](EXPLAIN-TO-OWNER.md) and [AI disclosure](AI-USAGE.md).

**Video** · [Silent browser recording](media/photo-finish.webm), 37 seconds, 1366 × 768. The [six-step guide](demo.html) explains each scene. The recording shows the oracle. Try the proof round trip in the live app. The form accepts a single account-free demonstration link.

## Publication checklist

- [ ] Obtain owner approval for the [evaluation license](LICENSE) and public release. Preserve the existing Git commits when publishing to an empty public GitHub repository. Keep recovery files local.
- [ ] For free static hosting, follow [GitHub Pages branch setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). Under Settings → Pages choose Deploy from a branch → main → /(root) → Save. The root contains index.html and .nojekyll. No build or secrets are needed.
- [ ] Copy the actual repository URL and the live site URL shown by Pages into the form. In a signed-out private window check both, including the challenge, Proof, video seeking in demo.html and a JSON round trip. Keep the repository public through at least **8 January 2027** and the demo available for judging.
- [ ] From a fresh clone run `node --test` with a supported local browser and confirm no skips. Review the README, attribution, history, absence of secrets and build window from 18 December 18:00 UTC to 21 December 18:00 UTC, 2026.
- [ ] Owner reports registration complete. Confirm every member registered and read the rules. The brief requests each registered email. The form shows one contact email. For a team, supply any additional registered addresses privately to the organizers. If under 18, check the guardian requirement in the brief.
- [ ] Rehearse the proof and code. Confirm all four form declarations personally. Submit only with owner authorization. One person submits for the team. Save confirmation privately. If correcting before the deadline, use the same team name and contact email. The latest entry counts.
