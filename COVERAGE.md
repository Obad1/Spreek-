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
| 04–08 | Existing game and dialogue entry points | Author the missing Learn modules for directions, shopping, routines, family and plans. |
| 09–10 | Railway and Service Desk practice | Author the travel and appointment Learn modules. |
| 11 | Service Desk fictional hospital scenario | Add both Learn records and a held-back, independently scored case. |
| 12–40 | Curriculum described in source guide | Author and review lessons and task banks before release. |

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
