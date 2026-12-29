import { VOCAB, GRAMMAR, PRONUNCIATION, SENTENCES, CONVERSATIONS, READING } from './knowledge.js';

export var MODULES=[
 {id:'00A',title:'Hear and repeat',level:'Pre-A1',goal:'Separate syllables, greetings, basic Dutch vowel contrasts',game:'phrase-pairs',available:true},
 {id:'00B',title:'Letters and numbers',level:'Pre-A1',goal:'Spell your name and understand digits in short groups',game:'phrase-pairs',available:true},
 {id:'00C',title:'First instructions',level:'Pre-A1',goal:'Learn luister, lees, schrijf, spreek, opnieuw and langzaam',game:'service-desk',available:true},
 {id:'00D',title:'First food and drink words',level:'Pre-A1',goal:'Hear, recognize and say water, melk, brood and vis',game:'find-use',available:true},
 {id:'01',title:'Introduce yourself',level:'A1',goal:'Give your name and city and ask for the other person\'s name',game:'phrase-pairs',available:true},
 {id:'02',title:'Numbers, dates and time',level:'A1',goal:'Confirm a day and time for a short appointment',game:'calendar-clash',available:true},
 {id:'03',title:'Food and caf—s',level:'A1',goal:'Order a drink and ask for the bill',game:'market-basket',available:true},
 {id:'04',title:'Directions',level:'A1',goal:'Follow and give two simple directions',game:'map-quest',available:true},
 {id:'05',title:'Shops and quantities',level:'A1',goal:'Order the right quantity and ask the total',game:'find-use',available:true},
 {id:'06',title:'Daily routines',level:'A1',goal:'Understand the order of activities and describe a routine',game:'story-sequence',available:true},
 {id:'07',title:'Home and family',level:'A1',goal:'Understand a basic description of a home and describe a place',game:'clue-grid',available:true},
 {id:'08',title:'Plans and invitations',level:'A1',goal:'Respond to an invitation and propose another time',game:'calendar-clash',available:true},
 {id:'09',title:'Train and bus travel',level:'A2',goal:'Act on a platform change and ask where to board',game:'platform-detective',available:true},
 {id:'10',title:'Appointments',level:'A2',goal:'Book or move a routine appointment',game:'service-desk',available:true},
 {id:'11',title:'Health and help',level:'A2',goal:'Tell a receptionist what hurts and for how long',game:'service-desk',available:true},
 {id:'12',title:'Housing repairs',level:'A2',goal:'Write a short message reporting a fault and saying when you are available',game:'message-repair',available:true},
 {id:'13',title:'Work and study',level:'A2',goal:'Understand and report completed actions',game:'story-sequence',available:true},
 {id:'14',title:'Returns and services',level:'A2',goal:'Explain a problem and request an exchange',game:'claim-square',available:true},
 {id:'15',title:'Social conversations',level:'A2',goal:'Decline a plan and give a short reason',game:'sentence-builder',available:true},
 {id:'16',title:'Public services',level:'A2',goal:'Understand a notice and confirm what to bring',game:'route-climb',available:true},
];

export var BRIEFS=[
 {id:'17',title:'B1 stories',outcome:'Smooth past narration, earlier and later events'},
 {id:'18',title:'B1 workplace',outcome:'Clarify instructions and ask for missing details'},
 {id:'19',title:'B1 tenancy and services',outcome:'Explain a complaint and suggest a solution'},
 {id:'20',title:'B1 news and community',outcome:'Identify main idea, details and contrast'},
 {id:'21',title:'B1 plans and advice',outcome:'Conditions, possibilities and reasons'},
 {id:'22',title:'B1 applications',outcome:'Write an inquiry and respond to an interview prompt'},
 {id:'23',title:'B2 argument',outcome:'Claim, counterclaim, concession and evidence'},
 {id:'24',title:'B2 reports and data',outcome:'Read basic statistics, describe trends and qualifier limits'},
 {id:'25',title:'B2 collaboration',outcome:'Negotiate responsibilities and deadlines'},
 {id:'26',title:'B2 long-form listening',outcome:'Track structure, speaker stance and supporting points'},
 {id:'27',title:'B2 formal writing',outcome:'Organize a proposal, recommendation or complaint'},
 {id:'28',title:'B2 Dutch variation',outcome:'Understand differences in phrasing and pace across Dutch varieties'},
 {id:'29',title:'C1 source synthesis',outcome:'Compare claims, evidence and scope across sources'},
 {id:'30',title:'C1 academic discussion',outcome:'Summarize methods and question assumptions'},
 {id:'31',title:'C1 professional brief',outcome:'Change style for expert and public audiences'},
 {id:'32',title:'C1 implied meaning',outcome:'Identify indirect disagreement, stance and implication'},
 {id:'33',title:'C1 structured mediation',outcome:'Resolve misunderstanding while preserving both sides'},
 {id:'34',title:'C1 extended writing',outcome:'Revise argument, transitions and hedges'},
 {id:'35',title:'C2 precise synthesis',outcome:'Reconcile conflicting evidence and make fine distinctions'},
 {id:'36',title:'C2 pragmatic control',outcome:'Handle irony, ambiguity and diplomatic language'},
 {id:'37',title:'C2 complex narrative',outcome:'Track perspective, structure and stylistic choices'},
 {id:'38',title:'C2 expert-to-public',outcome:'Preserve qualifications when explaining specialist material'},
 {id:'39',title:'C2 extended argument',outcome:'Address challenges and qualify conclusions in real time'},
 {id:'40',title:'C2 portfolio',outcome:'Combine advanced receptive, productive and interaction tasks'}
];

// Authored lesson content keyed by module id. Each module has lesson types A and B.
// Every task has: accepted answers, hint, model answer, reason, and skill.
var LESSON_CONTENT={
 '00A':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Hallo. Goedemorgen."',accepted:['goedemorgen'],hint:'Goedemorgen = good morning.',model:'Goedemorgen.',signal:'recognition',skill:'skill-00A-A'},
   {type:'guide',exerciseType:'recall',prompt:'Say "Goedemorgen."',accepted:['goedemorgen'],hint:'Copy the morning greeting.',model:'Goedemorgen.',signal:'recalled',skill:'skill-00A-A'},
   {type:'remove',exerciseType:'audio',prompt:'Pick goedemorgen when spoken among goedenavond.',accepted:['goedemorgen'],hint:'Goedemorgen = good morning.',model:'Goedemorgen.',signal:'recognition',skill:'skill-00A-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Goedenmiddag."',accepted:['goedenmiddag'],hint:'Goedenmiddag = good afternoon.',model:'Goedenmiddag.',signal:'recognition',skill:'skill-00A-B'},
   {type:'guide',exerciseType:'recall',prompt:'Say "Goedenmiddag."',accepted:['goedenmiddag'],hint:'Copy the afternoon greeting.',model:'Goedenmiddag.',signal:'recalled',skill:'skill-00A-B'},
   {type:'remove',exerciseType:'audio',prompt:'Pick goedenmiddag when spoken among goedenavond.',accepted:['goedenmiddag'],hint:'Goedenmiddag = good afternoon.',model:'Goedenmiddag.',signal:'recognition',skill:'skill-00A-B',unseen:true}
  ]
 },
 '00B':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Twee, vier, zes."',accepted:['246'],hint:'Type the digits in order.',model:'246',signal:'recognition',skill:'skill-00B-A'},
   {type:'guide',exerciseType:'recall',prompt:'Type the three digits you hear as a number.',accepted:['246'],hint:'Two four six.',model:'246',signal:'recalled',skill:'skill-00B-A'},
   {type:'remove',exerciseType:'recall',prompt:'Delayed: "Drie, vijf, acht" — type the digits.',accepted:['358'],hint:'Three five eight.',model:'358',signal:'retained',skill:'skill-00B-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Eén, drie, vijf."',accepted:['135'],hint:'Type the digits in order.',model:'135',signal:'recognition',skill:'skill-00B-B'},
   {type:'guide',exerciseType:'recall',prompt:'Type the three digits you hear as a number.',accepted:['135'],hint:'One three five.',model:'135',signal:'recalled',skill:'skill-00B-B'},
   {type:'remove',exerciseType:'recall',prompt:'Delayed: "Twee, vier, zeven" — type the digits.',accepted:['247'],hint:'Two four seven.',model:'247',signal:'retained',skill:'skill-00B-B',unseen:true}
  ]
 },
 '00C':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister. Zeg hallo.',accepted:['hallo'],hint:'Zeg hallo = say hello.',model:'Hallo.',signal:'recognition',skill:'skill-00C-A'},
   {type:'guide',exerciseType:'recall',prompt:'Say bedankt.',accepted:['bedankt'],hint:'Bedankt = thank you.',model:'Bedankt.',signal:'recalled',skill:'skill-00C-A'},
   {type:'remove',exerciseType:'audio',prompt:'Follow: "Luister. Zeg bedankt" — say it.',accepted:['bedankt'],hint:'Say bedankt.',model:'Bedankt.',signal:'recognition',skill:'skill-00C-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister. Zeg alstublieft.',accepted:['alstublieft'],hint:'Zeg alstublieft = say please / here you are.',model:'Alstublieft.',signal:'recognition',skill:'skill-00C-B'},
   {type:'guide',exerciseType:'recall',prompt:'Say "Tot ziens."',accepted:['tot ziens'],hint:'Tot ziens = goodbye.',model:'Tot ziens.',signal:'recalled',skill:'skill-00C-B'},
   {type:'remove',exerciseType:'audio',prompt:'Follow: "Luister. Zeg tot ziens" — say it.',accepted:['tot ziens'],hint:'Say tot ziens.',model:'Tot ziens.',signal:'recognition',skill:'skill-00C-B',unseen:true}
  ]
 },
 '00D':{
  A:[
   {type:'introduce',exerciseType:'picture',prompt:'Select the picture for each word: water, melk, brood, vis.',accepted:['water','melk','brood','vis'],hint:'Match sound to picture.',model:'water — melk — brood — vis',signal:'recognition',skill:'skill-00D-A'},
   {type:'guide',exerciseType:'recall',prompt:'Name the loaf: brood. Then ask for water politely.',accepted:['brood','mag ik wat water'],hint:'Brood = bread.',model:'brood. Mag ik wat water, alstublieft?',signal:'usedInContext',skill:'skill-00D-B'},
   {type:'remove',exerciseType:'audio',prompt:'Play "Mag ik wat melk en brood?" and choose both items.',accepted:['melk','brood'],hint:'Choose milk and bread.',model:'melk, brood',signal:'recognition',skill:'skill-00D-B',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Ik drink water."',accepted:['ik drink water','water','drink'],hint:'Ik drink water = I drink water.',model:'Ik drink water.',signal:'recognition',skill:'skill-00D-B'},
   {type:'guide',exerciseType:'recall',prompt:'Say "I drink milk." in Dutch.',accepted:['ik drink melk'],hint:'Melk = milk.',model:'Ik drink melk.',signal:'recalled',skill:'skill-00D-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Ik eet vis." — what is the speaker eating?',accepted:['vis','ik eet vis'],hint:'Vis = fish.',model:'Vis.',signal:'recognition',skill:'skill-00D-B',unseen:true}
  ]
 },
 '01':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Ik heet Ana."',accepted:['ik heet ana','ik heet Ana'],hint:'Ik heet = my name is.',model:'Ik heet Ana.',reason:'Heet comes from heten, meaning to be called.',signal:'recognition',skill:'skill-01-A'},
   {type:'guide',exerciseType:'recall',prompt:'Say your name: "Ik heet ..."',accepted:['ik heet','ik heet ana','ik heet Ana'],hint:'Use Ik heet followed by your name.',model:'Ik heet Ana.',signal:'recalled',skill:'skill-01-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Hoe heet jij?" — answer with your name.',accepted:['ik heet','ik heet ana','ik heet Ana'],hint:'Say Ik heet + your name.',model:'Ik heet Ana.',signal:'recognition',skill:'skill-01-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Waar woon jij?"',accepted:['waar woon jij','waar woon je'],hint:'Waar woon jij = where do you live.',model:'Waar woon jij?',signal:'recognition',skill:'skill-01-B'},
   {type:'guide',exerciseType:'recall',prompt:'Ask "Where do you live?" in Dutch.',accepted:['waar woon jij','waar woon je'],hint:'Waar = where, woon = live, jij = you.',model:'Waar woon jij?',signal:'recalled',skill:'skill-01-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Ik woon in Leiden." — what city is mentioned?',accepted:['leiden'],hint:'The city after in.',model:'Leiden.',signal:'recognition',skill:'skill-01-B',unseen:true}
  ]
 },
 '02':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Dinsdag om half drie."',accepted:['dinsdag','dinsdag om half drie','half drie'],hint:'Half drie = 2:30.',model:'Dinsdag om half drie.',signal:'recognition',skill:'skill-02-A'},
   {type:'guide',exerciseType:'recall',prompt:'Say "Tuesday at 2:30" in Dutch.',accepted:['dinsdag om half drie'],hint:'Dinsdag = Tuesday, om half drie = at 2:30.',model:'Dinsdag om half drie.',signal:'recalled',skill:'skill-02-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Vrijdag om tien uur." — what time?',accepted:['tien uur','vrijdag om tien uur'],hint:'Om + clock time.',model:'Tien uur.',signal:'recognition',skill:'skill-02-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Kan het woensdag?"',accepted:['kan het woensdag'],hint:'Kan het = can it / what about.',model:'Kan het woensdag?',signal:'recognition',skill:'skill-02-B'},
   {type:'guide',exerciseType:'recall',prompt:'Propose Wednesday as an alternative day.',accepted:['kan het woensdag'],hint:'Use kan het + day.',model:'Kan het woensdag?',signal:'recalled',skill:'skill-02-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Donderdag kan ik niet." — what does the speaker mean?',accepted:['donderdag kan ik niet'],hint:'Polite decline on Thursday.',model:'Donderdag kan ik niet.',signal:'recognition',skill:'skill-02-B',unseen:true}
  ]
 },
 '03':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Mag ik wat water?"',accepted:['mag ik wat water'],hint:'Mag ik wat = may I have some.',model:'Mag ik wat water?',signal:'recognition',skill:'skill-03-A'},
   {type:'guide',exerciseType:'recall',prompt:'Ask "May I have some water?" in Dutch.',accepted:['mag ik wat water'],hint:'Mag ik wat water.',model:'Mag ik wat water?',signal:'recalled',skill:'skill-03-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Ik wil graag een thee." — what is being ordered?',accepted:['thee','ik wil graag een thee'],hint:'Thee = tea.',model:'Thee.',signal:'recognition',skill:'skill-03-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Mag ik de rekening?"',accepted:['mag ik de rekening','rekening'],hint:'Mag ik de rekening = may I have the bill.',model:'Mag ik de rekening?',signal:'recognition',skill:'skill-03-B'},
   {type:'guide',exerciseType:'recall',prompt:'Ask for the bill in Dutch.',accepted:['mag ik de rekening','rekening'],hint:'De rekening = the bill.',model:'Mag ik de rekening?',signal:'recalled',skill:'skill-03-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Dat is vier euro vijftig." — how much?',accepted:['vier euro vijftig','4.50','vier euro'],hint:'Vijftig = 50 cents.',model:'Vier euro vijftig.',signal:'recognition',skill:'skill-03-B',unseen:true}
  ]
 },
 '04':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Ga rechtdoor."',accepted:['ga rechtdoor','rechtdoor'],hint:'Rechtdoor = straight ahead.',model:'Ga rechtdoor.',signal:'recognition',skill:'skill-04-A'},
   {type:'guide',exerciseType:'recall',prompt:'Say "Go straight ahead" in Dutch.',accepted:['ga rechtdoor','rechtdoor'],hint:'Ga = go, rechtdoor = straight ahead.',model:'Ga rechtdoor.',signal:'recalled',skill:'skill-04-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Sla linksaf." — what direction?',accepted:['sla linksaf','linksaf'],hint:'Linksaf = turn left.',model:'Linksaf.',signal:'recognition',skill:'skill-04-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Van welk spoor vertrekt de trein?"',accepted:['van welk spoor','spoor'],hint:'Van welk spoor = from which track.',model:'Van welk spoor vertrekt de trein?',signal:'recognition',skill:'skill-04-B'},
   {type:'guide',exerciseType:'recall',prompt:'Ask "From which track does the train leave?"',accepted:['van welk spoor','van welk spoor vertrekt de trein'],hint:'Use van welk spoor.',model:'Van welk spoor vertrekt de trein?',signal:'recalled',skill:'skill-04-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "De trein naar Utrecht vertrekt van spoor vijf." — which track?',accepted:['spoor vijf','vijf'],hint:'Spoor vijf = track five.',model:'Spoor vijf.',signal:'recognition',skill:'skill-04-B',unseen:true}
  ]
 },
 '05':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Twee broodjes, alstublieft."',accepted:['twee broodjes','broodjes'],hint:'Twee = two, broodjes = rolls.',model:'Twee broodjes, alstublieft.',signal:'recognition',skill:'skill-05-A'},
   {type:'guide',exerciseType:'recall',prompt:'Order two rolls in Dutch.',accepted:['twee broodjes','twee broodjes, alstublieft'],hint:'Twee broodjes.',model:'Twee broodjes, alstublieft.',signal:'recalled',skill:'skill-05-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Drie appels, graag." — how many apples?',accepted:['drie','drie appels'],hint:'Drie = three.',model:'Drie.',signal:'recognition',skill:'skill-05-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Wat is de prijs?"',accepted:['wat is de prijs','prijs'],hint:'Wat is de prijs = what is the price.',model:'Wat is de prijs?',signal:'recognition',skill:'skill-05-B'},
   {type:'guide',exerciseType:'recall',prompt:'Ask "What is the price?" in Dutch.',accepted:['wat is de prijs'],hint:'Prijs = price.',model:'Wat is de prijs?',signal:'recalled',skill:'skill-05-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Dat is te duur." — what does it mean?',accepted:['te duur','duur'],hint:'Duur = expensive.',model:'Te duur.',signal:'recognition',skill:'skill-05-B',unseen:true}
  ]
 },
 '06':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Ik sta om zeven uur op."',accepted:['ik sta om zeven uur op','zeven uur','opstaan'],hint:'Om zeven uur = at seven o clock.',model:'Ik sta om zeven uur op.',signal:'recognition',skill:'skill-06-A'},
   {type:'guide',exerciseType:'recall',prompt:'Say "I get up at seven" in Dutch.',accepted:['ik sta om zeven uur op'],hint:'Ik sta ... op = I get up.',model:'Ik sta om zeven uur op.',signal:'recalled',skill:'skill-06-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Daarna ontbijt ik." — what happens next?',accepted:['daarna','ontbijt ik','ontbijten'],hint:'Daarna = after that / then.',model:'Daarna.',signal:'recognition',skill:'skill-06-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Om acht uur fiets ik naar mijn werk."',accepted:['om acht uur fiets ik naar mijn werk','fietsen','werk'],hint:'Fiets ik naar mijn werk = I cycle to work.',model:'Om acht uur fiets ik naar mijn werk.',signal:'recognition',skill:'skill-06-B'},
   {type:'guide',exerciseType:'recall',prompt:'Say "I cycle to work at eight" in Dutch.',accepted:['om acht uur fiets ik naar mijn werk'],hint:'Use om acht uur fiets ik naar mijn werk.',model:'Om acht uur fiets ik naar mijn werk.',signal:'recalled',skill:'skill-06-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Ik werk van negen tot vijf." — what are the hours?',accepted:['van negen tot vijf','negen','vijf'],hint:'Van ... tot = from ... to.',model:'Van negen tot vijf.',signal:'recognition',skill:'skill-06-B',unseen:true}
  ]
 },
 '07':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Ik woon in een huis."',accepted:['ik woon in een huis','huis','woon'],hint:'Ik woon = I live, huis = house.',model:'Ik woon in een huis.',signal:'recognition',skill:'skill-07-A'},
   {type:'guide',exerciseType:'recall',prompt:'Say "I live in a house" in Dutch.',accepted:['ik woon in een huis'],hint:'Ik woon in een huis.',model:'Ik woon in een huis.',signal:'recalled',skill:'skill-07-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Er is een keuken." — what room is mentioned?',accepted:['keuken','er is een keuken'],hint:'Keuken = kitchen.',model:'Keuken.',signal:'recognition',skill:'skill-07-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Mijn moeder heet Lena."',accepted:['mijn moeder heet lena','moeder','heet'],hint:'Mijn moeder = my mother.',model:'Mijn moeder heet Lena.',signal:'recognition',skill:'skill-07-B'},
   {type:'guide',exerciseType:'recall',prompt:'Say "My mother is called Lena" in Dutch.',accepted:['mijn moeder heet lena'],hint:'Mijn moeder heet Lena.',model:'Mijn moeder heet Lena.',signal:'recalled',skill:'skill-07-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Ik heb een broer en een zus." — who?',accepted:['broer','zus','ik heb een broer en een zus'],hint:'Broer = brother, zus = sister.',model:'Broer en zus.',signal:'recognition',skill:'skill-07-B',unseen:true}
  ]
 },
 '08':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Zaterdag kan ik niet."',accepted:['zaterdag kan ik niet'],hint:'Zaterdag kan ik niet = I cannot on Saturday.',model:'Zaterdag kan ik niet.',signal:'recognition',skill:'skill-08-A'},
   {type:'guide',exerciseType:'recall',prompt:'Decline an invitation for Saturday.',accepted:['zaterdag kan ik niet'],hint:'Use zaterdag kan ik niet.',model:'Zaterdag kan ik niet.',signal:'recalled',skill:'skill-08-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Kan het zondag?" — what is proposed?',accepted:['kan het zondag','zondag'],hint:'Zondag = Sunday.',model:'Zondag.',signal:'recognition',skill:'skill-08-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Wil je samen naar de markt?"',accepted:['wil je samen naar de markt','samen'],hint:'Samen = together.',model:'Wil je samen naar de markt?',signal:'recognition',skill:'skill-08-B'},
   {type:'guide',exerciseType:'recall',prompt:'Ask "Do you want to go to the market together?"',accepted:['wil je samen naar de markt'],hint:'Use wil je samen naar de markt.',model:'Wil je samen naar de markt?',signal:'recalled',skill:'skill-08-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Niet van spoor drie, maar van spoor vijf." — what changed?',accepted:['spoor vijf','spoor drie'],hint:'Maar = but, van spoor vijf = from track five.',model:'Spoor vijf.',signal:'recognition',skill:'skill-08-B',unseen:true}
  ]
 },
 '09':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "De trein naar Utrecht vertrekt van spoor vijf."',accepted:['de trein naar utrecht vertrekt van spoor vijf','spoor vijf','utrecht'],hint:'Spoor vijf = track five.',model:'De trein naar Utrecht vertrekt van spoor vijf.',signal:'recognition',skill:'skill-09-A'},
   {type:'guide',exerciseType:'recall',prompt:'Say "The train to Utrecht leaves from track five."',accepted:['de trein naar utrecht vertrekt van spoor vijf'],hint:'Use de trein naar Utrecht vertrekt van spoor vijf.',model:'De trein naar Utrecht vertrekt van spoor vijf.',signal:'recalled',skill:'skill-09-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "De vertrektijd blijft tien uur twintig." — what time?',accepted:['tien uur twintig','10:20'],hint:'Blijft = remains / stays.',model:'Tien uur twintig.',signal:'recognition',skill:'skill-09-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Niet van spoor drie, maar van spoor vijf."',accepted:['niet van spoor drie maar van spoor vijf','spoor vijf'],hint:'Niet ... maar = not ... but.',model:'Niet van spoor drie, maar van spoor vijf.',signal:'recognition',skill:'skill-09-B'},
   {type:'guide',exerciseType:'recall',prompt:'Say "Not from track three, but from track five."',accepted:['niet van spoor drie maar van spoor vijf'],hint:'Use niet van spoor drie, maar van spoor vijf.',model:'Niet van spoor drie, maar van spoor vijf.',signal:'recalled',skill:'skill-09-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Waar stapt u in?" — what is being asked?',accepted:['waar stapt u in','stappen'],hint:'Waar stapt u in = where do you board.',model:'Waar stapt u in?',signal:'recognition',skill:'skill-09-B',unseen:true}
  ]
 },
 '10':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Ik bel om een afspraak te maken."',accepted:['ik bel om een afspraak te maken','afspraak','maken'],hint:'Afspraak maken = to make an appointment.',model:'Ik bel om een afspraak te maken.',signal:'recognition',skill:'skill-10-A'},
   {type:'guide',exerciseType:'recall',prompt:'Say "I am calling to make an appointment."',accepted:['ik bel om een afspraak te maken'],hint:'Use Ik bel om een afspraak te maken.',model:'Ik bel om een afspraak te maken.',signal:'recalled',skill:'skill-10-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Kunt u dinsdag om half drie?" — what is offered?',accepted:['dinsdag','dinsdag om half drie','half drie'],hint:'Dinsdag = Tuesday.',model:'Dinsdag om half drie.',signal:'recognition',skill:'skill-10-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Kan ik verzetten?"',accepted:['kan ik verzetten','verzetten'],hint:'Verzetten = to reschedule.',model:'Kan ik verzetten?',signal:'recognition',skill:'skill-10-B'},
   {type:'guide',exerciseType:'recall',prompt:'Ask "Can I reschedule?" in Dutch.',accepted:['kan ik verzetten'],hint:'Use Kan ik verzetten?',model:'Kan ik verzetten?',signal:'recalled',skill:'skill-10-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Ik zeg af." — what does the speaker do?',accepted:['ik zeg af','afzeggen'],hint:'Afzeggen = to cancel.',model:'Ik zeg af.',signal:'recognition',skill:'skill-10-B',unseen:true}
  ]
 },
 '11':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Ik heb sinds maandag buikpijn."',accepted:['ik heb sinds maandag buikpijn','buikpijn','sinds maandag'],hint:'Buikpijn = stomachache, sinds maandag = since Monday.',model:'Ik heb sinds maandag buikpijn.',signal:'recognition',skill:'skill-11-A'},
   {type:'guide',exerciseType:'recall',prompt:'Say "I have had stomachache since Monday."',accepted:['ik heb sinds maandag buikpijn'],hint:'Use Ik heb sinds maandag buikpijn.',model:'Ik heb sinds maandag buikpijn.',signal:'recalled',skill:'skill-11-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Ik heb keelpijn." — what hurts?',accepted:['keelpijn','keel'],hint:'Keelpijn = sore throat.',model:'Keelpijn.',signal:'recognition',skill:'skill-11-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Kan ik vandaag langskomen?"',accepted:['kan ik vandaag langskomen','langskomen'],hint:'Langskomen = to come by.',model:'Kan ik vandaag langskomen?',signal:'recognition',skill:'skill-11-B'},
   {type:'guide',exerciseType:'recall',prompt:'Ask "Can I come by today?"',accepted:['kan ik vandaag langskomen'],hint:'Use Kan ik vandaag langskomen?',model:'Kan ik vandaag langskomen?',signal:'recalled',skill:'skill-11-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Wat is uw naam?" — what is being asked?',accepted:['wat is uw naam','naam'],hint:'Naam = name.',model:'Wat is uw naam?',signal:'recognition',skill:'skill-11-B',unseen:true}
  ]
 },
 '12':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "De verwarming werkt niet."',accepted:['de verwarming werkt niet','verwarming','werkt niet'],hint:'Werkt niet = does not work.',model:'De verwarming werkt niet.',signal:'recognition',skill:'skill-12-A'},
   {type:'guide',exerciseType:'recall',prompt:'Say "The heating does not work."',accepted:['de verwarming werkt niet'],hint:'Use De verwarming werkt niet.',model:'De verwarming werkt niet.',signal:'recalled',skill:'skill-12-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Morgen ben ik na drie uur thuis." — when?',accepted:['morgen','drie uur','na drie uur'],hint:'Morgen = tomorrow.',model:'Morgen.',signal:'recognition',skill:'skill-12-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Kunt u dan langskomen?"',accepted:['kunt u dan langskomen','langskomen'],hint:'Dan = then.',model:'Kunt u dan langskomen?',signal:'recognition',skill:'skill-12-B'},
   {type:'guide',exerciseType:'recall',prompt:'Ask "Can you come by then?"',accepted:['kunt u dan langskomen'],hint:'Use Kunt u dan langskomen?',model:'Kunt u dan langskomen?',signal:'recalled',skill:'skill-12-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Ik schrijf een bericht." — what is the speaker doing?',accepted:['ik schrijf een bericht','schrijven','bericht'],hint:'Schrijven = to write.',model:'Ik schrijf een bericht.',signal:'recognition',skill:'skill-12-B',unseen:true}
  ]
 },
 '13':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Gisteren heb ik gewerkt."',accepted:['gisteren heb ik gewerkt','gewerkt'],hint:'Gewerkt = worked.',model:'Gisteren heb ik gewerkt.',signal:'recognition',skill:'skill-13-A'},
   {type:'guide',exerciseType:'recall',prompt:'Say "I worked yesterday."',accepted:['gisteren heb ik gewerkt'],hint:'Use Gisteren heb ik gewerkt.',model:'Gisteren heb ik gewerkt.',signal:'recalled',skill:'skill-13-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Ze is naar huis gegaan." — where did she go?',accepted:['naar huis','huis','gegaan'],hint:'Naar huis = home.',model:'Naar huis.',signal:'recognition',skill:'skill-13-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Daarna heb ik met een klasgenoot geoefend."',accepted:['daarna heb ik met een klasgenoot geoefend','geoefend','klasgenoot'],hint:'Geoefend = practised.',model:'Daarna heb ik met een klasgenoot geoefend.',signal:'recognition',skill:'skill-13-B'},
   {type:'guide',exerciseType:'recall',prompt:'Say "After that I practised with a classmate."',accepted:['daarna heb ik met een klasgenoot geoefend'],hint:'Use Daarna heb ik met een klasgenoot geoefend.',model:'Daarna heb ik met een klasgenoot geoefend.',signal:'recalled',skill:'skill-13-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Ik heb de les gevolgd." — what did the speaker do?',accepted:['ik heb de les gevolgd','gevolgd','les'],hint:'Gevolgd = attended / followed.',model:'Ik heb de les gevolgd.',signal:'recognition',skill:'skill-13-B',unseen:true}
  ]
 },
 '14':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Deze jas is te klein."',accepted:['deze jas is te klein','te klein'],hint:'Te klein = too small.',model:'Deze jas is te klein.',signal:'recognition',skill:'skill-14-A'},
   {type:'guide',exerciseType:'recall',prompt:'Say "This jacket is too small."',accepted:['deze jas is te klein'],hint:'Use Deze jas is te klein.',model:'Deze jas is te klein.',signal:'recalled',skill:'skill-14-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Kan ik hem ruilen?" — what does the speaker want?',accepted:['kan ik hem ruilen','ruilen','hem'],hint:'Ruilen = to exchange.',model:'Kan ik hem ruilen?',signal:'recognition',skill:'skill-14-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Ja, de bon, alstublieft."',accepted:['ja de bon alstublieft','bon','alstublieft'],hint:'Bon = receipt.',model:'Ja, de bon, alstublieft.',signal:'recognition',skill:'skill-14-B'},
   {type:'guide',exerciseType:'recall',prompt:'Say "Yes, the receipt, please."',accepted:['ja de bon alstublieft','ja, de bon, alstublieft'],hint:'Use Ja, de bon, alstublieft.',model:'Ja, de bon, alstublieft.',signal:'recalled',skill:'skill-14-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Dat is te duur." — what is the problem?',accepted:['te duur','duur'],hint:'Duur = expensive.',model:'Te duur.',signal:'recognition',skill:'skill-14-B',unseen:true}
  ]
 },
 '15':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Ik kan niet mee, want ik moet werken."',accepted:['ik kan niet mee want ik moet werken','want ik moet werken'],hint:'Want = because.',model:'Ik kan niet mee, want ik moet werken.',signal:'recognition',skill:'skill-15-A'},
   {type:'guide',exerciseType:'recall',prompt:'Say "I cannot come, because I have to work."',accepted:['ik kan niet mee want ik moet werken'],hint:'Use Ik kan niet mee, want ik moet werken.',model:'Ik kan niet mee, want ik moet werken.',signal:'recalled',skill:'skill-15-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Ga je vrijdag mee?" — what is being asked?',accepted:['ga je vrijdag mee','vrijdag'],hint:'Ga je vrijdag mee = are you coming Friday.',model:'Ga je vrijdag mee?',signal:'recognition',skill:'skill-15-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Kan het zondag?"',accepted:['kan het zondag','zondag'],hint:'Kan het = what about.',model:'Kan het zondag?',signal:'recognition',skill:'skill-15-B'},
   {type:'guide',exerciseType:'recall',prompt:'Propose Sunday as an alternative.',accepted:['kan het zondag'],hint:'Use Kan het zondag?',model:'Kan het zondag?',signal:'recalled',skill:'skill-15-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Natuurlijk." — what does it mean?',accepted:['natuurlijk'],hint:'Natuurlijk = of course.',model:'Natuurlijk.',signal:'recognition',skill:'skill-15-B',unseen:true}
  ]
 },
 '16':{
  A:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Neem uw paspoort en deze brief mee."',accepted:['neem uw paspoort en deze brief mee','paspoort','brief'],hint:'Paspoort = passport, brief = letter.',model:'Neem uw paspoort en deze brief mee.',signal:'recognition',skill:'skill-16-A'},
   {type:'guide',exerciseType:'recall',prompt:'Say "Bring your passport and this letter."',accepted:['neem uw paspoort en deze brief mee'],hint:'Use Neem uw paspoort en deze brief mee.',model:'Neem uw paspoort en deze brief mee.',signal:'recalled',skill:'skill-16-A'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Ik kom maandag om kwart over tien." — when?',accepted:['maandag','kwart over tien'],hint:'Kwart over tien = 10:15.',model:'Maandag om kwart over tien.',signal:'recognition',skill:'skill-16-A',unseen:true}
  ],
  B:[
   {type:'introduce',exerciseType:'audio',prompt:'Luister: "Gesloten op zondag."',accepted:['gesloten op zondag','gesloten','zondag'],hint:'Gesloten = closed.',model:'Gesloten op zondag.',signal:'recognition',skill:'skill-16-B'},
   {type:'guide',exerciseType:'recall',prompt:'Say "Closed on Sunday."',accepted:['gesloten op zondag'],hint:'Use Gesloten op zondag.',model:'Gesloten op zondag.',signal:'recalled',skill:'skill-16-B'},
   {type:'remove',exerciseType:'recall',prompt:'You hear "Open maandag tot vrijdag van 9 tot 17 uur." — what are the hours?',accepted:['maandag tot vrijdag','9 tot 17','uren'],hint:'Tot = until.',model:'Maandag tot vrijdag van 9 tot 17.',signal:'recognition',skill:'skill-16-B',unseen:true}
  ]
 }
};

export function lessonTasks(modId,type){
  var content=LESSON_CONTENT[modId];
  if(content&&content[type])return content[type];
  // Briefs 17-40 have no authored lesson content yet; return no tasks.
  return [];
}

export var LESSONS=[];
MODULES.forEach(function(m){['A','B'].forEach(function(ty){
 LESSONS.push({id:m.id+'-'+ty,module:m.id,type:ty,title:m.title+' — '+ty,level:m.level,goal:m.goal,game:m.game,tasks:lessonTasks(m.id,ty)});
});});
