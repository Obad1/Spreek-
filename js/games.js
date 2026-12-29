export var GAMES=[
{id:'claim-square',name:'Claim the Square',category:'vocabulary',desc:'Tic-tac-toe. Claim a square on a correct unaided first try; a miss or hint leaves it open. Three in a line wins; full board draws.',versions:[
{id:'vocabulary',title:'Vocabulary tiles',items:[
{p:'What is "water" in Dutch?',a:['water'],h:'It starts with w.',m:'water',r:'Water is water.',skill:'skill-00D-A',signal:'recognition'},
{p:'What is "melk" in English?',a:['milk'],h:'It starts with m.',m:'milk',r:'Melk is milk.',skill:'skill-00D-A',signal:'recognition'},
{p:'What is "brood" in English?',a:['bread'],h:'A loaf.',m:'bread',r:'Brood is bread.',skill:'skill-00D-A',signal:'recognition'},
{p:'What is "vis" in English?',a:['fish'],h:'It swims.',m:'fish',r:'Vis is fish.',skill:'skill-00D-A',signal:'recognition'},
{p:'What is "bedankt" in English?',a:['thank you'],h:'Say it after receiving something.',m:'thank you',r:'Bedankt = thank you.',skill:'skill-00C-B',signal:'recognition'},
{p:'What is "goedemorgen" in English?',a:['good morning'],h:'Morning greeting.',m:'good morning',r:'Goedemorgen = good morning.',skill:'skill-00A-A',signal:'recognition'},
{p:'What is "hallo" in English?',a:['hello'],h:'A greeting.',m:'hello',r:'Hallo = hello.',skill:'skill-00A-A',signal:'recognition'},
{p:'What is "appel" in English?',a:['apple'],h:'A red fruit.',m:'apple',r:'Appel = apple.',skill:'skill-food',signal:'recognition'},
{p:'What is "kaas" in English?',a:['cheese'],h:'On bread.',m:'cheese',r:'Kaas = cheese.',skill:'skill-food',signal:'recognition'}
]},
{id:'sentence-blanks',title:'Sentence blanks',items:[
{p:'"___ ik hem ruilen?"',a:['kan'],h:'Can I ...?',m:'kan',r:'Kan means can.',skill:'skill-14-A',signal:'recognition'},
{p:'"Ik ___ graag een thee."',a:['wil'],h:'I would like ...',m:'wil',r:'Wil graag = would like.',skill:'skill-03-A',signal:'recognition'},
{p:'"___ heet Sam."',a:['ik'],h:'My name is ...',m:'ik',r:'Ik heet = my name is.',skill:'skill-01-A',signal:'recognition'},
{p:'"___ ik de rekening?"',a:['mag'],h:'May I ...?',m:'mag',r:'Mag ik ...? is polite.',skill:'skill-03-B',signal:'recognition'}
]},
{id:'listening',title:'Listening tiles',items:[
{p:'Tap the word you hear: goedemorgen.',a:['goedemorgen'],h:'Good morning.',m:'goedemorgen',r:'Goedemorgen means good morning.',skill:'skill-00A-A',signal:'recognition'},
{p:'Tap the word you hear: hallo.',a:['hallo'],h:'Hello.',m:'hallo',r:'Hallo means hello.',skill:'skill-00A-A',signal:'recognition'},
{p:'Tap the word you hear: bedankt.',a:['bedankt'],h:'Thank you.',m:'bedankt',r:'Bedankt means thank you.',skill:'skill-00C-B',signal:'recognition'}
]}]},
{id:'route-climb',name:'Route Climb',category:'listening',desc:'Snakes and ladders on a board 1—20. Roll, land, answer at a junction. Ladder up on correct; miss stays. Snake: correct stays, miss slides down. Board position and accuracy shown separately.',versions:[
{id:'audio-route',title:'Audio route',items:[
{p:'The train leaves from track five. Say "spoor vijf."',a:['spoor vijf','vijf'],h:'Track five.',m:'spoor vijf',r:'Spoor = track.',skill:'skill-09-A',signal:'recognition'},
{p:'Say "Ga rechtdoor."',a:['ga rechtdoor','rechtdoor'],h:'Go straight.',m:'ga rechtdoor',r:'Rechtdoor = straight ahead.',skill:'skill-04-A',signal:'recognition'},
{p:'Say "Sla linksaf."',a:['sla linksaf','linksaf'],h:'Turn left.',m:'sla linksaf',r:'Linksaf = turn left.',skill:'skill-04-A',signal:'recognition'}
]},
{id:'vocabulary',title:'Vocabulary route',items:[
{p:'What is "rekening" in English?',a:['bill'],h:'You ask for it after eating.',m:'bill',r:'De rekening is the bill.',skill:'skill-03-A',signal:'recognition'},
{p:'What is "bon" in English?',a:['receipt'],h:'Proof of purchase.',m:'receipt',r:'De bon is the receipt.',skill:'skill-14-A',signal:'recognition'},
{p:'What is "apotheek" in English?',a:['pharmacy'],h:'Where you get medicine.',m:'pharmacy',r:'De apotheek is the pharmacy.',skill:'skill-health',signal:'recognition'}
]},
{id:'grammar-repair',title:'Grammar repair route',items:[
{p:'Fix "Morgen ik ben thuis."',a:['morgen ben ik thuis'],h:'Verb after time phrase.',m:'Morgen ben ik thuis.',r:'Time-first: verb comes second.',skill:'skill-12-B',signal:'recognition'},
{p:'Fix "Ik wil maken een afspraak."',a:['ik wil een afspraak maken'],h:'Infinitive at the end.',m:'Ik wil graag een afspraak maken.',r:'Maken goes last.',skill:'skill-10-B',signal:'recognition'},
{p:'Fix "Morgen ik werk thuis."',a:['morgen werk ik thuis'],h:'Verb after time phrase.',m:'Morgen werk ik thuis.',r:'Verb-second order.',skill:'skill-04-B',signal:'recognition'}
]}]},
{id:'clue-grid',name:'Clue Grid',category:'reading',desc:'Crossword with intersecting words. Type into slots; crossings update both clues. A revealed letter marks assisted. Exact slot length required.',versions:[
{id:'translation',title:'Translation clues',items:[
{p:'Clue: "A place outside the house for plants" (4).',a:['tuin'],len:4,h:'Garden.',m:'tuin',r:'Tuin = garden.',skill:'skill-07-A',signal:'recognition',x:0,y:0,dir:'h',num:1},
{p:'Clue: "Upstairs" (6).',a:['boven'],len:6,h:'Upper floor.',m:'boven',r:'Boven = upstairs.',skill:'skill-07-A',signal:'recognition',x:0,y:2,dir:'h',num:2}
]},
{id:'sentence-blanks',title:'Dutch sentence blanks',items:[
{p:'"___ is een tuin."',a:['er'],len:2,h:'There is ...',m:'er',r:'Er is = there is.',skill:'skill-07-B',signal:'recognition',x:0,y:0,dir:'h',num:1},
{p:'"Er ___ twee slaapkamers."',a:['zijn'],len:4,h:'Plural: there are.',m:'zijn',r:'Er zijn = there are.',skill:'skill-07-B',signal:'recognition',x:0,y:2,dir:'h',num:2}
]},
{id:'audio',title:'Audio clues',items:[
{p:'You hear "water". Enter the Dutch word (5).',a:['water'],len:5,h:'It starts with w.',m:'water',r:'Water = water.',skill:'skill-00D-A',signal:'recognition',x:0,y:0,dir:'h',num:1},
{p:'You hear "melk". Enter the Dutch word (4).',a:['melk'],len:4,h:'Milk.',m:'melk',r:'Melk = milk.',skill:'skill-00D-A',signal:'recognition',x:0,y:2,dir:'h',num:2}
]}]},
{id:'find-use',name:'Find & Use',category:'vocabulary',desc:'Word search. Select start and end letters (touch/mouse/keyboard). Finding = recognition; then hide the grid and recall independently — scored separately.',versions:[
{id:'word-list',title:'Visible word list',items:[
{p:'Find BROODJES (8 letters, horizontal).',a:['broodjes'],len:8,h:'Plural of broodje.',m:'broodjes',r:'Broodjes = rolls.',skill:'skill-05-A',signal:'recognition',dir:'h'},
{p:'Find APPEL (5 letters, vertical).',a:['appel'],len:5,h:'Apple.',m:'appel',r:'Appel = apple.',skill:'skill-05-A',signal:'recognition',dir:'v'}
]},
{id:'meaning',title:'Meaning clues',items:[
{p:'Clue: "milk" — find the Dutch word.',a:['melk'],len:4,h:'De melk.',m:'melk',r:'Melk = milk.',skill:'skill-00D-A',signal:'recognition',dir:'h'},
{p:'Clue: "bread" — find the Dutch word.',a:['brood'],len:5,h:'Het brood.',m:'brood',r:'Brood = bread.',skill:'skill-00D-A',signal:'recognition',dir:'h'}
]},
{id:'audio',title:'Audio clues',items:[
{p:'You hear "vis". Find it in the grid.',a:['vis'],len:3,h:'Fish.',m:'vis',r:'Vis = fish.',skill:'skill-00D-A',signal:'recognition',dir:'h'},
{p:'You hear "water". Find it in the grid.',a:['water'],len:5,h:'Water.',m:'water',r:'Water = water.',skill:'skill-00D-A',signal:'recognition',dir:'h'}
]},
{id:'fill-in-blank',title:'Fill-in-the-blank clues',items:[
{p:'"Twee ___, alstublieft."',a:['broodjes'],len:8,h:'Rolls.',m:'broodjes',r:'Two rolls.',skill:'skill-05-B',signal:'usedInContext',dir:'h'}
]}]},
{id:'service-desk',name:'Service Desk',category:'conversation',desc:'Branching conversation. Give one intent; an acceptable alternate advances, a missing detail asks to clarify.',versions:[
{id:'clinic',title:'Clinic',items:[
{p:'Receptionist: "Waar heeft u last van?" Say your symptom and since when.',a:['ik heb','sinds','buikpijn','keelpijn','maandag','gisteren'],h:'Ik heb sinds ...',m:'Ik heb sinds maandag keelpijn.',r:'Symptom plus start date.',skill:'skill-11-A',signal:'usedInContext'},
{p:'Receptionist offers Tuesday half drie. You cannot. Propose Wednesday.',a:['dinsdag kan ik niet','kan het woensdag'],h:'Decline then propose.',m:'Dinsdag kan ik niet. Kan het woensdag?',r:'Decline plus alternative.',skill:'skill-10-B',signal:'usedInContext'},
{p:'Receptionist: "Waarmee kan ik u helpen?"',a:['ik bel om een afspraak te maken','afspraak'],h:'Say why you call.',m:'Ik bel om een afspraak te maken.',r:'Purpose of call.',skill:'skill-11B',signal:'usedInContext'}
]},
{id:'salon',title:'Salon',items:[
{p:'Ask for Friday at eleven.',a:['vrijdag','elf','uur','langskomen','afspraak'],h:'Kan ik vrijdag om elf uur langskomen?',m:'Kan ik vrijdag om elf uur langskomen?',r:'Appointment request.',skill:'skill-10-B',signal:'usedInContext'},
{p:'Decline Thursday; propose Friday.',a:['donderdag kan ik niet','kan het vrijdag'],h:'Donderdag kan ik niet. Kan het vrijdag?',m:'Donderdag kan ik niet. Kan het vrijdag?',r:'Polite alternative.',skill:'skill-08-B',signal:'usedInContext'}
]},
{id:'store-returns',title:'Store returns',items:[
{p:'Say the jacket is too small and ask to exchange it.',a:['te klein','ruilen','kan ik hem ruilen'],h:'Deze jas is te klein. Kan ik hem ruilen?',m:'Deze jas is te klein. Kan ik hem ruilen?',r:'Problem plus request.',skill:'skill-14-A',signal:'usedInContext'},
{p:'The clerk asks for the receipt. Say you have it.',a:['bon','alstublieft','ja'],h:'Ja, de bon, alstublieft.',m:'Ja, de bon, alstublieft.',r:'Confirming receipt.',skill:'skill-14-A',signal:'usedInContext'}
]},
{id:'public-service',title:'Public-service counter',items:[
{p:'Confirm your appointment and what you bring.',a:['paspoort','brief','neem','mee','maandag'],h:'Ik neem mijn paspoort en de brief mee.',m:'Ik neem mijn paspoort en de brief mee.',r:'Items confirmed.',skill:'skill-16-B',signal:'usedInContext'},
{p:'The appointment moves to twelve. Confirm.',a:['twaalf','uur','dinsdag'],h:'Ik kom dinsdag om twaalf uur.',m:'Ik kom dinsdag om twaalf uur.',r:'Updated time.',skill:'skill-16-B',signal:'usedInContext'}
]}]},
{id:'sentence-builder',name:'Sentence Builder',category:'sentence order',desc:'Arrange shuffled chips by tap/click (drag alternative via move). Undo/Clear/Check. Then type a fresh sentence independently.',versions:[
{id:'polite-requests',title:'Polite requests',items:[
{p:'Build: "Kan ik vrijdag om elf uur langskomen?"',a:['kan ik vrijdag om elf uur langskomen'],chips:['Kan','ik','vrijdag','om','elf','uur','langskomen','?'],h:'Modal verb first.',m:'Kan ik vrijdag om elf uur langskomen?',r:'Modal verb first.',skill:'skill-10-B',signal:'recalled'},
{p:'Build: "Mag ik de rekening?"',a:['mag ik de rekening'],chips:['Mag','ik','de','rekening','?'],h:'Mag ik ...?',m:'Mag ik de rekening?',r:'Polite request.',skill:'skill-03-B',signal:'recalled'}
]},
{id:'time-first',title:'Time-first clauses',items:[
{p:'Build: "Om acht uur fiets ik naar mijn werk."',a:['om acht uur fiets ik naar mijn werk'],chips:['Om','acht','uur','fiets','ik','naar','mijn','werk','.'],h:'Time first, then verb.',m:'Om acht uur fiets ik naar mijn werk.',r:'Time-first word order.',skill:'skill-06-B',signal:'recalled'},
{p:'Build: "Morgen ben ik thuis."',a:['morgen ben ik thuis'],chips:['Morgen','ben','ik','thuis','.'],h:'Time first.',m:'Morgen ben ik thuis.',r:'Verb after time phrase.',skill:'skill-12-B',signal:'recalled'}
]},
{id:'subordinate',title:'Subordinate clauses',items:[
{p:'Build: "Ik ga naar huis, want ik ben moe."',a:['ik ga naar huis, want ik ben moe'],chips:['Ik','ga','naar','huis','want','ik','ben','moe','.'],h:'Want keeps main-clause order.',m:'Ik ga naar huis, want ik ben moe.',r:'Want = because.',skill:'skill-15-B',signal:'recalled'}
]}]},
{id:'platform-detective',name:'Platform Detective',category:'listening',desc:'Listen to an announcement, select platform or departure. Dynamic options; no transcript during independent listening.',versions:[
{id:'platform-change',title:'Platform change',items:[
{p:'Announcement: "De trein naar Utrecht vertrekt vandaag niet van spoor drie, maar van spoor vijf." Which track now?',a:['spoor vijf','5','vijf'],h:'Niet van spoor drie, maar van spoor vijf.',m:'Spoor vijf.',r:'Track five.',skill:'skill-09-A',signal:'recognition'},
{p:'Announcement: "De trein naar Leiden vertrekt van spoor twee." Which track?',a:['spoor twee','2','twee'],h:'Spoor twee.',m:'Spoor twee.',r:'Track two.',skill:'skill-09-A',signal:'recognition'},
{p:'Announcement: "De trein naar Utrecht vertrekt van spoor zeven." Which track?',a:['spoor zeven','7','zeven'],h:'Spoor zeven.',m:'Spoor zeven.',r:'Track seven.',skill:'skill-09-A',signal:'recognition'}
]},
{id:'delay',title:'Delay',items:[
{p:'"De vertrektijd blijft tien uur twintig." What time?',a:['tien uur twintig','10:20'],h:'Time remains the same.',m:'Tien uur twintig.',r:'10:20.',skill:'skill-09-A',signal:'recognition'},
{p:'"De trein vertrekt uit het station." Where from?',a:['station'],h:'Where from.',m:'station',r:'Station.',skill:'skill-09-A',signal:'recognition'}
]},
{id:'destination-swap',title:'Destination swap',items:[
{p:'"De trein naar Utrecht — maar van spoor vijf." Destination?',a:['utrecht'],h:'Naar = destination.',m:'Utrecht.',r:'Utrecht.',skill:'skill-09-A',signal:'recognition'}
]}]},
{id:'market-basket',name:'Market Basket',category:'listening',desc:'Hear or read an order; add/remove products and quantities. Validate the whole basket including unnecessary items.',versions:[
{id:'bakery',title:'Bakery',items:[
{p:'Order: "Twee broodjes en ——n appel, alstublieft." Basket?',items:[{id:'broodjes',dutch:'broodjes',meaning:'bread rolls',qty:2},{id:'appel',dutch:'appel',meaning:'apple',qty:1}],h:'Two rolls, one apple.',m:'2 broodjes, 1 appel.',r:'Specific quantities.',skill:'skill-05-A',signal:'usedInContext'},
{p:'Order: "Drie appels en ——n broodje, graag." Basket?',items:[{id:'appel',dutch:'appel',meaning:'apples',qty:3},{id:'broodje',dutch:'broodje',meaning:'bread roll',qty:1}],h:'Three apples, one roll.',m:'3 appels, 1 broodje.',r:'Three apples, one roll.',skill:'skill-05-A',signal:'usedInContext'}
]},
{id:'grocery',title:'Grocery list',items:[
{p:'Order: "Melk en brood, alstublieft." Basket?',items:[{id:'melk',dutch:'melk',meaning:'milk',qty:1},{id:'brood',dutch:'brood',meaning:'bread',qty:1}],h:'Milk and bread.',m:'Melk en brood.',r:'Two items.',skill:'skill-00D-B',signal:'usedInContext'}
]},
{id:'cafe',title:'Caf— order',items:[
{p:'Order: "Ik wil graag een thee. Mag ik de rekening?"',items:[{id:'thee',dutch:'thee',meaning:'tea',qty:1},{id:'rekening',dutch:'rekening',meaning:'bill',qty:1}],h:'Tea and the bill.',m:'Thee en rekening.',r:'Drink plus bill.',skill:'skill-03-A',signal:'usedInContext'}
]}]},
{id:'message-repair',name:'Message Repair',category:'writing',desc:'Edit a flawed message. Retry allowed after a cue; highlight the mistake; model only after a failed retry.',versions:[
{id:'word-order',title:'Word order',items:[
{p:'Fix: "Morgen ik werk thuis."',a:['morgen werk ik thuis'],h:'Verb after time phrase.',m:'Morgen werk ik thuis.',r:'Time-first: verb comes second.',skill:'skill-12-B',signal:'recalled'},
{p:'Fix: "Ik heet Ada woon ik in Lagos."',a:['ik heet ada. ik woon in lagos','ik heet ada en ik woon in lagos'],h:'Two sentences or use en.',m:'Ik heet Ada. Ik woon in Lagos.',r:'Separate the ideas.',skill:'skill-01-B',signal:'recalled'}
]},
{id:'verb-form',title:'Verb form',items:[
{p:'Fix: "Ik wil graag maken een afspraak."',a:['ik wil graag een afspraak maken'],h:'Infinitive at the end.',m:'Ik wil graag een afspraak maken.',r:'Maken goes last.',skill:'skill-10-B',signal:'recalled'},
{p:'Fix: "Ik ben sinds maandag keelpijn."',a:['ik heb sinds maandag keelpijn'],h:'Ik heb ...',m:'Ik heb sinds maandag keelpijn.',r:'Heb introduces the symptom.',skill:'skill-11-B',signal:'recalled'}
]},
{id:'missing-details',title:'Missing practical details',items:[
{p:'Fix: "Kan ik vrijdag." (missing time)',a:['kan ik vrijdag om elf uur','kan ik vrijdag om tien uur'],h:'Add a time.',m:'Kan ik vrijdag om elf uur?',r:'Day plus time.',skill:'skill-10-B',signal:'recalled'}
]}]},
{id:'map-quest',name:'Map Quest',category:'reading',desc:'Illustrated neighbourhood map. Directional buttons / keyboard. Validate route, landmarks and destination.',versions:[
{id:'follow-spoken',title:'Follow spoken directions',items:[
{p:'Start at the square. "Ga rechtdoor, sla bij de bakker linksaf." Where now?',a:['bakker','linksaf','apotheek'],h:'Straight, then left at the bakery.',m:'At the bakery, turned left.',r:'Waypoint plus direction.',skill:'skill-04-A',signal:'usedInContext',start:{r:0,c:0},route:[{r:1,c:0},{r:1,c:1}],dest:{r:1,c:1},landmarks:['bakker']},
{p:'"Sla bij de supermarkt rechtsaf." Then where?',a:['supermarkt','rechtsaf'],h:'Right at the supermarket.',m:'Right at the supermarket.',r:'Waypoint.',skill:'skill-04-A',signal:'usedInContext',start:{r:1,c:1},route:[{r:1,c:2}],dest:{r:1,c:2},landmarks:['supermarkt']}
]},
{id:'read-directions',title:'Read directions',items:[
{p:'Text route: "Ga rechtdoor. De apotheek is naast de supermarkt."',a:['rechtdoor','naast','supermarkt'],h:'Straight; next to.',m:'Straight, next to the supermarket.',r:'Read and follow.',skill:'skill-04-A',signal:'recognition',start:{r:0,c:0},route:[{r:1,c:0}],dest:{r:1,c:0},landmarks:['apotheek','supermarkt']}
]},
{id:'write-route',title:'Write a short route',items:[
{p:'Write directions to the station.',a:['rechtdoor','rechtsaf','station'],h:'Ga rechtdoor. Sla rechtsaf.',m:'Ga rechtdoor. Sla bij het station rechtsaf.',r:'Two steps.',skill:'skill-04-B',signal:'usedInContext',start:{r:0,c:0},route:[{r:1,c:0},{r:1,c:1}],dest:{r:1,c:1},landmarks:['station']}
]}]},
{id:'phrase-pairs',name:'Phrase Pairs',category:'vocabulary',desc:'Two card groups. Match stays visible; incorrect resets after feedback. After all pairs, hide and recall independently.',versions:[
{id:'dutch-english',title:'Dutch—English',items:[
{p:'Waar woon je?',a:['where do you live'],h:'Asking about home.',m:'Where do you live?',r:'Waar woon je?',skill:'skill-01-A',signal:'recognition'},
{p:'Ik heet —',a:['my name is'],h:'Giving your name.',m:'My name is —',r:'Ik heet —',skill:'skill-01-A',signal:'recognition'},
{p:'Goedemorgen',a:['good morning'],h:'Morning greeting.',m:'Good morning.',r:'Goedemorgen.',skill:'skill-00A-A',signal:'recognition'},
{p:'Dinsdag',a:['tuesday'],h:'A day.',m:'Tuesday.',r:'Dinsdag.',skill:'skill-02-A',signal:'recognition'},
{p:'Bedankt',a:['thank you'],h:'Thanks.',m:'Thank you.',r:'Bedankt.',skill:'skill-00C-B',signal:'recognition'}
]},
{id:'audio-meaning',title:'Audio—meaning',items:[
{p:'You hear "goedemorgen." Meaning?',a:['good morning'],h:'Morning.',m:'Good morning.',r:'Goedemorgen.',skill:'skill-00A-A',signal:'recognition'},
{p:'You hear "bedankt." Meaning?',a:['thank you'],h:'Thanks.',m:'Thank you.',r:'Bedankt.',skill:'skill-00C-B',signal:'recognition'}
]},
{id:'situation-reply',title:'Situation—reply',items:[
{p:'Situation: ordering tea.',a:['ik wil graag een thee','mag ik een thee'],h:'Ik wil graag —',m:'Ik wil graag een thee.',r:'Polite order.',skill:'skill-03-A',signal:'recognition'},
{p:'Situation: asking the bill.',a:['mag ik de rekening'],h:'Mag ik —?',m:'Mag ik de rekening?',r:'Asking for the bill.',skill:'skill-03-B',signal:'recognition'}
]}]},
{id:'calendar-clash',name:'Calendar Clash',category:'listening',desc:'Weekly calendar. Validate slot + Dutch response separately. Decline and suggest alternative.',versions:[
{id:'free-slot',title:'Find a free slot',items:[
{p:'Tuesday 14:30 or 15:30? Lesson starts at half drie.',a:['14:30','dinsdag om half drie'],h:'Half drie = 2:30.',m:'Dinsdag om half drie.',r:'Correct slot.',skill:'skill-02-B',signal:'usedInContext'},
{p:'Thursday half elf = ?',a:['10:30','donderdag om half elf'],h:'Half toward eleven.',m:'Donderdag om half elf.',r:'10:30.',skill:'skill-02-A',signal:'usedInContext'}
]},
{id:'decline-alternative',title:'Decline and suggest alternative',items:[
{p:'Saturday invite; you cannot. Propose Sunday.',a:['zaterdag kan ik niet','kan het zondag'],h:'Decline then propose.',m:'Zaterdag kan ik niet. Kan het zondag?',r:'Decline plus alternative.',skill:'skill-08-B',signal:'usedInContext'},
{p:'Wednesday busy; propose Thursday.',a:['woensdag kan ik niet','kan het donderdag'],h:'Woensdag kan ik niet.',m:'Woensdag kan ik niet. Kan het donderdag?',r:'New day.',skill:'skill-08-B',signal:'usedInContext'}
]},
{id:'schedule-change',title:'Schedule change',items:[
{p:'Appointment moves to Wednesday 10:00. Confirm.',a:['woensdag','tien uur','ja'],h:'Ja, woensdag om tien uur.',m:'Ja, woensdag om tien uur.',r:'Confirmed.',skill:'skill-10-B',signal:'usedInContext'}
]}]},
{id:'story-sequence',name:'Story Sequence',category:'comprehension',desc:'Rearrange events with drag or move buttons. Hide, then retell in Dutch.',versions:[
{id:'picture-cards',title:'Picture cards',items:[
{p:'Order: get up, breakfast, cycle to work.',a:['opstaan','ontbijten','fietsen'],h:'Time markers: om zeven uur, daarna, om acht uur.',m:'Up, breakfast, cycle.',r:'Sequence kept.',skill:'skill-06-A',signal:'recognition',order:['opstaan','ontbijten','fietsen']},
{p:'Order: class, then practise.',a:['les','geoefend'],h:'Gisteren eerst de les, daarna oefenen.',m:'Class first, then practise.',r:'Order kept.',skill:'skill-13-A',signal:'recognition',order:['les','geoefend']}
]},
{id:'written-fragments',title:'Written fragments',items:[
{p:'"Om acht uur fiets ik naar mijn werk." What happens at eight?',a:['fietsen','werk'],h:'Cycling to work.',m:'Cycling to work.',r:'Activity at eight.',skill:'skill-06-A',signal:'recognition',order:['fietsen','werk']},
{p:'"Daarna heb ik met een klasgenoot geoefend." What after class?',a:['oefenen','klasgenoot'],h:'Practised with a classmate.',m:'Practised with a classmate.',r:'Later activity.',skill:'skill-13-A',signal:'recognition',order:['oefenen','klasgenoot']}
]},
{id:'audio-fragments',title:'Audio fragments',items:[
{p:'You hear: "Ik sta om zeven uur op." First event?',a:['opstaan','zeven uur'],h:'Getting up.',m:'Getting up at seven.',r:'First event.',skill:'skill-06-A',signal:'recognition',order:['opstaan','zeven uur']}
]}]}
];
