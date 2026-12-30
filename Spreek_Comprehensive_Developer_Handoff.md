# SPREEK — Comprehensive developer handoff
**Approved design direction and implementation specification | 30 December 2026 (WAT) | Revision 3**

**Audience:** frontend/backend developer, illustrator or media producer, curriculum author, Dutch reviewer and QA tester. **Product:** standalone Dutch learning world for smartphone users, from absolute beginner (Pre-A1) through C2. **Status:** implementation requirements, not a claim that the present website has been repaired.

This single document supersedes the two 29 December handoffs wherever they conflict. It retains their original curriculum material, source manifest, assessment rules and previously defined game mechanics. The reference prototype is `Spreek_Interactive_Design_Lab.html` (approved as a direction, not production code). Use it to understand the layout, illustrated scenes and dynamic feedback. The owner approved the pictures and general direction, requested a new font, standard QWERTY keyboard, no technical identifiers or “sample Dutch voice” messages, more varied questions, genuine train motion and sound, instructions for each game, and a full learning journey and assessment. The four supplied board references communicate art, depth, movement and hierarchy; do not copy another product's proprietary art, code or exact interface. Create original Spreek assets and boards.

**Decisions made to resolve earlier specifications:** (1) There were 13 older game engines and a newer 13-experience proposal. This document defines 13 student-facing experiences, preserves every older mechanic as a mode inside those experiences, and avoids building redundant engines. (2) Pre-A1 is a gentle on-ramp, A1–C2 the long-term syllabus; the first public course is a complete, verified beginner slice, never a fake C2 course. The final product scope includes every level and all 13 experiences. (3) Launch prioritization does not make the remaining games optional; it sequences their completion. (4) No account, PDFs, paid tutor, installed voice pack or downloaded model is required from learners. The developer produces the content/media and hosts it. (5) The quantities, thresholds, timing and typography in this document are engineering/product defaults, not official CEFR mandates or already approved wording. Review them with the owner without diluting the actual experience.

## Read this first — what “done” means
- A student who has never seen Dutch can open Spreek, learn what water, milk, bread and fish mean, hear correct pronunciations, practise without being rushed into a board, progress through daily-life contexts, and eventually book an appointment in a fictional hospital conversation. Higher levels extend to connected speech, analysis, synthesis, argument and mediation.
- Every screen must be a working UI with meaningful states, every illustrated object must be tied to a real action or teaching objective, and every submitted answer must be evaluated appropriately. Do not build decorative pictures that open the same generic multiple-choice page.
- Every game must have its own playable mechanics, instructions, one guided practice round, fair question selection, visible cause-and-effect, a finish and a “what you learned” summary. Game points are not language mastery.
- No missing images, “coming soon” buttons dressed as working features, silent failures, background sample voice, filler acronyms, placeholders accepted as lessons, or unchecked “done” tickets.
- A snapshot is a frozen copy of a starting data/state configuration, useful for repeatable tests or resuming. An initializer snapshot seeds a clean system; it is not proof that the live app works. Run the actual app against clean, returning, corrupt and migrated states.
- The developer must deliver an actual runnable build, source, content manifests, approved assets, repeatable tests, and screenshots/recordings of the requested interactions. A visual mockup and a syntax check alone are not acceptance.

## Contents
1. Confirmed defects and reported issues — audit evidence, fixes and tests
2. Proposed/approved improvements — design system, each screen, teaching journey
3. Knowledge base and content production — no PDFs, variation, curriculum, assessment
4. Complete asset production system — image-by-image sourcing, animation, voice
5. Shared game architecture and the 13 detailed game experiences
6. Engineering — mobile, offline, storage, privacy, source structure and testing
7. Release plan, completion evidence, acceptance checklist
8. Appendix A — canonical module map and original lesson scripts
9. Appendix B — external reference/acquisition manifest and editorial rules

---

# PART 1 — CONFIRMED BUGS AND REPORTED ISSUES (REPAIR BEFORE EXPANSION)

## 1.1 Evidence boundary
There are three different artifacts. Do not conflate them.
- **Older supplied three-file revision:** `app(2).js`, `index(2).html`, `style(2).css`. Previous 29 December review reported startup, routing, template, word-order/grading, encoding, scheduling, layout and control defects. The tickets at §1.3 refer to that revision; many could have been repaired in a later commit.
- **Modular repository snapshot reviewed locally on 30 December:** `spreek-review/index.html`, `style.css`, `js/app-bundle.js` and modules; `node audit-probes.cjs` ran on the saved snapshot. It executed the bundle in a scripted mock DOM, not a full browser. Observations below are reproduced by that harness, but style/DOM findings must also be reproduced in a real browser. The source map/bundle must match the modules actually shipped. The current live GitHub HEAD and deployment are not reverified by this handoff. Developer must record the commit and retest on the exact deployed build.
- **Separate design lab:** original HTML/CSS/JS prototype tested in browser on dashboard, railway, tactical grid, crossword, market and first-word flow. It demonstrated direction, not production coverage. Learn/Vocabulary overhaul was syntax-checked; do not claim full end-to-end verification. It has only sample curriculum and native voice fallback, not offline reviewed pronunciation files. Hosting preview failed; the standalone downloadable HTML is the reference. Do not transplant sample data or temporary debugging strings into the production build.

**Triage:** P0 = release blocker; P1 = must resolve before public release of the affected feature; P2 = planned improvement or polish. “Confirmed” only means directly observed in the named artifact, not assumed to exist in the newest live build. Never mark a defect fixed until its reproducer fails on old code and passes on the target version.

## 1.2 Reproduced in modular snapshot (30 December)
| ID / priority | Actual observation and evidence | Exact repair | Required proof |
|---|---|---|---|
| BUG-01 P0 | Initialisation probe: onboarding modal has `class="modal hidden"`, body overflow remains hidden; Today continue handler not wired in harness. | Centralise modal opening/closing and scroll lock; start with one visible onboarding step or guest Today, never hidden overlay plus locked body. Add actual Continue button connected to latest unfinished task or first lesson. | Clean profile, skip, complete onboarding, revisit and reload; scroll and tap works. Real browser corroborates harness. |
| BUG-02 P0 | Speech without Dutch voice returns `{ok:false, reason:"no-dutch-voice"}`; completion callback not called. | Use bundled reviewed clips first; handle play promise rejection, `ended`, `error`, timeout and unavailable gracefully; restore all controls once. No dependency on installed voices. §4. | Device without installed Dutch; offline after pack download, playback works. Simulate missing clip and permission failure; reading fallback recorded as supported, never independent listening. |
| BUG-03 P0 | Recall renderer returns answer area inline `display:none` for a recall task. | Define a renderer per task type; recall displays labelled real input and check button, not picture choices or hidden area. Remove contradictory inline/class visibility. | Every exercise type rendered at 320px and desktop; type and confirm with keyboard and touch. |
| BUG-04 P0 | `00A-A` marked completed after task 2 of 3. | Separate attempt, task completion, and lesson completion. Advance through mandatory tasks only; compute completion from all required IDs and final checkpoint. | Test one/two of three tasks, exit/reload and third completion; progress only changes once at the final task. |
| BUG-05 P0 | Early review of stage 2 with future due date advanced stage to 3, due in 7 days. | Compare current time against due date before advancement; log early practice without moving due date. | Clock-injected tests for before/at/after due, same day repeats, another device, offline event. |
| BUG-06 P0 | Stage-four miss dropped only to stage 3, rather than resetting to first review stage. | Independent first success schedules +1 day; due successes +3,+7,+14; cap stage at 4; miss stage 1 +1 day, hint same stage +1 day. Use UTC timestamps with local display. | All interval transitions, no undefined date, no XP-based mastery. |
| BUG-07 P0 | Service Desk submit throws `TypeError: onSubmit is not a function` in harness. | Pass explicit callback/dispatch action to renderers; use a conversation state machine and one submit action. Validate callbacks in development. | Browser: booking opening, clarification, wrong day, correct day and finish; no runtime exception. |
| BUG-08 P0 | First Clue Grid variant throws `Cannot read properties of undefined (reading 'cells')` in harness. | Validate crossword variant schema before building. Each entry contains cells/start/direction, clue, normalized answer and intersections. Do not treat seed words as generated grids. | Load every published variant; all grid cells align; solvable across/down and crossing test. |
| BUG-09 P0 | Shared submission guard returns false then true; movement and answer share a single guard in review code. | Separate `phase`, `motionToken`, action-specific idempotency keys and `attemptId`; never set answer lock during dice/selection/movement. Inspect actual game flows, remove duplicate guard definitions in built bundle. | Roll, move, submit once, click rapidly, continue, retry, exit during animation. |
| GAP-01 P0 | Data probe found 40 lessons / 120 tasks, 0 scene fields, 0 teaching fields, 112 words, 13 game definitions / 41 versions / 90 item records / 0 game audio. | Not all missing fields alone prove missing teaching; they demonstrate insufficient depth/media in this snapshot. Replace generic records with authored content, expand and validate variant pool (§3). | Content completeness report per published module/variant; real beginner playthrough; no empty questions or absent media. |

## 1.3 Historical defects (older files; required re-verification)
| ID | Historical finding | Developer action and regression |
|---|---|---|
| OLD-01 P0 | Missing/incorrect DOMContentLoaded startup and settings reference | One startup entry, await data/storage, bind router, render valid route; add catch showing recovery. Test clean/returning. |
| OLD-02 P0 | Screen switch removed active state but did not add destination | Router owns route, active nav, screen visibility and browser history; valid fallback and focus. Test direct URLs, Back, Forward, all deep links. |
| OLD-03 P0 | Hidden answers, absent session screens, review mismatch, broken controls/results | Implement distinct stateful routes for lesson, conversation, game and assessment; test every button, confirmation, exit/resume and percentage numerator/denominator. |
| OLD-04 P0 | Non-UTF-8 bytes/corrupted Dutch characters and symbols | UTF-8 everywhere, HTTP charset; restore from authoritative script, lint Unicode and test é/ë/ï/ĳ/euro. Do not globally delete accents. |
| OLD-05 P0 | 32 generic lessons / 96 blank task templates in app(2).js | Restore authored lessons in Appendix A; reject empty accepted/model answers in any fixed-answer published task. |
| OLD-06 P0 | Universal exact-match grading and keyword-based booking | Per-type graders, modeled variants, structured meaning and clarified missing slots. Test valid alternatives and false positives. |
| OLD-07 P0 | Review index invalid at fourth stage; incorrect attempts counted as mastery | §3.6 state machine and separate evidence metrics; tests for miss/hint/early/duplicate/last stage. |
| OLD-08 P0 | Game motion locks submissions, timer/turn duplication, missing moves | §5 phase machine; one attempt ID and one committed movement; cancel on navigation; exact win/draw and resume. |
| OLD-09 P1 | Retry did not save; draft-only resume; broad storage deletion | IndexedDB transactional write and versioned full state; real retry; scope deletes to Spreek and learner. Test quota/corruption and other site keys preserved. |
| OLD-10 P1 | Reserved empty 300px, conflicting visibility and missing mobile navigation | §2 responsive shell; remove never-used column, not simply hide necessary controls. |
| OLD-11 P0 | Dutch content errors and unverifiable approval tags | Linguistic correction table in §3.5; actual review log. |

## 1.4 Owner-reported issues and demo limitations (do not label as confirmed live bugs)
- Voice option did not work for owner on their device. Record device/browser/OS, reproduce before closing BUG-02; do not substitute screenshot proof. Voice should never silently switch to English.
- Owner sees repetitive questions. Confirm by logging selected item/family IDs in a 10-round test against current build. Small audited pool supports concern; solution is authored variation and adaptive scheduler, not mere answer shuffling.
- Owner dislikes current typography, text-heavy screens, emojis and odd codes like “NL.82”; these are approved redesign requirements, not runtime exceptions.
- Demo train moves through discrete node positions (roughly 190ms per step) and is too abrupt; required continuous rail motion, moving wheels/steam and synchronised nonverbal train effects described in §5.1.
- Demo has six principal games; neither the six-game reference nor a list of 13 engine IDs proves 13 production games are playable. Implement all 13 below.
- Offline package, full pronunciation library, speaking assessment and full CEFR coverage are not demonstrated. Build and test them; do not advertise them as existing features.

## 1.5 Dutch content defect gate
Correct all of the following before any affected record is published; independent reviewer verifies in context. Both `appels` and `appelen` may be valid; `de broden` is plural, not `het broden`; ordinary milk and tea are mass nouns (teach countable senses separately); accept grammatical `omdat` clauses; `tuin` illustrates ui, not uu; `kan` has a short a, not long aa; v/w must have distinct and regionally sensitive guidance; `heet` derives from `heten`, not `het`. No invented phonetics or unchecked translation. See §3.5.

---

# PART 2 — THE EXPERIENCE AND VISUAL REDESIGN (APPROVED REQUIREMENTS + SPECIFIED IMPLEMENTATION)

## 2.1 Product identity
A world in which Dutch is the tool used to do things. The main screen should feel like an inviting school/adventure, not a list of buttons and exam questions. Keep the prototype's original cozy storybook illustrations: rounded realistic proportions, soft directional lighting, dark outlines used sparingly, warm paper backgrounds, cinematic scene depth, consistent local geography. Use a welcoming recurring guide character and other characters of varied ages and skin tones; avoid stereotypes. The same character carries through teaching, town and games. Do not insert emoji as navigation, scoreboard, labels or illustrations; use locally bundled line icons with descriptive text, and curated visual assets in scenes. Do not copy Duolingo characters/UI, game boards, imagery or trademarks.

### Design tokens (initial preferred system; verify contrast)
| Role | Value | Where to use |
|---|---|---|
| Page | #F7F3EB | warm canvas, never stark repeated empty boxes |
| Card | #FFFCF6 | lesson question, dialogues, clue sheet |
| Ink | #172E39 | content, headings, essential labels |
| Muted text | #52656C | captions that remain legible |
| Deep ocean | #163C4A | app header/sidebar, primary dark buttons |
| Teal | #176E6A | correct paths, primary actions; white text only after contrast check |
| Orange | #D46739 | rail signals, event focus, selected state; dark text where appropriate |
| Gold | #EDB552 | progress milestones, game landmarks (not text on cream without contrast) |
| Success | #176B45 | check + clear written feedback |
| Error | #9F3630 | error + explanation/retry, never only red border |
| Line | #DED5C5 | subtle panels, input border (increase contrast for controls) |

Use themes by environment (rail teal/gold/cream, market terracotta/cream, kitchen coral/sage, hospital teal/blue, football green, detective navy/amber), not six unrelated products. Set CSS variables in one token file, bind to semantic state. 8px spacing scale (4,8,12,16,24,32,48); 16–20px radius on cards, 10–14px inputs, 2px focus outline + offset; board pieces may use dimensional inset borders. Headings use **Plus Jakarta Sans** 600–800, body and controls **Inter** 400–600. Self-host WOFF2 and OFL notices; sane fallback `system-ui, sans-serif`. Never require third-party font requests. Initial sizes: 28–36px desktop H1 / 26–30px phone, 20–24px H2, 16–18px lesson text, 14px minimum secondary UI, 16px native inputs, 1.45–1.6 line height. Large Dutch words 30–44px only when teaching. Avoid blackletter, novelty font, all-caps paragraphs, and artificial labels (“NL.82”, tier IDs, dummy XP, internal build IDs). Use “Dutch”, “Beginner A1”, “Lesson 4 of 12”, “Review”, etc. Technical IDs remain in manifests/logs, not screen copy.

### Layout specifications (implement DOM, not flattened screenshots)
- Desktop ≥1024: 224–240px left nav, main max 1200px with 24–32px gutter. Main learning path 650–820px; optional right panel 280px only if it has real due review or vocabulary detail. At 768–1023 stack detail below main; collapse nav to labelled menu. At ≤767 phone: app header 56px, bottom nav 64px + safe-area inset, one-column content with 16px gutter. Board/scene takes its container width; game controls remain reachable; never display simulated iOS status bar or phone bezel.
- Bottom nav **Today | Learn | Explore | Vocabulary | More**. More contains Games, Review, Progress, Assessments, Settings; Games also has explicit entry from Explore and Today. On wide screens list all these destinations. Keep routes and Back/Forward equivalent. In immersive game or lesson, hide global nav only while active; persistent Exit button (save/leave confirmation), task count and progress; on end go back to origin.
- Screen layouts must be different where function differs: Today has hero + next study block; Learn has a course path; Vocabulary is dictionary/notebook; game lobby has illustrated cover cards but actual board views are custom; assessment is distraction-free. Avoid giant empty side panels and repetitive text-only tiles.
- Sticky answer dock with real input and separate Confirm button. Respect `env(safe-area-inset-bottom)`; use `dvh` and VisualViewport-aware layout so the on-screen keyboard does not cover input. No page-level horizontal scrolling at 320px. Keep answer field above keyboard. For a wide map provide zoom/pan buttons plus alternate accessible destination list.
- Draw buttons with default/hover/pressed/focus/loading/disabled/error and selected states. Press moves down 1–2px, animation 100–180ms; modal focus trap and return focus; 44×44 CSS px touch target target (or larger). Respect reduced motion and pause. Correct state displays check icon + words, incorrect state short explanation + retry. Progress has real numerator/denominator and accessible text. No random XP celebration after wrong answers.

## 2.2 Screen-by-screen developer specifications
Each screen has actual content, primary action, empty/loading/error and saved state. Use semantic HTML and real buttons.

| Screen / route | Build and position | Behavior and data |
|---|---|---|
| Welcome / `/onboarding` | Illustrated friendly guide beside “Learn Dutch from the beginning”; 3 short steps maximum: level, goal, preferred support/duration; Skip | Default Pre-A1 guest; placement optional; no mic/account requirement; resume guest after reload; explicit consent only for features needing it. |
| Today / `/` | Top greeting + actual study streak (if earned), large “Continue learning” illustrated banner, three real daily tasks, due review and one nearby environment | Continue unfinished task or next prereq. Streak based on qualifying practice day, respect timezone. New learner starts first lesson, no game pile. |
| Learn / `/learn` | Level tabs (Pre-A1/A1/A2/B1/B2/C1/C2) + chapter route; chapter illustration left, title/outcome, completion ring, start/resume. Expand section to see 4–8 lessons; small “Learn → Practise → Apply → Check” symbols with labels; sticky next lesson | Populate from course graph; completed, current, locked/draft clearly differentiated by state/label. Explain prerequisite; preview later path only as not yet available. Do not fill a locked chapter with placeholder lessons. |
| Lesson / `/lesson/:id` | One target at a time, full scene/picture above prompt, word/phrase card, play/replay speed controls, smaller help/explanation, response dock | First teach, then practise, then unassisted; separate Confirm + Next; never reveal answer during independent test; resume task/state/audio preference. Use one prompt and one main action. |
| Explore / `/world` | Original illustrated town with marked buildings and connecting paths, draggable/pinch zoom with buttons, bottom mission list | Tap building/point opens themed module preview/relevant games; keyboard/list route same; show available missions and prerequisites. Actual state changes (bakery opens, supermarket stocks, train departs) follow actions. |
| Games / `/games` | Hero for current recommended game, one cover per 13, filter skill/level, preview objective/time, Start/Resume | Open game details and instructions before board; variant selector by taught skill and difficulty; never load unavailable content; optional sandbox tutorial with no mastery rewards. |
| Game / `/games/:id/:mode` | Game-specific board or scene, top objective/tiny progress, challenge card as bottom sheet on phone, confirm/hint controls | Data-driven phases, animations, move/answer, undo where relevant, end result and next related activity. See §5 individual specs. |
| Conversations / `/conversations` | Character portrait + setting (phone, shop, station), dialogue chat or audio with current task and microphone/typed field | One turn at time, branching clarification and actual state. No fake phone calls. Text support after listening, progress to held-back scenario. |
| Vocabulary / `/vocabulary` | Search field, filters (topic, level, saved, due, needs practice), 2-column illustrated cards on mobile, 3–4 desktop; click opens detailed sheet/panel | A card: image, Dutch lemma/article, translation, play and bookmark. Detail: sense, plural/countability, IPA/reviewed sound help, forms, examples, related words/contrast, saved/due status. Search diacritics/case sensibly, both languages, no internal IDs. Privacy-safe local bookmarks and review. |
| Review / `/review` | Due now count, suggested 5–10 minute queue, skill tags, due-date result; no due = next date and optional practise | Schedule via §3.6. Review changed examples, not same card. Complete queue or save. |
| Progress / `/progress` | Chapter graph, skills separated, streak, last evidence and a plain-language summary | Distinguish independent/assisted, recognition/recall, delayed/transfer, listening/reading/speaking/writing/interaction/mediation. Game W/L separately. |
| Assessment / `/assessment` | Placement, module checkpoints, level portfolios; clean screen with instructions and remaining tasks; results by skill | Optional placement, never certification. Required tasks and independent evidence; accommodations noted. §3.7. |
| Settings / `/settings` | Audio (speech volume/SFX toggles), playback speed, support language, session duration, motion, downloadable packs, progress export/delete, privacy | No opaque technical strings; storage meter with actual MB, pack download/cancel/delete, clear consent controls, reconnect. Never delete unrelated browser data. |
| Offline / errors | Inline notice “You're offline — saved lessons are ready”, retry/cancel or alternative reading | No generic crash. Uncached pages explain what to download when online. Don't make core cached lessons require a network request. |

## 2.3 World map — exact construction brief
Create original overhead/three-quarter isometric illustration at logical 1200×820 (asset backdrop) with street grid defined as vector hit areas independent of art. Use SVG/canvas or positioned DOM; labels and interactive hit areas are code, not baked text. Top-to-bottom: station at (930,130), bakery (260,180), market (560,180), cafe/kitchen (360,370), school/library (740,365), residential house (160,565), hospital (970,560), stadium (540,650), civic centre/police/detective office (820,655). Place path network: central square (560,420), north street y=270, south street y=535, vertical x=560, side paths; use 3 layers background, trees/buildings, interactive labels/guide. Hit regions 110×90 logical, translate to at least 44px targets or provide list. Different camera zones in narrow portrait: “Market & café”, “Travel & services”, “Home & leisure”, “School & civic”. Each region loads separate optimized background and overlays; guide walks from prior location to chosen building along actual path (300–1200ms, cancellable), no required walking delay before entry. University/professional district opens at B1+ with naturally harder missions. Use unlocked/readiness states and text, not arbitrary locks on already taught activities.

**One connected day example:** learn names of four foods; bakery asks for bread; supermarket asks for two things and total; train station asks for transport; home scene introduces family and pain; phone booking uses times/dates, symptom and availability. No real-world medical advice, real identity or appointment. The learner's visit becomes a story summary (“You asked for bread and booked Wednesday at ten”). All environments can be replayed in practice.

## 2.4 QWERTY, confirmations, instruction and feedback
Required layout (Latin):
```text
Q W E R T Y U I O P
 A S D F G H J K L
  Z X C V B N M   Backspace
  Shift  accents  Space  Enter
```
Use standard QWERTY, not alphabetical/AZERTY/random, and the system keyboard on phones by default. For crossword offer built-in QWERTY (letter rows with accessible buttons; keyboard events handle typing, arrows/tab, backspace, Enter; external keyboard works). Add accent strip for Dutch needed characters é, è, ë, ï, ö, ü, á, à, ó and apostrophe/hyphen; include ij as two letters (ĳ normalization when appropriate), not a mandatory special key. Accents matter in orthography tasks; do not automatically strip them across all graders. Preserve cursor/caret/selection and composition (IME), use inputmode text or numeric for price/time as appropriate. Never capture keys outside active task. No artificial delay typing.

**Every answer flow:** choose/compose → visibly selected (not right/wrong yet) → enabled **Confirm answer** separate from selection → evaluate once → feedback → deliberate Next. In object games, arrange/move actions remain available; only check when learner presses Confirm or explicit completed action. Wrong = one actionable cue, one retry with new attempt ID, then worked model and independent equivalent item; no automatic advance before seeing feedback. Hints mark assisted (and display cost in competitive board); never withhold teaching. Listening audio only when pressed (or explicitly started listening sequence on a prior learner gesture); no background sample Dutch voice or auto speech on navigation. Audio controls show speaker icon plus “Listen”, “Replay”, “Slow”, state “Playing” or meaningful failure with retry; no voice names, language codes, sample/debug text. Train SFX independent from speech, off by default until user enables effects, with mute and accessible text. When actual speech is playing duck/stop SFX so content is clear.

**Game how-to-play:** first entry show a one-screen diagram with goal, 3–5 steps, legal moves, scoring, hint/retry, win/lose conditions, duration and required skills. Offer “Try one move” guided demo using a dedicated practice-only item; “Start game” after. Always available labelled Rules button opens same dialog without losing session; reset tutorial version only when rules change. Avoid forcing elaborate games on an absolute beginner: first lessons show simple tap/listen/recall, then a 2–3 minute guided game. Later offer full boards when skills are ready.

# PART 3 — THE SCHOOL: KNOWLEDGE BASE, TEACHING, DICTIONARY, VARIATION AND ASSESSMENT

## 3.1 Curriculum architecture — teach before testing
The system is a school, not a dictionary or random game list. The canonical course graph in Appendix A runs 00A–00D then 01–40, from Pre-A1 to C2. Each module names its outcomes, prereqs, lesson IDs, skills, media, rule IDs, practice and transfer pools. A chapter may contain more than two short lessons; use at least two well-authored lessons per starting module and break advanced topics into several sessions. Never generate empty headings for later levels. Start with English support plus icons/images/spoken help; Dutch-only immersion increases as competence grows. Helper language independent from target Dutch; add other reviewed translations without forking learning logic. User goal, daily time and placement choose path; the entire course stays browseable with clearly marked availability. Every level has listening, reading, spoken production, writing, interaction and mediation appropriate to level. C2 is a demanding performance target, not an automatic credential or a promise of native equivalence.

| Level | Technique / content focus | Sample outcome and assessment | Cumulative production target (planning, not official CEFR minimum) |
|---|---|---|---|
| Pre-A1 | Sounds, alphabet, digits, images, greetings, familiar objects and verbs, basic commands. Model → mimic → recognize → retrieve → simple action. | Understand and reproduce basic words; name, numbers, listen-and-point, request water. | 300 sense entries, 600 examples, 30 scenarios, 40 short lessons |
| A1 | Articles/number, present tense, pronouns, question words, negation, main clause order, times/dates, daily routines, familiar directions, shopping | Buy a drink, give name, read a sign, write short message, understand simple audio | 1,000 entries, 2,500 examples, 100 scenarios, 120 lessons |
| A2 | Routine exchanges, separable/modal/perfect verbs, comparisons, want/omdat, health, housing, transport, work and public services | Independently arrange/reschedule a fictional appointment, handle a train change, write repair request | 2,500 entries, 6,000 examples, 250 scenarios, 280 lessons |
| B1 | Connected narrative, reasoning, relative/subordinate clauses, advice, work/study, news | Summarize announcement, describe incident and resolve problem; connected email and speaking | 5,000 entries, 12,000 examples, 500 scenarios, 480 lessons |
| B2 | Arguments, concessions, reports, data and limitations, negotiation, passive, register and formal writing | Compare evidence, recommend policy, negotiate, structured report | 9,000 entries, 22,000 examples, 800 scenarios, 700 lessons |
| C1 | Implicit stance, academic and professional synthesis, idiom/register, mediation, editorial revision | Explain indirect disagreement, combine sources, produce audience-specific brief | 15,000 entries, 35,000 examples, 1,200 scenarios, 900 lessons |
| C2 | Fine distinctions, advanced rhetoric, ambiguity, literature, conflicting evidence, oral defense and expert-public explanation | Synthesis of multiple sources, defence under challenge, nuanced reframing | 25,000 entries, 50,000 examples, 1,600 scenarios, 1,100 lessons |

Counts are editorial workload targets, not generated records to inflate dashboard claims. Publish only complete reviewed modules. Dictionary lookup breadth is a separate data product, not taught vocabulary or lesson coverage.

**Learning ritual (every lesson, including beginner):**
1. **Discover:** introduce the scene and practical goal (picture plus a sentence). Preview 4–8 new items per beginner lesson, not an entire grammar table. Advanced lesson may preview a small number of difficult concepts.
2. **Hear:** individual words and sentences, native reviewed normal pace, slower recorded version; learner taps. Teach articulation, stress, contrast and meaning, not a guessed English respelling.
3. **Understand:** one clear rule or pattern, examples with differences highlighted; show why, including exceptions as learners reach them.
4. **Guided practice:** match/choose, hear-and-act, fill a gap, manipulate objects with scaffolds. Feedback explains why; one retry.
5. **Recall:** hide Dutch words and model; ask for spoken/typed retrieval with no word bank, or independent listening with no answer text. Support is available but scored as supported.
6. **Apply:** change context; use Dutch to make a purchase, follow route, arrange appointment or solve problem. Offer relevant game only after teaching prerequisite; quick beginner interaction first.
7. **Check:** short fresh assessment separate from practice; no game points influence skill. Track attempt and meaning/accuracy.
8. **Review:** schedule due items; reuse target skill with different example, image, speaker or scene. Show next mission and actual progress.

**Daily plans:** 15 minutes = 3 due review + 5 teach + 4 practise + 3 apply/check; 30 minutes = 5/10/8/7; 60 minutes = 10/20/15/15, with pauses. Session length is a recommendation, never punitive. Placement can start mid-course per skill; learner may return to fundamentals. No mandatory timer for teaching. Teach alphabet sounds and clear instructions before learners rely on written prompts.

**Exact first-word flagship:** Start with welcome and four cards: transparent glass (het water), white milk glass (de melk), brown bread loaf (het brood), uncooked fish (de vis). Each card: image, Dutch word/article, short English gloss, listen (normal/slow), example and “I understand”. Present instruction/recognition using a shuffled picture set without labels and sound only. After each item, first show cue (“starts with b…”) if miss, then a new picture. Ask for Dutch name from image, accept with/without article when testing meaning, require correct article when testing article. Follow with the model `Mag ik wat water, alstublieft?`, then replace item. Market Basket guided mini-round receives a spoken two-item order, learner taps both and checks. Hold back an independent order with different items/new images, record recognition and recall separately. In subsequent modules teach name, digits, time, polite questions, symptoms, availability and clarification; hospital booking in Appendix A combines them. A game result alone never unlocks a level.

## 3.2 Knowledge base architecture (three distinct stores)
**A. Approved instructional store**: curated entries/senses, grammar explanations, lesson content, media, dialogues, passages, practice and protected assessment item bank. **B. Reference dictionary**: large open lexicon, searchable independently (with provenance and “reference entry” for unreviewed entries); not automatically teaching material. **C. Learner store**: preferences, attempts, saved words, review, progress, session snapshots, media consent. Do not mingle personal data or raw recordings with public learning assets.

Developer structure (UTF-8, versioned JSON manifests compiled to validated chunks/server DB):
```text
content/nl/v1/
  curriculum/levels.json  chapters.json  modules.json  skills.json
  lexicon/curated/*.jsonl   grammar/*.jsonl  pronunciation/*.jsonl
  lessons/*.json  dialogues/*.json  passages/*.json  culture/*.json
  items/practice/*.jsonl  scenario-templates/*.jsonl
  assessments/heldback-private/*.jsonl  rubrics/*.json
  games/variants/*.json  crossword-grids/*.json  route-maps/*.json
  media/manifest.json  packs/manifest.json  provenance.json
data/staging/  dictionary/raw/  dictionary/index/
public/assets/images/  audio/nl/  sfx/  fonts/  scenes/  captions/
```
Held-back items on server for online formal assessment; for offline internal checkpoints include separately versioned held-back pack with no discoverable UI answers (offline client cannot truly secure keys). No claims of proctored exam security offline.

**Required record fields and relationships** (schema, not vague tags):
- Vocabulary `senseId, lemma, lang, pos, glossByLanguage, article, gender, countability, pluralForms, forms[{text,features}], IPA, pronunciationNotes, register, region, topics, level, prerequisiteSkillIds, examples[{text,translation,audioId}], illustrationId, audioIds{normal,slow}, relatedSenseIds, sourceId, license, review{status,reviewerId,date,version}`. Separate homonyms/senses, e.g. bank (bench/financial institution), clear contextual pictures. Multiple acceptable plurals/article only where linguistically correct. Missing field `null` with reason, not guessed. Only approved course entries load in lessons.
- Grammar `ruleId, level, prerequisiteIds, descriptionPlain, formPattern, examples, counterexamples, exceptions, commonErrorCodes, correctionHints, skills, assessmentFamilyIds, reviewer`. Include article/plural, adjective inflection, verb agreement, V2, subordinate and separable patterns, pronouns, negation, aspect/perfect, modality, passives, register, cohesion/argument. Link each to actual teaching and practice.
- Sound `phonemeId, spellingVariants, IPA, minimalPairs, audioIds, articulatoryCue, regionalNotes, clipReview`; review sound groups ui/uu, ij/ei, aa/a, oe/u, eu, g/ch, sch, v/w, stress and rhythm.
- Lesson `lessonId, moduleId, objectiveIds[], title, shortIntro, prereqs, teachSteps[], guidedTasks[], recallTasks[], applicationTaskIds[], checkpointIds[], requiredTaskIds[], mediaIds[], sourceIds, version, review`. Each task needs answer schema, hint, worked explanation, estimated time, modality, support policy, difficulty and target skill(s).
- Dialogue/scenario `scenarioId, familyId, context, roles, slots, variants, startNode, nodes[{id, promptAudioId, promptText, expectedIntents, expectedSlots, allowedNext, clarificationNode, feedback}], requiredFinish, maxTurns, review`. For fictional dates/availability and orders, all alternatives must be consistent with world state. Use formal `u`/informal `je` appropriately. Semantic evaluation not universal exact matching.
- Reading/listening `passageId, type, text, speakerTurns, audioId, duration, captions, level, sourceIds, topics, tasks, transcriptPolicy, reviewer`. Store passages from simple signs to original stories and data reports.
- Item `itemId, familyId, templateId, variantId, pool, level, skillIds, modality, taskType, prompt, assetIds, constraints, grading{type,accepted,requiredSlots,rubricId}, distractorIds, hint, explanation, version, review`.
- Assessment `assessmentId, level, targetDescriptors, blueprint, taskIds, rubrics, forms, requiredSkills, accommodations, timePolicy, scoreInterpretation, reviewedBy`. A graded response uses exact alternatives or semantic slot rubric; C1/C2 extended work has human review.
- Media `assetId, path, type, sizeBytes, sha256, dimensions/duration, language, scriptId, scriptRevision, speaker, speed, alt/caption, source/license, review`. Do not put “water” in audio field and call it a file.
- Attempt `attemptId, profileId, itemId, familyId, contentVersion, sessionId, occurredAt, skillId, modality, answerType, outcome, supportUsed, score, errorCodes, evaluationVersion`. Keep game result separately from attempt; append-only event with dedup. Don't store raw audio or detailed sensitive answer text unless specifically necessary/consented.

JSON schema validator in CI: foreign keys resolve, unique IDs, no bad path, assets hash and MIME exist, required fields and legal transitions, accepted/model answer validates, incorrect/missing details fail, no duplicate prompt fingerprint across practice/assessment, no target-bearing alt/transcript for unassisted tasks, every skill has due item pool, no `approved` without recorded reviewer. Content can be draft/in-review/approved/retired, fail closed; do not publish raw generated data.

## 3.3 Search-any-word repository — acquisition and exact build
**User-visible requirement:** Search from any screen or Vocabulary for a Dutch word, inflected form, compound or English meaning, even if not in current lesson. “Any word” means broad useful reference lookup, not a mathematical guarantee all dialects/new words are covered. Never fabricate a definition, pronunciation or confidence. Offline pack covers curated and common words first; full dictionary is selectable on supported storage/online, and “not in saved dictionary” tells learner how to get it. Search known words works offline after pack download.

| Source / verified landing location | What to use | How to obtain and constraints |
|---|---|---|
| [Kaikki Dutch from English Wiktionary](https://kaikki.org/dictionary/Dutch/index.html) | English glosses, POS, forms, senses, available pronunciations and examples | Follow page's download link for Dutch machine-readable JSONL dataset (not screen-scrape thousands of pages). At research time index lists about 138,944 distinct word forms, not distinct taught lemmas. Save date/version, URL/hash, source page/title and edition on each imported entry. Inspect licence and individual exceptions. |
| [Kaikki Netherlands Dutch from Dutch Wiktionary](https://kaikki.org/nlwiktionary/Nederlands/index.html) | Broader Dutch definitions and forms, useful B1+ | Download available language dataset for Nederlands; page listed about 656,975 distinct word forms at research time. This includes forms, not unique definitions or reviewed words. Separate edition and deduplicate carefully; retain source credit and links. |
| [Wikimedia reuse terms](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use) and official [Dutch Wiktionary dumps](https://dumps.wikimedia.org/nlwiktionary/) | Underlying source and alternative rebuild route | Preserve attribution, source/revision/permalink, applicable licence (including share-alike for applicable reused content, not automatically whole unrelated app); review media/audio separate file rights. If extracted dataset unsuitable, use dump and [Wiktextract](https://github.com/tatuylonen/wiktextract) privately. No licence laundering. |
| [OpenTaal](https://github.com/OpenTaal/opentaal-wordlist) | Spelling check, alternate suggestions, word search/crossword candidate forms; not dictionary meanings | Clone/vend selected commit, copy wordlist and licence; choose permitted BSD-3-Clause or CC BY 3.0 and keep required attribution. Pinned file/source in provenance. |
| [Taalunie official spelling reference](https://www.woordenlijst.org/) | Verify disputed spellings/editorial decisions; learner link | Website states rights reserved. Do not scrape/rehost its database without separate permission. |
| [Tatoeba download page](https://tatoeba.org/en/downloads) | CC0 Dutch example sentences as secondary source | Download CC0 archive from official page; filter `nld`, retain sentence ID and date, assess register/meaning; write original translations or use separately cleared ones. Non-CC0 and audio rights checked separately. |

### Download workflow for the broad dictionary (verified provider download pages)
Kaikki's dictionary pages currently expose language-specific processed JSONL files (English-edition Dutch ~245.3 MB; Dutch-edition Nederlands ~1.3 GB), with a notice that the processed format is deprecated. Use the [raw downloads page](https://kaikki.org/dictionary/rawdata.html) or [Dutch edition raw page](https://kaikki.org/nlwiktionary/rawdata.html) for a durable ingestion route. The former lists Dutch `nl-extract.jsonl.gz` (~128.5 MB compressed when researched) and the entire English-edition compressed export (~2.9 GB). Prefer a pinned raw Dutch edition download for broad Dutch definitions; if English glosses are needed, use the supported raw English-edition export and stream/filter only Dutch records. A pinned language-specific processed release can bootstrap the first edition while available, but do not depend on a deprecated format. Read schema docs at [Wiktextract](https://github.com/tatuylonen/wiktextract); check downstream postprocessing/source attribution. Reserve disk space and retrieve only on the developer workstation/server. Record the provider's dump/extraction dates, the exact resolved URLs and licence; do not use the counts as coverage claims. Example developer-side processing contract:
```python
import gzip, json
with gzip.open("staging/en-or-nl-extract.jsonl.gz", "rt", encoding="utf-8") as src:
    for line in src:
        record = json.loads(line)
        if record.get("lang_code") != "nl":
            continue
        # validate schema, map each Dutch sense/form, attach provenance,
        # write to staging DB using parameterized inserts in batches.
```
Inspect records first because schema/language fields can change; reject malformed lines and record excluded counts. Verify rights of any merged source, not only underlying Wikimedia data. Do not bulk-download audio archive merely to show pronunciation; use reviewed generated/recorded clips for course and rights-cleared exact clips for selected dictionary entries. 

### Import pipeline (developer workstation / CI, not learner phone)
1. Record data-source contracts in `provenance.json`: source owner, edition, revision, retrieval date, exact download URL, licence/attribution, restrictions, expected MIME/size, checksum. Download with normal official controls, scan archive paths and content; unpack in staging with size limits. Preserve original immutable file; never mix source raw text with published lessons.
2. Stream JSONL line-by-line (Python iterator or Node streams). For `lang_code=nl`/edition matching Dutch, extract only allowed fields: word, pos, senses/glosses/tags, forms, sounds (IPA when present), translations. Map each sense to an immutable source key `edition:page:pos:senseIndex@revision` plus stable internal ID. Do not invent missing IPA/article/plurals or English gloss. Reject malformed records into a report. Remove HTML/script markup safely; preserve legitimate Dutch accents/apostrophes.
3. Normalize NFC + locale-aware lower for lookup key; preserve displayed case. Build secondary accent-folded lookup for suggestions only; store word forms → lemma/sense IDs, English gloss tokens, prefix index, exact compound rows. Rank exact lemma > exact form > prefix > small edit distance; show “Did you mean …?” explicitly. English reverse lookup should rank reviewed gloss and sense, not promise universal translation. Ambiguous words list all relevant senses by POS with context.
4. Use SQLite on server/authoring machine with tables `dict_entry`, `dict_sense`, `dict_form`, `dict_source`, `dict_search` (FTS5 or other indexed fulltext). Add indexes on normalized lemma/form, language, topic and source. Build read-only compact alphabet chunks for browser via IndexedDB or split compressed JSON; use Web Worker to deserialize/search beyond small core pack. Avoid giant array scan every keystroke. API `GET /api/dictionary?q=&lang=nl&cursor=&limit=20` validates max input, rate-limits and returns paginated results and provenance. Guest can search anonymously; no need to log raw search strings. Cache public results, not personal search history. 
5. Tier 1 offline: every taught word (curated sense/full audio) + frequency/practical lookup subset, split useful 2–5 MB chunks; actual compressed size measured. Tier 2: additional alphabet chunks on demand, downloadable dictionary pack by size and free space; show progress and delete ability. Full Kaikki dataset retained server-side even if too large for low-end phone. For uncached word offline return useful suggestions from downloaded entries; tell user download needed; never silent network stall. No external dictionary API key on learner phone.
6. Reading lesson word tap opens a dictionary sheet with context-specific reviewed meaning first, link full dictionary senses. Add “Save to my words”; new personal saved entry becomes candidate for a reviewed/neutral flashcard, do not automatically promote raw reference gloss into course exercises. Show “Reference dictionary — not course-reviewed” where appropriate. User sees only meaningful labels, source/credit accessible in detail/footer.
7. Test `brood`, `broden`, `heet`, `eten`, `bank` (different senses), `ziekenhuis`, `huisarts`, `fiets`, diacritics, English “bread”, misspelling, empty term, unknown slang, non-Dutch term, long malicious string, offline cached and uncached entries. Form search returns lemma and correct feature; blank fields say “No recorded pronunciation/definition available”, never invented. Curated override is explicit and auditable.

**Vocabulary screen personalization:** “All words” (reference), “My words” (saved), “In my course” (reviewed), “Needs practice” (due/weak), filters topic/level/POS. For words with actual illustration show it; for abstract term use contextual example rather than random picture. Card has sound only if actual reviewed audio exists; for reference without clip offer labelled pronunciation request when online or text IPA if reviewed, not deceptive synthetic fallback. Link grammar/article, examples and one tap “Practise this set”. Export words as UTF-8 CSV/JSON; remove individual bookmark without deleting course entry. Browser storage schema version and atomic updates.

## 3.4 Question variety engine — prevent the exact problem the owner noticed
Do not copy a fixed array of six questions into all games, randomize only answer order, or change names while testing identical meaning. All games receive candidates from one content service, but the game determines actual skill modality and actions. The market needs quantities; railway needs navigation/listening; crossword needs spelling; football needs tactical commands; not every question is a fill-in-the-blank.

**Content minimum for launch of a module/game variant:** for each skill target author at least 3 different task families (recognition, recall/production, transfer/application), at least 8 meaningful practice instances across contexts including 3 different surface forms and 3 contexts where sensible, 2 distinct media/voice variants for listening, plus at least 2 separate held-back items per objective. Each published full game mode has at least 40 reviewed, compatible practice item instances across ≥12 families or scenarios (short guided tutorials can use 3 dedicated items, labelled practice); provide enough eligible items for requested session length. Scenario paths count only distinct validated slot sets with meaningfully different outcomes, not arbitrary word substitutions. For B2–C2 require diverse original sources and prompts; partner/human reviewer evaluates validity. A game variant cannot publish if pool too small; offer targeted teaching/review or another mode rather than repeat the same item endlessly. Grow target pool per level as syllabus expands. No fixed requirement that every game supports every level if its prerequisites don't fit; each level must have meaningful modes and skill-balanced alternatives.

**Generation example:** one A1 polite request skill; scenario families café order, home request, street kiosk, bakery. Use curated slot sets: `itemSenseId` (water, tea, bread), `quantity` (one cup, two rolls), `speaker`, `register`, `availability`, `priceCents`. Author approved grammar frames and valid alternatives, constraints for article/countability and agreement. Examples: identify `Mag ik wat melk?` from sound, order a glass of water from picture, refuse unavailable tea and ask for coffee, understand multi-item order, type `Ik wil graag twee broodjes.` Different tasks, same skill. For hospital variants select one symptom, duration, referral status, unavailable date, offered alternative and fictional name, then pre-render *all* consistent audio and branches. Never randomly generate a date that doesn't exist; use table of weekday/time/availability and time expression mapper. 
- A1 example: hear `De trein vertrekt van spoor vier.` then select 4. A2: announcement “not track three but five” and change route. B1: understand delay/connection and explain new plan. B2: reason about timetable alternatives in a short brief. C1/C2: infer speaker position or qualify recommendations using independent source materials.
- Generate candidate combinations **on the developer side**, expand to stable `itemId/familyId/variantId`, validate agreement/units/answer, render audio, have Dutch reviewer approve actual instances. AI may draft but cannot publish, grade consequential claims alone or generate live required core lessons. Never expose assessment content to practice generation.
- Store fingerprint = normalized prompt + target + required answer + scenario signature; near-duplicate fingerprint groups under family, compare template clones. Do not reuse exact prompt/audio in same session except a deliberate correction. Different choice order is not new question.
- Candidate filter: approved + correct course/version + taught prerequisites + suitable game mode + requested level + modality + required media downloaded/available + pool = practice. Weighted selection: 50% weak/due taught skills, 30% current module targets, 20% mixed past/transfer; redistribute available groups and balance modalities. Do not match inappropriate difficulty for struggling learners.
- Track last 20 practice item IDs, last 5 family IDs, last 3 contexts across game routes; use unseen items first. Avoid same item within session and recent 20; avoid adjacent same family/context if alternatives exist. A due review may repeat vocabulary but not the exact surface prompt; exceptions logged when deliberate reteach. If pool inadequate after excluding repeats, shorten round or switch modality/family and clearly say “Let's practise this skill another way”; never fill with random wrong-level words.
- Seed randomization from session ID, store seed and chosen item IDs; shuffle valid distractors only after selecting item, stable across re-render and resume. Record what was shown. Protected assessment pools separate, fresh forms with disjoint scenario/family instances and unseen assets. For assessment exclude prior exposures including tutorial. 
```ts
function chooseItem(ctx, bank, history) {
  const pool = bank.filter(x => x.approved && x.pool === ctx.pool &&
    ctx.allowedTypes.includes(x.taskType) && x.level === ctx.level &&
    x.prereqs.every(id => ctx.taught.has(id)) &&
    x.assetIds.every(id => ctx.availableAssets.has(id)));
  const fresh = pool.filter(x => !ctx.usedItemIds.has(x.itemId)
    && !history.last20Items.includes(x.itemId));
  const distinct = fresh.filter(x => !history.last5Families.includes(x.familyId));
  if (!fresh.length) return { kind: "need-more-approved-practice" };
  const candidates = distinct.length ? distinct : fresh
    .filter(x => x.familyId !== history.previousFamily);
  // stable weighted choice using session PRNG; do not fall back to duplicate silently
  if (!candidates.length) return { kind: "switch-context" };
  return { kind: "item", item: weightedChoice(candidates, ctx.seed, ctx.skillWeights) };
}
```
Pseudocode illustrates contract; implement type checks, level bounds, explicit due policies and testing rather than copy as complete program. Use practice-only slots. Assessment scheduler builds equivalent blueprint forms instead of this adaptive practice selector.

**Verification:** Run deterministic simulation 1,000 seeded sessions per mode at each available level (enough bank content). Assert no adjacent duplicated family when avoidable, no duplicate exact item within session, no withheld item, no inaccessible media, no untaught prereq, valid distractors and answer. Dashboard report unique item count, unique family/context/modality distribution, repeats, shortages, user error categories; no personal raw content logs. Human QA plays 10 rounds and sees noticeably different activities. If no variety, block content release.

## 3.5 Authoring pipeline and linguistic quality gate
1. Map CEFR descriptors to concrete can-do objectives using Council of Europe companion volume (Appendix B). Preserve authored scripts in Appendix A; author original new situations using open data, no user PDF at any stage.
2. Download permitted sources with developer credentials/workstation and provenance (Appendix B). Reference only protected materials, original task prompts. Do not download copyrighted media from unlicensed websites; free access is not permission to rehost.
3. Draft 2–8 lessons per module from outcomes: scene, word/sense, sound, explanation, examples, contrast, task families, application and held-back checks. Draft variant sets, not live generated nonsense. Create media tickets, attach actual files.
4. Dutch language reviewer checks meaning, spelling, articles, separable verbs/word order, pronunciation dialect/register, valid alternatives, translations and all concrete audio. Advanced reviewer checks level suitability and cultural relevance. Fix known defects: `appels/appelen`, `de broden`, mass milk/tea, correct omdat subordinate clause, ui in tuin, short a in kan, distinct v/w, heten. Test real valid patterns, do not label grammatical Dutch as wrong. Use review evidence/time/version.
5. QA reviewer checks all model answers accepted and distractors wrong in context, listening answer not shown, tasks and variants solvable, no false approval. Images and clips correct; safety scenarios fictional. Publish immutable version+hash only after approval; withdrawn content invalidates appropriate future practice without erasing past attempts.
6. Assess lessons in pilot with learners; log repeated misses/ambiguity, review, revise content+audio together. Retire or improve source, re-version; never replace audio silently for same script ID. 
7. Editorial interface (simple spreadsheet/JSON import plus CLI first; role-protected review UI thereafter) has Draft → In review → Approved → Published → Retired; reviewer cannot be a fake AI name. Generate content coverage report by module/skill/media, never count drafts as finished.

## 3.6 Grading, personalised teaching and retention
**Grading by task:** fixed choice uses item IDs, not label order; exact recall lowercases/normalizes whitespace and Unicode, accepts authored forms only; article/spelling exercises require targeted article/diacritics. Numeric parses validated units and cents. Sequence accepts all reviewed valid sequences when prompt permits. Basket checks every quantity and no extras; matching uses pair IDs; map checks actual direction and destination; crossword independently verifies each cell and intersection. Conversation checks intent + slot meanings (negation, symptom/start, date/time, quantities, name, availability) with explicit accepted forms or learner clarification. Do not pass substring “afspraak” alone. Communication score 0 missing, 1 intent only, 2 intent+required details; grammar score independent. Open writing/speaking uses rubric (task fulfilment, coherence, lexical/grammatical accuracy, intelligibility/register, source fidelity where applicable). Automatic transcript isn't a pronunciation score. Unclear semantic response prompts clarification or flagged human review, not overconfident rejection.

**Post-answer experience:** If right: brief rationale plus visually meaningful game transition. If wrong: show “You chose …” and cue tied to misconception; retry once; then worked model and a *different* comparable question, not immediate rote guess recorded as independent. Store support used; wrong attempt never increases mastery. Give encouraging prose without artificial points. On second/third misses of same error code, pause board and offer 60–120s mini-lesson (e.g. de vs het, word order, heard numbers); resume with equivalent item. Recommendation service maps errors to grammar and relevant media. On game exit, save, no penalty for connectivity/permission.

**Spaced retrieval algorithm** (product default):
- Each skill/sense plus modality tracks independent successes, assisted, misses, recognition, recall, transfer, last/due timestamps. Distinguish completion vs retention, never infer based on streak.
- Stage 0 unseen. First independent success => stage 1, due timestamp +1 day. Due success at stage 1 => stage 2 +3d, stage 2 => stage 3 +7d, stage 3 => stage 4 +14d, stage 4 => stage 4 +14d. Before due, record practice outcome but don't advance or postpone. Hint retains current stage (stage 0 stays 0) and schedules tomorrow; miss resets stage 1 +1d (if truly unseen keep stage 0 until taught). Delayed transfer at day ~7 and ~21 from learning, with new contexts, separate evidence. Due date UTC; timezone display and clock checks; server recompute sorted events where sync exists. No out-of-range intervals.
- Adaptive progress labels: New, Practising, Remembered, Ready to apply. “Remembered” requires due independent retrieval; “Ready to apply” requires fresh transfer and retention in relevant modalities. Different skills may be at different levels. Don't silently overwrite evidence across modality or label speaking mastered from clicking pictures.
- `recordAttempt` transaction idempotent on attempt ID; update skill, schedule, task progress/game checkpoint together; if storage fails, keep state in memory, show unsaved and true retry/export, not fake success. Only completed mandatory tasks award lesson complete once.
- Practice suggestions: due first, weak modality second, new lesson third. Save current task/media position; accessibility fallback may mark supported reading, not false listening success.

## 3.7 Assessment and exam preparation — implementation
**Placement:** optional, max ~20–30 min in short chunks; self-reported familiarity and goal start, not required. Start with easy picture/audio, sentence and short writing; branch upward only after sufficient evidence; offer record/replay and optional submission for assessor, mark speaking “not assessed” if skipped. Recommend starting module per skill with explanations, no CEFR certification.
**Lesson checkpoint:** 3–6 meaningful independent tasks after teaching; no exact repeated prompt; support marks assistance. If weak, retest fresh after lesson/review. **Module:** at least 8–12 balanced outcome-linked tasks and one practical mini-mission, plus delayed transfer (count varies by complexity). **Level:** independent reading, listening, writing, speaking/interaction/mediation appropriate to descriptor; two different forms across time, minimum evidence per mandatory modality. No automatic promotion from lucky dice, game XP, or a single multi-choice score.
- Internal starting thresholds for fixed-answer internal checkpoints: ≥80% independent on required target objectives (not averaging away failure on critical objectives), complete all required parts; review exceptions and calibrate from pilot. Extended tasks rubric 0–4 per dimension (0 absent, 1 limited, 2 partial, 3 meets target, 4 stronger), target level after human/qualified reviewer confirms task-specific descriptor and required dimensions ≥3. Not official pass scores. Assisted evidence shown separately; no penalizing accommodations that don't invalidate intended construct.
- Assessment mode disables language hints/model/answer feedback until end; clear instructions and example task outside scored pool; timer only for practice mock explicitly labelled, adjustable accommodations. Listening replay policy declared before start; transcript may be provided as accommodation with score labelled appropriately, no forced unreadable captions for unaided listening. Save progress, support resume or clearly restart a timed mock if rules require. Never use inaccessible puzzle interface for actual exam practice.
- Exam centre offers: Choose desired exam → explain prerequisites and official link → diagnostic → target plan by skill → practice sets and full original mocks → feedback and revision → fresh mock and result. Real provider links in Appendix B. Original tasks emulate language demand without copying questions or claiming endorsement. A1 civic integration abroad (Naar Nederland: language reading/speaking plus society component), DUO A2 integration practice when appropriate, NT2 Programma I B1/II B2 four skills, relevant CNaVT profiles A2–C1; C2 Spreek portfolio reviewed against CEFR, not official exam. Check current official format before publishing, never assert immigration or exam eligibility; direct user to provider. Official DUO link was inaccessible in research tool; reverify reachability/formats and don't misrepresent.
- Exam content authoring: blueprint each section (text/media duration, objective, item type, mark, source, difficulty) from official examples and current instructions, write entirely original reading signs/emails/B1 articles, recordings, speaking and writing prompts; appropriate test length. Keep practice/test banks separate. At least two full mock forms per released exam profile, reviewed by language assessor; held-back contexts and data. In reading/listening score key details/main idea/inference not trick trivia; writing/speaking score against task/rubric including intended audience/register. Advanced assessments use source synthesis and defence, human grading. Provide result by skill, evidence of weak topics, next steps; no fabricated external certificate.
- Assessment sampling examples: Pre-A1 match heard water + recall bread; A1 order two drinks and confirm price; A2 changed train platform plus scheduling; B1 write repair request and clarify availability; B2 compare fictional visitor data and qualify conclusion; C1 reconcile tone/implicit concern and brief audience; C2 synthesize multiple conflicting sources and defend/revise. See actual retained example scripts in Appendix A. Every score must indicate independent/assisted, evidence date/content version, method (automatic fixed-answer, transcript-assisted, human-reviewed).

# PART 4 — ART, ANIMATION, SPEECH AND MEDIA PRODUCTION (REQUIRED, NOT DECORATIVE)

## 4.1 The art production method the developer must follow
The owner's supplied reference screens are design inspiration (depth, animated pieces, casino-free board excitement, storybook setting). Do not use a screenshot as an interactive game board. Build original layers; real DOM hit targets and text over visual background. The design lab used an original 16-object generated art atlas cropped into separate WebP sprites, then displayed by code, animated with transforms, and connected to actual game state. Reproduce that process at production quality using individual layered artwork, not one generated screenshot. The supplied design lab and saved original sprite atlas are starting references; confirm ownership and actual assets before reusing. All new images are original creations, not copied from another game.

**Source route A (primary):** commission an illustrator or generate original consistent art with an image-generation tool the development team is authorized to use (e.g. ChatGPT image generation). Team does this, not student. Give exact briefs below; ask for object isolation on transparent background, no labels, no watermarks, no logos, no UI or pseudo text, no cropping, consistent 3/4 angle and relative light. Generate 1024×1024 master per object/character, 1536×1024 backgrounds, then revise/crop. If background removal needed, do it locally on developer machine (e.g. image editor). Source layered art as editable component files where possible. Character sheet across 6 matching views/limb poses; do not use continuous video for necessary movement.

**Source route B (when suitable for generic non-instructional assets):** use [Kenney free game assets](https://kenney.nl/assets), [OpenGameArt](https://opengameart.org/), [Wikimedia Commons](https://commons.wikimedia.org/) or [unDraw](https://undraw.co/illustrations) only after checking exact asset page and commercial redistribution/attribution licence. Search for exact object, download original file, preserve metadata, transform to match visual language; no hotlinking or assuming all entries are same licence. Licensed originals and original illustrations are preferable to inconsistent photos or generic clipart. Do not use stock photo placeholders for critical concepts. For real photos in B1+ authentic reading context use specifically cleared source; document author/terms. For icons use [Lucide](https://lucide.dev/) bundled SVGs/icons with exact licence retained; no emoji. For animated motion sprites use original artwork with separable elements or code-drawn shapes. No external asset search required from learner.

**Universal prompt suffix for generated art:** “Original illustrated Dutch everyday-life learning game asset, cozy storybook painterly 2.5D, warm cream and muted teal accents, consistent medium-weight charcoal contours, subtle shadow, soft daylight from upper left, approachable proportions, high contrast clear silhouette; show only the requested subject, no typography, no watermark, no existing characters or brand; isolated transparent background for object or fully painted scene for background; generous safe margins.” Add requested pose/angle/props. Keep a style guide sheet of 6 canonical art examples and palette; use approved visual reference when creating new set. Don't bake action labels, platform numbers, prices, clocks, answer text, score or arrows into art — these must change with data. For object recognition, one unmistakable target per image; alt text reviewed and non-spoiling in independent assessment (equivalent accessible task where necessary).

## 4.2 First 40 REQUIRED unique original artwork masters — explicit production tickets
This is the minimum shared illustration foundation before expanding. Each numbered entry is an actual file, not a wish list. Route A means generate/commission from the precise brief with universal suffix; reuse prototype illustration only if matches brief and rights. Store master at `art/masters/<id>.png`, export to `public/assets/images/<id>-256.webp` and `-512.webp`; backgrounds 768/1200 widths. For transparent sprite, crop with 8% padding, keep aspect, preserve alpha. Each referenced item gets alt in manifest and a variant on next review where necessary. Approve after visually checking at 48px and 160px. Notes identify separate movable assets and app usage.

| No. / asset ID | What to create and where | Exact placement/animation intent |
|---|---|---|
| 01 `char-chef` | Route A: adult chef full body, white cap, navy apron, hands relaxed, slight 3/4 right view; transparent | Cooking host, market sprint token portrait; chef arm and head separated for stir/point, additional happy/listen/answer expression sheet. |
| 02 `char-guide` | Route A: friendly young adult guide with teal jacket, tan trousers, carrying small notebook; full body neutral facing right | Welcome, Learn hero, walking world guide; 6-frame walk or rig per §4.3. |
| 03 `char-child` | Route A: child age-appropriate neutral clothing, short hair, standing, hands in front; full body | Family/home illustration; separate arms/legs for stroller or play. Never collect children's data based on depiction. |
| 04 `char-parent` | Route A: adult caregiver side/3/4, forearms forward, comfortable walking shoes | Stroller scene parent, home/city character; separated elbow/legs. |
| 05 `prop-stroller` | Route A: child-safe generic stroller, side view, muted blue fabric, handle clearly visible, wheels as separate layers | Parent/older child helping push with adult supervision in fictional scene; separate two wheels, handle anchor. No unsafe real-world instructions. |
| 06 `char-market-vendor` | Route A: adult grocer apron, welcoming expression, hands separate; no brand | Market character; exchanges basket, nod/speak. |
| 07 `char-receptionist` | Route A: clinic receptionist in teal cardigan, headset, behind-counter and standalone portrait | Service Desk; mouth/head idle and talking, no real clinic or logos. |
| 08 `char-conductor` | Route A: fictional rail conductor dark teal uniform, small cap, ticket punch prop separate | Railway and Platform Detective; wave, point to sign. |
| 09 `char-passenger` | Route A: traveler with small suitcase as separate prop; side/3/4 | Station waiting/walk, City Explorer; drag suitcase follows. |
| 10 `char-coach` | Route A: original coach in green jacket holding clipboard, no team emblem | Football instructions and animated pointing. |
| 11 `char-player` | Route A: generic football athlete in two alternate solid kits, front/side pose; body, legs, arms separated | Football game; run/pass/kick simple rig, rival team differentiates shape/label not only color. |
| 12 `char-detective` | Route A: adult investigator with notebook and simple coat, no weapon/logo | Detective host, clue selection animations. |
| 13 `vocab-water-glass` | Route A: transparent glass filled with water, visible clear liquid | Pre-A1 water, basket; independent silhouette. Alternate bottle/cup scene for recall, not exact same image. |
| 14 `vocab-milk-glass` | Route A: glass with opaque white milk | Pre-A1 milk and market; distinct from water; alternate carton with no typography. |
| 15 `vocab-bread-loaf` | Route A: golden baked loaf, three score marks, separate slice | Pre-A1 brood, bakery, chopping animation. |
| 16 `vocab-fish` | Route A: recognizable whole fish, blue/silver, no graphic gore | Pre-A1 vis, fish counter; separate alternate dish if taught. |
| 17 `vocab-apple` | Route A: one red apple with stem/leaf | Countable basket item, plural by repeated objects; exact qty code. |
| 18 `vocab-cheese` | Route A: yellow wedge with holes | Market/cooking, food unit choices. |
| 19 `vocab-egg` | Route A: single brown egg in neutral light | Quantity, cooking, basket duplicates. |
| 20 `vocab-tea-cup` | Route A: cup of amber tea with saucer, optional separate vapor | Café order, distinguish coffee variant separately. |
| 21 `vocab-coffee-cup` | Route A: cup of dark coffee, no whipped topping | Café request, separate tea contrast image. |
| 22 `vocab-carrot` | Route A: orange carrot with green leaves | Market and cooking selection. |
| 23 `vocab-onion` | Route A: golden onion, alternate cut slice as separate sprite | Cooking verb snijden, clue card. |
| 24 `vocab-tomato` | Route A: ripe red tomato with stem | Market and cooking ingredients, sorting. |
| 25 `prop-shopping-basket` | Route A: wicker or blue basket, transparent, two layers front/back | Chosen items slide into basket between layers; visible quantities and code-rendered total. |
| 26 `prop-train-engine` | Route A: original Dutch-inspired teal/gold small locomotive in side view, body/chassis and wheels separate; no railway company logo | Route Climb follows vector track; wheels rotated in code; animated front light, steam if fictional steam train. |
| 27 `prop-train-carriage` | Route A: teal/cream matching carriage, 2 axles separate | Follow engine along track distance; do not move rigid straight through curves. |
| 28 `prop-station-building` | Route A: original brick station with cream facade, no text/logo, front/overhead | Final rail destination, interactive station location; DOM “Centraal Station” label (fictional). |
| 29 `prop-rail-signal` | Route A: railway signal pole, unlit housing, lights as separate layers | Red/green + text status tracks reserved/stopped/moving; never communicate by color alone. |
| 30 `prop-ticket` | Route A: cream paper ticket with perforation no printing | Rail rewards, DOM numbers/date overlays, ticket slides in result. |
| 31 `prop-pot` | Route A: coral cooking pot with removable lid, spoon, steam layer | Kitchen heat/stir mechanic, lid lifts, correct stage illustrated. |
| 32 `prop-knife-board` | Route A: cutting board and utensil as separate stylized safe kitchen props | Fictional cooking sequence animation, slice sprites, no real-world dangerous task. |
| 33 `prop-clock` | Route A: clean clock body without fixed hands/number labels; hands coded | Calendar and appointment times; accessible written time emerges according to listening policy. |
| 34 `prop-phone` | Route A: generic handset/smartphone outline without UI printed | Service Desk call connect/waveform, accessible call status and turn. |
| 35 `prop-suitcase` | Route A: cabin-size luggage with wheels, no logos | Transport and travel vocabulary, follows passenger. |
| 36 `prop-football` | Route A: generic black/cream ball, no branding, light shadow | Football moves along path/arc, spin marks separate. |
| 37 `prop-notebook` | Route A: open notebook, empty pages | Vocabulary saved words, detective notes, clue evidence DOM overlays. |
| 38 `prop-sofa` | Route A: green two-seat sofa, top/front 3/4, no person | House Explorer furniture placement; additional bed/chair/table/rug later. |
| 39 `prop-door` | Route A: wooden front door with handle plus separate open position | Home repairs, scene click/open; condition (broken latch) as separate icon/layer. |
| 40 `prop-city-bike` | Route A: original side-view bicycle with separate wheels | City Explorer, transport vocabulary and wheel motion. |

**Immediately produce the following background packs too; these are additional to the 40:** world map (01 map with 4 region crops), 01 kitchen counter background + pantry; 01 market storefront and stall + shelf and checkout separate layers; 01 railway terrain (grass, river, footbridge as separate tiles) + station platform; 01 hospital exterior + reception desk + phone call background; 01 classroom/library; 01 house cutaway/floor plan + living room/bedroom/kitchen; 01 football pitch stadium; 01 detective office and 3 street clue scenes; 01 village street with pavement/crossing; 01 cafe tables; 01 clue-board neutral texture; 01 story paper stage; 01 memory tile texture. Image dimensions wide landscape 1536×1024 or portrait 1024×1536; layer backgrounds as appropriate. Produce 13 distinct illustrated lobby covers from these real assets at 640×400 with no baked titles. Mobile uses crop-safe center; important interactive props are separate layers. No cover is a fake game.

**Expansion batches and assets:** 40 primary object masters above; at least 80 additional distinct object images for complete Pre-A1 everyday vocabulary (clothing, furniture, body silhouette, weather, fruit, vegetables, drink, household, school, clock, transport, objects, colours), at least 2 context image sets for each visually testable core concept. Abstract concepts use scene/contrast pairs instead of misleading photo. Each subsequent module gets an object list, 2 scene backgrounds (reuse approved background when genuinely same setting), 2 anchor characters/expression rigs and separate clickable items required by question targets. A fixed count alone is not completion; ensure all published tasks actually resolve asset IDs and reviewed alt. Maintain incremental budgets with compression tests. Developer issues a per-module media ticket list generated from content manifest missing assets; no runtime image search/download on phones.

## 4.3 Animate with code, not static art — exact production mechanics
Use HTML/CSS with CSS transforms/opacity for simple movement; SVG paths or Canvas for flowing maps; DOM controls layered over art to preserve touch and accessibility. Use `requestAnimationFrame` or Web Animations API for continuous motion, delta-time independent of frame rate; cache art and paths. Avoid frequently changing layout with top/left, avoid huge full-scene video or frame-by-frame giant PNG. Store logical world coordinates and scale to container. For complex rigs export transparency separate pieces (head/torso/arms/legs/wheels) with named pivot coordinates in `rig.json`; rotate/translate via transform-origin. A spritesheet is permitted if light: 6–12 frames, frame size 256², CSS background-position steps. Asset count and actual motion matter, not just a static GIF. Offscreen/hidden sessions stop animations. Reduced-motion path uses equivalent immediate state changes plus text; no mandatory flashing or shaking. On normal settings meaningful motion is required, not optional visual placeholder. Pause/replay/mute; stop on navigation or visibility change; on resume reconcile machine state. Sound and animation never required to understand answer state.

**Stroller example (concrete storyboard):**
- Background street as 1200×600 logical, ground baseline y=475, curb/trees separate layers. Parent/child rig (03,04) and stroller (05) positioned at x=180. Handle anchor (x=+65,y=-75), parent hand follows handle; wheel anchors at local (26,80) and (105,80), wheel radius 18px. Use safe fictional scene adult supervises child helping push; consistent perspective.
- On learner hears/selects taught action `duwen` (push), guide first demonstrates; actual scene prompts “Wie duwt de kinderwagen?” (who is pushing stroller?) from a new context. For teaching, labels after audio; no target answer label in listening check.
- Animate group 180→800 in 3.2s with easing into/out of motion; foot cycles 6 frames at ~9 fps, slight torso bob 2px, wheels rotate angle = distance / radius * 180/π, hand anchors fixed to handle, background parallax subtle. Parent stops at crossing x=540 when instructed; on new valid command “stop” freeze at current logical point. On wrong command explanatory cue, no random visual reaction. Add spoken reviewed caption and text alternative. End pose demonstrates action and learner recalls `duwen` unaided from another scene. Test rotation, collision, stop/resume, animation completes on slow device and no motion if reduced.

**Market shopping simulation storyboard (not a question page):**
- 1200×760 backdrop as floor/shelves; 3×3 product grid with served controls at logical (240,240),(480,240),(720,240) etc; bottom-left basket (220,620) and right checkout (970,560). Phone 2–3 columns with sticky cart mini-summary; hit areas min 44px. Products are separate WebP sprites of bread, milk, water, fish, etc., quantity controls real buttons and prices from scenario state. Vendor portrait top-left + speech play.
- An order arrives (e.g. `twee appels, een brood en een liter melk`); replay button, spoken text hidden if listening. Learner taps apple twice or quantity +, exact count badge, item clone travels along curved path from shelf to basket (~350–450ms), scales .8, enters behind front layer, basket briefly settles, quantity updates when committed. Minus reverses animation and updates total. Offer tap/keyboard alternatives to drag. Shopping trolley or customer shifts between stalls on validated movement, not blind click.
- Confirm purchase opens checkout panel/receipt with quantities and totals in cents. In teaching, price labels visible; in listening assessment only needed details. Wrong items vendor requests clarification or cues, retain basket; exact count and extras validation. Correct order shows payment with a coin/card animation then receipt slides up, vendor nod, independent request in different context. No real payment, shopping or currency API.
- Use different situations per variant (ingredients out of stock requiring substitute, two customers, budget, café bill, returns) for meaningful gameplay. Accessibility supplies order/quantity list, no required drag or listening without alternative.

**Animation timing baseline:** tap 120–180ms, tile flip 250–350ms, match/claim 300–450ms, piece normal motion 500–900ms per stop, victory sequence 900–1600ms with accessible summary (not repeatedly confetti), transitions 180–260ms; respect user/device preference. Run actual animations in low-tier Android test, not just screenshot. Detailed train algorithm below.

## 4.4 Speech and sound — developer provides every clip
Mandatory: first published module has approved clips for every introduced word, example, prompt, dialogue turn, normal and slower pedagogical version, alternate voice/context for listening review, feedback when useful. No background sample Dutch voice. In production, learner only hears requested lesson/listening audio (or user-started sequence) and enabled SFX; no browser default voice as core dependency.

**Acquire/produce step by step (developer machine, not phone):**
1. Install pinned [Piper](https://github.com/OHF-Voice/piper1-gpl) runtime in developer virtual environment; inspect current CLI docs and GPL licensing. Download matching Dutch model and JSON configuration from [Ronnie medium voice](https://huggingface.co/rhasspy/piper-voices/tree/main/nl/nl_NL/ronnie/medium) via official files/control; [model card](https://huggingface.co/rhasspy/piper-voices/blob/main/nl/nl_NL/ronnie/medium/MODEL_CARD) lists Dutch/NL, CC0 dataset, repository MIT. Verify exact runtime/model versions and rights including outputs before shipping clips, retain notices; only rendered audio shipped to learner, not GPL runtime or checkpoint. Compare [Pim medium](https://huggingface.co/rhasspy/piper-voices/tree/main/nl/nl_NL/pim/medium) and approved distinct human speakers for alternate audio. Model names remain internal. Choose human recording if pronunciation fails; no fabricated voice cloning. A dedicated reviewer auditions each surfaced variation. See Appendix B for original acquisition manifest.
2. Export script CSV rows `audioId, dutchText, normalizedSpokenText, language, speakerId, pace, scriptRevision, assetPath`. E.g. `nl-a1-food-water-v1`, `water`, word audio; separately `het water`; `Mag ik wat water, alstublieft?`. Normalize `14:30` to intended spoken `half drie` where context makes afternoon clear; distinguish 3/5, quantity, negation; do not auto-read arbitrary dates without review. For dialogue render each turn and complete version; slow version is deliberately slower natural utterance, not comically pitched voice. 
3. Run the official runtime with exact pinned args reviewed on workstation. Example command pattern, verify against installed version:
```bash
python -m venv .venv
# activate .venv using platform's normal command
python -m pip install "piper-tts==<validated-version>"
# Download .onnx + .onnx.json from the official model directory, pin commit, SHA-256.
printf '%s\n' 'Mag ik wat water, alstublieft?' | \
  piper --model models/nl_NL-ronnie-medium.onnx --output_file staging/water_request.wav
ffmpeg -i staging/water_request.wav -ac 1 -ar 24000 -c:a libmp3lame -b:a 48k public/assets/audio/nl/water_request-v1.mp3
```
CLI shape may vary by release: validate, do not assume pasted command is completed acquisition. Store immutable WAV masters privately; export mono compact MP3 (broad support) or Opus with MP3 fallback where justified. Check loudness consistent, no clipping/cut-off, background noise, natural speed, words exact. A 2-second clip at 48 kbps is about 12 KB plus overhead; 1,000 × 3s ~18 MB before overhead, so pack by chapter rather than massive mandatory bundle.
4. Record approved human alternative in quiet room, obtain explicit licence/release from speaker; no personal voice scraping. Dutch reviewer verifies every clip matches exact script, vowels ui/uu, ij/ei, g/ch, v/w, short/long vowels, stress, names/timing/negation. Keep approval record/version; unreviewed clip not used for assessed listening. Test on phone speaker low volume and headphones. Build playback manifest normal/slow, captions/transcript, size/duration.
5. SFX produced from original non-musical synthesized/recorded sounds or individually cleared effects: train chug/steam whistle soft (original short loop and start/stop), tile placement click, receipt slide, ball kick/pass, kitchen stir, correct/finish chime-like **non-musical sound cue** (no copyrighted audio). E.g. record original object sounds or generate with authorized sound tool and store 0.2–1s mono clips; for loop specifically crossfade to avoid click. No copyrighted music; game can be lively without background soundtrack. User-controlled SFX toggle/mute and level defaults quiet. Keep teaching speech intelligible.
6. `AudioController`: one speech element managed per session, cancel previous on navigation, preload next 1–2 small clips after user consent/pack install, never auto on page load. Check audio promise, onended/timeouts, error handlers and race tokens. Show actual Play/Pause/replay/speed and failure “Audio not available. Try again or continue with reading.” Reading fallback logs as different support; never silently score it as listening. Do not expose internal voice name/sample/debug label. Offline playback uses cached bytes and same URLs, check range responses or blob src. Release blob URLs. Never invent installed voice.
7. Speaking: HTTPS secure context, explain mic use before asking permissions; `MediaRecorder` after tap with visible recording timer, stop at ~20–30s beginner and approved longer for advanced, replay/delete locally; typing available. Captures stay device by default. Optional online transcription using [whisper.cpp](https://github.com/ggml-org/whisper.cpp) multilingual model on server/worker, language Dutch, not English translation; no large checkpoint on phone. If network/user consent unavailable, record/replay and optionally submit later with explicit consent, or type; mark speaking as not assessed where necessary. Display “What we heard”, let user correct transcription (text correction is not proof pronunciation); detect silence, cap length, timeout/retry, delete temporary clips after result, do not store in telemetry. Native/browser ASR processing may be network-dependent; do not default to it. Human review for high-level consequential speech. 
8. Audio QA checklist: every published clip exists, correct MIME/hash; autoplay blocked doesn't lock UI; device without Dutch voice, offline after pack, volume/mute, consecutive clicks, speech interrupt by route, permission denied, no mic, silent recording, long recording, invalid model transcript, abort, storage failure, same device speaker quality. Document actual results.

# PART 5 — ALL 13 GAME EXPERIENCES (REQUIRED SPECIFICATIONS)

## 5.0 Shared engine and mapping of earlier requirements
Each experience below is a distinct mechanic, not just the same quiz with background. Prior 13 engines are deliberately preserved as modes within the new 13, plus the newer simulation ideas. The names are provisional only where a title differs from previous handoff. The complete final product must include all. Game experiences in Phase 1–2 are sequenced by teaching availability; do not pretend unreleased modes work.

| # | Experience (student-facing) | Existing/original mechanics preserved | Primary skill |
|---|---|---|---|
| 1 | Railway Adventure (Route Climb) | Route Climb; Platform Detective timetable/listening mode | directions, comprehension, schedule |
| 2 | Tactical Grid (Claim the Square) | Claim the Square | grammar/recall in strategy |
| 3 | Crossword (Clue Grid) | Clue Grid | spelling and meaning |
| 4 | Board Race (Market/Ludo Sprint) | Newer demonstrated board race | mixed retrieval/turns |
| 5 | Market Shopping (Market Basket) | Market Basket; Customer Challenge | shopping, quantity, prices |
| 6 | Conversation Simulator (Service Desk) | Service Desk; Calendar Clash; hospital telephone/pronunciation mode | interaction, listening/speaking |
| 7 | Cooking Challenge (Kitchen Rush) | kitchen simulation | commands, verbs, sequence |
| 8 | Football Manager | original tactics, sports commentary, interviews | verbs, direction, negotiation |
| 9 | House Explorer (Build My House) | build/place furniture, Find & Use contextual object search | home, prepositions, daily activity |
| 10 | Detective Adventure (Dutch Detective) | Platform Detective evidence mechanics also reused | reading/listening/inference |
| 11 | Story Builder | Sentence Builder, Story Sequence, Message Repair, Word Factory and Debate Arena (advanced mode) | construction, narrative, writing |
| 12 | Memory Match | Phrase Pairs; Find & Use word search then recall | retention, form/meaning |
| 13 | City Explorer (City Life) | Map Quest; connected missions | navigation and real-life transfer |

### Shared game contract (developer implement once)
- Each `gameManifest` contains `id,title,coverId,description,learningOutcomes,prerequisiteSkills,levelModes[],rulesVersion,howToPlaySteps,tutorialVariantId,variants[],requiredAssets,estimatedDuration,resultsKind,accessibilityMode`. Variant contains actual board config, scenario/skill IDs, difficulty, mode, rules, dataset/content revision, validated item pool and evidence targets. Do not create a mode for a level that cannot support authentic tasks; document prerequisites and alternatives. 
- Each engine is pure transition/reducer plus renderer. State includes version, `phase`, turn, turn actor, round, selected, board slots/positions, questionId, hints, attempts, seed/RNG cursor, transaction ID, animation intent, result, savedAt. `idle → tutorial → ready → choosing/rolling → animating → awaitingAnswer → evaluating → feedback → nextTurn|results`. Object games add `arranging`; dialogues add awaiting audio/clarification; always explicit valid transitions. Movement and answer have separate guards; double clicks or stale animation callback cannot double-score/move. One `attemptId` per confirmed answer; repeated retry gets new ID. No direct DOM changing progression outside reducer.
- Store snapshot after each stable state and before motion with committed target in transaction; restore if reload halfway (show committed target or replay remaining animation safely, do not re-award). Cancel timers/RAF/speech on route change and use generation token to ignore obsolete completions. Recover gracefully if variant removed or media missing; ask resume saved version or restart fresh; never erase valid attempt history. 
- Each game start screen shows illustrated goal + instructions (§2.4); guided tutorial board with one clear move. Level selection defaults to taught curriculum and supports solo; local pass-and-play for Tactical/Grid Race where relevant, no online multiplayer requirement. Bots use fair deterministic legal actions, no hidden advantage or fake human players; label Computer; never grade bot actions as user. 
- Score: Correct independent action = 1 practice success evidence, assisted correct = assisted, wrong = miss. Game points/moves can differ according to game, never substitute XP for assessment. Hands-on scene should be the answer sometimes, not always a quiz after moving. Always show intended meaning/why wrong and deliberate next step. In competitive game wrong may pass turn after explanation, but practice retry/reteach remains available. 
- Results: title “You completed…” or “Try again” with actual outcome (Win, Draw, mission completed, practice), show result scene + 2–3 concrete skill outcomes, missed words to revise, Continue Learn/Review/Play new scenario. Exit saves. Reduced-motion equivalent, no flashing. Play 1–2s celebratory original asset animation only on actual completed success; motion controls as above. No mandatory time pressure in learning, timer in challenge mode after opt-in; accessibility options not a scoring penalty outside timed assessment.
- Per-game QA: verify good/bad/partial answers, instruction access, selection/undo, hints, duplicate click, stale timers, terminal win/loss/draw/round limit, question pool exhaustion, resume, all variants, no errors and offline after pack, at narrow 320px and desktop. Assert state/evidence, not only screenshot. See game-specific additional tests.

## 5.1 Game 01 — Railway Adventure / Route Climb
**Purpose and modes:** beginner picture/ticket quick mode (identify train, station, ticket, platform); A1/A2 full 30-stop board with listening/directions, schedule updates, traffic signals, shortcuts/retry branches; B1 travel planning and connection confirmation; B2+ route-information comparison and reasoned explanation as modes tied to approved source. Platform Detective mode: audio announcement + live departures table, learner selects correct platform/connection, then confirms reason without transcript. This is a journey, not a flat quiz.

**How to play (visible in tutorial):** “Help your train reach Centraal Station. Roll the die. Listen/read the challenge at your stop. Confirm the answer. Correct answers keep you moving and may open a shortcut; an incorrect answer sends you to a practice stop. Get to the destination and answer the final travel task.” Demonstrate roll 2, move two actual stops, select platform 4, confirm; then reset actual game. 
**Board construction:** original terrain illustration 660×630 logical, station at top right, grass/river/pines/bridge, code-drawn tracks and nodes. Use SVG viewBox="0 0 660 630" or Canvas with accessible DOM controls. 30 stops arranged serpentine with 6 per row, still unique 1–30. Coordinates as follows:
| Stops | y | x ordered in travel direction |
|---|---:|---|
| 1–6 | 545 | 80,180,280,380,480,580 |
| 7–12 | 445 | 580,480,380,280,180,80 |
| 13–18 | 345 | 80,180,280,380,480,580 |
| 19–24 | 245 | 580,480,380,280,180,80 |
| 25–30 | 145 | 80,180,280,380,480,580 |

Draw rail as segment paths with outer U turns; from stop 6 (580,545) to 7 (580,445) use cubic `M580 545 C650 545 650 445 580 445`; stop 12→13 analogous x=10; likewise 18→19 and 24→25. Straight between row nodes. Render underlay gravel 44 logical width, ties as short perpendicular segments at ~15 distance intervals, two parallel metal rails (offset normals ±8), dark outlines plus cream highlights. Numbered circular stops diameter ~54 logical, visible text/outline, current halo, reached tick and station sign as DOM overlays. Use separate branch paths for shortcut 5→15 and 16→24 with green/gold signal labels “Shortcut”; retry 20→10 and 28→22 coral “Practice route”, avoid visual occlusion with bridge layer. Branch paths generated as author-defined cubic with control points and arrowhead at destination; store separate path and transition type. Do not draw fake ladder art not connected to actual coordinates. Labels at 320px may scale small; current/next shown in status plus accessible stop list. Board pan/zoom controls or logical responsive fit; no horizontal overflow.
**Rail sprite pack:** asset 26 engine layers, 27 matching carriages, 28 station, 29 signals, 30 tickets, generic track ties generated in code, 4 terrain tile images, pine clusters, station platform and river bridge; 1 small passenger sprite, 1 steam puff alpha sprite (or code gradient circle), signal lamp states. Source Route A (§4) with illustration style. Put train ahead of node number slightly offset so current label readable; carriages behind, no impossible overlap. Board background static. Use real DOM labelled status “Stop 12 of 30, moving to stop 15”. 
**Rules:** start stop 1. Solo round roll allowed only ready; die 1–4 for short sessions; animation + arrive tentative stop `min(30,pos+roll)`. Show challenge at destination (approved variant). Correct independent commits candidate position; if candidate is shortcut origin, animate branch with “Shortcut unlocked” and commit target. Wrong/hint: show explanation, in tutorial retry. In challenge correct assisted keeps candidate but no shortcut; miss returns to prior or configured retry branch if landing on retry origin, always explain where/why; no infinite chain of shortcuts, at most one branch per turn. At finish candidate 30 play final practical challenge before winning; if incorrect reteach/no win and next fresh task. Cap board at e.g. 15 turns (practice completed with distance if not reach). Overshoot clamps 30; no modulo or inaccessible tile 31. No dice locks submit. Platform Detective: precisely show a timetable generated from known rows {train,destination,time,platform,status}; audio `De trein naar Utrecht vertrekt niet van spoor drie, maar van spoor vijf.`; choose platform 5; then variant asks revised time/destination; separate listening and reasoning, answer not hidden in code-rendered text during unaided turn.
**REAL train movement: implement this, not teleporting from A to B.**
1. Precompute SVG path segments each with length, sample `getPointAtLength` and tangent from points at d±1; concatenate cumulative distances. For branch use its own path and endpoint; earlier travel trail used to position carriages along exact route. `pos` remains source until transaction commit while `visualDistance` changes continuously. Reserve movement intent id, disable roll/confirm only during animation; set moving flag and animate.
2. Start at 0 velocity, 250ms easing-in to cruise; normal travel ~500–750ms per ordinary 100-unit segment and slower U turns (~850–1000ms), 200–300ms ease out at station. Use an eased normalized timeline, not repeated 190ms position jumps. Example 4-stop move 2.6–3.4s; limit excessively long branches to ~2–3s with appropriate speed. The movement must visibly power along tracks. `requestAnimationFrame` sample elapsed, transform train group translate(x,y) rotate(heading) or mirror when moving left (correct facing), set train chassis anchored. Wheel rotations = travelled distance / wheel radius, 2–3 axle rotations per stop, piston/rod oscillation aligned to phase (CSS/rig), small vertical bob ≤1.5px. Carriage follows behind at 48–60 logical units, positions from trail, not rigid rotation through bends. Center camera if zoomed, don't move answer dock.
3. Before movement: yellow signal then green, slight engine lean, headlight glow. During: wheels turn, short steam puffs spawn from chimney every ~240ms, rise/fade over 700ms, cap 8 particles. Use original chug “choo choo” SFX loop with rhythm slowly speeding up, fade at stop; one soft whistle on departure/arrival if SFX enabled and no speech. Audio User toggle; no Dutch sample voice while rolling. At stop: ease decel, signal red, wheels cease, steam fades, node pulse/number changed; play only requested challenge audio. Accessible announcement “Arrived at stop 12.” Correct branch animation visibly crosses bridge/turnout, incorrect retry uses actual reverse path, not sudden token change. 
4. Code contract (pseudocode; renderer implementation uses actual SVG paths).
```js
function animateTrain(move, now, start, token) {
  if (!isCurrentMotion(token)) return;
  const t = Math.min(1, (now - start) / move.durationMs);
  const d = move.length * easeInOut(t);
  const sample = move.route.sampleByDistance(d); // x,y,tangent from actual rail
  setChassisTransform(sample.x, sample.y, sample.heading);
  setWheelAngle(move.startWheelAngle + d / WHEEL_RADIUS * 180 / Math.PI);
  positionCarriagesFromTrail(move.trail, d, [50, 98]);
  updateSteamAndChug(now, t); // bounded, user-controlled SFX
  if (t < 1) requestAnimationFrame(n => animateTrain(move, n, start, token));
  else dispatch({type:"MOTION_ENDED", token, target:move.target});
}
```
Use real progress, stable animation intent ID, RAF cancellation and outcome reducer. On reduced motion set final post-state without motion/SFX and announce all stops/outcome. User can Skip animation without duplicate commits; default movement fully animated. Provide “Replay journey” on result. Avoid animation blocking if app in background; pause/resume or reconcile committed transaction.
**Question examples and variation:** beginner hear “de trein”, select train vs bus/bike; A1 identify ticket destination/price, time `half drie`, choose correct platform; A2 track change, missed connection, choose alternative; B1 explain delay and notify friend; B2/C1 compare two routes from fictional timetable and qualify recommendation. All exact scenario times, distinct destinations, voices and audio pre-rendered; no reuse of one `brood` question across stations. 
**Acceptance:** validate 30 unique stops/paths both directions, start/finish, overshoot, branches once, movement and answer guard, role and question variants, correct/assisted/wrong behavior; remove focus/route mid-motion then resume exact target without score; record 5–10s actual screen capture train driving through a curved track with rotating wheels, steam and enabled chug (and muted/reduced-motion versions). No direct position snap on normal animated path. Test 1-, 4-stop, shortcut, retry, after reload, low-end device. Platform choice answers and distractors consistent with actual audio/table.

## 5.2 Game 02 — Tactical Grid / Claim the Square
**Goal:** claim any three squares in a row while practising taught patterns, or draw. A1 articles, plurals, basic verbs; A2 clause connectors/negation; B1–B2 richer sentence contrast, register; advanced mode claims statement/evidence match and explains reason. Not a static tic-tac-toe overlay.
**Board:** 3×3 responsive grid, original tile components with bevel/surface and icons (category-themed illustration, labels by actual skill: Articles, Plurals, Word order, Negation, etc.). Player uses teal circular marker with initial/label; computer uses orange diamond and label, not colour alone. Above scoreboard turn and opponent; below tactical objective and challenge sheet. Use 9 distinct category icon files (book/article, stacked apples/plural, speech bubbles/question, clock/time, crossed text/negation, moving arrow/word order, two figures/pronoun, link/connector, map preposition), generated Route A or licensed icon with provenance. Selected tile pulse soft cyan border, claim animation flips tile revealing marker/stamp (300ms). Bot marker enters after actual legal move; winning line drawn across centres and tiles lift subtly, victory result overlay. 
**Instructions:** “Pick a free square. Answer its Dutch challenge and press Confirm. Correct without hint claims square. A miss or hint passes turn. First to form a line of three wins; full board without line draws.” Guided center tile then demo opponent. 
**Logic:** state 9 cells empty/learner/bot, `actor`, skill tags. Choose vacant tile sets active, draws eligible item for skill. Confirm only once; correct sets owner, records attempt, evaluate 8 winning lines; wrong/hint explanation and practice retry excluded from claim, pass. Bot deterministic legal strategy prioritize win, block, center/corners, then seeded remaining; difficulty probability transparent, no fake quiz answer. Local two-player separate labelled actors, only track learner evidence in own profile. No re-selection while feedback active. Tie if 9 filled or 12-turn cap without legal outcome (practice ended, not false draw of full board). 
**Variation:** board categories rotate from approved current skill pool; no fixed question attached permanently to slot. Example A1 “__ melk” → de; parallel with new contextual contrast `Het brood is vers`. A2 correct word order after omdat; B1 article vs meaning in scenario. 
**Tests:** 8 win lines + diagonal, draw, bot block/win legal, repeat click occupied cell, rapid confirm, exit/resume, hint/incorrect cannot claim, no wrong bot evidence, pool shortage and accessible selection. Capture active target glow, actual claim animation, winning line and result. 

## 5.3 Game 03 — Crossword / Clue Grid
**Goal:** develop spelling, meaning and contextual vocabulary via real intersecting words, then retrieve without grid. Beginner 4–6 words, A1/A2 5–10, B1+ 8–14 with contextual/synonym/definition clue. 
**Board:** build original CSS 5×5 to 11×11 responsive cells, active word highlight, blocked cells differently patterned, numbers top-left, typed letters center, clue panel with actual image or audio below on phone, side on desktop, QWERTY keyboard and native input (§2.4). Illustrations tied to clue (bread, pot, train), not emojis; blocked terracotta squares, active gold/teal outline, selected 2px focus; completed real intersecting cells settle/pop and small check. User can traverse with arrows, switch across/down at intersections, click number/list, Enter confirms word; touch keyboard accessible. For small screens zoom/grid pan and alternative ordered clue entries; no forced tiny targets.
**Instructions:** “Pick a clue. Type the Dutch word using QWERTY. Crossing letters are shared. Check your word. Solve all clues, then recall two without the grid.” Example 3-letter practice word. Hints reveal one cell, count assisted; wrong leaves letters available for correction, never wipes unrelated entries.
**Logic:** pre-generate verified grids developer-side with backtracking placement, distinct words fit bounds, shared letters must agree, no adjacent accidental uncued words. Store `width,height, cells, clues[{id,number,startRow,startCol,direction,answerSenseId,answer,positions,clueMediaIds,acceptedOrthography}]`. Validate each cell referenced, crossings match; board word cell state and attempts distinct. Example layout valid 5×5: BROOD across row1 col1–5, ROOD down col2 row1–4 (r,o,o,d) crossing R, DOM clue labels not baked. Actual published grids require all desired entries fit, avoid repeated near-identical words. Support NFC, case normalization, proper accents; accepted variants must fit length/crossing or author separate clue variant. 
**Variation:** picture clue, sound-only dictation (no answer labels), contextual definition, sentence gap, synonym/paraphrase. For `brood`, picture loaf now; future clue “Wat koop je bij de bakker?” only with unambiguous context and reviewed accepted words/length. Advanced collocations/idioms with constraints, never contradictory clue. 
**Tests:** every grid generated solvable, collision and crossing symmetry, active direction switch, overwrite/backspace, correct clue and letter reveal, different item after all solved, resume letters, all valid alternatives; no `cells` undefined. Keyboard order exactly QWERTY; mobile native option.

## 5.4 Game 04 — Board Race / Market Sprint
**Goal:** practice mixed taught skill across turns, with meaningful actions and collision challenges. Distinct from rail: competitive race around market perimeter with two tokens per player and “home”. 
**Art/board:** logical square 560×560. 20 unique perimeter tiles (6 positions each side incl corners, no duplicate numbers): bottom left (60,500) → right x148,236,324,412,500, right side y412,324,236,148,60; top reverse x412,324,236,148,60; left y148,236,324,412 then wrap. Number 1–20 once. Central stalls / two home zones (teal player, orange computer), original chef/vendor tokens illustrated transparent and readable initials, dice, route tile icons (food, price, grammar, phrase, star bonus). Render board from logical state, themed beveled tiles, selected halo, dice rotation 350ms, token bounce along each numbered tile 450–650ms, collision glow and short “Challenge” banner. No roulette, betting or payments. 
**Instructions:** “Roll. Choose one of your available tokens. Answer the tile challenge to move. If you meet another token, solve a tiebreaker to claim the space. Bring both tokens home first.” Tutorial roll, select token, challenge, move. 
**Rules:** progress token steps 0–20; start home launch on any roll in learning mode; choose legal piece not finished. Roll 1–4, candidate forward capped 20, complete one meaningful approved challenge before committing. Correct independent advances; hint/assisted advances max one (no bonus), wrong stays. Land on opponent tile: resolve distinct tiebreaker after base challenge, independent correct moves opponent back max two steps; wrong remains prior position; if two same-side tokens allowed explicitly stack; no endless recursion. Safe home/finish cannot be bumped. Bot as seeded fair action (label Computer, difficulty) and moves legal. End both learner tokens reach 20 (Win), bot reaches (Round over), or ~18 turns cap (practice completion). No time pressure default; timer optional challenge mode.
**Variation:** context markets/café/station/house, tile type changes actual task (hear item choose, plural recall, assemble sentence, select quantity, grammar contrast). Example order two apples, next tile negation or different context, not identical fill blank; tiebreaker distinct family. 
**Acceptance:** legal token choices, overshoot cap, safe tiles and collision winner/loser, retry, two home tokens, bot win, turn cap, no duplicate attempt; record animation dice→individual steps→collision and separate Confirm. Reduced motion state equivalent. 

## 5.5 Game 05 — Market Shopping / Market Basket
**Goal:** listen/read a customer order, assemble exact basket, understand quantities, prices and polite interaction, checkout. Early mode pictorial single item; A1 2–4 items; A2 substitutions, counts and budget; B1 complaint/return/stock clarification; B2 shop planning negotiation. 
**Assets/layout:** §4.3 storyboard actual shelves/stalls and basket animation. Use items 13–24 and 25; add 20 snack/produce/container assets (roll, rice bag, pasta, bottle, orange, banana, pear, cucumber, potatoes, chicken, yogurt, flour, sugar, butter, juice, beans, lettuce, mushrooms, two beverages), price tag shape, coin/card illustration, shelf, checkout, vendor face expression. All specific objects Route A with transparent PNG→WebP; no text baked. Data marks unit (piece, packet, kg/liter), countability, stock and integer cents. 
**Instructions:** “Listen to the shopping list. Tap or drag the exact items into the basket, adjust quantities with +/−, then Confirm the order. Check the total and answer the customer.” Guided add one glass of water. 
**Rules:** choose scenario with stock/cost/required quantities/distractors; store basket map itemId→quantity, capacity; tap increments unless sold out, undo available, stock may require substitution only after clarified consent. Show price per unit and quantity total in formatted EUR, calculate cents exactly. Confirm validates required item quantities and disallows extras; partial feedback identifies count discrepancy without revealing all; correct opens payment/receipt step where learner selects/enters total or amount/change as skill dictates, vendor offers follow-up Dutch prompt. No real payment. Important: when listening objective, don't render answer list until support used; if reading objective actual order text visible. 
**Example:** `Ik wil graag twee appels, een brood en een liter melk.` prices apples 80 cents each, bread €2.40, milk €1.50 = €5.50. User taps exactly 2 apples,1 bread,1 milk carton. Additional contexts: unavailable tea prompts substitution, returns wrong item with defect, B1 compare two budgets and explain choice. Distinct quantities, speech recordings and price grids; use reviewed number expression and comma decimal. 
**Animation:** every item follows curved route shelf→basket, receipt roll and vendor nod; quantities/coin total animate only correct committed state. Checkout success illustration + “You bought …”; incorrect stays in basket. 
**Tests:** required quantities all, wrong article/meaning when targeted, extra item reject, remove, stock cap, euro decimal/cents, negative/no qty, duplicate confirmation, different basket on new round, audio offline, accessible list and controls.

## 5.6 Game 06 — Conversation Simulator / Service Desk + Calendar Clash
**Goal:** interact naturally, not match a lone keyword. Beginner greet/order; A2 booking, travel, healthcare/repair; B1 problem/complaint; B2 negotiation; C1/C2 multiple roles, implicit concerns, mediation, oral defence and register. Hospital role-play routine fictional booking, no diagnosis or advice. 
**Art/layout:** phone/receptionist scene (07,33,34), vendor/passenger/coach reused where role fits, 4 backgrounds clinic, café, office, station, 3 expression portraits per recurring speaker. On phone connect animation line/waveform and text “Connected”, turn indicator, Listen/Replay, scenario card with mission (fictional), native typing/QWERTY or Record/Stop/Replay; transcript after support. Calendar mode weekly grid 7 columns on desktop, 5–7 day cards/list on phone, selectable actual available slots; time hands rotate from real slot data. No answer-bearing availability labels in independent listening except necessary calendar offered choices. 
**Instructions:** “You have a goal. Listen to the other person, answer in Dutch, and give all required information. If something is missing, they will ask. Confirm the final outcome. You can type or record.” Tutorial simple greeting then ask `Mag ik water?`. 
**State:** `nodeId, slots, knownFacts, learnerConstraints, offeredSlots, selectedSlot, requiredIntentIds, visitedNodes, correctionCount, support, maxTurns`. Dialogue graph explicit expected intents/slots, e.g. booking required `reason=request appointment, symptom=buikpijn, onset=maandag, referral=true only if scenario, availability/different day, fictionalName, finalConfirmedDay/time`. Model accepts grammatical equivalents, validates negation/time/date and scenario. If intent only, clarify `Waar heeft u last van?` or `Sinds wanneer?`; if conflicting slot ask learner to clarify; if availability invalid offer real alternative. No booking complete until all required slots plus learner confirmation. Missing interpretation => no false success, ask clarification; cap loops and allow model+fresh variation. Confirmation display name, day/time after learner confirms. Calendar Clash: real busy/free schedule for learner and staff, only offered free legal slot; select slot separately from correct language, reject impossible overlaps; allow change/decline and reschedule. 
**Hospital scenario:** Appendix A original Sam de Jong call, Tuesday half drie refused, Wednesday 10 accepted; use exact audio per turn and require full reason, symptom, since, referral as relevant, availability, name and repeat; unseen Friday knee-pain scenario held back. For A1 café exact order, A2 repair appointment, B1 landlord complaint, B2 meeting, C1 indirect response, C2 two parties and formal rephrasing. Build at least 40 approved scenario instances per released full mode including distinct required slots/branch combinations, each media fully mapped. Never request real name/symptoms or contact provider; fictional personas only. 
**Animation:** character idle blink, speaking mouth 2–3-frame sync to clip amplitude (no uncanny inaccurate lip-sync), call connect ring only on tap, calendar slot slides into confirmation card, assistant nod, booking stamp and success sheet. No automatic speech from background. 
**Tests:** opening unrelated/keyword, incomplete symptom/onset, negation, wrong date, offer declined, alternative, typo/valid phrase, silence denied mic or offline, transcript correction, all branch outcomes, no real personal data; complete booking only with correct details. Record full original and fresh variant plus one missing detail clarification. 

## 5.7 Game 07 — Cooking Challenge / Kitchen Rush
**Goal:** follow Dutch instructions and sequence, utensils/ingredients and quantity/verb order; beginner identify food, A1 order/ingredient; A2 multi-step instructions, imperative/separable; B1 dietary preference and swap, B2 explain workflow and justify adjustment. Fictional simulation, not real-world cooking/safety instructions. 
**Art/layout:** kitchen worktop 1200×750 logical, pantry left with ingredient icons, cutting board (32) center, stove/pot (31) right, chef (01) upper-left. Add original separate onion whole/sliced, tomato whole/sliced, bread slices, spoon, bowl, cup, frying pan, plate, ladle, kitchen timer, steam alpha. Art from Route A. Move/drag/tap control zones, action buttons `pakken, snijden, toevoegen, roeren, serveren` after taught; labels hide when listening target. On phone landscape optional but portrait fully functional via stacked work areas and ingredient tray. 
**Instructions:** “Listen to the chef. Choose the ingredient and amount, then choose the action. Follow steps in order and serve the correct meal.” Guided pick bread, place on board. 
**State/logic:** recipe data `recipeId, ingredients[{itemId,unit,qty}], steps[{id,action,target,qty,predecessors,requiredSkill}], allowedAlternateOrders, desiredDishId`. Choose ingredient + quantity, tap/drag to target, select action; Confirm validates current step prerequisites, ingredient and amount. Wrong shows cue, maintains prior state; correct transforms item sprite (whole→sliced), updates bowl/pot contents, step progress and animation, next step unlocked. Example fictional soup: `Pak twee tomaten.` choose 2; `Snijd de tomaten.` action; `Doe de tomaten in de pan.` choose pot; `Roer.` stir; `Serveer de soep.` serve. Not instructions about real heat/knife safety; visual stove decorative. A2 order changes and substitutes; B1 customer dietary scenario with approved constraints; B2 explain rationale/source when appropriate.
**Animation:** ingredient moves along Bézier to board, knife stylized slice motion 3 strokes and cut sprites (400ms), pot lid lifts and contents drops between layers, steam after valid virtual step, spoon circular stir twice, chef nod and dish slides out. Wrong action never visually cooks; no mandatory timing mini-game. 
**Tests:** ingredient qty/status, wrong sequence, valid alternative reorder if authored, no skip, wrong dish, undo before confirm, resume partially prepared, audio variant, outcome only all required steps. Finish dish illustration tied to recipe and review new command. 

## 5.8 Game 08 — Football Manager
**Goal:** learn motion/direction verbs, team commands, sports commentary, role communication, time and decisions; no clone of a commercial football game, no copied teams, trademarks, assets or mechanics specific to proprietary titles. 
**Scene:** original top-down pitch logical 720×480 with goal areas, lines as CSS/SVG, illustrated stadium stands background, 5-a-side original tokens with body/leg pose from 11, coach 10 and ball 36. Four team color/shape kits, scoreboard plain, zones grid 6×4 with hit buttons (left/right/forward/back relative to labelled attack direction), mini tactics card/bench. Create boots, whistle, cones, goalkeeper gloves, ball trail, scoreboard background no text. 
**How to play:** “You are the coach. Listen to the instruction. Select a player and direct them or pass to the correct teammate. Complete the objective, then explain your action.” Tutorial `Speel de bal naar links` choose legal left teammate; no speed requirement. 
**Logic:** `players[{id,team,role,zone,hasBall}], ballOwner, goalDirection, objective, turn, maxTurns, score`. Legal move adjacent zone unoccupied, pass to teammate allowed by scenario distance/clear lane, shot only designated chance zone, bot shifts legal nearby position deterministically after learner. Each Dutch instruction specifies player/target action and zone/recipient; action itself graded, not random separate quiz. Incorrect direction retains ball with feedback (no harsh penalty); hint assisted. A1 commands `loop naar rechts`, `speel terug`, `stop`; A2 listen to brief commentary and choose pass/position; B1 plan substitution and explain strategy, reported conversation; B2–C2 analyze fictional match report/data, negotiate plan, press interview with original material and rubric. 
**Animation:** actor moves continuously across marked pitch path 500–800ms using running pose cycle, ball rolls/spins from source to destination along curve 350–650ms, kick leg pivot, goal net ripple, coach pointing, score updates only on valid goal. Use reduced motion and accessible equivalent grid/list commands. 
**Tests:** legal movement and relative direction, no player overlaps invalidly, ball follows single owner, passes and shots update once, opponent moves legal, no player action impossible, variant directional terms correct, score/time cap, replay/exit. Separate sporting win from communication grade.

## 5.9 Game 09 — House Explorer / Build My House
**Goal:** recognize household items/actions, describe rooms, spatial prepositions, routines and repair requests. 
**Scene:** original cutaway house background at 1000×760, four room polygons labelled in DOM for teaching (kitchen, bedroom, living room, bathroom), furniture sprites 38 sofa, 39 door plus table, bed, chair, lamp, rug, cupboard, fridge, sink, shower, mirror, window, key, toothbrush, toy, stroller. Coordinates grid 12×9, room boundaries; each furniture has footprint/anchor/collision. Add movable family characters 02/03/04, home animated actions (open door, sit, push stroller, tidy).
**Instructions:** “Explore the rooms. Listen to the request, find or place an object in the correct room or position. Confirm the arrangement and describe it.” Tutorial put chair next to table. 
**Logic:** modes (1) identify object from audio and click hit region, (2) place furniture from tray to legal grid cell, tap object then target available to non-drag users, (3) follow daily routine action order, (4) repair issue conversation. Define spatial relation predicates `nextTo` Manhattan adjacent footprints, `inRoom`, `under` zone/overlap allowed for rug, `on` allowed surface, `leftOf/rightOf` defined view direction. Validate actual target and relation, multiple legal placements accepted. No arbitrary pixel exact correct. Example `Zet de stoel naast de tafel.` chair adjacent, not in another room; `De sleutels liggen op de tafel.` click keys/surface after taught. A2 `Het raam sluit niet goed` opens repair request; B1 explain defect and availability. 
**Animation:** furniture ghost preview, snap 300ms into legal cell, shadows settle; doors hinge 30–70deg in code, lamp turns on with light layer, person walks between rooms with guide, stroller motion §4.3. Invalid place retains object and explains relation. On completion show house scene and prompt independent spoken/written description. 
**Tests:** all legal placements incl multiple valid cells, collision forbidden, object can't disappear, undo and keyboard, direction orientation, room labels and hidden-answer mode, correct repair outcome, save/resume, no real safety claims.

## 5.10 Game 10 — Detective Adventure / Dutch Detective
**Goal:** collect clues using listening/reading, compare evidence, deduce and explain a conclusion. Do not use real crime/violence or harmful scenarios; fictional missing ticket, lost bag, mistaken delivery, schedule discrepancy. 
**Scene:** original detective office background, evidence notebook (37), character 12, street/store/platform backgrounds with 3–5 clickable hotspots, inspect cards (receipt, timetable, note, audio testimony) and pinned evidence board. Create original paper ticket/receipt/note textures no printed answers, magnifying glass, bag, highlight pins and evidence lines; portraits witness, vendor, traveler, conductor. 
**Instructions:** “Read or listen to the clues. Visit three locations. Pin the relevant evidence. Choose what happened and explain why.” Tutorial missing ticket with two clues. 
**Logic:** case `caseId, facts, clues[{id,medium,prompt,source,requiredFactIds,redHerrings}], locations, hypotheses, ruleConstraints, requiredEvidenceIds, solution, rubric`. Learner navigates locations, listens/reads, selects source facts (must be consistent), pins card; hypothesis options partly plausible but one supported or multiple accepted when rubric allows. Submit hypothesis + evidence IDs + explanation. A1 identify object/location/time; A2 contradictory platform announcements, ask clarifying question; B1 connected report missing item, B2 compare source reliability and limitations, C1 implied statement, C2 conflicting evidence & defend synthesis. Never choose answer from one repeated keyword; require enough evidence. Model explains relevant evidence and ambiguity, never false certainty. 
**Animation:** magnifying glass moves to selected hotspot, evidence card flies to pin, line appears between evidence and hypothesis, solved folder closes with result stamp; unresolved case review clue but no fake Win. Captions/support policy and safe scene. 
**Tests:** unvisited clues don't count, correct hypothesis missing evidence insufficient, contradictory clue cannot pass, accepted alternatives, no solution leakage, 3 contexts per clue target, pinned state persists, audio and consent, advanced human review flags.

## 5.11 Game 11 — Story Builder / Sentence Builder / Message Repair / Story Sequence
**Goal:** construct, order and repair meaningful Dutch; advanced original source argument and debate. This is four modes of one family, not generic fill blank. 
**Art/layout:** illustrated horizontal story strip (3–6 panels) with original scenes (wake, eat, travel, arrive, shop, home, clinic); mobile stacked reorder cards. Sentence word chips on warm paper tray, chosen row and QWERTY real text, small contextual picture; message repair looks like original letter/editor surface with highlighted issue (not answer), advanced evidence cards and notebook. Generate asset panels for 12 everyday event sequences, separate scene and person rigs, no baked captions. 
**Instructions:** “Build the Dutch sentence using the words, then write it yourself”; “Put the story events in order and retell it”; “Repair the message and explain what changed”; advanced “Choose evidence, compose an argument and respond to a counterpoint.” Each mode its own guided task. 
**State/logic:** Sentence Builder chips unique IDs incl duplicate same string. selectedOrder + available list persistent; tap/drag, move left/right, remove, Undo/Clear; render event handlers once via delegation. Validate all approved orders and required grammar (V2, separable, subordinate) based on chosen target; don't reject alternate grammatical order unless prompt specifies. Example `Morgen ga ik naar school` time-first; accepted variants include specified sentence only if target order. Hide chips, type independent comparable sentence. Story Sequence event IDs unique, reorder and resubmit, valid partial order if narrative permits multiple, playback panels in confirmed order, independent retell (rubric). Message Repair input editable, display specific error code/hint, one retry before model, preserve incorrect text and diff; no autoadvance. Word Factory mode combine morphemes/letters into real approved words then recall. Debate mode B2–C2 uses new original source cards, learner claim/evidence/counterclaim/revision; human reviewer score coherence/stance/register/source fidelity, not keyword.
**Animation:** chips slide into row, reorder spring 250ms, scene panels transition and character actions play when valid sequence, correct revision highlight with subtle ink underline, finished notebook unfolds. No misleading “correct” until Confirm. 
**Variation:** new subjects/events/time/verb structures and contexts, not identical template; daily routine then work/repair/news, B1 connected narratives, B2 reports and C2 evidence. Examples valid article/word order alternatives QA. 
**Tests:** duplicate chip IDs, rerender click, keyboard reorder, valid alternate, incorrect grammar, no answer leak, undo, sequence DAG, message remains after miss, content version, typed independent record, debate unreviewed not auto-promoted.

## 5.12 Game 12 — Memory Match / Phrase Pairs / Find & Use
**Goal:** reinforce word meaning, pronunciation, form and retention, then retrieve without visible choices. 
**Art/layout:** 4×3 (6 pairs) beginner, 4×4 or 5×4 later; tile backs original subtle patterns/book graphic, front picture, audio icon or Dutch word/context; 1–2 variants per basic object (§4.2), grammar/phrase pairs use text. Word search mode real letter grid 8×8–12×12 with highlight path from start/end, QWERTY/keyboard or select two cells; not copied puzzle screenshot. 
**Instructions:** “Turn over two cards. Match word with picture/meaning/sound. Matched pairs remain visible. Then recall the words without cards.” Find & Use: “Find the listed words, choose endpoints, then use them in a sentence without grid.” Audio mode tap controls after flip only; no unwanted background speech. 
**Logic:** deck shuffled deterministic pairs by `pairId` not matching displayed strings. Turn max two unmatched; on match lock both and record recognition, on miss flip back after 700ms but allow replay focus and no third card. No scoring of unmatched as mastered. Match all or finish after cap; fresh image/audio-only/typed recall, due review. Word search generator place every target exactly valid horizontal/vertical/diagonal paths as declared, filler checked for accidental duplicate targets or accept all actual valid paths; no out-of-scope var. Word search recognition only; grid hidden for recall. 
**Variation:** noun+picture, article+noun, sound+meaning, phrase+context, idiom+paraphrase at higher levels, multi-sense pairs never ambiguous without context. Each session new layout plus changed families/words; six cards from weak/due pool and some current ones, not same six. 
**Animation:** actual tile rotates Y 250–350ms (reduced motion crossfade), correct pair glows/stays elevated, miss flips back; found path rendered across cells and notebook opens for recall. 
**Tests:** deck even count, only correct pair IDs, double tap same card no match, two-card lock, all matched terminal, resume flips, search placement and repeated word paths, offline media, accessibility list and focus, independent recall not inflated recognition.

## 5.13 Game 13 — City Explorer / Map Quest
**Goal:** apply taught skills across interconnected scenes and follow directions, make errands, resolve changes, communicate in a new situation. 
**Art/layout:** original town map (§2.3) and region scenes, separate streets/paths/buildings, map labels/hit areas generated; guide 02, passenger 09, bike 40, trolley, pedestrian crossing, bus stop, street sign, bakery, market, station, clinic; scene panels reuse previously created art. A mission card shows destination(s), spoken directions play on tap, current character and path, compass and “Where are you?” view. 
**Instructions:** “Read or listen to the directions, move along connected streets to the requested place. Speak or complete the task there. Finish the mission, then explain your route.” Tutorial one left/right junction with clear orientation. 
**Logic:** graph `nodes[{id,x,y,landmark}], edges[{from,to,meters,direction,conditions}], missions[{scenarioId,waypoints,requiredTasks,allowedPaths,goal}]`. Moves only along edges; orientation defined relative to facing direction/compass, update position and legal actions without locking next move; validate destination/waypoints, multiple legal routes; if directions specific, evaluate sequence. Example A1 `Ga rechtdoor en sla linksaf bij de bakker.` walk from square to junction, turn left; A2 buy bread then get to station, hear platform change then book appointment; B1 resolve lost ticket/closed shop with changed directions; B2 onward compare alternative routes, explain plan and limitations. Required action at building calls actual market/rail/service engine and returns task/attempt status, not fake completion or duplicate game. 
**Animation:** guide walks along path with step cycle, pause at crossing, door opens into existing full scene; train/bike if selected use wheel motion, route trace fills, building reacts (shop door closed if fictional out-of-hours scenario). Wrong move explains direction and allows backtrack. On normal settings not teleportation; skip or reduced motion instant equivalent. 
**Tests:** graph connectivity, forbidden jump and impossible turn, multiple legal routes, movement multiple times, waypoint order, return from linked mission, exit/resume with quest state, no duplicate reward, offline complete connected route. Final mission summary uses actual actions and separate language evidence.

# PART 6 — ENGINEERING, SMARTPHONE ACCESS, OFFLINE, PRIVACY AND RELIABILITY

## 6.1 Project structure and integration
Do not rebuild working course data blindly; inspect existing repository, compare `js/*.js` versus generated bundle, reproduce bugs, write tests, and migrate in small pull requests. The static proof uses HTML/CSS/JS and demonstrates no heavyweight framework is necessary. Use existing project stack if maintainable; default recommendation is TypeScript/ES modules + small build tool (e.g. Vite) with component-based views and route-driven state; do not rewrite in React just for trend. Existing app modules must be actual source of deployed bundle, not stale copies. 
```text
src/
  app.ts                 # single bootstrap: validate env/cache/storage→router→view
  router.ts              # routes, focus, invalid link handling, guards
  ui/                    # shell, nav, modal, confirmations, QWERTY, audio player
  screens/               # Today, Learn, World, Vocab, Review, Progress, Assessment ...
  learning/
    course-graph.ts      # prereq DAG / lesson selection
    item-scheduler.ts    # §3.4
    grader.ts            # fixed, relation, slot, rubric dispatch
    lesson-engine.ts    # task phases, evidence and completion
    assessment.ts       # held-back blueprints and results
    review.ts           # retention schedule & recommendation
  games/
    common/              # game state/attempt dispatch, rules modal, motion manager
    railway/             # reducer, paths, renderer, tests
    tactical/  crossword/  board-race/  market/  conversation/
    cooking/  football/  house/  detective/  story/  memory/  city/
  media/                 # asset resolver, audio controller, recorder, motion
  data/                  # indexedDB schema, migrations, repos, sync, pack manager
  accessibility/         # keyboard, reduced motion, announcements
  styles/                # tokens, shell, components, screen-specific
content/                 # validated curriculum JSON, dictionary staging/compiled
art/                     # private masters, rig source, licence records
public/                  # optimized derived assets, manifest.webmanifest, sw.js
scripts/                 # ingest, validate, pack, media render, audit, migrations
tests/                   # unit, integration, E2E & fixtures
docs/                    # README, source registry/credits, deployment, QA
```
Use clear types and shared components; not one 190KB hand-maintained concatenated JS. Build hashes and maps; one CI build command, unit test command and E2E command documented in README. Use content schemas and stable IDs; don't derive IDs from translated labels. Static guest app can deploy to Vercel; optional server API for dictionary, account, ASR and sync behind HTTPS. Separate frontend static assets from sensitive backend, no keys in browser bundle. No infrastructure provider/account created as part of this handoff.

**State/route contract:** app initialises safely before rendering; one visible route, history state, nav aria-current. Direct URL resolves after reload; configure hosting rewrite for SPA to index only for known routes, not API, asset or SW URLs. Keep app-shell version and data version distinct. If loading fails show “Try again” and offline cached mode. Page components derive from immutable model; no duplicated IDs. At navigation cancel speech and animations, persist state, restore scroll/focus. All forms use semantic buttons, status (aria-live), no inline handlers with unescaped strings.

## 6.2 Offline first — what exactly is downloaded
Core lessons, all released game logic, voices, fonts and essential visuals must work after a learner downloads a pack. First visit requires internet, and browser storage can be evicted, so never promise impossible first-ever offline or permanent cache. No additional software/voice/model from students. User with budget Android phone and internet should be able to learn without any subscription or optional AI. PWA install available, not required.

**Implementation:** service worker (HTTPS or localhost dev) caches immutable versioned static assets and app shell; Cache Storage for HTTP assets (images/JS/CSS/audio/pack responses); IndexedDB for structured course/vocabulary and learner data. Use [MDN storage APIs](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Client-side_APIs/Client-side_storage), [Service Worker guide](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API), [storage quota/eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). Check current Browser/iOS support; don't rely solely on Background Sync API because availability varies. Retry on foreground reconnect, `online` event, manual button; show actual status after failed fetch, not just navigator.onLine.

- App shell precache manifest hashes, route fallback only navigations. Cache immutable versioned assets first then network; update version/CDN atomic. Pack manifest `packId, courseVersion, dependencies, assets[{url, bytes, sha256,mime}], dictionaryChunks, totalBytes, locales`. Keep current version pinned for active lesson. Download user-selected chapter or first free Pre-A1 starter by visible confirmation; show exact size/progress (available bandwidth/storage). Download limited concurrency 2–4, checkpoint, validate each checksum/bytes, staging cache then activate manifest only after all files verify. Interrupted download resumes verified assets, cancel cleans staging except already shared valid files. New pack does not delete previous before full activation. Show “Available offline” only when every required file present; verify on startup. 
- Default budget targets (measure, not guarantees): app shell compressed ≤1.5 MB inclusive fonts/core JS/CSS, first useful screen ≤750 KB network excluding optional art preload where feasible; starter pack ≤15 MB (illustrations + real clips); chapter packs 10–40 MB where content permits. Show actual size and chunk. Full audio/extended dictionary/video downloads explicitly selectable, separate from core. No autoplay/video downloads during low data mode. If budget exceeded split chapters, compress/resample, avoid device model weights, not remove necessary clips. Use WebP/AVIF with graceful fallback as supported, MP3 broad support, downloadable fonts subset Latin+Dutch. 
- Storage estimate `navigator.storage.estimate()` if supported, reserve space and handle quota errors, request persistence when appropriate (no promise granted). Browser may purge; detect on launch, say pack needs re-download; keep learner progress export. Settings show downloaded packs, bytes, remove pack only (shared assets refcounts), progress export/delete separately. 
- Offline flows: new user can complete downloaded Pre-A1 lesson, review, all released game modes using downloaded data, search common dictionary, play actual Dutch clips, capture/replay local mic, save attempt. Online-only optional features (full dictionary not downloaded, server transcription, cross-device sync, human feedback) explicitly marked with useful alternatives. No spinning indefinitely. Browser mic permission and support vary; never block core lesson. Keep offline held-back internal check confidentiality limitation (§3). 
- Service worker activation: do not force reload midgame. Show “Update available” after session, apply then migrate state; old cache kept while referenced. Content publish version/hash matching; rollback to previous good pack. 
- Validate airplane mode in actual phone/browser after initial visit/download: reload route/deep link, complete lesson incl speech, full market, rail and crossword, dictionary saved lookup, exit and resume, new pack unavailable clear state, reconnect sync. Simulate lost network during download, 404, invalid hash, insufficient space, interrupted install and blocked SW, old cache version, Safari iOS constraints. Record actual data and screenshots; no claim offline based on SW registration alone.

## 6.3 Local data and cross-device synchronization
Implement IndexedDB stores: `profiles`, `preferences`, `contentPacks`, `dictionaryEntries/searchIndex`, `attempts` keyed unique attemptId with indexes profile/skill/date/content version, `mastery` keyed profile/skill/modality, `savedWords`, `sessions` full snapshots, `outbox` pending sync, `consent`, `schemaVersion`. LocalStorage only non-sensitive tiny UI preference or migration; never store credentials or recordings in it. At first boot migrate old Spreek keys transactionally, validate shape, backup if needed; retain old until confirmed. Scope delete to Spreek database/caches and chosen learner. Guest profile generated UUID locally, no sign-in compulsory. Account optional for sync; ask before associating existing guest data. Save after confirmation, session progression and exit; on failure no fake progress. UI “Saved on this device” / “Sync pending” / “Synced” from durable evidence.

**Sync (when account enabled):** use authenticated HTTPS endpoint `POST /api/progress/events` with versioned batch [{eventId,profileId,occurredAt,contentVersion,attemptPayload}], idem keys and server auth ownership checks. Server inserts under unique profile+eventId; returns accepted/rejected and cursor; client removes only ACKed events. `GET /api/progress?cursor=` paginated deltas. Recompute review from ordered unique events deterministically; set server timestamps/clock sanity checks, do not overwrite all progress from one stale device. Use last-write-wins only for non-learning UI preferences with version, conflict resolution for bookmarks explicit add/remove events, attempts union, active game sessions device-specific or conflict choice. Retry with exponential backoff and jitter, cap and show manual sync. Offline account session expiration preserves local progress pending reauth; no cross-account mix. Do not upload raw voice, medical real info or raw typed content unnecessarily.

## 6.4 Data protection and security — required before public user data
Privacy by design, not just terms page. Product uses fictional identities and scenario facts, never asks real medical symptoms, real appointment, actual hospital booking or payment. Guest no email/phone, location or age collected by default; ask only support language and goal. Browser local data still personal in context; provide understandable privacy notice on first access, controls before microphone/transcription/account/analytics. If service directed to children, get specialist legal review and age-appropriate safeguards before account/voice data collection; do not collect unnecessary government ID. The Nigerian Data Protection Act 2023 and NDPC implementation guidance are relevant to Nigeria-based operation ([official Act](https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf), [2025 GAID](https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf)). Verify applicable regions (including EU rules if service targets them) with qualified privacy adviser; this is engineering specification, not legal determination or compliance certificate.

**Exact safeguards:**
1. Data inventory and purposes: public content no personal data, local progress/word search, account optional email/password handled by approved auth provider, consent records, uploaded speech only after opt-in. Collect only necessary fields; no targeted ads, passive microphone, background camera/location or behavioral trackers. No learner's recording enters content-generation or training pipeline without separate explicit informed permission. Do not ingest actual health information from role-play.
2. Consent: simple affirmative unchecked toggle (“Send this recording for transcription”), what is sent, provider/location, reason, retention, deletion; local record/replay without cloud; withdraw, no unrelated features blocked. If always-on listening or default mic denied, fix. Accounts require transparent policy and export/delete. Human assessment sharing requires separate review workflow and consent; limit reviewers to assigned submissions.
3. Retention product defaults: temporary online speech snippets delete immediately after result (hard maximum 24h for failure/retry unless separately agreed), no analytics copies; optional assessor recording only explicit session and published retention (e.g. 30d), delete request removes from active storage and scheduled backups by documented period. Progress kept while relevant, user can export or erase; signed-in deletion propagates server + local, account auth revokes. Data export UTF-8 JSON and readable CSV (words/skill progress); separate download personal recordings only when they exist/authorized. Avoid raw content logs and security tokens. Confirm destructive action in separate dialog, scope to chosen profile.
4. Auth if added: managed scheme verified, secure HttpOnly SameSite cookies or well-designed tokens, server authorization for every learner/assessment/admin resource; no secrets/DB keys in client, no storage of credential plaintext. RBAC learner/editor/reviewer/admin, role changes logged, never trust browser flags. CSRF defense for cookie-auth writes, CORS strict origin, rate limits, size/type limits speech uploads; prevent IDOR by checking ownership. Encryption in transit HTTPS and at rest managed providers, least-privilege service credentials, encrypted backups, rotation and incident response. Review contracts with providers/processing region and deletion obligations. 
5. XSS/import safety: render user/database text via textContent/escaped templates, no `innerHTML` interpolations from untrusted content, sanitize trusted limited markup with vetted library; validate schema lengths/types/enums, no eval, allowlist asset URLs, malicious archive path prevention, CSRF and SQL parameterized queries. CSP default-src 'self' with explicit assets/API, script hashes/nonces only as needed; restrict frame-ancestors, referrer-policy, permissions-policy microphone only where needed. Avoid arbitrary third-party embeds; use vetted dependency lockfile and scanner. 
6. Incident/report process: detect failed auth/storage/media without including voice/PII, alert responsible developer, isolate impacted systems, preserve minimal evidence, follow qualified advice and applicable notification requirements. Document data flow diagram and DPIA/risk review before children, speech or advanced analytics. Test deletion/export, consent withdraw, account isolation, malicious inputs, storage corruption, interrupted sync, audio file upload, rate limits, role permissions and security headers. No claim of legal compliance until reviewed. 
7. Telemetry: privacy-respecting operational events (app_version, anonymized session token if authorized, route, errorCode, duration, pack status, counts, content version, item family diversity). No raw prompts with private learner answers, utterances, voices, names, DOB, search queries, IP retention beyond justified operations. Allow nonessential analytics opt-out. Monitor startup crashes, audio failure, pack failure, state migration, sync backlog and long tasks; report by build not personal profile.

## 6.5 Accessibility, language, mobile and performance
Use [WCAG 2.2](https://www.w3.org/TR/WCAG22/) AA as acceptance target, not claim conformant without audit. Text contrast ≥4.5:1 regular, ≥3:1 large and UI essential boundaries; no color-only meaning. Touch targets aim ≥44×44, WCAG minimum size/spacing check. Focus visibly returns after dialogs/navigation, skip link, document title, headings, landmark nav/main, aria-current, form labels, error summary, polite aria-live for game/feedback without rapid announcements. DOM buttons overlay canvas, accessible list alternative for map, board move selection and state via keyboard; never require drag, fine motor action, hearing without alternative or fast reactions for core learning. Visual disabled motion uses no repetitive pulse. `lang="nl"` on Dutch text and `lang="en"` on support, screen reader pronunciation, captions/transcript for media with listening construct appropriately separated; audio replay and speed. User with hearing/mobility differences can still learn, appropriate evidence labels. 
- Device range: 320, 360, 375, 390, 414, 768, 1024, 1440 px; actual Android low-tier phone/Chrome and iPhone/Safari when available, keyboard and landscape toggles, 200% zoom, virtual keyboard, safe-area. No content clip, page scroll sideways or unreachable Confirm. Test VoiceOver/TalkBack/NVDA as available; document untested, not false pass.
- Performance: set measurable baseline on ordinary budget Android + throttled 3G/slow mobile; targets p75 LCP ≤2.5s on representative supported network, INP ≤200ms, CLS ≤0.1 and useful offline interaction after cache. Slow network may exceed target; measure and optimize, don't pretend. Lazy-load game modules and regional art only when entered, preload current critical clip and image, decode off main thread where feasible, use font-display swap, set dimensions/aspect ratios to limit CLS. Virtualize dictionary results and large lists; index search in worker/server; avoid full-history scans each render. Use requestAnimationFrame, avoid CSS filters on large mobile canvas, cap particles 8/12; target smooth ~30 fps minimum on low tier and 60 on capable device, no >50ms repeated main-thread blocks. Pause offscreen work and reuse sprites/Audio controller, unload large assets at exit. 
- Keep input focus and cursor stable, preserve selected answer on resize/re-render, button disabled only when necessary, offline status clear. Test mobile rotate during active game, audio while opening dictionary, modal scroll lock and back, download while low battery/data; no dropped state.

## 6.6 Prototype-to-production execution steps (how the reference worked)
1. Use the downloadable interactive design lab as visual/interaction reference; inspect its embedded image assets and styles. Demo illustrates self-contained data URI assets, native controls and separately rendered dynamic board. **Do not use embedded base64 for production packs**; extract approved masters/export optimized files and register each. On mobile use BLOB cached MP3s and separate webp. 
2. Reproduce stable page structure: nav shell, illustrated hero, course path, vocab card/detail; implement semantic markup, CSS tokens/grid/media queries. Reuse visual patterns (warm background, original illustrations, accessible high-contrast controls). Replace prototype font as requested; remove all internal codes and demo audio labels. 
3. Replace prototype hardcoded question arrays with validated data/service and approved scripts. Implement game reducers then renderer and animation adapter. The reference railway moved one stop at a time; production must implement continuous path motion (§5.1), not copy that limited implementation. Illustration stays but code attaches real positions, callbacks, labels and state. 
4. Implement a vertical slice (exact first words, market, review, checkpoint, then hospital booking) and test actual code. This is how developer proves the world works, not just ships a screenshot. Add other games as completed modes with independent acceptance. Prototype “sample Dutch voice” isn't production; provide actual assets and no autoplay. 
5. Build offline pack and real smartphone QA before expanding. Test all 13 when complete, run evidence checklist. No live site changes have been made in this document task; developer must deliver.

---

# PART 7 — IMPLEMENTATION ORDER, DEFINITION OF DONE, TESTS AND DELIVERY

## 7.1 Work packages; all are in final scope
Prioritize actual teaching quality, then meaningful scalable experiences; not vanity release. This is a phased schedule, not permission to drop late work. Developer estimates hours based on actual repo, persona and asset workload; cannot honestly promise full 1,100 reviewed lessons or media by one arbitrary date. Provide status per ticket with code commit+test evidence, not empty checkboxes or “AI generated” content.

| Phase | What must be delivered | Completion gate |
|---|---|---|
| 0. Baseline repair | Freeze reviewed commit; reproduce BUG/OLD findings, tests, actual browser startup/navigation/encoding, settings, review schedule, storage, grading and game phase separation | All current P0 regressions resolved or documented blocker; no hidden calls or false completion. |
| 1. Learning vertical slice | New responsive shell, Learn/Vocab, QWERTY and Confirm, first words and instructions, real curated dictionary, approved audio+art, correct rule teaching, review and offline starter, Market Basket, Memory quick mode, learning check | New guest completes first words to fresh order offline on affordable phone, actual recorded proof. |
| 2. Six demonstrated experiences | Railway (continuous train), Tactical Grid, Crossword, Board Race, Market Shopping, Conversation, full A1/A2 path priorities; complete service desk hospital and calendar; diverse pools, all instructions, real media and results | All six have functioning start/finish/wrong/hint/resume and 40+ reviewed items per full mode; live-phone demonstration of changed scenario. |
| 3. Full world + original remaining 7 | Cooking, Football, House, Detective, Story, Memory full, City Explorer; integrated old modes; all 13 lobby covers, scene animation, dictionary broader imports, mobile/offline and user controls | 13 distinct experiences actually playable; every old mode mapped and functional; no placeholders; city connected mission crosses engines; asset rights+media recorded. |
| 4. Complete beginner school | All Pre-A1, A1, A2 authored and review-approved (including fresh exam/checkpoint profiles and healthcare/transport), search broad dictionary, personalized review, optional account sync/privacy | Content graph complete, real clips, full exam-style flows, no fake A1/A2 cognitive coverage; independent assessors/pilot. |
| 5. Advanced school | B1, B2, C1, C2 expansion including longer passages/audio, real variation, discussion/revision, human rubrics, original mocks and portfolio; add languages via data separation only with separate validated curriculum | Per-level independent evidence and source/rubric review, all published modes need real content; advance level only when complete. |
| 6. Optional integrations after core | Approved ChatGPT plugin, AI tutor using retrieval of approved content, optional server speech feedback/human reviewer sync | Works with authorised learner data and versioned items; core remains fully usable without them; no unreviewed tutor-generated assessment. |

The exact number of chapter packs should follow approved content and budget; never lock learner out because a computer generated a number. “All thirteen” includes every named game and canonical mode above. Do not launch only the six and pretend rest done; expose unavailable content honestly until released.

## 7.2 Tests and quality gates the developer must provide
Write failing regression tests before repairing existing defects; use repo's actual test tooling. Unit tests pure state transitions/candidate selection/grades/locale/coordinates. Integration tests DB transactions/content schema/cache pack and game state-to-attempt. End-to-end tests browser (Playwright or equivalent) for real user journeys, not just mock DOM. CI runs typecheck/lint/build/schema validation/unit/integration and focused E2E plus production smoke. Save screen recordings and screenshots of new visual changes at real viewport; screenshots of static boards insufficient. Do not manipulate tests to pass.

| Test ID | Scenario and explicit acceptance |
|---|---|
| QA-01 | Clean profile, first visit, onboarding skip, start learn; no lock/crash, Continue actually opens task. Returning user restores last task. Invalid URL handles gracefully. |
| QA-02 | Every nav screen/back/forward; 320–1440 widths, native keyboard QWERTY, focus/zoom, reduced motion. No technical labels, sample voice, duplicate buttons, missing assets or emoji placeholders. |
| QA-03 | First words full teaching, audio normal/slow explicit play, label hidden on listening, recall and meaningful order, model accepted + wrong/partial rejected, new picture/voice at checkpoint. |
| QA-04 | Progress not complete early; repeat click same attempt no double grade; early review stage unchanged, due success intervals 1/3/7/14, miss reset, hint keep stage, failure retry. |
| QA-05 | Learn path and Vocabulary search across curated and external reference including inflections, ambiguity, misspelling, English gloss, unknown/offline; bookmarks persisted, exact source and review status, no fabricated result. |
| QA-06 | Question diversity 1,000 seeded simulated sessions per mode with distinct families and unseen transfer disjoint from practise; actual 10-round exploration across games; screenshot/report variety. |
| QA-07 | All 13 games as §5: every published variant solvable, normal motion with verified move (record actual train going through curves, wheels, steam/chug with user enabled), wrong/assist, end/win/draw, replay, tutorial and instructions, offline. A fresh first attempt never sees same held-back question. |
| QA-08 | Hospital dialogue full Sam booking, missing detail triggers clarification, Tuesday refusal + Wednesday time, learner confirms fictional name/date; new Friday variant, unrelated and keyword-only cannot pass, recorded vs typed alternative. |
| QA-09 | Dictionary import validated hashes/licence, language filtered, indexed exact/inflection/prefix/suggest, no unsafe HTML, paginate, no network on saved lookup, absent clip truthful. |
| QA-10 | Prefetch/download chapter, disconnect, reload then finish lesson+market+rail, voice offline without installed Dutch, crossword and saved words; pack interruption/cancel, insufficient space, cache eviction/update, retry, reconnect sync idempotent. |
| QA-11 | Assessments no answers until end, actual fresh packet by skill, corrected models/partial, level not advanced by XP, human review required for advanced, optional placement not mandatory. |
| QA-12 | Mic permission denied/unsupported/silent/timeout, recorded/replayed/erase, typed fallback, off-device consent, no recording in analytics. |
| QA-13 | Scope delete learner only, export correct UTF-8, account isolation/IDOR/CSRF/XSS/limits, consent withdraw, malformed import, guest unsynced not lost, rollback build. |
| QA-14 | Performance on low-end Android & slow network; record LCP/INP/CLS, bundle/asset bytes per pack, motion frame rate, memory after each game, pause offscreen. No huge main-thread scan or forced model download. |
| QA-15 | Linguistic reviewer checks all published scripts, alpha, word forms, tone, audio, assets, accepted alternative gradings, each scenario, source credits. Real signed approval/versions. |
| QA-16 | Developer run actual fresh and returning profile of exact deployed candidate; inspect browser console & network, no unexpected errors/404, capture build hash and mobile/desktop proof. No report “verified” based on syntax or DOM harness only. |

**Bug ticket format:** ID, source commit, device/browser, steps, expected/actual, screenshot/console, root cause, exact fix commit, RED failing test, GREEN passing test, manual evidence, unresolved risks, verified by/date. **Feature ticket:** objective, visual spec references and asset IDs, source data/version, acceptance conditions, exact code/test path, recordings. No unchecked green status without evidence. Use small Git commits and PR review, CI quality gates, avoid touching unrelated products. 

## 7.3 Developer delivery checklist (one master handoff governs)
- [ ] **Functional application build** and source repository commit/tag. Actual deployed preview URL, environment variables/secrets documented by name only, tested production build instructions (install/build/test/serve), direct route/HTTPS setup, rollback. No fake link.
- [ ] **Knowledge base** with approved JSON/DB and per-module completeness, imported broad reference dictionary, source licence and schema/migration scripts, all original plus new variants and private held-back assessments. No required owner PDF or learner installs.
- [ ] **Media** actual layered art and optimized 40 masters + scene packs/expansion items, 13 cover illustrations, all motion rig/config, voice clips (normal/slow, alternate speakers), captions and asset provenance. Actual source/exports and audio review log, no sample or missing media hidden in UI.
- [ ] **Teaching and assessment** Pre-A1 through available approved stages with can-do outcomes, genuine Learn path, vocabulary, review, progress, mock exam centre; no claim of full C2 until completed. Preserve original sample scripts and fill accepted answers/hints/model. 
- [ ] **13 games** with instructions and guided example, actual mechanics/animations/SFX controls/accessible alternatives, distinct varied content linked to taught objectives, results/feedback/save/resume. Record railway slow drive and 12 other game clips and smartphone screenshots. Each old mode functional as mapping.
- [ ] **Offline and data protection** packs/download UI, service worker and local data, offline tests, sync optional with permissions, export/delete/privacy and review; no heavy device installs.
- [ ] **Test/quality report** all QA cases pass or specific blocked state with owner visibility, actual browser/phone evidence + commit. Measure performance and accessibility. Provide human linguistic review evidence, asset rights, unresolved list, roadmap and dates. 
- [ ] **Owner review** provide one simple walkthrough “Open → Learn → first words → Vocabulary search/save → guided market → Review → train → all games → hospital assessment”. Owner tests on own phone, confirm visual direction/typography/questions/animation; log feedback and fix with tests. Do not stop after screenshot or claim completion on inaccessible preview.

**Priority for submission:** send this master with the separately already supplied interactive design lab as evidence of design direction. The developer can build without asking the owner where to get images, dictionaries or pronunciation; this handoff prescribes acquisition paths, visual briefs, mechanics and gates. Complete approved scope, report genuine constraints immediately, and do not substitute “coming soon” pages.

---

# APPENDIX A — CANONICAL LEARNING GUIDE AND ORIGINAL LESSON BANK
This section retains original specific scripts from the 29 December curriculum handoff to prevent the developer replacing authored lessons with generic prompts. They are examples to expand, not linguistically certified or sufficient completed lessons. The teaching, assessment, media and variant requirements above take precedence. Any earlier game names in this appendix are modes within the 13-experience mapping in §5. Do not copy protected third-party exam questions. Original material below was supplied in prior Spreek handoff, review before publication.

## Module map from zero through C2

The beginner modules below precede the established 01–16 sequence. A1 runs through 08. A2 runs from 09 through 16 with earlier topics recycled in harder situations. Rows 17–40 are briefs for original lessons and held-back tasks.

| Module | Teach and practice | Game or extended task | Held-back evidence |
|---|---|---|---|
| 00A. Hear and repeat | Separate syllables, greetings, basic Dutch vowel contrasts | Audio choice, then repeat and replay | Recognize a greeting in a different voice |
| 00B. Letters and numbers | Spell your name and understand digits in short groups | Phrase Pairs and phone keypad | Write a three-part phone number from audio |
| 00C. First instructions | Learn luister, lees, schrijf, spreek, opnieuw and langzaam | Listen and act with labelled controls | Follow two new spoken instructions |
| 00D. First food and drink words | Hear, recognize and say water, melk, brood and vis | Picture match, then recall without pictures | Identify and request items in a new shop scene |
| 01. Introductions | Names and cities; ik heet, ik woon | Phrase Pairs | Introduce yourself to a classmate |
| 02. Time and dates | Confirm a time and day; om, half drie | Calendar Clash | Confirm a different day and time |
| 03. Food and cafés | Order a drink; graag, mag ik | Market Basket | Order a new drink and ask for the bill |
| 04. Directions | Give and follow short routes | Map Quest | Follow directions on a changed map |
| 05. Shops | Quantities, plural forms and prices | Find & Use | Assemble a fresh spoken order |
| 06. Routines | Time-first order and separable verbs | Story Sequence | Describe a different daily schedule |
| 07. Home and family | Possessives and er is/er zijn | Clue Grid | Describe a house using a new floor plan |
| 08. Plans | Invitations, polite refusals and alternatives | Calendar Clash | Rebook a social plan |
| 09. Travel | Platforms, delays and destinations | Platform Detective | Resolve a changed trip |
| 10. Appointments | Modal verbs and rescheduling | Service Desk | Make an appointment in a new setting |
| 11. Health and help | Symptoms, duration and requests | Service Desk | Explain a new symptom and when it began |
| 12. Housing repairs | Notices and short messages | Message Repair | Report an unseen fault with availability |
| 13. Work and study | Tell what happened using common perfect forms | Story Sequence | Retell a different past event |
| 14. Returns | Explain a defect, ask for an exchange | Claim the Square | Handle a changed condition or missing detail |
| 15. Social conversations | Give reasons with want and omdat | Sentence Builder | Respond to a fresh invitation with a reason |
| 16. Public services | Read an official-style notice and reply | Route Climb | Read, hear, say and write a corrected appointment |
| 17. B1 stories | Smooth past narration, earlier and later events | Reorder and retell a voice message | Tell an unfamiliar incident in connected Dutch |
| 18. B1 workplace | Clarify instructions and ask for missing details | Work shift role-play | Confirm priorities and request clarification |
| 19. B1 tenancy and services | Explain a complaint and suggest a solution | Service Desk multi-turn | Write a clear complaint about a new issue |
| 20. B1 news and community | Identify main idea, details and contrast | Headline match and oral summary | Explain an unseen announcement in your own words |
| 21. B1 plans and advice | Conditions, possibilities and reasons | Branching choices | Respond to a changed travel or work plan |
| 22. B1 applications | Write an inquiry and respond to an interview prompt | Message Repair and recorded response | Apply for a different role and explain availability |
| 23. B2 argument | Claim, counterclaim, concession and evidence | Claim–evidence matching and timed debate | Defend a view with a fair counterargument |
| 24. B2 reports and data | Read basic statistics, describe trends and qualifier limits | Chart interpretation | Brief a colleague on a new chart |
| 25. B2 collaboration | Negotiate responsibilities and deadlines | Branching meeting | Resolve an unfamiliar scheduling conflict |
| 26. B2 long-form listening | Track structure, speaker stance and supporting points | Segment annotation and summary | Summarize a new interview without a transcript |
| 27. B2 formal writing | Organize a proposal, recommendation or complaint | Peer editing and Message Repair | Write a structured recommendation under constraints |
| 28. B2 Dutch variation | Understand differences in phrasing and pace across reviewed Dutch varieties | Match expressions to meaning in context | Understand a fresh dialogue with unfamiliar but clear pronunciation |
| 29. C1 source synthesis | Compare claims, evidence and scope across sources | Annotated evidence board | Produce a nuanced synthesis of new sources |
| 30. C1 academic discussion | Summarize methods and question assumptions | Seminar role-play | Defend what a source supports and what remains open |
| 31. C1 professional brief | Change style for expert and public audiences | Rewrite one brief for two readers | Reframe an unfamiliar recommendation |
| 32. C1 implied meaning | Identify indirect disagreement, stance and implication | Audio annotation with reasons | Explain alternative plausible interpretations |
| 33. C1 structured mediation | Resolve misunderstanding while preserving both sides | Multi-party role-play | Summarize a disagreement and propose next steps |
| 34. C1 extended writing | Revise argument, transitions and hedges | Editorial revision | Deliver and defend a formal report |
| 35. C2 precise synthesis | Reconcile conflicting evidence and make fine distinctions | Evidence triage and oral defense | Synthesize two new written sources and one recording |
| 36. C2 pragmatic control | Handle irony, ambiguity and diplomatic language | Conversation with changing audience | Explain and rephrase an indirect exchange |
| 37. C2 complex narrative | Track perspective, structure and stylistic choices | Comparative reading and rewrite | Explain how viewpoint changes an unfamiliar passage |
| 38. C2 expert-to-public | Preserve qualifications when explaining specialist material | Live Q&A and public briefing | Explain a new expert source to a lay audience |
| 39. C2 extended argument | Address challenges and qualify conclusions in real time | Moderated debate and response | Revise a position after contradictory evidence |
| 40. C2 portfolio | Combine advanced receptive, productive and interaction tasks | Written synthesis, recorded discussion and revision | Blind review against CEFR descriptors on fresh material |

## Starter scripts · Pre-A1

- **00A.** Script “Hallo. Goedemorgen.” Meaning “Hello. Good morning.” Let learners select the morning scene, then repeat *goedemorgen*. Delayed task uses a different voice saying *goedemorgen* mixed with *goedenavond*.
- **00B.** Script “Twee, vier, zes.” Meaning “Two, four, six.” Choose the digit order. Replay and type **246** without choices. Delayed prompt “Drie, vijf, acht” expects **358**.
- **00C.** Script “Luister. Zeg hallo.” Meaning “Listen. Say hello.” Demonstrate the actions, then give the spoken cue with no translation. The fresh prompt “Luister. Zeg bedankt” expects the learner to say *bedankt*.

### 00D · First food and drink words

**Goal.** Recognize four familiar things by sound and recall their Dutch names. Begin with this activity after the first short welcome.

| Picture | Say in Dutch | Meaning |
|---|---|---|
| Glass of water | water · *het water* | water |
| Glass of milk | melk · *de melk* | milk |
| Loaf of bread | brood · *het brood* | bread |
| Fish | vis · *de vis* | fish |

**Lesson A · listen and point.** Show one picture with its Dutch label and play the word. After all four, hide labels and mix the picture positions. Play *melk*, *vis*, *water* and *brood* one at a time. Score the selected picture as recognition. After a miss, replay the word and show the correct picture before retrying.

**Lesson B · recall and ask.** Show the loaf with no label and ask learners to say or type the Dutch word. Accept *brood* or *het brood*. Repeat with the other three items. Teach the whole request *Mag ik wat water, alstublieft?* (“Could I have some water, please?”). Practise with *melk* and *brood*. Use Find & Use to find VIS, then hide the grid and ask for the word from its meaning. Record that answer separately from the puzzle.

**Delayed check.** Use new pictures and a different item order. Play *Mag ik wat melk en brood, alstublieft?* and ask the learner to choose both items. Then show a fish counter and ask for “fish” without a Dutch label. Expected answer is *vis* or *de vis*.

### How the learner reaches the hospital call

| Step | What carries forward |
|---|---|
| 00D → 03 | Hear and retrieve everyday words, then use *Mag ik …?* to ask for something politely. |
| 01 → 02 | Give a name and understand days and times. Confirm that *half drie* means 2:30. |
| 05 → 08 | Catch details in a short exchange and learn to decline one option and propose another. |
| 10 → 11 | Say *Ik wil graag een afspraak maken*, report a symptom with *Ik heb …*, and say how long it has lasted with *sinds*. |
| 11B | Put the pieces together in a hospital call. Explain why you are calling, respond to the first offer, and repeat the booked day and time. |

## Original lessons · Modules 01–16

## 01 · Introduce yourself

**Goal.** Give your name and city and ask for the other person’s name.

**Script.** A: Hallo, ik heet Ada. Hoe heet jij? B: Ik heet Noor. Waar woon je? A: Ik woon in Lagos.
**Meaning.** Hello, my name is Ada. What’s your name? My name is Noor. Where do you live? I live in Lagos.
**Teach.** *Ik heet …* gives your name. *Ik woon in …* gives your city. Hear *Hoe heet jij?* and *Waar woon je?* as whole questions.
**Check comprehension.** Where does Ada live? **Lagos.**
**Recall and game.** In Phrase Pairs, match *Waar woon je?* to its meaning. Hide the cards. Ask the learner to type “I live in Lagos.” **Ik woon in Lagos.** Cue: start with *Ik woon*.
**Delayed task.** At a class, introduce yourself as Sam and say you live in Leiden. Then ask the listener’s name. Model: *Ik heet Sam. Ik woon in Leiden. Hoe heet jij?*

## 02 · Numbers, dates and time

**Goal.** Confirm a day and time for a short appointment.

**Script.** A: Hoe laat begint de les op dinsdag? B: Om half drie. A: Dus dinsdag om half drie? B: Ja, precies.
**Meaning.** What time does the class start on Tuesday? At 2:30. So Tuesday at 2:30? Yes, exactly.
**Teach.** *Half drie* is halfway toward three, or 2:30. Use *om* for clock times. *Dinsdag* is Tuesday and *donderdag* is Thursday.
**Check comprehension.** Tuesday at 2:30 or 3:30? **2:30.**
**Recall and game.** Calendar Clash displays Tuesday 14:30 and Tuesday 15:30. Choose the right slot, then say it in Dutch. **Dinsdag om half drie.** Cue: say the next hour after *half*.
**Delayed task.** Record “De afspraak is donderdag om half elf.” Ask the learner to select the calendar entry. **Thursday at 10:30.**

## 03 · Food and cafés

**Goal.** Order a drink and ask for the bill.

**Script.** A: Wat wilt u drinken? B: Ik wil graag een thee, alstublieft. A: Natuurlijk. B: Mag ik ook de rekening?
**Meaning.** What would you like to drink? I’d like a tea, please. Of course. Could I also have the bill?
**Teach.** *Ik wil graag …* makes a request. *Mag ik …?* is another way to ask. *De rekening* is the bill.
**Check comprehension.** What did the customer order? **Tea.**
**Recall and game.** Market Basket shows tea, coffee and water. Remove the choices and ask “Could I have the bill?” **Mag ik de rekening?** Accept *Mag ik de rekening, alstublieft?* Cue: *Mag ik*.
**Delayed task.** At a different café, ask for water and then the bill. Model: *Mag ik een glas water, alstublieft? Mag ik ook de rekening?*

## 04 · Directions

**Goal.** Follow and give two simple directions.

**Script.** A: Waar is de apotheek? B: Ga rechtdoor. Sla bij de bakker linksaf. De apotheek is naast de supermarkt.
**Meaning.** Where is the pharmacy? Go straight. Turn left at the bakery. The pharmacy is next to the supermarket.
**Teach.** *Rechtdoor* = straight ahead. *Linksaf* = turn left. *Rechtsaf* = turn right. *Naast* = next to.
**Check comprehension.** Where do you turn and which way? **Left at the bakery.**
**Recall and game.** In Map Quest, move straight to the bakery and turn left. Hide the controls and ask for the Dutch instruction “Go straight.” **Ga rechtdoor.**
**Delayed task.** Give directions to the station: go straight, then turn right at the supermarket. Model: *Ga rechtdoor. Sla bij de supermarkt rechtsaf.*

## 05 · Shops and quantities

**Goal.** Order the right quantity and ask the total.

**Script.** A: Twee broodjes en één appel, alstublieft. Hoeveel kost dat samen? B: Dat is vier euro vijftig.
**Meaning.** Two bread rolls and one apple, please. How much is that altogether? That’s €4.50.
**Teach.** *Een broodje* is one roll. *Twee broodjes* is two rolls. *Hoeveel kost dat?* asks how much it costs.
**Check comprehension.** Which quantities and what total? **Two rolls, one apple, €4.50.**
**Recall and game.** Find *BROODJES* from a meaning clue in Find & Use. Hide the grid and fill “Twee ___, alstublieft.” **broodjes**. Then ask the learner to say the complete request.
**Delayed task.** Record “Drie appels en één broodje, graag.” Ask for the basket. **Three apples and one roll.**

## 06 · Daily routines

**Goal.** Understand the order of activities and describe a routine.

**Script.** Ik sta om zeven uur op. Daarna ontbijt ik. Om acht uur fiets ik naar mijn werk.
**Meaning.** I get up at seven. Then I have breakfast. At eight I cycle to work.
**Teach.** In *Om acht uur fiets ik*, the time phrase comes first, then the finite verb *fiets*, then *ik*. *Daarna* means after that.
**Check comprehension.** What happens immediately after getting up? **Breakfast.**
**Recall and game.** Put the activities in order in Story Sequence. Then complete “Om acht uur ___ ik naar mijn werk.” **fiets**. Cue: the verb for cycling.
**Delayed task.** Say “At nine I walk to school.” Model: *Om negen uur loop ik naar school.*

## 07 · Home and family

**Goal.** Understand a basic description of a home and describe a place.

**Script.** Mijn zus woont in een klein huis. Er is een tuin. Boven zijn er twee slaapkamers.
**Meaning.** My sister lives in a small house. There’s a garden. Upstairs there are two bedrooms.
**Teach.** Use *er is* with one thing and *er zijn* with plural things. *Mijn zus* is my sister and *boven* means upstairs.
**Check comprehension.** How many bedrooms are upstairs? **Two.**
**Recall and game.** In Clue Grid, cue “A place outside the house for plants” with four spaces. **TUIN.** Then ask “There is a garden.” **Er is een tuin.**
**Delayed task.** Describe a different flat with one kitchen and two bedrooms. Model: *Er is een keuken. Er zijn twee slaapkamers.*

## 08 · Plans and invitations

**Goal.** Respond to an invitation and propose another time.

**Script.** A: Wil je zaterdag samen naar de markt? B: Zaterdag kan ik niet. Kan het zondag? A: Ja, zondag om elf uur.
**Meaning.** Do you want to go to the market together Saturday? I can’t Saturday. Can we do Sunday? Yes, Sunday at eleven.
**Teach.** *Kan het zondag?* proposes Sunday. *Samen* means together.
**Check comprehension.** Which day and time did they agree on? **Sunday at 11.**
**Recall and game.** In Calendar Clash, decline Saturday and propose Sunday. **Zaterdag kan ik niet. Kan het zondag?** Cue: use *kan ik niet* after the day.
**Delayed task.** A friend asks to meet Wednesday. You can meet Thursday. Model: *Woensdag kan ik niet. Kan het donderdag?*

## 09 · Train and bus travel

**Goal.** Act on a platform change and ask where to board.

**Script.** De trein naar Utrecht vertrekt vandaag niet van spoor drie, maar van spoor vijf. De vertrektijd blijft tien uur twintig.
**Meaning.** The train to Utrecht leaves from track five today instead of track three. The departure time remains 10:20.
**Teach.** *Naar* introduces the destination; *van spoor* introduces the track. *Niet … maar …* contrasts the old information and the update.
**Check comprehension.** Which track should you go to? **Track five.**
**Recall and game.** In Platform Detective, the learner chooses the track from the announcement, then asks “Which track does the train to Utrecht leave from?” Model: *Van welk spoor vertrekt de trein naar Utrecht?*
**Delayed task.** Record “De trein naar Leiden vertrekt om negen uur tien van spoor twee.” Ask for the correct timetable entry. **Leiden, 09:10, track two.**

## 10 · Appointments

**Goal.** Book or move a routine appointment.

**Script.** A: Ik wil graag een afspraak maken. B: Kunt u dinsdag om half drie? A: Dinsdag kan ik niet. Kan het woensdag? B: Ja, woensdag om tien uur.
**Meaning.** I’d like to make an appointment. Can you make Tuesday at 2:30? I can’t Tuesday. Would Wednesday work? Yes, Wednesday at ten.
**Teach.** In *Ik wil graag een afspraak maken*, *wil* is the finite verb and *maken* is the infinitive at the end. *Kunt u …?* is a polite question form.
**Check comprehension.** What is the agreed slot? **Wednesday at 10:00.**
**Recall and game.** Service Desk asks the learner to decline Tuesday and ask for Wednesday. Model: *Dinsdag kan ik niet. Kan het woensdag?* Cue: ask *Kan het …?*
**Delayed task.** Ask a salon for Friday at eleven. Model: *Kan ik vrijdag om elf uur langskomen?*

## 11 · Health and help

**Goal.** Tell a receptionist what hurts and for how long.

**Script.** A: Waar heeft u last van? B: Ik heb sinds maandag keelpijn. Kan ik vandaag langskomen?
**Meaning.** What’s bothering you? I’ve had a sore throat since Monday. Can I come in today?
**Teach.** *Ik heb …* introduces a symptom. *Sinds* gives the starting point. *Keelpijn* means sore throat and *buikpijn* means stomachache.
**Check comprehension.** What is the symptom and when did it start? **Sore throat since Monday.**
**Recall and game.** Service Desk asks for a short symptom and its start day. Complete *Ik heb ___ maandag keelpijn.* **sinds**.
**Delayed task.** Tell a receptionist that you’ve had a stomachache since yesterday. Model: *Ik heb sinds gisteren buikpijn.*

### 11B · Call the hospital and book an appointment

**Scenario.** You have been referred to a hospital outpatient clinic for an existing problem. This role-play practices Dutch for a routine booking.

**Original dialogue.**

| Speaker | Dutch | Meaning |
|---|---|---|
| Receptionist | Goedemorgen, met de polikliniek. Waarmee kan ik u helpen? | Good morning, outpatient clinic. How can I help you? |
| Learner | Goedemorgen. Ik bel om een afspraak te maken. Ik heb sinds maandag buikpijn. Mijn huisarts heeft me doorverwezen. | Good morning. I’m calling to make an appointment. I’ve had stomach pain since Monday. My GP referred me. |
| Receptionist | Kunt u dinsdag om half drie? | Can you come on Tuesday at 2:30? |
| Learner | Dinsdag kan ik niet. Kan het woensdag? | I can’t on Tuesday. Is Wednesday possible? |
| Receptionist | Ja, woensdag om tien uur. Wat is uw naam? | Yes, Wednesday at ten. What is your name? |
| Learner | Ik heet Sam de Jong. Dus woensdag om tien uur? | My name is Sam de Jong. So Wednesday at ten? |
| Receptionist | Ja, dat klopt. Tot woensdag. | Yes, that’s right. See you Wednesday. |

**Scaffold.** First listen and identify why Sam calls and which slot is booked. Then give the learner separate cues for appointment, symptom and start time, unavailable day, and confirmation. A missing detail triggers a natural follow-up such as *Sinds wanneer heeft u daar last van?* The learner answers and continues. Remove the model dialogue for the next run.

**Service Desk round.** Use a scenario card and play the receptionist’s turns one at a time. Accept equivalent Dutch such as *Ik wil graag een afspraak maken* for the opening. Give one point each for a booking request, correct symptom and duration, an available alternative day, and correctly confirming the final day and time. Record hints separately. Use fictional names and symptoms.

**Delayed task.** The learner has a referral for knee pain that started yesterday, cannot come on Thursday, and is offered Friday at 11:30. Expected details include *Ik heb sinds gisteren pijn aan mijn knie* and *Dus vrijdag om half twaalf?* Use a new receptionist voice or recording. Give the learner a chance to clarify what they heard before final confirmation.

## 12 · Housing repairs

**Goal.** Write a short message reporting a fault and saying when you are available.

**Script.** Beste meneer Vos, de verwarming werkt niet. Morgen ben ik na drie uur thuis. Kunt u dan langskomen? Groet, Lina.
**Meaning.** Dear Mr Vos, the heating isn’t working. Tomorrow I’ll be home after three. Could you come by then? Regards, Lina.
**Teach.** *… werkt niet* reports a malfunction. *Na drie uur* means after three. Use *morgen ben ik* for time-first order.
**Check comprehension.** What is broken and when can someone come? **The heating, tomorrow after three.**
**Recall and game.** In Message Repair, fix *Morgen ik ben thuis.* **Morgen ben ik thuis.** Cue: the finite verb goes after the time phrase.
**Delayed task.** Report that the lamp doesn’t work and say you’ll be home on Friday after one. Model: *De lamp werkt niet. Vrijdag ben ik na één uur thuis.*

## 13 · Work and study

**Goal.** Understand and report completed actions.

**Script.** Gisteren heb ik eerst de les gevolgd. Daarna heb ik met een klasgenoot geoefend.
**Meaning.** Yesterday I attended class first. After that I practised with a classmate.
**Teach.** Here *heb* supports the completed action, and *gevolgd* or *geoefend* comes later in the clause. Teach these as examples before introducing other verbs.
**Check comprehension.** Did they attend class before or after practising? **Before.**
**Recall and game.** Story Sequence shows the two events. Then complete *Daarna heb ik met een klasgenoot ___.* **geoefend**.
**Delayed task.** Say that yesterday you worked first and then cooked. Model: *Gisteren heb ik eerst gewerkt. Daarna heb ik gekookt.*

## 14 · Returns and services

**Goal.** Explain a problem and request an exchange.

**Script.** A: Deze jas is te klein. Kan ik hem ruilen? B: Ja, heeft u de bon? A: Ja, alstublieft.
**Meaning.** This jacket is too small. Can I exchange it? Yes, do you have the receipt? Yes, here you go.
**Teach.** *Te klein* means too small. *Ruilen* is to exchange. *De bon* is the receipt.
**Check comprehension.** What does the clerk ask for? **The receipt.**
**Recall and game.** In Claim the Square, answer “Can I exchange it?” **Kan ik hem ruilen?** for *de jas*. Also accept *Kan ik deze jas ruilen?*
**Delayed task.** Say your shoes are too big and ask to exchange them. Model: *Deze schoenen zijn te groot. Kan ik ze ruilen?*

## 15 · Social conversations

**Goal.** Decline a plan and give a short reason.

**Script.** A: Ga je vrijdag mee naar de film? B: Ik kan niet mee, want ik moet werken. Wil je zaterdag gaan?
**Meaning.** Are you coming along to the cinema on Friday? I can’t come because I have to work. Do you want to go on Saturday?
**Teach.** *Want* means because and keeps main-clause order. Compare *want ik moet werken* with *omdat ik moet werken* here. Use a clearer contrast with *want ik ben moe* versus *omdat ik moe ben*.
**Check comprehension.** Why can’t they go on Friday? **They have to work.**
**Recall and game.** In Sentence Builder, assemble *Ik ga naar huis, want ik ben moe.* Then hide the chips and ask for the sentence again.
**Delayed task.** Decline an invitation because you’re sick. Propose Sunday. Model: *Ik kan niet mee, want ik ben ziek. Kan het zondag?*

## 16 · Public services

**Goal.** Understand a notice and confirm what to bring.

**Script.** Uw afspraak bij de gemeente is op maandag 12 april om 10.15 uur. Neem uw paspoort en deze brief mee.
**Meaning.** Your appointment at the municipality is on Monday 12 April at 10:15. Bring your passport and this letter.
**Teach.** *Neem … mee* is an instruction to bring something. *Uw* is the polite form of “your.”
**Check comprehension.** What must you bring? **Your passport and the letter.**
**Recall and game.** In Route Climb, answer with both items. Then write a confirmation: *Ik kom maandag om kwart over tien. Ik neem mijn paspoort en de brief mee.*
**Delayed four-skill task.** Read a new notice for a library appointment on Tuesday at eleven. It asks for ID and a confirmation email. Play a short recording moving the appointment to twelve. Ask the learner to say the revised time and write a confirmation naming the required items. Model: *Ik kom dinsdag om twaalf uur. Ik neem mijn identiteitsbewijs en de bevestigingsmail mee.*

## Original advanced lesson models

### B1 · Module 19 · Ask for a repair

**Input.** “Sinds vorige week sluit het raam in de slaapkamer niet goed. Ik heb het al gemeld, maar ik heb nog geen reactie gekregen. Kan er deze week iemand langskomen? Ik ben woensdag en vrijdag na vier uur thuis.”

**Task.** Identify the fault, when it began and both availability windows. Then write a reply offering Thursday. Model: “Bedankt voor uw bericht. Donderdag na vier uur kan er iemand langskomen. Past dat voor u?”

**Delayed.** A tenant reports a door that will not lock and can only meet before noon. Arrange a slot in writing and explain why the proposed time works.

### B2 · Module 24 · Make a careful recommendation

**Original practice data.** A fictional library moved its closing time from 18.00 to 20.00 on Tuesdays. Visits rose from 80 to 104 in the next four weeks. A staff survey of 12 people found that five wanted the schedule to continue and four wanted a rotating shift. The remaining three had no preference.

**Task.** Explain the 30 percent increase, distinguish the visit count from the staff survey, and propose a further trial. Model: “Het aantal bezoeken steeg met dertig procent. Toch weten we nog niet of de ruimere openingstijden die stijging hebben veroorzaakt. Ik stel voor de proef voort te zetten en met wisselende diensten te werken.”

**Delayed.** Use a fresh set of transport figures. Write a recommendation with one explicit limitation and a relevant next measurement.

### C1 · Module 32 · Interpret an indirect reply

**Input.** “Ik zie wat je met het voorstel wilt bereiken. Of invoering volgende maand haalbaar is, zou ik eerst aan het team vragen.”

**Task.** Explain what the speaker accepts and what the speaker questions. Write a response that checks the intended concern. Model: “Als ik u goed begrijp, steunt u het doel, maar wilt u eerst weten of het team de planning haalbaar vindt. Klopt dat?”

**Delayed.** Hear a new indirect reply about costs. Give two plausible interpretations and a clarifying question.

### C2 · Module 35 · Reconcile conflicting evidence

**Original fictional source A.** “Sinds het begin van de proef is de wachttijd bij de balie gedaald. Volgens het bestuur laat dit zien dat het digitale loket de dienstverlening verbetert.”

**Original fictional source B.** “De daling betreft alleen bezoekers die zelfstandig een afspraak kunnen maken. Wie hulp nodig heeft, wordt doorverwezen en is buiten de meting gebleven.”

**Original audio script C.** “De resultaten zijn hoopgevend, maar bij de volgende meting moeten we ook de mensen meenemen die onderweg afhaken.”

**Task.** Write a synthesis that explains the result and its limits, then defend it in an oral discussion. Model opening: “Voor zelfstandig boekende bezoekers lijkt de wachttijd tijdens de proef te zijn gedaald. Omdat doorverwezen bezoekers buiten de meting vielen, rechtvaardigt dat resultaat geen uitspraak over de dienstverlening als geheel.”

**Delayed.** Use an independently authored evidence set with a different policy issue. Score source fidelity, precision, acknowledgment of uncertainty and the learner’s response when challenged.


---

# APPENDIX B — SOURCE ACQUISITION, EXAM REFERENCES, ASSET LICENSING AND EDITORIAL OPERATIONS
The following is the source register from the earlier engineering handoff, updated by research in this revision. Acquisition remains a developer task; this document does not claim datasets/models/audio have been downloaded or licensed for specific redistribution. Exact licences and release hashes must be reviewed and recorded before use. Free-to-study is not free-to-republish. Citation/links are in text so the developer can follow directly.

## B.1 Official learning guides and exam preparation
| ID | Link and use | Acquisition/use instruction |
|---|---|---|
| REF-01 | [Council of Europe CEFR Companion Volume](https://rm.coe.int/cefr-companion-volume-with-new-descriptors-2020/16809ea0d4) / [official publication page](https://www.coe.int/en/web/education/newsroom/-/asset_publisher/fkf5o6A9gZZK/content/id/63912058) | Download official PDF privately for curriculum mapping. Use reception, production, spoken/written interaction, mediation and phonological control descriptors; paraphrase outcomes and author tasks. It is not a Dutch syllabus or a word count. |
| REF-02 | [Naar Nederland English self-study package](https://english.naarnederland.nl/self-study-package/english/self-study-package-english); [exam guide](https://english.naarnederland.nl/learning-for-the-exam) | Follow download controls for workbook/photo book/audio/film/manual for editorial reference, learner links. A1 abroad exam language reading/speaking plus Dutch society. No copy/rehost without rights. Create original comparable tasks. |
| REF-03 | [DUO integration practice](https://inburgeren.nl/en/taking-the-integration-exam/practicing.jsp) | Provider link, reverify current availability and applicable requirements (research tool could not open this URL). Use official practice for preparation as appropriate, original A2 reading/listening/speaking/writing tasks; never assert personal eligibility or legal requirement. |
| REF-04 | [Staatsexamen NT2 description](https://www.staatsexamensnt2.nl/over-het-staatsexamen-nt2/wat-is-het-staatsexamen-nt2); [format](https://www.staatsexamensnt2.nl/voorbereiden/hoe-ziet-het-examen-eruit); [practice](https://www.staatsexamensnt2.nl/voorbereiden/examens-oefenen) | Programma I B1, II B2, writing/speaking/reading/listening. Verify current section specs, study official practice via controls; original mock forms and marking guides with qualified reviewer. |
| REF-05 | [CNaVT provider](https://cnavt.taalunie.org/); [KU Leuven examples](https://www.arts.kuleuven.be/cto/materialen/volwassenen/behoeftegerichte-evaluatie/cnavt) | Follow candidate exam/profile and preparation pages and public examples for A2–C1 where relevant. Teacher bank access separate; no bypass, do not scrape proprietary items. |
| REF-06 | [Taalklas.nl Plus](https://overoefenen.nl/programmas/taalklas-nl-plus/); [NT2 TaalMenu A2 listening](https://nt2taalmenu.nl/luisteren-a2-nieuws-0/) | Study links and editorial references where available, not uncontrolled import. |
| REF-07 | [Dutch Grammar word order](https://dutchgrammar.com/en/?n=WordOrder.00%5E); [Taalunie official spelling](https://www.woordenlijst.org/) | Reference for rule verification; author original English/Dutch explanations and examples. Taalunie site rights reserved, link instead of scraping. |
| REF-08 | [Duolingo Dutch](https://en.duolingo.com/course/nl-NL/en/Learn-Dutch); [short learning path rationale](https://blog.duolingo.com/new-duolingo-home-screen-design/) | Benchmark clarity, feedback, structured practice; original distinct design and content. No exact clone or proprietary assets. |

## B.2 Open data / full dictionary source register
| ID | Exact source | What to download, store and use |
|---|---|---|
| DATA-01 | [OpenTaal word list](https://github.com/OpenTaal/opentaal-wordlist), [wordlist.txt](https://raw.githubusercontent.com/OpenTaal/opentaal-wordlist/master/wordlist.txt), [licence](https://github.com/OpenTaal/opentaal-wordlist/blob/master/LICENSE.txt) | Pin revision and hash, retain notices, choose BSD-3-Clause or CC BY 3.0 as applicable. Use for spell/puzzle forms; not meaning or CEFR labels. |
| DATA-02 | [Tatoeba export index](https://tatoeba.org/en/downloads), [CC0 archive](https://downloads.tatoeba.org/exports/sentences_CC0.tar.bz2) (verify index link) | Download on developer machine, unpack safely, filter language nld, preserve IDs/date, review naturalness and suitability. Original translations or separately licensed translations. Audio separately licensed; no assumption. |
| DATA-03 | [CBS StatLine open data guide](https://www.cbs.nl/en-gb/our-services/open-data/statline-as-open-data/quick-start-guide), [example table 83765NED](https://opendata.cbs.nl/ODataApi/OData/83765NED) | Validate table and terms; request documented slice and metadata, store units/date/table ID and source. Create original advanced charts, summaries and evidence tasks. |
| DATA-04 | [Rijksoverheid open data terms](https://www.rijksoverheid.nl/service/open-data/gebruiksvoorwaarden-open-data) | Only individually identified datasets with permitted terms; preserve citation, not generic site scrape. |
| DATA-05 | [Common Voice dataset portal](https://mozilladatacollective.com/) and earlier [Dutch Netherlands 26.0 listing](https://mozilladatacollective.com/datasets/cmruvj2p300adnx073x7weuyo) | Optional speech evaluation on developer workstation with consent/licence and official access controls; verify dataset release, use small approved subset, never identify speakers. Not a complete pronunciation dictionary. |
| DICT-01 | [Kaikki English Wiktionary Dutch](https://kaikki.org/dictionary/Dutch/index.html), [Dutch edition Nederlands](https://kaikki.org/nlwiktionary/Nederlands/index.html) | Download advertised machine-readable dataset version, parse, normalize, index and provenance as §3.3. Preserve exact underlying attribution and licences; no claim every word is pedagogically reviewed. |
| DICT-02 | [Wikimedia dumps](https://dumps.wikimedia.org/nlwiktionary/), [Wiktextract](https://github.com/tatuylonen/wiktextract), [Wikimedia terms](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use) | Alternative self-extraction; inspect release license, source attribution/revision, derivative obligations, media exceptions. Keep dictionary dataset separate from proprietary app if appropriate. |
| TTS-01 | [Piper runtime](https://github.com/OHF-Voice/piper1-gpl), [Dutch Ronnie model files](https://huggingface.co/rhasspy/piper-voices/tree/main/nl/nl_NL/ronnie/medium), [weights](https://huggingface.co/rhasspy/piper-voices/resolve/main/nl/nl_NL/ronnie/medium/nl_NL-ronnie-medium.onnx), [config](https://huggingface.co/rhasspy/piper-voices/resolve/main/nl/nl_NL/ronnie/medium/nl_NL-ronnie-medium.onnx.json), [model card](https://huggingface.co/rhasspy/piper-voices/blob/main/nl/nl_NL/ronnie/medium/MODEL_CARD) | Pin model/runtime, check exact licences/output usage; generate compact clips privately. No client installation, no voice name/debug label. Human language reviewer approves exact clip. |
| STT-01 | [whisper.cpp](https://github.com/ggml-org/whisper.cpp), [multilingual models](https://huggingface.co/ggerganov/whisper.cpp), [base-q8_0](https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base-q8_0.bin), [small-q5_1](https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small-q5_1.bin) | Evaluate consented speech on backend; model/runtime licences, hashes and current docs checked. Dutch multilingual transcription, not pronunciation certification. No device weights. |
| ART-01 | [Kenney](https://kenney.nl/assets), [OpenGameArt](https://opengameart.org/), [Commons](https://commons.wikimedia.org/), [Lucide](https://lucide.dev/), [unDraw](https://undraw.co/illustrations) | Use original asset tickets first; generic complements only checked licence per file with exact URL/author/attribution. No scraping copied game assets. |
| FONT-01 | [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans), [Inter](https://fonts.google.com/specimen/Inter), [Google Fonts repository](https://github.com/google/fonts) | Download official variable font source files, confirm font licence and retain notices, build/self-host WOFF2 subsets incl Dutch characters; no third-party request. |
| VIDEO-01 | [FFmpeg](https://ffmpeg.org/download.html), [WebVTT docs](https://developer.mozilla.org/en-US/docs/Web/API/WebVTT_API), optional [Wan2.1 1.3B](https://huggingface.co/Wan-AI/Wan2.1-T2V-1.3B) | Use code motion in core scenes, export short micro-lessons and captioned videos when useful on developer machine. Check actual codec/build/model license; decorative establishing shots only, important instructional labels/numbers in DOM not generated. Video not required for every concept or downloaded automatically on phone. |

**Acquisition acceptance:** each dataset/asset has `sourceId, file, author, exactURL, retrievedAt, revision, hash, rights, attribution, derivativeRights, allowedUse, approver`. Source/download links may change: verify provider controls and version before download. If link fails, leave last verified version and record failure, no unrelated source substitute. Use open material only as permitted and editorial references to protected material. Preserve raw source privately and reviewed subset openly as permitted. Never mark a download complete because a text URL exists.

## B.3 Learning rationale and engineering references
- Spaced practice in second-language learning: [Kim & Webb](https://doi.org/10.1111/lang.12479). Use distributed retrieval and evaluate retention, not arbitrary streak.
- Transfer after retrieval practice: [Pan & Rickard](https://pubmed.ncbi.nlm.nih.gov/29733621/). New contextual held-back practice; test actual transfer.
- Gamification research: [Sailer & Homner](https://doi.org/10.1007/s10648-019-09498-w). Game design supports learning, not proof of learning from points.
- [MDN Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API), [client-side data storage](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Client-side_APIs/Client-side_storage), [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API), [quota and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria), [MediaRecorder](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder), [getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia), [prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion), [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
- [Nigeria Data Protection Act 2023](https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf), [NDPC GAID](https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf). Specialist review responsible implementation.

## B.4 ChatGPT plugin and optional tutor — same content, no fragmentation
If later implemented, Spreek plugin in ChatGPT uses approved lesson lookup, game launch/link, attempt recording and due review as separate authorised actions. On website actual boards, chat can offer accessible short versions and one task at a time. “Teach me making an appointment” maps to Module 10 or 11B, retrieve reviewed scripts and appropriate level; “Give me word search” maps to Memory/Find & Use, recognise then independently recall; “What should I review?” accesses authorised due queue else state unavailable and practise without claimed history. Keep approved versions, grade semantics, consent, protected assessment bank separate. AI tutor may answer questions using retrieval and author supplementary drafts, no automatic publication or high-level certification. Never require paid AI for core learning. This is planned after core; not implemented in prototype.

---

**END OF MASTER HANDOFF.**
This document is the single implementation reference, including prior curriculum examples and current approved visual/functional requirements. Where it specifies numbers, timing, budgets or priorities, these are explicitly chosen starting defaults for implementation and pilot feedback. The actual developer must verify current repo, source licensing, Dutch linguistic accuracy, phone/offline performance and deployment; no assertion of production completeness is made.
