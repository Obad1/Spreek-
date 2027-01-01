import { COURSE_READING } from './course-reading';

// Original draft content for NT2 review. IDs are separate from the legacy course.
const rows = [
  ['Hello', 'Introduce yourself', 'ik ben / ik heet', 'Hallo, ik heet Sam.', 'hello|hallo;good morning|goedemorgen;name|de naam;goodbye|tot ziens', 'Introduce yourself using the name Noor.', 'ik heet noor|ik ben noor'],
  ['People and family', 'Describe your family', 'hebben / mijn / jouw', 'Mijn zus heeft een kind.', 'sister|de zus;brother|de broer;child|het kind;family|de familie', 'Tell someone you have a brother.', 'ik heb een broer'],
  ['Numbers and time', 'Give dates, times and prices', 'om / op', 'Ik kom op maandag om drie uur.', 'Monday|maandag;three|drie;hour|het uur;price|de prijs', 'Write: I am coming at five o’clock.', 'ik kom om vijf uur'],
  ['Daily routine', 'Describe your day', 'time first, then verb', 'Om acht uur werk ik.', 'today|vandaag;tomorrow|morgen;work|werken;sleep|slapen', 'Start with “Vandaag” and say that you are working.', 'vandaag werk ik'],
  ['Food and shopping', 'Order and pay', 'ik wil graag / de / het', 'Ik wil graag een glas water.', 'water|het water;milk|de melk;bread|het brood;fish|de vis', 'Ask for a loaf of bread using ik wil graag.', 'ik wil graag een brood'],
  ['Home', 'Describe where you live', 'er is / er zijn', 'Er zijn twee ramen.', 'house|het huis;room|de kamer;window|het raam;door|de deur', 'Say that there is a kitchen.', 'er is een keuken'],
  ['Getting around', 'Ask the way and use transport', 'questions / prepositions', 'Hoe kom ik bij het station?', 'station|het station;train|de trein;left|links;straight ahead|rechtdoor', 'Ask how to get to the station.', 'hoe kom ik bij het station|hoe kom ik naar het station'],
  ['Review and conversation', 'Hold a short introduction and shopping conversation', 'stage 1 mixed', 'Ik heet Noor. Mag ik een glas water?', 'please|alstublieft;thank you|bedankt;here|hier;there|daar', 'Ask for a glass of water politely.', 'mag ik een glas water|mag ik een glas water alstublieft'],
  ['Appointments', 'Book or change an appointment', 'kunnen + infinitive at the end', 'Kunt u de afspraak verzetten?', 'appointment|de afspraak;to reschedule|verzetten;Wednesday|woensdag;available|beschikbaar', 'Ask whether you can come on Wednesday.', 'kan ik woensdag komen|kan ik op woensdag komen'],
  ['Health', 'Explain a problem to a doctor', 'moeten + infinitive', 'Ik moet naar de dokter.', 'doctor|de dokter;stomach pain|de buikpijn;headache|de hoofdpijn;since|sinds', 'Tell reception you have had stomach pain since Monday.', 'ik heb sinds maandag buikpijn|ik heb buikpijn sinds maandag'],
  ['Yesterday', 'Say what happened', 'perfect tense', 'Ik heb gisteren gewerkt.', 'yesterday|gisteren;to visit|bezoeken;to cook|koken;to happen|gebeuren', 'Say that you cooked yesterday. Start with Ik.', 'ik heb gisteren gekookt'],
  ['Plans', 'Make and decline invitations', 'gaan / niet / geen', 'Ik ga vanavond niet mee.', 'tonight|vanavond;invitation|de uitnodiging;weekend|het weekend;to join|meegaan', 'Decline an invitation tonight using ik ga.', 'ik ga vanavond niet mee|vanavond ga ik niet mee'],
  ['Work', 'Call in sick and explain which shift you will miss', 'In a main clause, opbellen splits: bel … op.', 'Ik bel mijn leidinggevende op. Ik ben ziek en kan vandaag niet werken.', 'colleague|de collega;manager|de leidinggevende;sick|ziek;to call|opbellen;shift|de dienst', 'Write a short message to your manager. Say you are sick and cannot work tomorrow.', 'ik ben ziek en kan morgen niet werken|ik ben ziek ik kan morgen niet werken|morgen kan ik niet werken omdat ik ziek ben'],
  ['School and children', 'Speak with a teacher', 'omdat / want', 'Ik bel omdat mijn dochter ziek is.', 'teacher|de leerkracht;daughter|de dochter;school|de school;class|de klas', 'Tell the teacher you are calling because your son is sick. Use omdat.', 'ik bel omdat mijn zoon ziek is'],
  ['Housing and services', 'Report a repair and write a note', 'polite requests', 'Zou u de verwarming kunnen repareren?', 'heating|de verwarming;leak|het lek;landlord|de verhuurder;to repair|repareren', 'Ask politely if a technician could repair the heating.', 'zou u de verwarming kunnen repareren|kunt u de verwarming repareren'],
  ['A2 review and mock exam', 'Complete a four-skill practice set', 'stage 2 mixed', 'De afspraak is verzet naar donderdag.', 'Thursday|donderdag;message|het bericht;form|het formulier;time slot|het tijdstip', 'Write that the appointment moved to Thursday.', 'de afspraak is verzet naar donderdag|de afspraak is naar donderdag verzet'],
  ['Telling stories', 'Narrate an experience', 'simple past', 'Toen ik aankwam, regende het.', 'to arrive|aankomen;to rain|regenen;experience|de ervaring;then|toen', 'Start with Toen and say it was raining when you arrived.', 'toen ik aankwam regende het'],
  ['Opinions', 'Agree, disagree and give reasons', 'dat / als', 'Ik denk dat dit een goed idee is.', 'opinion|de mening;reason|de reden;to agree|het eens zijn;idea|het idee', 'Say that you think it is a good idea. Use dat.', 'ik denk dat het een goed idee is|ik denk dat dit een goed idee is'],
  ['Jobs', 'Apply and interview', 'zou / om … te', 'Ik zou graag bij u willen werken.', 'vacancy|de vacature;interview|het sollicitatiegesprek;to apply|solliciteren;experience|de werkervaring', 'Say you would like to apply. Use zou and graag.', 'ik zou graag willen solliciteren'],
  ['Official matters', 'Handle letters and phone calls', 'passive with worden', 'Uw aanvraag wordt behandeld.', 'application|de aanvraag;letter|de brief;deadline|de uiterste datum;to process|behandelen', 'Write that the application is being processed.', 'de aanvraag wordt behandeld|uw aanvraag wordt behandeld'],
  ['News and media', 'Summarise a short report', 'relative die / dat', 'Het artikel dat ik lees, gaat over verkeer.', 'news|het nieuws;article|het artikel;traffic|het verkeer;source|de bron', 'Say that the article you are reading is about traffic. Use dat.', 'het artikel dat ik lees gaat over verkeer'],
  ['Dutch society', 'Discuss rules and customs', 'hoewel / terwijl', 'Hoewel de winkel open is, wacht ik buiten.', 'rule|de regel;custom|de gewoonte;shop|de winkel;outside|buiten', 'Start with Hoewel and say you wait outside although the shop is open.', 'hoewel de winkel open is wacht ik buiten'],
  ['Problems and solutions', 'Complain and negotiate', 'er + preposition', 'Ik ben er niet tevreden over.', 'complaint|de klacht;solution|de oplossing;agreement|de overeenkomst;satisfied|tevreden', 'Say that you are not satisfied with it. Use er and over.', 'ik ben er niet tevreden over'],
  ['B1 mock exam', 'Complete a four-skill practice set', 'full mix', 'Ik bel om te vragen of mijn aanvraag al is behandeld.', 'result|het resultaat;confirmation|de bevestiging;to assess|beoordelen;to improve|verbeteren', 'Write that you are calling to ask whether the application has been processed.', 'ik bel om te vragen of de aanvraag al is behandeld|ik bel om te vragen of mijn aanvraag al is behandeld'],
] as const;

export const DAILY_STUDY = {
  reviewMinutes: 8,
  newMinutes: 8,
  voiceMinutes: 4,
  newTermsLimit: 8,
  patternsLimit: 1,
  reviewLimit: 30,
} as const;

export const COURSE_PLAN = rows.map(([title, goal, pattern, example, terms, prompt, answers], index) => ({
  id: `path-${String(index + 1).padStart(2, '0')}`,
  level: index < 8 ? 'A1' : index < 16 ? 'A2' : 'B1',
  status: 'teacher-review' as const,
  title, goal, pattern, example,
  reading: COURSE_READING[index],
  terms: terms.split(';').map((pair) => {
    const [english, dutch] = pair.split('|');
    return { english, dutch, core: true };
  }),
  check: { prompt, accepted: answers.split('|') },
}));

export const PRONUNCIATION_PLAN = [
  { title: 'Hear and count syllables', example: 'melk · water · boterham' },
  { title: 'Short versus long vowels', example: 'man / maan · vis / vies · bom / boom' },
  { title: 'Front rounded vowels', example: 'u in muur · eu in neus · ui in huis' },
  { title: 'Diphthongs', example: 'ei/ij in trein and ijs · ou/au in koud and blauw' },
  { title: 'Consonants and final sounds', example: 'g/ch in goed and acht · d at the end of brood' },
  { title: 'Consonant groups', example: 'melk · straks · straat' },
  { title: 'Stress and unstressed vowels', example: 'water · betalen · afspraak' },
  { title: 'Phrase rhythm and question melody', example: 'Mag ik wat melk? · Ik wil graag een glas water.' },
] as const;
