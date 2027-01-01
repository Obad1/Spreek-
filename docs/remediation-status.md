# Final-site remediation status

Requirements come from the two supplied remediation documents and four visual references. Review work is in [draft PR #2](https://github.com/Obad1/Spreek-/pull/2).

| Requirement | Implemented in review | Evidence still required |
| --- | --- | --- |
| LIVE-01 · Release identity | The build publishes /version.json and shows the running commit in Settings. The version endpoint bypasses the offline shell. Non-fingerprinted shell URLs get revalidation headers. | Inspect Cloudflare production settings and confirm exact preview and production versions and headers with clean and installed profiles. Set SPREEK_DEPLOY_ENV to preview or production in the corresponding Cloudflare build environment if explicit labels are needed. |
| LIVE-02 · Unexpected onboarding | Profile creation locks both actions until the write completes, uses one ID, and stays on the form with an error if saving fails. | Reproduce the reported production redirects. Verify deep-link restoration, storage failure and repeated navigation on physical phones. |
| LIVE-03 · Crossword | Retired puzzle links offer the first-food board explicitly and preserve the practice mode. The default resolves to a published grid. Grid validation rejects duplicate clue IDs and coordinates, orphan cells and same-direction overlaps before learners can open a malformed board. | Three six-word themed practice grids cover the market, station and home, each with a matching follow-up task. Full level coverage, teacher sign-off and physical-phone acceptance remain open. |
| LIVE-04–06 and SOURCE-02–05 | Settings exports and deletes one profile. Assessments resume by profile and form, save once, and offer a distinct second typed form. The offline shell validates the exact manifest before activation and retains the previous shell. Settings can download, verify and remove the separate first-food media pack. The same lesson streams its media when online. | Complete production route checks, migration and update failure injection on existing installs, full-course dictionary and media packs, independently reviewed assessment banks, and approved speech playback. |
| LIVE-07 and GAP-01 · Design and navigation | Mobile Vocabulary is one tap away. More links to Review. Today resumes an unfinished lesson directly and shows the due-review count, Explore has a navigable town map with four landmarks, and Progress separates scored reading, listening, speaking and writing from retention. Shared tokens use ivory, slate, teal and amber. | Bundle approved fonts, finish the illustrated world and activity assets, and capture every layout at the specified sizes. |
| SOURCE-01 and GAP-05 · Railway | The locomotive and wheels traverse visible curved segments and legal shortcuts. Confirm locks during movement. Reduced motion places the locomotive directly at the saved stop. Railway and Crossword each have one exit control. Railway includes a separate rival route, locally synthesized chug audio, and twelve authored departure situations. | Complete the physical-phone motion capture, native review of the announcement bank and the additional railway scenario and visual requirements. Audit exit and completion ownership for the other games. |
| GAP-02–04 and GAP-06 · Course and games | Work now has a sick-day writing check and an accessible three-turn shift conversation. Market Basket moves illustrated starter items after saving a quantity change. Dictionary lookup includes inflected forms, three bank senses and separate word and example playback. | Complete approved course and dictionary content, scenario variation, every game's individual asset and mechanic requirements, and playable proof. |

Production promotion remains subject to the acceptance checks and owner review in the supplied addendum.

## 00D acceptance evidence

| Requirement in source order | Verification |
| --- | --- |
| PDF pp. 1–6 · First game and guided picture board | Crossword opens first with four taught pictures, an active clue highlight, saved letters and clue choice, QWERTY input and a separate café request. Daily and independent boards use separate saves. Learners can switch a shared square’s clue with a button, Enter, or a second tap. The crossing shares one letter and keeps the active word after refresh. Guided first-letter hints, bundled clue audio and per-word checks record support. Every game has a two-step walkthrough with a retry, skip, replay and profile-scoped progress. In-board guidance using the actual controls remains open. |
| PDF pp. 7–8 and audit §§3–7 · Audio and durable progress | The flow keeps the same learner through recording, written checkpoint, Crossword and review. The checkpoint requires a submitted answer and preserves progress after an incorrect response or reload. The reported public redirects still require deployed-browser reproduction. |
| PDF pp. 9–13 and 28 · Teach, record, check, transfer and retrieve | The four objects have illustrated cards and bundled pronunciation. Learners record and replay locally. A three-item written check uses two fresh naming contexts and a fresh fish request without a Dutch model; microphone denial leaves typed completion available and speaking pending. The café scenario and changed next-day task are separate. The full independent 00D assessment bank and transcription benchmark remain open. |
| PDF pp. 39–42 and audit §7 · Media | Four captioned draft clips, normal and slower word audio, replay, readable alternative and recoverable playback. Native Dutch review, production presenter approval and optional transcription are still open. |
| PDF pp. 43–47 and audit §§18–19 · Release testing | Automated local tests exercise 00D offline on desktop Chromium and emulated Android Chrome and iPhone WebKit. The first-food pack has its own tested download flow. Physical phones, audible review, wider course packs and the learner pilot remain release gates. |

## Unified implementation and acceptance list

This is the working checklist for the 50-page PDF, the pasted audit and the live-site/GitHub remediation addendum. Items with code in the branch remain open wherever the specified proof is missing. Keep PR #2 in draft until owner review.

| Order | Source requirements | Work and required proof |
| --- | --- | --- |
| 1 | PDF pp. 7–8, 44, 46–47 · Audit §§2–3, 8–9 · LIVE-01/02/07 | Record the exact source and running release. Verify all reported route failures, one durable learner profile, direct links, Back and reload, mobile and desktop navigation, route focus and absence of the skip link in both fresh and existing sessions. Record reproducible evidence for each bug or mark it unverified. |
| 2 | PDF pp. 7–8, 11–13, 44, 47 · Audit §§4–7, 10–12, 18–19 · LIVE-03–06, SOURCE-01–05 | Verify playable Crossword, search and independent Assessment. Repair game exit ownership and stale callbacks, add scoped export and deletion with migration parity, safely stage offline updates, persist assessment sessions and grade modalities honestly, and verify reviewed bundled audio on phones. Test two profiles, interrupted updates, offline deep links and failed or denied audio. |
| 3 | PDF pp. 1–6, 9–13, 28, 39–43 · Audit first pilot · GAP-01–04 | Finish 00D with four illustrated words, one concept per clip, guided Crossword, independent written/speaking evidence, distinct café transfer and delayed retrieval. Prove supported and independent outcomes, safe microphone denial, editable optional transcription only after approval, and new situations across recognition, recall and use. Run real Android, iPhone and desktop checks and get Dutch-language and learner-pilot evidence. |
| 4 | PDF pp. 14–27, 43, 45–47 · Audit §§13–14 and all 13 games · GAP-01/05/06 | Build each game and its walk-through against its named design and state tests. Finish Railway track motion, rival, audio and transfer; Market Basket quantities, animation, payments and substitution; then verify every other title's individual rules, art, persistence, keyboard and no-mic route. Build navigable landmark scenes on Today/Explore and illustrate Learn, Vocabulary, assessment and progress. Capture actual layouts and gameplay. |
| 5 | PDF pp. 28–38, 44, 48–50 · Audit §§15–17 · GAP-02–04 | Author two connected lessons per module, retain IDs including the 00E bridge and 11B clinic, cover the full approved Pre-A1–C2 map and verify objectives with unseen tasks. Deliver versioned dictionary packs, morphology, senses, pronunciation, exact/reverse search, review linkage and provenance. Use authored question families, safe resumption and genuinely alternate retry forms. Publish coverage and NT2 review results. |
| 6 | PDF pp. 39–42, 46–50 · Audit §§18–19 · Addendum D1–D4 | Verify rights, review exact media and benchmark any proposed speech processing. Prove installed course packs, safe migration and rollback, accessibility and real-device results. Run required CI checks and retain artifacts. Owner reviews and approves the tested revision before any merge or production release. |

### Public skip-link verification

A direct request to `https://spreek.pages.dev/version.json` returned the app HTML with script `index-Chlmljwd.js` rather than the JSON identity shipped by the draft. The downloaded public JavaScript bundle and fetched `main` source both contain the skip-link injection. The current draft has no injection or skip-link styling and asserts the element is absent from the rendered welcome screen. This remains a public-site defect until the accepted release is served and verified. No Cloudflare configuration changes are part of this PR update.


### GitHub Actions checkout

The failed review job stopped at checkout because the runner could not fetch the synthetic PR merge ref. The workflow now checks out the source repository's branch and compares its commit to the PR head SHA before running the checks. A new workflow run must confirm the hosted checkout and browser tests.


### Hosted release verification

Run the same release smoke check against preview and production with the full expected commit. It checks the version endpoint, running build, absence of the skip link, core learner routes and a reload with the service worker active. Playwright uses a disposable browser context.

```sh
SPREEK_HOSTED_URL=https://spreek.pages.dev SPREEK_EXPECTED_COMMIT="$TESTED_SPREEK_COMMIT" npm run test:e2e
```

Add `SPREEK_MOBILE_TESTS=1` to include the Android and iPhone browser profiles. Physical device and earlier-version migration checks require separate evidence.


The first production check on the merged release confirmed the expected commit and the absence of the skip link. On WebKit, the installed page initially failed to reload because Pages canonicalized `/index.html` to `/` before the service worker cached it. The shell now fetches the canonical root for its index entry and strips the redirect history from same-origin precache responses after verifying their hashes.
