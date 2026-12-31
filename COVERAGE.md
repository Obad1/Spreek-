# Spreek 4.6 implementation coverage

Baseline GitHub revision `8208f2e2f9331e5431f0554316da0ea586493b7ead24f7d03b494464fd72bc67`. Source requirements are from *Spreek Learning and Assessment*, review edition 4.6, pages 4–47.

## Course inventory

| Source module | Learner entry in this branch | Remaining work |
| --- | --- | --- |
| 00A | 00A-A, 00A-B | Align listening contrasts and independent transfer with the guide. |
| 00B | 00B-A | Complete spelling and phone-number tasks. |
| 00C | 00C-A | Add spoken instructions and fresh listening evidence. |
| 00D | 00D-A through 00D-E | Add reviewed picture, video and audio assets, plus a fresh checkpoint bank. |
| 01 | 01-A, 01-B | Add changed introductions and speaking evidence. |
| 02 | 02-A | Complete date and time alternatives. |
| 03 | 03-A | Complete café variations and independent transfer. |
| 04–08 | Draft Learn lessons and game entry points | Expand the lesson banks and obtain NT2 review. |
| 09–10 | Draft Travel and Appointments lessons, Railway and Service Desk | Add new listening and independent transfer banks. |
| 11 | Two draft Learn records and the Service Desk fictional hospital scenario | Author and review a held-back, independently scored case. |
| 12–40 | One draft Learn record per module, with a model, two drills and a fresh written check | Teacher review, broader task banks, four-skill portfolios and exam readiness. |

The repository also contains legacy 00E-A. The 14 existing lesson records are preserved. A game scene is practice coverage. It does not satisfy a requirement for a complete Learn module or a CEFR level.

## Game inventory

All 13 game IDs remain available. Crossword is first and has a new starter, saved coordinates and a follow-up request. Interactions in Service Desk and the global walkthrough were also revised. Railway, Claim the Square, Board Race, Market Basket, Cooking, Football, House, Detective, Story, Memory and City Explorer retain their existing game implementations and have an on-screen instructions panel. Their advanced redesigns, interactive walkthroughs and transfer banks remain open.

## Release evidence

- Reproduced in the baseline source and addressed here: missing standalone Assessment and Progress routes, percentage printed as a raw count, lesson exit without checkpoint submission, no durable due practice in Review, announcement-only Explore and Conversations buttons, placeholder Vocabulary, and unconnected Settings controls.
- Covered by automated checks in this branch: profile onboarding and reload, assessment count and percent, offline assessment after cache installation, lesson checkpoint persistence, Crossword crossing draft and saved dictionary sense after reload, and fictional clinic confirmation.
- Pending: complete BUG-01–09, GAP-01 and OLD-01–25 reproduction against the earlier handoff and its private demo, Android and iOS physical-device checks, audio/image rights and language review, large-dictionary licensing and ingestion, baseline save migration audit, and voice-provider data-flow review.

## Revised release plan

The 24-module zero-to-B1 path opens in Learn as a teacher-review preview. Each module has a goal, one pattern, vocabulary, a model, optional recording and a sample written check. The vocabulary screen can include draft terms by choice. The first-food picture round uses the four 00D words and preserves existing classic puzzle IDs. The food terms have no common connecting path for all four entries, so the picture round uses four separate rows and the classic variants teach shared cells.

Delivery instructions, pronunciation, exam pacing, provider limits, coins and ownership proposals are in [release instructions](docs/release-instructions.md). The 13 stable game IDs and aliases are in the [advanced game designs](docs/game-designs.md). The guide distinguishes implemented gameplay from release candidates.

## 00D offline pilot and follow-on lessons

00D-A now includes a six-second illustrated *de melk* video, Dutch captions, bundled word audio for all four first foods, immediate record/replay/delete and an audio reference for comparison. The clip uses an original illustrated carton and draft synthetic Dutch speech. It is ready for teacher review. Presenter lip-sync and natural-speaker approval are separate production work.

Completing the written checkpoint opens the four-picture Crossword. Finishing the board unlocks a café task for a bottle of milk. The first correct café response schedules a distinct writing task for a glass of milk after one day. Reloads restore both puzzle and café completion. The end-to-end browser test takes an offline guest through the entire route, advances the date and passes the changed task. Its microphone is simulated.

00D-B through 00D-E now form a continuation after the first lesson with corrected plurals, transfer checkpoints and Market Basket links. Draft lessons 04-A–11-B add directions, shopping quantities, routines, rooms, scheduling, platform changes, booking, symptoms and the fictional clinic call to Learn. They have prerequisite links, written checkpoints and matching game entry points. The later legacy modules now have separate draft lessons through 40-A. The 24-module course preview is also available.

Railway now grades the exact announcement shown, keeps the pending turn over reload, moves the train after a correct answer, and ends with a fresh platform question. Physical-device testing, learner pilot, natural-speaker media review, the wider vocabulary and curriculum, other game upgrades, and optional transcription remain open.

Market Basket adds an out-of-stock substitution with a spending limit, a tea-and-coffee order, accessible quantity controls, and a basket that resumes after reload. Learners can check an incomplete order and correct it without losing the correct items.

## Completion pass for lesson and game drafts

Learn now includes modules 12–40 as teacher-review drafts, in the original 44-module sequence after 11B. Each added lesson has one learning goal, a model, two guided or applied tasks, a new written checkpoint and an associated game. B2–C2 examples are practice samples. Level portfolios, full exam banks, human grading and external certification remain separate work.

Every game now has a playable sample decision inside How to play. Completing Cooking, Football, House, Dutch Detective, Story Builder, Memory Match, City Explorer, Tactical Grid, Board Race, Market Basket and Service Desk can open a fresh optional writing task. Crossword and Railway retain their own new-situation checks. Supported retries and game completion are distinct from independent writing. Visual redesigns, full variant banks and deeper scenario work from the design document remain staged.

The favicon fix supplies the existing tulip in ICO browser sizes, the 180 px Apple touch icon and installable 192 and 512 px PNGs. The production worker caches these files. Browser tab chrome itself is outside the page.

## Mobile verification setup

Run `SPREEK_MOBILE_TESTS=1 npm run test:e2e -- --project=android-chrome-emulated --project=iphone-webkit-emulated` after installing Playwright Chromium and WebKit and their host dependencies. The tagged tests use the Pixel 7 and iPhone 13 device profiles, simulated input, the production service worker, and a controlled date advance. These checks cover responsive layouts and the browser engines. Real Android Chrome and iPhone Safari, actual microphones, permission prompts, and browser tab chrome need a physical-device pass before release.

Added a short local WAV recording path for environments with Web Audio but without MediaRecorder. A typed answer still works without microphone access. Reload checks wait for IndexedDB commits and retrieve precached same-origin build files even when a browser changes its request headers.
