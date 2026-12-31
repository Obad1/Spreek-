# Final-site remediation status

Requirements come from the two supplied remediation documents and four visual references. Review work is in [draft PR #2](https://github.com/Obad1/Spreek-/pull/2).

| Requirement | Implemented in review | Evidence still required |
| --- | --- | --- |
| LIVE-01 · Release identity | The build publishes /version.json and shows the running commit in Settings. The version endpoint bypasses the offline shell. Non-fingerprinted shell URLs get revalidation headers. | Inspect Cloudflare production settings and confirm exact preview and production versions and headers with clean and installed profiles. Set SPREEK_DEPLOY_ENV to preview or production in the corresponding Cloudflare build environment if explicit labels are needed. |
| LIVE-02 · Unexpected onboarding | Profile creation locks both actions until the write completes, uses one ID, and stays on the form with an error if saving fails. | Reproduce the reported production redirects. Verify deep-link restoration, storage failure and repeated navigation on physical phones. |
| LIVE-03 · Crossword | Retired puzzle links offer the first-food board explicitly and preserve the practice mode. The default resolves to a published grid. | Finish the larger approved grid bank, clue-level assistance and session acceptance matrix. |
| LIVE-04–06 and SOURCE-02–05 | Existing draft routes and pilot tools are available for verification. | Complete production route checks, dictionary/media packs, learner deletion and migration, update failure injection, saved independent assessments, and approved speech playback. |
| LIVE-07 and GAP-01 · Design and navigation | Mobile Vocabulary is one tap away. More links to Review. Today has illustrated artwork, and shared tokens use ivory, slate, teal and amber. | Bundle approved fonts, finish the illustrated world and activity assets, and capture every layout at the specified sizes. |
| SOURCE-01 and GAP-05 · Railway | The locomotive and wheels traverse visible curved segments and legal shortcuts. Confirm locks during movement. Reduced motion places the locomotive directly at the saved stop. Railway and Crossword each have one exit control. | Finish rival mode, cleared sound, expanded departure tasks and physical-phone motion capture. Audit exit and completion ownership for the other games. |
| GAP-02–04 and GAP-06 · Course and games | Existing functionality provides entry points for further implementation. | Complete approved course and dictionary content, scenario variation, every game's individual asset and mechanic requirements, and playable proof. |

Production promotion remains subject to the acceptance checks and owner review in the supplied addendum.

## 00D acceptance evidence

| Requirement in source order | Verification |
| --- | --- |
| PDF pp. 1–6 · First game and guided picture board | Crossword opens first with four taught pictures, an active clue highlight, saved letters and clue choice, QWERTY input and a separate café request. Daily and independent boards use separate saves. Guided first-letter hints, bundled clue audio and per-word checks record support. The full walkthrough remains open. |
| PDF pp. 7–8 and audit §§3–7 · Audio and durable progress | The flow keeps the same learner through recording, written checkpoint, Crossword and review. The checkpoint requires a submitted answer and preserves progress after an incorrect response or reload. The reported public redirects still require deployed-browser reproduction. |
| PDF pp. 9–13 and 28 · Teach, record, check, transfer and retrieve | The four objects have illustrated cards and bundled pronunciation. Learners record and replay locally. A fish picture prompts a fresh request without a Dutch model; microphone denial leaves typed completion available and speaking pending. The café scenario and changed next-day task are separate. The full independent 00D assessment bank and transcription benchmark remain open. |
| PDF pp. 39–42 and audit §7 · Media | Four captioned draft clips, normal and slower word audio, replay, readable alternative and recoverable playback. Native Dutch review, production presenter approval and optional transcription are still open. |
| PDF pp. 43–47 and audit §§18–19 · Release testing | Automated local tests exercise 00D offline on desktop Chromium and emulated Android Chrome and iPhone WebKit. Physical phones, audible review, the full installable course-pack workflow and the learner pilot remain release gates. |
