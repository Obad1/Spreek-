# Spreek — full 13-experience, content-first implementation plan

## Goal
Build a runnable Dutch learning world for smartphone learners, Pre-A1–C2, with 13 distinct playable game experiences, a coherent school/content model, real audio/art, assessment/review, offline support, and accessibility. `Spreek_Comprehensive_Developer_Handoff.md` (Revision 3, 1093 lines) is authoritative. `Spreek_Interactive_Design_Lab.html` is an approved visual/interaction prototype only, not production code.

The user chose **full 13-game content first**. This plan treats that as: implement all 13 experiences with playable content, variants, media pipelines, and acceptance tests before visual/product polish. The handoff’s baseline defects remain P0 release blockers; content work may proceed in parallel, but no public launch or “playable” claim may rely on broken assessment, onboarding/resume, Learn/Continue, completion, or missing game renderers.

## Decisions and constraints
- **13 experiences, not 6.** The design lab’s six games are the Phase 2 subset; Cooking, Football, House, Detective, Story, Memory full, and City Explorer are still required. Preserve older engines as modes within these experiences, not redundant engines.
- **Content-first sequencing.** Build all 13 playable experiences with data-driven content/variants before polish. The 40+ reviewed items per full mode, Dutch review, audio/art rights, and media completeness are launch gates, not prerequisites for writing the renderers.
- **No fake completion.** No “coming soon” buttons, hidden callbacks, generic fallbacks presented as games, false progress, silent audio failure, or content published without review. Missing content/media must produce an explicit unsupported/retry state.
- **Do not transplant design-lab behavior.** Replace sample questions, base64 assets, browser TTS as core audio, `localStorage` progress, and the discrete ~190ms rail movement. Extract approved assets/art direction only.
- **Handoff revision 3 supersedes earlier handoffs.** Quantities/timings are engineering defaults, not official CEFR mandates.
- **Full beginner/early content first.** The first public course must be a complete, verified beginner slice (Pre-A1/A1/A2), not a fake C2 course. Advanced B1–C2 content and official exam certification remain later per the handoff unless the user explicitly changes this scope.

## Current repository blockers that shape the plan
- 13 game manifests exist, but only 11 renderers. `renderMarketBasketGame` and `renderCityExplorerGame` are absent; Market Basket and City Explorer fall through to a generic “Game initialized” fallback.
- Assessment clears every recorded answer after each submit, producing zero scores. The existing assessment test does not exercise the screen path.
- Onboarding never writes a profile; reload returns to onboarding. Learn is static and ignores the course graph; only `00A-A` is startable.
- Vocabulary says “coming soon”; Explore is an emoji placeholder with no-op actions; Review uses a sessionStorage stub and Practise goes to Today; Progress is static zeros.
- Audio clip support exists but is never initialized, no lesson passes a clip URL, and there are no audio assets.
- Six manifests have `variants: []`; only Crossword has a variant. Content pools are far below the handoff’s 40+ items per full mode.
- Service Desk uses keyword/substring grading; Calendar Clash and held-back variants are absent.
- `engine.ts` has `'nextTurn|results'` as one literal, so feedback cannot transition to results. Completion uses task index rather than required IDs/checkpoints.
- No E2E/Playwright, schema validator, CI, or real browser/phone evidence. `lint` is a no-op. The service worker precaches `/src/app.ts` instead of hashed build assets.

## Data and state flow
- Validated content manifests (curriculum, lessons, grammar, items, scenarios, variants, grids, media) → build/runtime models → item scheduler → game reducers → renderers → media/attempt persistence.
- Content is the source of truth. No hardcoded question arrays. Variants must validate boards, grids, scenarios, slots, media, and item pools before load.
- Attempts are append-only and idempotent by `attemptId`; mastery/review are derived from attempts and retention, not XP/streaks. Game results are kept separate from language evidence.
- Assessment uses a separate held-back bank and fresh forms; practice cannot leak assessment items.
- Learner data lives in IndexedDB with schema/migrations/export/delete; localStorage only for tiny non-sensitive preferences. Service worker packs verify hashes before activation.
- Shared game state includes version, phase, attempt/motion IDs, selected items, board/slots, seed/RNG, committed animation target, result, savedAt. Reducers own transitions; renderers must not change progression directly.

## Ordered workstreams
1. **Content spine and validator.** Define the v1 content model and schemas; implement CI validation for unique IDs, FKs, media hashes/MIME, accepted/model answers, variant integrity, no duplicate fingerprints, approved/reviewed status, and every skill having a due pool. Author the 00D first-word spine plus 00A–00C, then the rest of the beginner/early slice. Grow pools by module; never publish empty headings or unverified records.
2. **Shared game shell.** Implement one manifest/variant contract, instructions/how-to-play dialog, guided practice round, objective/progress, separate answer Confirm, hints, wrong/retry/worked model/equivalent item, results with concrete outcomes and missed items, save/resume, reduced motion, and accessible alternatives. Separate motion and answer guards; one attempt per confirmed answer; cancel speech/timers on navigation.
3. **All 13 renderers and mechanics.** Implement in handoff order: Railway/Route Climb, Tactical Grid/Claim the Square, Crossword/Clue Grid, Board Race/Market Sprint, Market Shopping/Market Basket, Conversation Simulator/Service Desk + Calendar Clash, Cooking Challenge/Kitchen Rush, Football Manager, House Explorer/Build My House, Detective Adventure, Story Builder, Memory Match/Find & Use, City Explorer/Map Quest.
   - Critical details: Railway continuous path motion with rotating wheels, steam, branch/retry paths, and accessible stop announcements; Crossword validated grids with QWERTY/crossing/resume; Market exact quantities/prices/checkout and substitution consent; Conversation slot/intent grading, clarification, hospital scenario, calendar availability, held-back variants; City Explorer linked missions call real engines and must not fake completion or duplicate rewards.
4. **Media, voice, and art pipeline.** Produce 40 required object/character masters plus backgrounds/covers, rig files, optimized WebP/MP3/OPUS assets, SFX, captions, provenance, and review logs. Use pinned Piper/human voice options, normal/slow/alternate clips, no browser TTS core dependency. Extract design-lab assets instead of shipping base64. No runtime image/audio search on phones.
5. **Learning, dictionary, assessment, and integration.** Implement responsive shell/routes, Learn from the course graph, lesson engine with required tasks/checkpoints, onboarding/profile persistence and guest resume, dictionary/search (curated first, broad reference later), review scheduling, assessment held-back/blueprints/rubrics, Progress, settings/export/delete, and persistence/offline packs. This is where the current stubs become integrated.
6. **Engineering, offline, accessibility, and performance.** TypeScript/ES modules + small build; one CI build/test command; typecheck/lint/build/schema/unit/integration/E2E; IDB stores/migrations; service worker packs with checksums/resume/activation/rollback; security/privacy; WCAG 2.2 AA audit target; low-end Android/slow network budgets; 320–1440px, zoom, keyboard, screen readers, reduced motion.
7. **QA and release.** 1,000 seeded simulated sessions per mode/level where content allows; 10-round human variety exploration; all 13 variants solvable; full Sam hospital booking and fresh Friday variant; real phone/offline tests; audio/Dutch review sign-off; deployment hash/build/commit evidence. No “verified” based on syntax or DOM harness alone.

## Game acceptance (summary; handoff §5.1–5.13 is authoritative)
Each game needs its own mechanic, instructions, one guided practice-only round, objective/progress, separate Confirm, visible feedback/retry, win/lose/draw/round limit, “what you learned,” missed items and next step, save/resume, offline pack, 320px/desktop, keyboard/screen-reader alternatives, reduced-motion equivalent, and at least 40 reviewed items across ≥12 families/scenarios for a full mode (short guided tutorials may use 3 labelled practice items). The game must not advance on a wrong answer without explanation, and a game result must not unlock a language level.

Specific high-risk games:
- **Railway:** no position snapping; continuous eased motion along actual rail samples, correct facing, wheels/steam, branches once, retry path, final task, resume without duplicate award, reduced-motion final state.
- **Crossword:** pre-generated/saved validated grids; every cell and crossing checked; valid alternatives; no `cells` undefined; recall without grid.
- **Market:** exact basket/quantities, cents/EUR, no extras, remove/undo, stock/substitution with consent, checkout/receipt, duplicate submit blocked.
- **Conversation:** intent + required slots, missing-detail clarification, wrong date/negation, final learner confirmation, calendar free/busy, no real personal data, held-back Friday variant.
- **City Explorer:** graph-connected movement, multiple legal routes, waypoint order, linked mission return/resume, no duplicate reward/fake completion.

## Failure modes and safeguards
- Missing media/content → explicit unsupported/retry state; never fake completion or silently fall back to a generic quiz.
- Insufficient pool → “need more approved practice” / switch modality/family; never repeat the exact item silently.
- Invalid grid/variant → fail closed at load/build.
- Double submit/stale animation → attempt ID, motion token, reducer, committed target; navigation cancels timers/speech.
- Assessment answer clearing → keep answers, grade once, add a screen-level regression test.
- Onboarding reload → transactional profile/profile preferences write and resume.
- Learn static → derive from course graph; explain prerequisites; no placeholder locked chapters.
- Missing audio → labeled reading fallback, not a listening score; no background sample voice.
- Storage corruption/quota → unsaved-state warning, retry/export, scoped delete, no unrelated data loss.

## Rollout and migration
Freeze a reviewed commit; reproduce every P0 with a failing test first. Use small PRs, feature flags, content packs, and staged rollouts. Migrate old Spreek keys transactionally and retain backups until confirmed. Keep app-shell version separate from content version. Roll back to the previous good pack/build if activation or critical content fails. Record commit, build hash, device/browser, and evidence for each acceptance claim.

## Validation plan
- Unit: pure transitions, grading, locale/coordinates, candidate selection, scheduling, schema.
- Integration: IDB transactions/migrations, content/media validation, pack download/checksum, game state→attempt.
- E2E: QA-01–QA-16, especially clean/returning profiles, direct routes/Back/Forward, first words offline on a budget phone, assessment result, hospital booking, all 13 games, offline packs, export/delete, mic failures.
- Content: completeness per module/variant, 40+ reviewed items per full mode, Dutch review log, audio/art rights, no “coming soon.”
- Accessibility/performance: WCAG 2.2 AA target, 320–1440, 200% zoom, VoiceOver/TalkBack/NVDA as available, LCP/INP/CLS, low-end Android, reduced motion, pause/offscreen.
- Release: exact deployed candidate fresh/returning profiles, console/network clean, screenshots/recordings, build hash, explicit blocked state/owner if a gate fails.

## Assumptions / explicit scope note
“Full 13-game content first” is interpreted as all 13 experiences playable with beginner/early content, validated variant pools, and media pipelines, with the 40+ reviewed-item and review gates as launch blockers. If the user intended all 40 modules and C2 content to be authored/reviewed before any baseline repair, that is a materially larger scope and should be stated before implementation.

No source files were changed by this planning pass.