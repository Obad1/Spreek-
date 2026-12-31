# Spreek release instructions

## Ship and review in this order

1. Verify the existing route, local save, final checkpoint, and offline Assessment. Review the draft PR before merging.
2. Release only the first-food journey. A guest opens Learn, studies the four 00D words, practises one request, finishes the written checkpoint, solves four picture clues, and sees a scheduled next-day retrieval.
3. Run a pilot with 5–10 consenting adult beginners. Invite them back the next day for changed prompts and after a week. Run a 14-day schedule with a fresh day-15 check against the same objectives.
4. Expand in small batches after NT2 content review. The 24-module zero-to-B1 path is the active course plan. The legacy 44-module map remains the long-term content inventory. Map by objective and preserve existing identifiers, saved words, game IDs and attempts.
5. Add A2 and B1 mock exams after an NT2 reviewer checks all four skills and the marking rubrics. Keep KNM as a separate optional content track. Maintain the advanced B2–C2 content inventory without advertising those levels as available.

## Lesson and pronunciation instructions

A session target is 8 minutes review, 8 minutes new material and 4 minutes speaking or listening. Cap new material at eight core terms or phrases and one sentence pattern. Stop adding new material during a full review backlog. Allow learners to resume after missed days with the highest-value due items. Extra vocabulary stays in search and on-demand practice. Only taught core abilities enter required review. After three consecutive misses, show a new example and ask for a simpler supported response. Keep support in the evidence record. Space independent reviews at 1, 3, 7, 14, 30 and 60 days. An early correct answer leaves the due date in place.

The first lesson uses four independent media units. Use text and captions for each. Keep example audio offline-capable after approval. Record a take after teaching. Provide a model and learner take for self-comparison. Weekly partner or tutor practice belongs alongside the course. Clear written work unlocks lessons while speaking remains pending. Human reviewers can later assess one specific sound, intelligibility, or task completion. Model transcripts report what was heard. Accent scores stay off.

| First pilot clip | One idea | Text and Dutch recording script |
| --- | --- | --- |
| 00D-word-melk | Recognise milk | Show milk beside another drink. Say **Melk.** Pause. Repeat **Melk.** |
| 00D-article-melk | Use the article | Show the same item. Say **De melk.** Add a short label explaining the article goes with the noun. |
| 00D-plural-brood | Change one countable noun to plural | Show one and two loaves. Say **Eén brood. Twee broden.** Milk in this lesson is a mass noun. Count bottles with **twee flessen melk** in a later quantity lesson. |
| 00D-request-melk | Make one request | At a café, say **Mag ik wat melk, alstublieft?** Leave a pause for the learner. |
| 00D-check | Transfer to a new item | At a different counter, ask for water or bread without a model. Review prompts change context so the learner has to recall the word. |

The pronunciation sequence moves through syllables, short and long vowels, front rounded vowels, diphthongs, consonants and final sounds, consonant groups, stress, and phrase rhythm. The course preview has example sets. Provide two contrasting examples, one mouth diagram, one listen-and-identify check, and one self-recording prompt per sound. Show accepted Dutch and Flemish pronunciation variation where the teacher judges it useful.

## Media production instructions

Use one original or explicitly consented presenter. Record natural Dutch reference speech first. Generate media once on a production machine and publish approved clips as ordinary cached video and audio. Keep learner recordings out of this workflow. Use the same target words, reference sound, framing and caption timing across candidate tools. Check visible mouth closures, vowel shape, teeth, drift and hand/body artifacts. The NT2 reviewer approves each clip. Use reviewed audio and mouth diagrams when a video fails.

| Candidate | Inputs and intended use | Evidence and release gate |
| --- | --- | --- |
| MuseTalk | Re-draws the mouth region in existing footage driven by audio. First benchmark for a consistent recorded presenter. | The official model card says model use can be commercial. It also directs users to contact the HDTF owner about commercialization issues and separate dependencies have their own terms. Check the exact checkpoint, rights and presenter consent. [Model card](https://huggingface.co/TMElyralab/MuseTalk) |
| LatentSync 1.6 | Re-sync an existing talking-head clip. Its higher-resolution training targets blur in lips and teeth relative to 1.5. | ByteDance documents 18 GB minimum VRAM for 1.6 inference. Compare with MuseTalk on the same scripts before choosing. [Upstream guide](https://github.com/bytedance/LatentSync#inference) · [Model card](https://huggingface.co/ByteDance/LatentSync-1.6) |
| Wan2.2-S2V-14B | Animate a still presenter with Dutch audio, including generated facial and body motion. Reserve for scenes where gestures help. | The upstream single-GPU example cites at least 80 GB VRAM for that configuration. Render one batch on a rented GPU after budget approval. [Model card](https://huggingface.co/Wan-AI/Wan2.2-S2V-14B) |

For each approved asset record asset ID, Dutch script, transcript, caption file, MIME type, content hash, clip duration, model and checkpoint, origin and performer rights, review date, reviewer and fallback. Record consent for the source presenter and source voice separately. Never use downloaded demo footage in the product.

## Voice, guest access and cost controls

Local recording, replay, deletion and written progress are available to guests. If external transcription is approved, put sign-in at the point of transcription. Show the processor, data location, purpose, retention and deletion flow before each first upload in a new policy version. Optional initial limits to test are recordings up to 20 seconds, at most 5 transcription requests per account per day, one active request per account and an owner-set monthly spend ceiling. Generate the cost limit from observed clips per learner multiplied by measured cost per clip. Keep the teacher-review pilot adult-only. Require a separate age policy and consent review before admitting minors to any upload or human review. Raw takes should be held only for the review/transcription operation, with a proposed maximum of 24 hours for provider processing and 7 days for separately consented teacher review. Permit immediate user deletion and verify propagation to the provider. These are proposed operating limits, pending approval and provider validation. External transcription and teacher sharing stay disabled during the local pilot.

## Exam readiness and calendar

Cambridge English gives rough cumulative English study estimates of 180–200 guided hours to A2 and 350–400 to B1. At 20 minutes per day, 190 and 375 hours amount to roughly 19 and 37 months. At 45 minutes, about 8 and 16 months. These are pacing estimates for planning, with no promise about Dutch exam readiness. [Cambridge English guided learning hours](https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours)

Prepare reading with timed messages, letters and articles. Prepare listening with natural speech and short clips. Prepare speaking with recorded responses and a weekly live conversation. Prepare writing with forms and letters a reviewer corrects. Verify the official exam format and applicable requirement before publishing an exam claim. Learners can check their own situation in Mijn Inburgering. [DUO exam information](https://inburgeren.nl/en/taking-the-integration-exam/)

## Roles, budget and pilot measures

| Responsibility | Proposed owner | Evidence before expansion |
| --- | --- | --- |
| Scope and spend | Product owner | Approve first lesson, picture game, budget ceiling and release gate. |
| Dutch curriculum, prompts and subtitles | Named qualified NT2 teacher, assignment pending | Sign off word choices, accepted alternatives, listening and speaking rubrics. |
| Media, accessibility and offline QA | Frontend engineer and producer, assignment pending | Captions, scenario checks, physical Android and iPhone, and voice track cleanup. |
| Privacy and provider review | Product owner and designated privacy reviewer, assignment pending | Approved data-flow and deletion test before any uploads. |
| Pilot follow-up | Product owner or facilitator | Invite beginners, record consent, publish anonymised completion and return counts. |

Working estimate for the first slice is 3–5 engineering days, 1–2 NT2 review days, 1 media-production day and one pilot follow-up window of 15 calendar days. Cash cost = specialist day rates + participant thank-yous + one approved generation batch + hosting + optional transcription. Local pilot transcription cost is zero; publishing and renting compute need explicit spend approval. Record numbers for all invited learners, learners who start, learners who complete the first fresh written check, day-two respondents and unassisted next-day passes, and learners who return on day seven. Publish denominators and count missing follow-ups separately. Day 15 compares a reserved assessment form with baseline. Keep the early thresholds as proposals for a pilot of this size, with no claim of effect.

## Coins

Proposed release rule. Award one coin per first independently passed core challenge, at most one per challenge ID and content version. A first successful independent daily review plan earns one coin. A first completed game variant earns one coin for the verified completion, separate from assessed skill credit. A retry, reload, hint, paid attempt or preview gives no additional coin. Spend on optional cosmetic themes, one coin per starter theme. Keep lessons, feedback, hints and accessibility free. Record grants and spends as unique events. Apply the wallet and unlock atomically so refresh and concurrent tabs cannot duplicate a grant or spend. Reconcile earned minus spent with the stored balance, preserve legacy balances when migrating, and launch only after the wallet tests pass.

## Fourteen-day facilitator plan

The first 00D and Crossword pilot gates the rest. The later rows are the materials to prepare for the guided pilot after the initial 5–10 beginners complete the first slice. On each day, use the 8/8/4-minute split and move to review only if the day’s queue is full. Keep the held-back material with the facilitator.

| Day | New material or consolidation | Unassisted check or transfer |
| --- | --- | --- |
| 1 | First-food words, articles and picture Crossword. | Write the item name from a changed picture. |
| 2 | One polite request using Mag ik…? | Recall milk and bread without the original photos. Ask for water. |
| 3 | One loaf and two loaves. | Give a new bread quantity. |
| 4 | Greeting and first name. | Introduce a fictional customer at a different counter. |
| 5 | Numbers used in one café order. | Write the quantity heard in a new recording. |
| 6 | Pay and ask for the bill. | Order an item and request the bill from a new server. |
| 7 | Consolidate. Answer a changed café menu. | Record day-seven return and unaided recall. |
| 8 | Explain where you are going. | Answer a different short direction prompt. |
| 9 | Read a station time. | Find the departure time for another train. |
| 10 | Read a track change on the short Railway route. | Report the new track outside the game. |
| 11 | Ask for an appointment. | State the reason for calling a fictional clinic. |
| 12 | State a symptom and onset. | Apply a new symptom and start day. |
| 13 | Decline one time and propose another. | Accept and repeat a new available slot. |
| 14 | Rehearse a full call and switch roles. | Give intent, onset, alternative and confirmation in a new order. |
| 15 | Held-back assessment only. | New item picture, café request, departure detail and fictional clinic reply. Report written and spoken evidence separately. |

For day 15, use four reserved fixed-response items and one speaking task with a qualified reviewer. Measure before exposing any model. A learner who completes the written form and skips the microphone completes written work and keeps a pending speaking record. This pilot checks transfer and usability, with no CEFR certification claim.
