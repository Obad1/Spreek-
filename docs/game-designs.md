# Advanced game designs

The IDs below are stable. The labels in the course describe activities or variants. They do not create extra games. Begin with the 00D picture round and the existing Crossword. Further changes ship after the first learner pilot.

| Game ID | Course and design names | Advanced loop and transfer check | Acceptance example |
| --- | --- | --- | --- |
| crossword | Crossword, Clue Grid | First foods picture round, then shared-letter grids. Add guided clues, blind spelling, clue banks by level and one market request after a solved board. | Clear a crossing on an existing classic board, reload and verify both entries reflect the same letter. In the first foods round, all four picture answers must be taught by 00D. |
| railway | Railway Adventure, Platform Detective, Route Climb | A 10-stop introduction and 30-stop route. Announce train, time, track, and later a change. After the route, use a different departure board and ask where to board. | An incorrect platform choice leaves a recoverable explanation. The short route never lands beyond stop ten. |
| claim-square | Tactical Grid, Claim the Square | Each square opens a course challenge. Correct with a hint earns half credit. Two such answers earn one square. Easy uses a legal random move. Standard takes a win or prevents an immediate loss. | Watch the learner and computer play distinct markers. Verify a learner win, bot win, draw, and both hint credits. |
| board-race | Board Race, Market Sprint | Roll, answer a real question, then move. Correct with a hint moves half the roll. Add route choice and a changed basket role-play after the finish. | A wrong answer leaves position unchanged. One correct answer applies only one rolled move. |
| market-basket | Market Basket, Find & Use shopping variant | Fill a list with quantities, then respond when an item is out of stock. Later enforce a budget and a substitute with unit differences. | Reject a wrong quantity without clearing valid basket contents. Ask for a substitute afterwards. |
| service-desk | Service Desk, Calendar Clash | Branch a phone call based on intent, symptom, duration, availability and confirmation. Use fictional details and a reserved fresh case. | “Ja” alone cannot confirm a day and time. Edited or typed text stays separate from independent speech. |
| cooking | Cooking Challenge, Kitchen Rush | Choose the ingredient then the action with an accessible step history. Later change sequence, tool or quantity. | A correct tomato with the wrong action produces targeted feedback. Ask for a new ingredient and action on transfer. |
| football | Football | Play a short possession sequence with a rule or language cue at each choice. Compare routes and explain a decision. | A miss delays the move without granting a goal. Explain the next pass in a changed formation. |
| house | House, Find & Use home variant | Follow two location instructions, select a household object and describe a new room. Add a later landlord message about a fault. | Verify exactly one selected object and reject a sentence with the wrong position. |
| detective | Dutch Detective, evidence triage | Listen or read leads, pin facts with provenance, then revise the conclusion after conflicting evidence. | Replacing a clue preserves unrelated evidence. Explain which new fact changes the decision. |
| story | Story Builder, Story Sequence, Sentence Builder, Message Repair | Assemble a sentence, sequence events and repair a message whose audience changes. | A correct word in the wrong order yields a clause-specific hint. Retell a new scene without reusing chips. |
| memory | Memory Match, Phrase Pairs, Word Search | Match audio, object, phrase or written token. Add spelling retrieval after a match, and save mastery separately. | A visual pair match gives game credit. A fresh recall task is required before writing credit. |
| city-explorer | City Explorer, Map Quest | Follow directions through a map, then plan around a closed path. Offer step list, keyboard controls and a changed map for transfer. | A wrong move leaves a visible location and recovery route. Use a new destination after completion. |

## Shared rules

- Offer easy or untimed practice first, then guided, independent and transfer variants as appropriate. Practice walkthroughs and hints never promote an assessed level.
- When the same game action can earn progress with help, use 50% of independent progress. A miss earns zero. Format feedback so players can tell which part was assisted.
- Use stable content and attempt IDs. Settle the game state before motion begins. Replays and reconnects reuse the last saved action. Respect reduced motion. Keep microphone and sound optional. Keyboard, touch and explicit feedback must work at mobile and desktop sizes.
- Store game completion, written application, listening evidence and speaking review as separate outcomes. Report only what the game actually measured.
- Write a real scenario, positive example, failure example, resume check and unseen transfer task before publishing each variant. Keep draft prompts and large fixtures out of ordinary learner navigation until language review.

## Game acceptance checkpoint

| Game | Implementation evidence to exercise | Acceptance still due |
| --- | --- | --- |
| Crossword | Across/down shared letters, guided and independent modes, picture board and authored scene transfers. The 11×11 Market Morning fixture is validated in unit tests. | Dutch review of the large fixture before publication, broader puzzle bank and real touch/keyboard solve. |
| Railway | Track-following locomotive, short/long/rival routes, steam and chug, saved pending roll and distinct station transfer. | Approved scenery, reviewed announcement audio for the full bank, full route and physical motion capture. |
| Tactical Grid | Real board ownership, refreshed position and half-credit retention, strategy block hint, easy and standard computer. | Approved tile illustrations, complete finish matrix and physical play evidence. |
| Board Race | Visible 20-space race, persistent roll, computer or local two-player turns, passing challenge when tokens meet and replay. | Approved game art, full bump and victory acceptance, and any separately approved remote mode. |
| Market Basket | Changed order, constraints and substitution, physical item feedback and receipt total. | Full vendor payment exchange, original stall and product artwork, and diverse reviewed orders. |
| Service Desk | Selectable booking, bakery and work cases with persisted turns and confirmation. | Approved scenes and bundled per-turn audio, plus additional reviewed reception scenarios. |
| Cooking | Soup and salad choice, persisted completed steps and actual contents added to the pot or bowl. | Approved layered chef and ingredient sprites, physical food movement and complete transfer coverage. |
| Football | Persistent possession and progress, state-driven player/ball placement and pass transfer. | Original character sprites, formation variation and real phone motion evidence. |
| House | Household instruction progress restores after reload. | Illustrated room/object interactions, animation and stronger scenario variety. |
| Detective | Select a case, save pinned evidence and restore the conclusion. Required evidence gates the result. | Approved distinct location and evidence illustrations and reviewed audio. |
| Story | Completed scene history, optional model playback and saved ordering progress. | Illustrated linked scenes, authored turn audio and independent retell across varied stories. |
| Memory | Seeded cards, starter images and bundled word audio, locked mismatch, reload and fresh replay. | Approved art and pronunciation across the word bank and polished moving cards on devices. |
| City Explorer | Two mission choices, ordered stops, reachable station route, saved location and travel transfer. | Landmark art and Explore integration, recoverable alternate routes and more destinations. |

## D1–D5 release evidence

1. **D1 · Order.** The game changes are a review build. The 00D and installed-release checks remain the first acceptance gates. Current curriculum and media approval applies only where documented.
2. **D2 · Testing.** Run `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, and `SPREEK_MOBILE_TESTS=1 npm run test:e2e`. CI archives the HTML report, retry traces and content coverage output. Existing GAME-01–13 checks launch and exit every title. Additional browser cases exercise saved Board Race turns, Memory mismatch and persistence, and scenario routing. Full gameplay coverage, performance measurements and physical-phone evidence remain open.
3. **D3 · Proof.** The table above maps source evidence back to the 13 game requirements. Add the final successful preview and production revisions, screenshots and motion video, complete-device results, offline pack results and reviewer decisions at sign-off.
4. **D4 · Acceptance.** Physical phone playback, actual refreshed production, Dutch review, learner pilot, owner approval and rollback verification are still open.
5. **D5 · Sources.** This checkpoint draws on the final-site remediation addendum §GAP-05/06 and Part D, the Learning and Assessment PDF, and the existing game designs above. The visual work in this change reuses the first-food illustration atlas and existing Spreek art. No newly sourced third-party game artwork is included. Rights evidence and contributor sign-off for all previously produced assets remain due.
