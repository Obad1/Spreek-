# Spreek PDF and follow-up coverage

Source is *Spreek Learning and Assessment*, review edition 4.6, 50 pages. This table records what a reviewer can use in the draft and what still needs implementation, approval or evidence.

| PDF pages | Area | Implemented through draft PR #2 | Still open |
| --- | --- | --- | --- |
| 1–3 | Release order and tours | Crossword first. Product walkthrough, per-game instructions and one interactive practice decision per game. | Full guided onboarding and every game’s multi-step tutorial. |
| 4–6 | Advanced Crossword | Four picture clues for the first foods, saved coordinates on classic grids, whole-word grading, café transfer and responsive board placement and an optional on-screen QWERTY keyboard, and independent practice with a separate saved board and a dated first-food picture round. | Review-based daily selection, full Pre-A1 to C2 banks, and remaining grid tools. The 11×11 Market Morning fixture is held back for Dutch review. |
| 7–8 | Repository audit | Assessment, Review, Explore, Conversations, Settings and Vocabulary have working entry points. Selected scoring, completion and resume defects are covered by tests. | Complete BUG/OLD/GAP register reproduction against the earlier reference projects. |
| 9–13, 39–43 | Lesson, recording, scoring and media | Separate captioned word, article, plural and request videos, four bundled words, on-device record/replay/delete, written completion, a changed next-day review and a 1–60-day schedule. | Dutch teacher approval, reviewed presenter videos, optional transcription, teacher feedback and full pronunciation or assessment banks. |
| 14–25 | Thirteen game designs | All 13 IDs, playable practice decisions, targeted gameplay fixes and a separate new-situation task. | Several original mechanics, deeper scenario and transfer banks, full art and animation, and a complete gameplay test matrix. See [game designs](game-designs.md). |
| 26–38 | Curriculum and dictionary | Original sequence through module 40 is in Learn as draft lessons, with the separate 24-module A1–B1 preview. The app provides a starter dictionary, saved senses and opt-in draft terms. | Complete lesson banks, approved dictionary expansion, four-skill progression and exam portfolios. A draft module has sample tasks and does not establish a CEFR level. |
| 44–47 | Build, layout and release QA | Shared purple styling, tulip icons, illustrated first foods, artwork from the existing Spreek project for Railway, Market Basket and Cooking, arranged game cards, responsive navigation, small-screen Crossword clues above the board and desktop board beside clues. | Physical Android and iPhone checks, real microphone permissions, full accessibility audit, every-game visual polish and the learner pilot. |
| 48–50 | Sources and approvals | Reference and model options are recorded in the [release instructions](release-instructions.md). | Per-clip rights and NT2 approval, approved expense and voice data-flow if provider services are used. |

## Visual review

The branch contains the shared styling and the 00D visuals. Bespoke art, motion and polished screen arrangements for every game are still being developed. Browser icons download from the production build and are precached. Native tab chrome and home-screen installation should be checked on the physical devices.


## Follow-up requests

| Requested outcome | Status |
| --- | --- |
| Finish 00D before expanding | The guest path teaches the first words, introduces the article in a separate clip, supports local recording, unlocks written progression, opens the picture Crossword and schedules a different milk request for next-day review. Dutch performance review and learner-pilot evidence are pending. |
| Finish the lessons after 11B and build Dutch vocabulary | Draft lessons extend through module 40 in the original sequence. The 24-module A1–B1 outline is a separate progression preview. Expanded lesson content, dictionary coverage, pronunciation sequence, exam practice and NT2 sign-off are pending. |
| Upgrade all 13 games and match names from the course tables | The game IDs and mapping are documented in the game designs. The Crossword keyboard is implemented here. Daily Crossword using due vocabulary, full scenario banks and remaining game mechanics are pending. |
| Finish visuals, lesson videos and mobile checks | Shared layouts, responsive icons and selected artwork are implemented. Presenter tests and lesson clips beyond 00D, remaining game art and physical phone validation are pending. |
| Review measurements, privacy, resources and release decisions | The release instructions document the pilot and media options. Learner results, named owners, reviewed voice policy and approved budget still need evidence or decisions. |

## Review deployment

Use [draft PR #2](https://github.com/Obad1/Spreek-/pull/2) to review changes and its [Cloudflare Pages branch preview](https://codex-spreek-review-46.spreek.pages.dev) to open the deployed draft. Cloudflare reported that the `spreek` Pages project deployed preview commit `871f67c`. The commit-specific preview stays tied to that build. Confirm the latest preview commit in the PR before using it for release QA. Check the production deployment independently before claiming that a draft change is live.
