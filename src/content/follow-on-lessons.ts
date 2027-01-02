import type { Lesson, LessonTask } from '../types';

type Drill = readonly [prompt: string, model: string, accepted: readonly string[]];
interface LessonDraft {
  id: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  title: string;
  teach: string;
  model: string;
  drills: readonly [Drill, Drill];
  check: Drill;
  game: string;
  previous: string;
}

const drafts: LessonDraft[] = [
  {
    id: '04-A', level: 'A1', title: 'Ask the way to the station',
    teach: 'Hoe kom ik bij …? asks how to get somewhere. Use bij het station or bij de markt.',
    model: 'Hoe kom ik bij het station?',
    drills: [
      ['Ask how to get to the market. Use Hoe kom ik bij…?', 'Hoe kom ik bij de markt?', ['hoe kom ik bij de markt']],
      ['Give the instruction “Go straight ahead”.', 'Ga rechtdoor.', ['ga rechtdoor', 'rechtdoor']],
    ],
    check: ['Ask how to get to the bakery.', 'Hoe kom ik bij de bakker?', ['hoe kom ik bij de bakker', 'hoe kom ik bij de bakkerij']],
    game: 'city-explorer', previous: '03-A',
  },
  {
    id: '05-A', level: 'A1', title: 'Buy a measured quantity',
    teach: 'Use a unit before the food: een kilo appels, een liter melk, twee flessen water.',
    model: 'Ik wil graag een kilo appels.',
    drills: [
      ['Ask for one litre of milk using Ik wil graag.', 'Ik wil graag een liter melk.', ['ik wil graag een liter melk']],
      ['Say “two bottles of water”.', 'Twee flessen water.', ['twee flessen water']],
    ],
    check: ['At a different stall, ask for two kilos of apples.', 'Mag ik twee kilo appels?', ['mag ik twee kilo appels', 'mag ik twee kilo appels alstublieft', 'ik wil graag twee kilo appels']],
    game: 'market-basket', previous: '04-A',
  },
  {
    id: '06-A', level: 'A1', title: 'Describe your daily routine',
    teach: 'When a time phrase comes first, put the verb next: Om acht uur werk ik.',
    model: 'Om acht uur werk ik.',
    drills: [
      ['Start with Vandaag and say that you are working.', 'Vandaag werk ik.', ['vandaag werk ik']],
      ['Start with Om zeven uur and say that you cook at that time.', 'Om zeven uur kook ik.', ['om zeven uur kook ik']],
    ],
    check: ['Start with Morgen and say that you study tomorrow.', 'Morgen studeer ik.', ['morgen studeer ik']],
    game: 'story', previous: '05-A',
  },
  {
    id: '07-A', level: 'A1', title: 'Describe a room and what it contains',
    teach: 'Er is introduces one thing. Er zijn introduces more than one thing.',
    model: 'Er zijn twee ramen.',
    drills: [
      ['Write “There is a table”.', 'Er is een tafel.', ['er is een tafel']],
      ['Write “There are two chairs”.', 'Er zijn twee stoelen.', ['er zijn twee stoelen']],
    ],
    check: ['A different room has one window. Describe it using Er is.', 'Er is een raam.', ['er is een raam']],
    game: 'house', previous: '06-A',
  },
  {
    id: '08-A', level: 'A1', title: 'Decline a time and suggest another',
    teach: 'Use [day] kan ik niet to decline. Use Kan het [day]? to offer another day.',
    model: 'Dinsdag kan ik niet. Kan het woensdag?',
    drills: [
      ['Say that you cannot come on Monday.', 'Maandag kan ik niet.', ['maandag kan ik niet', 'ik kan maandag niet komen']],
      ['Ask whether Friday is possible.', 'Kan het vrijdag?', ['kan het vrijdag', 'is vrijdag mogelijk']],
    ],
    check: ['Say that Thursday does not work and ask for Saturday.', 'Donderdag kan ik niet. Kan het zaterdag?', ['donderdag kan ik niet kan het zaterdag', 'ik kan donderdag niet komen kan het zaterdag']],
    game: 'service-desk', previous: '07-A',
  },
  {
    id: '09-A', level: 'A2', title: 'Follow a platform change',
    teach: 'Spoor is the platform or track number. Niet … maar … replaces an earlier detail.',
    model: 'De trein vertrekt niet van spoor drie, maar van spoor vijf.',
    drills: [
      ['The announcement says “niet van spoor twee, maar van spoor zeven”. Write the correct Dutch platform.', 'Spoor zeven.', ['spoor zeven', 'spoor 7']],
      ['Write “The train leaves at half past two” in Dutch.', 'De trein vertrekt om half drie.', ['de trein vertrekt om half drie']],
    ],
    check: ['A message says “Vertrek om half vier, van spoor zes.” Give the departure time in digits.', '15:30.', ['15:30', '3:30']],
    game: 'railway', previous: '08-A',
  },
  {
    id: '10-A', level: 'A2', title: 'Call to make an appointment',
    teach: 'Use Ik bel om … te … to explain why you are calling. An appointment is een afspraak.',
    model: 'Ik bel om een afspraak te maken.',
    drills: [
      ['Say that you are calling to make an appointment.', 'Ik bel om een afspraak te maken.', ['ik bel om een afspraak te maken']],
      ['Ask if you can come on Wednesday.', 'Kan ik woensdag komen?', ['kan ik woensdag komen', 'kan ik op woensdag komen']],
    ],
    check: ['Ask if you can come on Friday at ten o’clock.', 'Kan ik vrijdag om tien uur komen?', ['kan ik vrijdag om tien uur komen', 'kan ik op vrijdag om tien uur komen']],
    game: 'service-desk', previous: '09-A',
  },
  {
    id: '11-A', level: 'A2', title: 'Explain when a symptom began',
    teach: 'Ik heb … states a symptom. Sinds … says when it began and means that it continues now.',
    model: 'Ik heb sinds maandag buikpijn.',
    drills: [
      ['Say that you have stomach pain.', 'Ik heb buikpijn.', ['ik heb buikpijn', 'ik heb pijn in mijn buik']],
      ['Say that you have had a headache since Tuesday.', 'Ik heb sinds dinsdag hoofdpijn.', ['ik heb sinds dinsdag hoofdpijn', 'ik heb hoofdpijn sinds dinsdag']],
    ],
    check: ['Say that you have had stomach pain since Thursday.', 'Ik heb sinds donderdag buikpijn.', ['ik heb sinds donderdag buikpijn', 'ik heb buikpijn sinds donderdag']],
    game: 'service-desk', previous: '10-A',
  },
  {
    id: '11-B', level: 'A2', title: 'Agree and confirm a clinic appointment',
    teach: 'First explain why you are calling. Then report the symptom and onset, offer a day, and confirm both day and time.',
    model: 'Dus woensdag om tien uur.',
    drills: [
      ['Decline Tuesday and ask whether Wednesday is possible.', 'Dinsdag kan ik niet. Kan het woensdag?', ['dinsdag kan ik niet kan het woensdag', 'ik kan dinsdag niet komen kan het woensdag']],
      ['Confirm Wednesday at ten in Dutch.', 'Dus woensdag om tien uur.', ['dus woensdag om tien uur', 'woensdag om tien uur']],
    ],
    check: ['The fictional clinic has offered Friday at eleven. Confirm the day and time.', 'Dus vrijdag om elf uur.', ['dus vrijdag om elf uur', 'vrijdag om elf uur']],
    game: 'service-desk', previous: '11-A',
  },
];

// Legacy syllabus IDs are retained alongside the shorter 24-module preview.
type AdvancedRow = readonly [
  level: LessonDraft['level'], title: string, teach: string, model: string,
  game: string, guided: Drill, applied: Drill, check: Drill,
];

const remaining: readonly AdvancedRow[] = [
  ['A2', 'Report a repair', 'Use doet het niet for equipment that has stopped working. Add in de woonkamer to locate it. When arranging a visit, say when you are thuis.', 'De verwarming in de woonkamer doet het niet.', 'house',
    ['Report that the heating is broken.', 'De verwarming is kapot.', ['de verwarming is kapot', 'de verwarming doet het niet']],
    ['Say you are at home on Friday morning.', 'Ik ben vrijdagochtend thuis.', ['ik ben vrijdagochtend thuis', 'vrijdagochtend ben ik thuis']],
    ['Write a message to your landlord: there is a leak in the kitchen, and you are home on Wednesday morning.', 'Er is een lek in de keuken. Ik ben woensdagochtend thuis.', ['er is een lek in de keuken ik ben woensdagochtend thuis', 'in de keuken is er een lek ik ben woensdagochtend thuis', 'er is een lek in de keuken woensdagochtend ben ik thuis']]],
  ['A2', 'Tell a colleague what happened', 'Use hebben for many activities and zijn for arrival or movement to a destination.', 'Ik heb gebeld en daarna ben ik naar huis gegaan.', 'story',
    ['Say that you called yesterday.', 'Ik heb gisteren gebeld.', ['ik heb gisteren gebeld', 'gisteren heb ik gebeld']],
    ['Say you arrived late.', 'Ik ben laat aangekomen.', ['ik ben laat aangekomen']],
    ['Tell a colleague you worked yesterday.', 'Ik heb gisteren gewerkt.', ['ik heb gisteren gewerkt', 'gisteren heb ik gewerkt']]],
  ['A2', 'Return a defective item', 'State the defect and request an exchange with Kan ik…?', 'Deze lamp werkt niet. Kan ik hem omruilen?', 'claim-square',
    ['Say this USB cable does not work.', 'Deze kabel werkt niet.', ['deze kabel werkt niet']],
    ['Ask whether you can exchange the lamp.', 'Kan ik de lamp omruilen?', ['kan ik de lamp omruilen']],
    ['At a different shop ask if you can exchange the shoes.', 'Kan ik de schoenen omruilen?', ['kan ik de schoenen omruilen']]],
  ['A2', 'Explain a social decision', 'After want keep ordinary word order. After omdat move the finite verb toward the end.', 'Ik kom niet, omdat ik moet werken.', 'story',
    ['Decline because you are working. Use want.', 'Ik kom niet, want ik werk.', ['ik kom niet want ik werk']],
    ['Say you are staying home because you are sick. Use omdat.', 'Ik blijf thuis omdat ik ziek ben.', ['ik blijf thuis omdat ik ziek ben']],
    ['Decline because you have an appointment. Use omdat.', 'Ik kom niet omdat ik een afspraak heb.', ['ik kom niet omdat ik een afspraak heb']]],
  ['A2', 'Read a public service notice', 'Find the date, time and what changed. Confirm the new information in one sentence.', 'Uw afspraak is verplaatst naar donderdag om elf uur.', 'service-desk',
    ['The notice says “Uw afspraak is op dinsdag om tien uur.” Enter the day in Dutch.', 'Dinsdag.', ['dinsdag']],
    ['Write that the office is closed on Friday.', 'Het kantoor is vrijdag gesloten.', ['het kantoor is vrijdag gesloten', 'vrijdag is het kantoor gesloten']],
    ['“Het spreekuur begint om half twaalf.” Enter the time in digits.', '11:30.', ['11:30']]],
  ['B1', 'Retell an incident', 'Use the simple past for background and a time clause to anchor the turning point.', 'Het regende toen de bus stopte.', 'story',
    ['Say it was raining when you arrived.', 'Het regende toen ik aankwam.', ['het regende toen ik aankwam', 'toen ik aankwam regende het']],
    ['Say that the bicycle was already gone.', 'De fiets was al weg.', ['de fiets was al weg']],
    ['Start with Toen and say the phone rang when you left.', 'Toen ik vertrok, ging de telefoon.', ['toen ik vertrok ging de telefoon']]],
  ['B1', 'Clarify priorities at work', 'Ask what should happen first, then repeat the order to confirm.', 'Wilt u dat ik eerst de klant terugbel?', 'service-desk',
    ['Ask what you must do first.', 'Wat moet ik eerst doen?', ['wat moet ik eerst doen']],
    ['Confirm that you will first call back the customer.', 'Ik bel eerst de klant terug.', ['ik bel eerst de klant terug']],
    ['Ask whether the report has to be finished today.', 'Moet het verslag vandaag af zijn?', ['moet het verslag vandaag af zijn', 'moet het verslag vandaag klaar zijn']]],
  ['B1', 'Write a tenant complaint', 'State the issue, say when it began and ask for an action with an appropriate deadline.', 'Sinds maandag werkt de verwarming niet. Kunt u die deze week repareren?', 'house',
    ['State that the tap has leaked since Tuesday.', 'Sinds dinsdag lekt de kraan.', ['sinds dinsdag lekt de kraan', 'de kraan lekt sinds dinsdag']],
    ['Politely ask for a reply this week.', 'Kunt u deze week reageren?', ['kunt u deze week reageren', 'zou u deze week kunnen reageren']],
    ['Ask if a repairer can come tomorrow.', 'Kan er morgen een monteur komen?', ['kan er morgen een monteur komen', 'zou er morgen een monteur kunnen komen']]],
  ['B1', 'Separate a headline from a detail', 'Summarise who did what in the first line. Keep the estimate or cause as a separate detail.', 'De gemeente sluit de brug. De reparatie duurt twee weken.', 'detective',
    ['“De bibliotheek sluit de bovenzaal wegens schade.” What is being closed? Answer in Dutch.', 'De bovenzaal.', ['de bovenzaal', 'bovenzaal']],
    ['“De bus rijdt dinsdag niet. Er zijn werkzaamheden.” Give the cause.', 'Werkzaamheden.', ['werkzaamheden', 'er zijn werkzaamheden']],
    ['“De markt verhuist tijdelijk naar het plein.” Give the new location in Dutch.', 'Naar het plein.', ['naar het plein', 'het plein', 'op het plein']]],
  ['B1', 'Make a plan with a condition', 'An als clause states the condition. When it comes first, put the main-clause verb before the subject.', 'Als de trein uitvalt, neem ik de bus.', 'railway',
    ['Say that you will take the bus if the train is cancelled. Begin with Als.', 'Als de trein uitvalt, neem ik de bus.', ['als de trein uitvalt neem ik de bus']],
    ['Say you will wait if it rains. Begin with Als.', 'Als het regent, wacht ik.', ['als het regent wacht ik']],
    ['Say you will walk if the bus is late. Begin with Als.', 'Als de bus te laat is, ga ik lopen.', ['als de bus te laat is ga ik lopen', 'als de bus te laat is loop ik']]],
  ['B1', 'Ask about a vacancy', 'Use om … te for purpose and Zou ik…? for a polite request.', 'Ik schrijf om naar de vacature te vragen.', 'story',
    ['Say you are writing to ask about the vacancy.', 'Ik schrijf om naar de vacature te vragen.', ['ik schrijf om naar de vacature te vragen']],
    ['Ask if you could visit on Wednesday.', 'Zou ik woensdag kunnen langskomen?', ['zou ik woensdag kunnen langskomen', 'zou ik op woensdag kunnen langskomen']],
    ['Ask whether you could send your CV by email.', 'Zou ik mijn cv per e-mail kunnen sturen?', ['zou ik mijn cv per e-mail kunnen sturen', 'zou ik mijn cv per mail kunnen sturen']]],
  ['B2', 'Link a claim and a qualification', 'Separate what the data shows from your conclusion. Use Hoewel… to acknowledge a limitation.', 'Hoewel de steekproef klein is, zien we een stijging.', 'detective',
    ['State that the sample is small.', 'De steekproef is klein.', ['de steekproef is klein']],
    ['Acknowledge that the plan is expensive, then say it is useful. Start with Hoewel.', 'Hoewel het plan duur is, is het nuttig.', ['hoewel het plan duur is is het nuttig']],
    ['Acknowledge that the evidence is limited, then say the idea is useful.', 'Hoewel het bewijs beperkt is, is het idee nuttig.', ['hoewel het bewijs beperkt is is het idee nuttig']]],
  ['B2', 'Compare figures without overstating the result', 'A change from 20% to 25% is five percentage points. Keep units in a summary.', 'Het aandeel is met vijf procentpunten gestegen.', 'detective',
    ['A share rises from 10% to 13%. Give the difference in Dutch.', 'Drie procentpunten.', ['drie procentpunten', '3 procentpunten']],
    ['A share drops from 40% to 32%. Give the size of the drop.', 'Acht procentpunten.', ['acht procentpunten', '8 procentpunten']],
    ['A new share rises from 24% to 30%. Give the difference.', 'Zes procentpunten.', ['zes procentpunten', '6 procentpunten']]],
  ['B2', 'Negotiate responsibilities', 'State what your offer depends on using mits and put the agreed action in writing.', 'Ik neem de taak over, mits we extra tijd krijgen.', 'service-desk',
    ['Offer to help if there is time. Use mits.', 'Ik help, mits er tijd is.', ['ik help mits er tijd is']],
    ['Confirm that you will send the schedule tomorrow.', 'Ik stuur het schema morgen.', ['ik stuur het schema morgen', 'morgen stuur ik het schema']],
    ['Offer to take over the task provided you receive support.', 'Ik neem de taak over, mits ik ondersteuning krijg.', ['ik neem de taak over mits ik ondersteuning krijg']]],
  ['B2', 'Track a speaker’s change of position', 'Mark the initial proposal and the revision with Eerst… uiteindelijk…', 'Eerst wilde zij uitstellen, maar uiteindelijk ging zij akkoord.', 'story',
    ['Say that at first she wanted to wait.', 'Eerst wilde zij wachten.', ['eerst wilde zij wachten', 'eerst wilde ze wachten']],
    ['Say that in the end she agreed.', 'Uiteindelijk ging zij akkoord.', ['uiteindelijk ging zij akkoord', 'uiteindelijk ging ze akkoord']],
    ['Say that in the end he declined.', 'Uiteindelijk weigerde hij.', ['uiteindelijk weigerde hij']]],
  ['B2', 'Open a formal proposal', 'Give the recommendation then the reason. In a formal register use Wij stellen voor om…', 'Wij stellen voor om de proefperiode te verlengen.', 'story',
    ['Propose keeping the current timetable. Use Wij stellen voor.', 'Wij stellen voor om het huidige rooster te behouden.', ['wij stellen voor om het huidige rooster te behouden']],
    ['Say that the change reduces waiting time.', 'De wijziging verkort de wachttijd.', ['de wijziging verkort de wachttijd']],
    ['Propose evaluating the plan again.', 'Wij stellen voor om het plan opnieuw te beoordelen.', ['wij stellen voor om het plan opnieuw te beoordelen']]],
  ['B2', 'Recognise Dutch regional vocabulary', 'Regional expressions can coexist. Write both forms when making a glossary.', 'In Vlaanderen hoor je vaak goesting; in Nederland hoor je vaak zin.', 'memory',
    ['Give the Dutch word used in the model gloss for goesting.', 'Zin.', ['zin']],
    ['A Flemish speaker says “Ik heb goesting in koffie.” What drink is meant?', 'Koffie.', ['koffie']],
    ['Rewrite “Ik heb goesting in thee” using zin.', 'Ik heb zin in thee.', ['ik heb zin in thee']]],
  ['C1', 'Compare a source and its corroboration', 'Use terwijl to contrast claims and reserve certainty for corroborated findings.', 'De eerste bron noemt een stijging, terwijl de tweede bron een daling meldt.', 'detective',
    ['Say that the second source reports a decline.', 'De tweede bron meldt een daling.', ['de tweede bron meldt een daling']],
    ['Say that both sources confirm the result.', 'Beide bronnen bevestigen het resultaat.', ['beide bronnen bevestigen het resultaat']],
    ['Say that the source has not confirmed the cause yet.', 'De bron heeft de oorzaak nog niet bevestigd.', ['de bron heeft de oorzaak nog niet bevestigd']]],
  ['C1', 'Summarise a research limitation', 'Name the population and what the study cannot support. Use beperkt tot for scope.', 'Het onderzoek is beperkt tot volwassen deelnemers.', 'detective',
    ['Say the sample is small.', 'De steekproef is klein.', ['de steekproef is klein']],
    ['Say the results do not apply to everyone.', 'De resultaten gelden niet voor iedereen.', ['de resultaten gelden niet voor iedereen']],
    ['Say the study is limited to one region.', 'Het onderzoek is beperkt tot één regio.', ['het onderzoek is beperkt tot één regio', 'het onderzoek is beperkt tot een regio']]],
  ['C1', 'Change technical register for an audience', 'Keep the meaning while replacing jargon with terms the audience already uses.', 'De doorlooptijd daalt: u hoeft minder lang te wachten.', 'story',
    ['Tell a customer they will wait less.', 'U hoeft minder lang te wachten.', ['u hoeft minder lang te wachten']],
    ['Say the system saves a backup automatically.', 'Het systeem maakt automatisch een reservekopie.', ['het systeem maakt automatisch een reservekopie']],
    ['Say formally that the customer will get a reply sooner.', 'U krijgt sneller antwoord.', ['u krijgt sneller antwoord', 'u ontvangt sneller antwoord']]],
  ['C1', 'Interpret a qualified response', 'Words such as vooralsnog limit a claim in time. Keep that qualification when paraphrasing.', 'Vooralsnog is het voorstel niet aangenomen.', 'detective',
    ['Give an equivalent Dutch time phrase for vooralsnog.', 'Voorlopig.', ['voorlopig', 'voorlopig nog']],
    ['Say that the outcome is still uncertain.', 'De uitkomst is nog onzeker.', ['de uitkomst is nog onzeker']],
    ['Paraphrase the model using voorlopig instead of vooralsnog.', 'Voorlopig is het voorstel niet aangenomen.', ['voorlopig is het voorstel niet aangenomen']]],
  ['C1', 'Reconcile two positions', 'Name the shared aim first, then the point where stakeholders disagree.', 'Beide partijen willen minder vertraging, maar verschillen over de aanpak.', 'service-desk',
    ['Say that both parties want less delay.', 'Beide partijen willen minder vertraging.', ['beide partijen willen minder vertraging']],
    ['Say that they disagree about the approach.', 'Zij verschillen van mening over de aanpak.', ['zij verschillen van mening over de aanpak', 'ze verschillen van mening over de aanpak']],
    ['Say that both teams agree about the deadline.', 'Beide teams zijn het eens over de deadline.', ['beide teams zijn het eens over de deadline']]],
  ['C1', 'Revise a recommendation after feedback', 'Show what changed after the new information and why.', 'Naar aanleiding van de feedback stellen we een kortere proef voor.', 'story',
    ['Say that the proposal was revised after feedback.', 'Het voorstel is na de feedback aangepast.', ['het voorstel is na de feedback aangepast']],
    ['Propose a shorter trial.', 'We stellen een kortere proef voor.', ['we stellen een kortere proef voor', 'wij stellen een kortere proef voor']],
    ['Say that after the evaluation you are proposing a longer trial.', 'Na de evaluatie stellen we een langere proef voor.', ['na de evaluatie stellen we een langere proef voor', 'na de evaluatie stellen wij een langere proef voor']]],
  ['C2', 'Reconcile two apparent contradictions', 'Check whether each source uses the same definition and time period before comparing.', 'De cijfers lijken tegenstrijdig, omdat de bronnen verschillende periodes vergelijken.', 'detective',
    ['Say that the figures refer to different years.', 'De cijfers verwijzen naar verschillende jaren.', ['de cijfers verwijzen naar verschillende jaren']],
    ['Say that both sources use the same definition.', 'Beide bronnen gebruiken dezelfde definitie.', ['beide bronnen gebruiken dezelfde definitie']],
    ['Say that the figures are not directly comparable.', 'De cijfers zijn niet rechtstreeks vergelijkbaar.', ['de cijfers zijn niet rechtstreeks vergelijkbaar', 'de cijfers zijn niet direct vergelijkbaar']]],
  ['C2', 'Repair a pragmatic misunderstanding', 'State the intended meaning without repeating the ambiguous irony.', 'Met “geweldig” bedoelde ik eigenlijk dat ik teleurgesteld was.', 'service-desk',
    ['Say that the remark was intended ironically.', 'De opmerking was ironisch bedoeld.', ['de opmerking was ironisch bedoeld']],
    ['Say plainly that you were disappointed.', 'Ik was teleurgesteld.', ['ik was teleurgesteld']],
    ['Explain that your comment was not meant literally.', 'Mijn opmerking was niet letterlijk bedoeld.', ['mijn opmerking was niet letterlijk bedoeld', 'ik bedoelde mijn opmerking niet letterlijk']]],
  ['C2', 'Distinguish narrator and character perspective', 'Attribute each judgement to its speaker and record where the perspective changes.', 'De verteller noemt hem onzeker, maar zijn zus ziet hem als voorzichtig.', 'story',
    ['Say that the narrator calls him uncertain.', 'De verteller noemt hem onzeker.', ['de verteller noemt hem onzeker']],
    ['Say that his sister sees him as cautious.', 'Zijn zus ziet hem als voorzichtig.', ['zijn zus ziet hem als voorzichtig']],
    ['Say that the character disagrees with the narrator.', 'Het personage is het niet eens met de verteller.', ['het personage is het niet eens met de verteller']]],
  ['C2', 'Preserve expert uncertainty in plain Dutch', 'Keep a possibility a possibility, even in a short public explanation.', 'Het effect is mogelijk, maar nog niet aangetoond.', 'detective',
    ['Say that the relationship is plausible.', 'Het verband is aannemelijk.', ['het verband is aannemelijk']],
    ['Say that the effect has not been demonstrated yet.', 'Het effect is nog niet aangetoond.', ['het effect is nog niet aangetoond']],
    ['Say that a cause is plausible but has not yet been established.', 'Een oorzaak is aannemelijk, maar nog niet vastgesteld.', ['een oorzaak is aannemelijk maar nog niet vastgesteld']]],
  ['C2', 'Revise a position in a debate', 'Acknowledge a specific objection, then narrow the original claim.', 'Ik erken het bezwaar en beperk mijn voorstel tot de proefperiode.', 'claim-square',
    ['Say that you acknowledge the objection.', 'Ik erken het bezwaar.', ['ik erken het bezwaar']],
    ['Limit your conclusion to this case.', 'Ik beperk mijn conclusie tot dit geval.', ['ik beperk mijn conclusie tot dit geval']],
    ['Limit your proposal to the first year.', 'Ik beperk mijn voorstel tot het eerste jaar.', ['ik beperk mijn voorstel tot het eerste jaar']]],
  ['C2', 'Explain revisions in a portfolio', 'Summarise a change, connect it to evidence and say what remains uncertain.', 'Op basis van het tweede verslag heb ik mijn conclusie herzien.', 'story',
    ['Say that you revised your conclusion.', 'Ik heb mijn conclusie herzien.', ['ik heb mijn conclusie herzien']],
    ['Say what remains uncertain: the long-term effect.', 'Het effect op lange termijn blijft onzeker.', ['het effect op lange termijn blijft onzeker']],
    ['Say that you amended your proposal based on feedback.', 'Op basis van de feedback heb ik mijn voorstel aangepast.', ['op basis van de feedback heb ik mijn voorstel aangepast', 'ik heb mijn voorstel op basis van de feedback aangepast']]],
];

remaining.forEach(([level, title, teach, model, game, guided, applied, check], index) => {
  const module = 12 + index;
  drafts.push({ id: `${module}-A`, level, title, teach, model, game, drills: [guided, applied], check,
    previous: module === 12 ? '11-B' : `${module - 1}-A` });
});

// Follow-up lessons use new situations and stay outside credited progression.
drafts.push(
  {
    id: '06-B', level: 'A1', title: 'Say when a daily routine changes',
    teach: 'Start with the time or day that changes. Put the verb immediately after it.',
    model: 'Normaal kook ik op maandag. Deze week kook ik op dinsdag.',
    drills: [
      ['Say you normally work on Friday. Start with Normaal.', 'Normaal werk ik op vrijdag.', ['normaal werk ik op vrijdag', 'normaal werk ik vrijdag']],
      ['Say you study on Thursday this week. Begin with Deze week.', 'Deze week studeer ik op donderdag.', ['deze week studeer ik op donderdag', 'deze week studeer ik donderdag']],
    ],
    check: ['Tell a friend you cook on Saturday this week. Begin with Deze week.', 'Deze week kook ik op zaterdag.', ['deze week kook ik op zaterdag', 'deze week kook ik zaterdag']],
    game: 'story', previous: '06-A',
  },
  {
    id: '10-B', level: 'A2', title: 'Choose a time when rescheduling',
    teach: 'Use liever to say which option you prefer and avoid repeating information both speakers already know.',
    model: 'Maandag kan ik niet. Ik kom liever op dinsdag.',
    drills: [
      ['Say that you would rather come on Thursday.', 'Ik kom liever op donderdag.', ['ik kom liever op donderdag', 'ik kom liever donderdag']],
      ['Politely ask if Friday at ten is possible.', 'Kan het vrijdag om tien uur?', ['kan het vrijdag om tien uur', 'zou het vrijdag om tien uur kunnen']],
    ],
    check: ['Tell reception you would rather come Wednesday afternoon.', 'Ik kom liever woensdagmiddag.', ['ik kom liever woensdagmiddag', 'ik kom liever op woensdagmiddag']],
    game: 'service-desk', previous: '10-A',
  },
  {
    id: '25-B', level: 'B2', title: 'Confirm an agreement with an exception',
    teach: 'Use tenzij to name the one exception. State what you are agreeing to before the exception.',
    model: 'Ik stuur het verslag morgen, tenzij de cijfers nog ontbreken.',
    drills: [
      ['Say you will keep the existing schedule unless a colleague is absent.', 'We houden het huidige rooster aan, tenzij een collega afwezig is.', ['we houden het huidige rooster aan tenzij een collega afwezig is', 'wij houden het huidige rooster aan tenzij een collega afwezig is']],
      ['Say that you will attend unless the meeting is moved.', 'Ik ben erbij, tenzij de vergadering wordt verplaatst.', ['ik ben erbij tenzij de vergadering wordt verplaatst', 'ik kom tenzij de vergadering wordt verplaatst']],
    ],
    check: ['Confirm that you will accept the order unless the price changes.', 'Ik accepteer de bestelling, tenzij de prijs verandert.', ['ik accepteer de bestelling tenzij de prijs verandert']],
    game: 'service-desk', previous: '25-A',
  },
  {
    id: '31-B', level: 'C1', title: 'Explain an estimate in plain Dutch',
    teach: 'Name what the estimate measures and make uncertainty explicit. Retain the unit and any condition.',
    model: 'De werkzaamheden duren naar verwachting drie weken. Bij slecht weer kan het langer duren.',
    drills: [
      ['Say that the wait is expected to be around ten minutes.', 'We verwachten dat u ongeveer tien minuten moet wachten.', ['we verwachten dat u ongeveer tien minuten moet wachten', 'naar verwachting moet u ongeveer tien minuten wachten']],
      ['Say delivery can take longer if it snows.', 'Als het sneeuwt, kan de bezorging langer duren.', ['als het sneeuwt kan de bezorging langer duren', 'de bezorging kan langer duren als het sneeuwt']],
    ],
    check: ['Turn “Indicatieve doorlooptijd: twee weken” into one sentence for a customer. Keep the uncertainty.', 'We verwachten dat het ongeveer twee weken duurt.', ['we verwachten dat het ongeveer twee weken duurt', 'naar verwachting duurt het ongeveer twee weken', 'het duurt naar verwachting ongeveer twee weken']],
    game: 'story', previous: '31-A',
  },
  {
    id: '05-B', level: 'A1', title: 'Choose a substitute at the market',
    teach: 'Use dan to introduce your choice after you hear an item is sold out.',
    model: 'Is het brood op? Dan neem ik crackers.',
    drills: [
      ['Ask whether the apples are sold out.', 'Zijn de appels op?', ['zijn de appels op']],
      ['Choose pears instead. Start with Dan.', 'Dan neem ik peren.', ['dan neem ik peren']],
    ],
    check: ['The shop has no milk. Choose water instead. Start with Dan.', 'Dan neem ik water.', ['dan neem ik water', 'dan neem ik het water']],
    game: 'market-basket', previous: '05-A',
  },
  {
    id: '09-B', level: 'A2', title: 'Confirm a revised train departure',
    teach: 'Use Dus om …, van spoor …? to read back both details after a change.',
    model: 'Dus om half vier, van spoor zes?',
    drills: [
      ['The train now leaves at half past two. Write the new time in words.', 'Om half drie.', ['om half drie', 'half drie']],
      ['Ask whether it will leave from track four.', 'Vertrekt de trein van spoor vier?', ['vertrekt de trein van spoor vier', 'vertrekt hij van spoor vier']],
    ],
    check: ['Read back an updated departure at half past five from track two. Start with Dus.', 'Dus om half zes, van spoor twee?', ['dus om half zes van spoor twee', 'dus om half zes vanaf spoor twee']],
    game: 'railway', previous: '09-A',
  },
  {
    id: '17-B', level: 'B1', title: 'Confirm a change to a work shift in writing',
    teach: 'Use zoals afgesproken to link a written confirmation to an earlier conversation.',
    model: 'Zoals afgesproken begin ik morgen om tien uur.',
    drills: [
      ['Say you will take over the afternoon shift.', 'Ik neem de middagdienst over.', ['ik neem de middagdienst over']],
      ['Ask a colleague to confirm they can start at eight.', 'Kun je bevestigen dat je om acht uur kunt beginnen?', ['kun je bevestigen dat je om acht uur kunt beginnen', 'kun je bevestigen dat je om acht uur kan beginnen']],
    ],
    check: ['Confirm the agreement that you will start on Friday at nine. Begin with Zoals afgesproken.', 'Zoals afgesproken begin ik vrijdag om negen uur.', ['zoals afgesproken begin ik vrijdag om negen uur', 'zoals afgesproken begin ik op vrijdag om negen uur']],
    game: 'story', previous: '17-A',
  },
  {
    id: '04-B', level: 'A1', title: 'Follow directions from a landmark',
    teach: 'Read the direction words in sequence. Bij names a landmark. Daarna introduces the next step.',
    model: 'Ga bij de kerk linksaf. Loop daarna rechtdoor naar de markt.',
    drills: [
      ['At the church, which way do you turn? Answer in Dutch.', 'Linksaf.', ['links', 'linksaf', 'naar links']],
      ['Tell someone to go straight on to the market.', 'Loop rechtdoor naar de markt.', ['loop rechtdoor naar de markt', 'ga rechtdoor naar de markt']],
    ],
    check: ['At a different junction, tell someone to turn right at the bridge.', 'Sla rechtsaf bij de brug.', ['sla rechtsaf bij de brug', 'ga rechtsaf bij de brug', 'bij de brug rechtsaf']],
    game: 'city-explorer', previous: '04-A',
  },
  {
    id: '12-B', level: 'A2', title: 'Arrange access for a repair',
    teach: 'After als, make the condition clear. To give permission politely, use mag. Only confirm a time you can be home.',
    model: 'Als u donderdag komt, ben ik na twee uur thuis.',
    drills: [
      ['A technician can visit Thursday. Say you are home after two.', 'Ik ben na twee uur thuis.', ['ik ben na twee uur thuis', 'na twee uur ben ik thuis']],
      ['Tell the technician they may call before arriving.', 'U mag bellen voordat u komt.', ['u mag bellen voordat u komt', 'u mag bellen voor u komt']],
    ],
    check: ['Tell a different technician that if they come Friday, you will be home after three.', 'Als u vrijdag komt, ben ik na drie uur thuis.', ['als u vrijdag komt ben ik na drie uur thuis', 'ik ben na drie uur thuis als u vrijdag komt']],
    game: 'service-desk', previous: '12-A',
  },
  {
    id: '20-B', level: 'B1', title: 'Write a correction to a local news item',
    teach: 'Use a correction to replace the inaccurate fact, then keep the verified detail. Do not add a reason if the source gives none.',
    model: 'De brug gaat vrijdag dicht, niet donderdag. De omleiding blijft hetzelfde.',
    drills: [
      ['Which day is the closure actually taking place? Answer in Dutch.', 'Vrijdag.', ['vrijdag', 'op vrijdag']],
      ['Say that the diversion stays the same.', 'De omleiding blijft hetzelfde.', ['de omleiding blijft hetzelfde', 'de omleiding verandert niet']],
    ],
    check: ['Correct a new notice. Say that the library will close on Tuesday rather than Monday.', 'De bibliotheek sluit dinsdag, niet maandag.', ['de bibliotheek sluit dinsdag niet maandag', 'de bibliotheek sluit op dinsdag niet op maandag', 'de bibliotheek sluit dinsdag in plaats van maandag']],
    game: 'detective', previous: '20-A',
  },
  {
    id: '24-B', level: 'B2', title: 'Compare a percentage with the underlying count',
    teach: 'A rising share does not guarantee a rising count. Compare the denominators and name the measure you are describing.',
    model: 'Het aandeel steeg, maar het aantal deelnemers daalde.',
    drills: [
      ['Say that the share increased.', 'Het aandeel steeg.', ['het aandeel steeg', 'het aandeel is gestegen']],
      ['Say that the total number decreased.', 'Het totale aantal daalde.', ['het totale aantal daalde', 'het totale aantal is gedaald']],
    ],
    check: ['A different survey shows a falling share and a rising count. Report both in Dutch.', 'Het aandeel daalde, maar het aantal steeg.', ['het aandeel daalde maar het aantal steeg', 'het aandeel is gedaald maar het aantal is gestegen']],
    game: 'detective', previous: '24-A',
  },
  {
    id: '30-B', level: 'C1', title: 'Explain who is outside a study’s scope',
    teach: 'Use geldt voor to describe scope. Keep ontbreekt onderzoek naar separate from evidence that an effect does not exist.',
    model: 'De conclusie geldt voor volwassenen. Voor jongeren ontbreekt onderzoek.',
    drills: [
      ['State that the results apply to adults.', 'De resultaten gelden voor volwassenen.', ['de resultaten gelden voor volwassenen', 'voor volwassenen gelden de resultaten']],
      ['Say that there is insufficient evidence for young people.', 'Voor jongeren is er onvoldoende bewijs.', ['voor jongeren is er onvoldoende bewijs', 'er is onvoldoende bewijs voor jongeren']],
    ],
    check: ['For a new study, say the conclusion applies only to city residents.', 'De conclusie geldt alleen voor stadsbewoners.', ['de conclusie geldt alleen voor stadsbewoners', 'alleen voor stadsbewoners geldt de conclusie', 'de conclusie geldt uitsluitend voor stadsbewoners']],
    game: 'detective', previous: '30-A',
  },
  {
    id: '39-B', level: 'C2', title: 'Preserve an objection while revising a claim',
    teach: 'Use a concessive clause to acknowledge a specific objection. Then state exactly what the narrower claim covers.',
    model: 'Hoewel het bezwaar over de kosten terecht is, beperk ik mijn voorstel tot één locatie.',
    drills: [
      ['Acknowledge that the objection about costs is justified.', 'Het bezwaar over de kosten is terecht.', ['het bezwaar over de kosten is terecht', 'het bezwaar tegen de kosten is terecht']],
      ['Say you limit your proposal to one location.', 'Ik beperk mijn voorstel tot één locatie.', ['ik beperk mijn voorstel tot één locatie', 'ik beperk mijn voorstel tot een locatie']],
    ],
    check: ['Acknowledge that the objection about timing is justified, but limit your proposal to the trial period.', 'Hoewel het bezwaar over de planning terecht is, beperk ik mijn voorstel tot de proefperiode.', ['hoewel het bezwaar over de planning terecht is beperk ik mijn voorstel tot de proefperiode', 'het bezwaar over de planning is terecht maar ik beperk mijn voorstel tot de proefperiode']],
    game: 'story', previous: '39-A',
  },
);

export const FOLLOW_ON_LESSONS: Record<string, Lesson> = Object.fromEntries(drafts.map((draft) => {
  const module = draft.id.slice(0, 2);
  const skill = `skill-${module}-applied`;
  const sample: LessonTask = {
    id: `${draft.id}-1`, lessonId: draft.id, type: 'introduce', exerciseType: 'audio',
    prompt: `Listen to the example for ${draft.title.toLowerCase()}, or read it before trying the task.`,
    model: draft.model, accepted: [draft.model], hint: draft.teach, signal: 'recognition', skill,
  };
  const drills: LessonTask[] = draft.drills.map(([prompt, model, accepted], index) => ({
    id: `${draft.id}-${index + 2}`, lessonId: draft.id, type: index === 0 ? 'guide' : 'apply',
    exerciseType: 'writing', prompt, model, accepted: [...accepted], hint: model, signal: 'usedInContext', skill,
  }));
  const [q, model, accepted] = draft.check;
  const lesson: Lesson = {
    id: draft.id, module, type: draft.id.endsWith('-B') ? 'B' : 'A',
    level: draft.level, reviewStatus: 'draft', title: draft.title, goal: draft.title, teach: draft.teach,
    tasks: [sample, ...drills], prereqs: [draft.previous], game: draft.game,
    check: { q, accepted: [...accepted], hint: model },
  };
  return [lesson.id, lesson];
}));
