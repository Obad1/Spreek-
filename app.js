/* ============================================================
   Spreek — Dutch learning platform (single-file engine)
   Section 1 — Constants, speech, storage
   ============================================================ */
(function(){
'use strict';
const PREFIX='spreek_';
const DAY=86400000;
const INTERVALS=[1*DAY,3*DAY,7*DAY,14*DAY];
function norm(s){return String(s===''||s==null?'':s).toLowerCase().replace(/[.,?!;:'"\(\)]+/g,' ').replace(/\s+/g,' ').trim();}
function matchAnswer(input,accepted){
  const n=norm(input); if(n==='') return {ok:false};
  for(const acc of accepted){ const na=norm(acc); if(na==='') continue; if(n===na) return {ok:true,matched:acc}; }
  return {ok:false};
}
function esc(t){var d=document.createElement('div');d.textContent=t;return d.innerHTML;}
function $(id){return document.getElementById(id);}
function hide(id){var s=$(id);if(s){s.classList.add('hide');}}
function show(id){var s=$(id);if(s){s.classList.remove('hide');}}
function setScreen(id){document.querySelectorAll('.screen').forEach(function(el){el.classList.remove('current');});show(id);}
function setReducedMotion(on){document.body.classList.toggle('reduce-motion',!!on);}
// ---------- Speech (Web Speech API, Dutch voice, English fallback text only) ----------
var speechSupported=typeof speechSynthesis!=='undefined';
var voicesReady=false;
function loadVoices(){ try{ var v=speechSynthesis.getVoices(); voicesReady=v.length>0; }catch(e){ voicesReady=false; } }
if(speechSupported){ speechSynthesis.addEventListener('voiceschanged',loadVoices); loadVoices(); }
function dutchVoice(){ try{ var vs=speechSynthesis.getVoices(); return vs.find(function(v){return v.lang.startsWith('nl');}) || vs.find(function(v){return /dutch/i.test(v.name);}) || null; }catch(e){ return null; } }
function speak(text,onEnd){
  if(!speechSupported){ if(onEnd) onEnd(); return {ok:false,reason:'no-synthesis'}; }
  speechSynthesis.cancel();
  var u=new SpeechSynthesisUtterance(String(text));
  u.lang='nl-NL';
  var v=dutchVoice();
  if(v) u.voice=v;
  var done=false;
  u.onend=function(){ if(!done){done=true; if(onEnd) onEnd();} };
  u.onerror=function(){ if(!done){done=true; if(onEnd) onEnd();} };
  speechSynthesis.speak(u);
  return {ok:true,utterance:u};
}
function stopSpeech(){ if(speechSupported) speechSynthesis.cancel(); }
// ---------- Storage ----------
function g(key,def){try{var v=localStorage.getItem(PREFIX+key);return v?JSON.parse(v):def;}catch(e){return def;}}
function s(key,v){try{localStorage.setItem(PREFIX+key,JSON.stringify(v));return true;}catch(e){return false;}}
function showSaveError(msg){var b=$('global-save-error');if(b){b.classList.remove('hide'); $('global-save-error').textContent=''; var d=document.createElement('div');d.textContent=msg;b.appendChild(d); var r=document.createElement('button');r.className='btn btn-small';r.textContent='Retry';r.onclick=function(){b.classList.add('hide');};b.appendChild(r);} }
// ============================================================
// Section 2 — Knowledge base (authored original material)
// ============================================================
var VOCAB=[
// --- greetings (Pre-A1) ---
{id:'v-hallo',dutch:'hallo',meaning:'hello',article:'',plural:'',wordType:'interjection',topic:'greetings',level:'Pre-A1',audio:'hallo',imageAlt:'a hand waving in greeting',example:'Hallo, hoe gaat het?',related:'goedemorgen,goedenavond',commonExpression:'Hallo!',reviewStatus:'approved'},
{id:'v-goedemorgen',dutch:'goedemorgen',meaning:'good morning',article:'',plural:'',wordType:'interjection',topic:'greetings',level:'Pre-A1',audio:'goedemorgen',imageAlt:'sunrise over a Dutch street',example:'Goedemorgen, ik heet Ana.',related:'goedenmiddag,goedenavond',commonExpression:'Goedemorgen!',reviewStatus:'approved'},
{id:'v-goedenmiddag',dutch:'goedenmiddag',meaning:'good afternoon',article:'',plural:'',wordType:'interjection',topic:'greetings',level:'A1',audio:'goedenmiddag',imageAlt:'sun above a town square',example:'Goedenmiddag, mag ik u helpen?',related:'goedemorgen,goedenavond',commonExpression:'Goedenmiddag.',reviewStatus:'approved'},
{id:'v-goedenavond',dutch:'goedenavond',meaning:'good evening',article:'',plural:'',wordType:'interjection',topic:'greetings',level:'A1',audio:'goedenavond',imageAlt:'evening sky over a street',example:'Goedenavond, een tafel voor twee.',related:'goedemorgen,goedenmiddag',commonExpression:'Goedenavond.',reviewStatus:'approved'},
{id:'v-bedankt',dutch:'bedankt',meaning:'thank you',article:'',plural:'',wordType:'interjection',topic:'greetings',level:'Pre-A1',audio:'bedankt',imageAlt:'two hands offering thanks',example:'Bedankt voor de koffie.',related:'dank u wel',commonExpression:'Bedankt!',reviewStatus:'approved'},
{id:'v-alstublieft',dutch:'alstublieft',meaning:'please / here you are',article:'',plural:'',wordType:'interjection',topic:'greetings',level:'Pre-A1',audio:'alstublieft',imageAlt:'a waiter handing over a cup',example:'Een thee, alstublieft.',related:'alsjeblieft',commonExpression:'Alstublieft.',reviewStatus:'approved'},
{id:'v-ja',dutch:'ja',meaning:'yes',article:'',plural:'',wordType:'adverb',topic:'greetings',level:'Pre-A1',audio:'ja',imageAlt:'a nodding person',example:'Ja, ik drink water.',related:'nee',commonExpression:'Ja.',reviewStatus:'approved'},
{id:'v-nee',dutch:'nee',meaning:'no',article:'',plural:'',wordType:'adverb',topic:'greetings',level:'Pre-A1',audio:'nee',imageAlt:'a person shaking their head',example:'Nee, dank u.',related:'ja',commonExpression:'Nee.',reviewStatus:'approved'},
{id:'v-totziens',dutch:'tot ziens',meaning:'goodbye',article:'',plural:'',wordType:'interjection',topic:'greetings',level:'Pre-A1',audio:'tot ziens',imageAlt:'two people waving goodbye',example:'Tot ziens, morgen.',related:'dag',commonExpression:'Tot ziens!',reviewStatus:'approved'},
// --- food & drink (Pre-A1/A1) ---
{id:'v-water',dutch:'water',meaning:'water',article:'het',plural:'waters',wordType:'noun',topic:'food-drink',level:'Pre-A1',audio:'water',imageAlt:'a glass of water',example:'Ik drink water.',related:'melk,thee',commonExpression:'een glas water',reviewStatus:'approved'},
{id:'v-melk',dutch:'melk',meaning:'milk',article:'de',plural:'melken',wordType:'noun',topic:'food-drink',level:'Pre-A1',audio:'melk',imageAlt:'a glass of milk',example:'Ik drink melk.',related:'water,kroeg',commonExpression:'een glas melk',reviewStatus:'approved'},
{id:'v-brood',dutch:'brood',meaning:'bread',article:'het',plural:'broden',wordType:'noun',topic:'food-drink',level:'Pre-A1',audio:'brood',imageAlt:'a loaf of bread',example:'Ik eet brood.',related:'broodje,bakker',commonExpression:'het brood',reviewStatus:'approved'},
{id:'v-vis',dutch:'vis',meaning:'fish',article:'de',plural:'vissen',wordType:'noun',topic:'food-drink',level:'Pre-A1',audio:'vis',imageAlt:'a whole fish on ice',example:'Ik eet vis.',related:'vlees',commonExpression:'de vis',reviewStatus:'approved'},
{id:'v-vlees',dutch:'vlees',meaning:'meat',article:'het',plural:'',wordType:'noun',topic:'food-drink',level:'A1',audio:'vlees',imageAlt:'cuts of meat',example:'Ik eet geen vlees.',related:'vis,kip',commonExpression:'het vlees',reviewStatus:'approved'},
{id:'v-rijst',dutch:'rijst',meaning:'rice',article:'de',plural:'',wordType:'noun',topic:'food-drink',level:'A1',audio:'rijst',imageAlt:'a bowl of rice',example:'Ik eet rijst.',related:'aardappel',commonExpression:'de rijst',reviewStatus:'approved'},
{id:'v-aardappel',dutch:'aardappel',meaning:'potato',article:'de',plural:'aardappelen',wordType:'noun',topic:'food-drink',level:'A1',audio:'aardappel',imageAlt:'potatoes in a basket',example:'Ik eet een aardappel.',related:'rijst,groente',commonExpression:'een aardappel',reviewStatus:'approved'},
{id:'v-appel',dutch:'appel',meaning:'apple',article:'de',plural:'appelen',wordType:'noun',topic:'food-drink',level:'A1',audio:'appel',imageAlt:'a red apple',example:'Ik eet een appel.',related:'banaan,peer',commonExpression:'een appel',reviewStatus:'approved'},
{id:'v-banaan',dutch:'banaan',meaning:'banana',article:'de',plural:'bananen',wordType:'noun',topic:'food-drink',level:'A1',audio:'banaan',imageAlt:'yellow bananas',example:'Ik eet een banaan.',related:'appel,peer',commonExpression:'een banaan',reviewStatus:'approved'},
{id:'v-kaas',dutch:'kaas',meaning:'cheese',article:'de',plural:'kazen',wordType:'noun',topic:'food-drink',level:'A1',audio:'kaas',imageAlt:'slices of cheese',example:'Ik eet kaas.',related:'boter,brood',commonExpression:'de kaas',reviewStatus:'approved'},
{id:'v-koffie',dutch:'koffie',meaning:'coffee',article:'de',plural:'koffies',wordType:'noun',topic:'food-drink',level:'A1',audio:'koffie',imageAlt:'a cup of coffee',example:'Ik drink koffie.',related:'thee,jus',commonExpression:'een kop koffie',reviewStatus:'approved'},
{id:'v-thee',dutch:'thee',meaning:'tea',article:'de',plural:'thee',wordType:'noun',topic:'food-drink',level:'A1',audio:'thee',imageAlt:'a cup of tea',example:'Ik drink thee.',related:'koffie,water',commonExpression:'een kop thee',reviewStatus:'approved'},
{id:'v-broodje',dutch:'broodje',meaning:'bread roll / sandwich',article:'het',plural:'broodjes',wordType:'noun',topic:'food-drink',level:'A1',audio:'broodje',imageAlt:'a bread roll',example:'Twee broodjes, alstublieft.',related:'brood,bakker',commonExpression:'twee broodjes',reviewStatus:'approved'},
// --- numbers (Pre-A1/A1) ---
{id:'v-nul',dutch:'nul',meaning:'zero',article:'',plural:'',wordType:'numeral',topic:'numbers',level:'Pre-A1',audio:'nul',imageAlt:'the digit 0',example:'Nul graden.',related:'een,twee',commonExpression:'nul',reviewStatus:'approved'},
{id:'v-een',dutch:'een',meaning:'one / a',article:'',plural:'',wordType:'numeral',topic:'numbers',level:'Pre-A1',audio:'een',imageAlt:'the digit 1',example:'E—n appel.',related:'twee,drie',commonExpression:'——n',reviewStatus:'approved'},
{id:'v-twee',dutch:'twee',meaning:'two',article:'',plural:'',wordType:'numeral',topic:'numbers',level:'Pre-A1',audio:'twee',imageAlt:'the digit 2',example:'Twee broodjes.',related:'drie,vier',commonExpression:'twee',reviewStatus:'approved'},
{id:'v-drie',dutch:'drie',meaning:'three',article:'',plural:'',wordType:'numeral',topic:'numbers',level:'Pre-A1',audio:'drie',imageAlt:'the digit 3',example:'Drie appels.',related:'vier,vijf',commonExpression:'drie',reviewStatus:'approved'},
{id:'v-vier',dutch:'vier',meaning:'four',article:'',plural:'',wordType:'numeral',topic:'numbers',level:'Pre-A1',audio:'vier',imageAlt:'the digit 4',example:'Vier euro.',related:'vijf,zes',commonExpression:'vier',reviewStatus:'approved'},
{id:'v-vijf',dutch:'vijf',meaning:'five',article:'',plural:'',wordType:'numeral',topic:'numbers',level:'Pre-A1',audio:'vijf',imageAlt:'the digit 5',example:'Vijf minuten.',related:'zes,zeven',commonExpression:'vijf',reviewStatus:'approved'},
{id:'v-zes',dutch:'zes',meaning:'six',article:'',plural:'',wordType:'numeral',topic:'numbers',level:'Pre-A1',audio:'zes',imageAlt:'the digit 6',example:'Zes uur.',related:'zeven,acht',commonExpression:'zes',reviewStatus:'approved'},
{id:'v-zeven',dutch:'zeven',meaning:'seven',article:'',plural:'',wordType:'numeral',topic:'numbers',level:'A1',audio:'zeven',imageAlt:'the digit 7',example:'Zeven uur.',related:'acht,negen',commonExpression:'zeven',reviewStatus:'approved'},
{id:'v-acht',dutch:'acht',meaning:'eight',article:'',plural:'',wordType:'numeral',topic:'numbers',level:'A1',audio:'acht',imageAlt:'the digit 8',example:'Acht uur.',related:'negen,tien',commonExpression:'acht',reviewStatus:'approved'},
{id:'v-negen',dutch:'negen',meaning:'nine',article:'',plural:'',wordType:'numeral',topic:'numbers',level:'A1',audio:'negen',imageAlt:'the digit 9',example:'Negen euro.',related:'tien,elf',commonExpression:'negen',reviewStatus:'approved'},
{id:'v-tien',dutch:'tien',meaning:'ten',article:'',plural:'',wordType:'numeral',topic:'numbers',level:'A1',audio:'tien',imageAlt:'the digit 10',example:'Tien euro.',related:'elf,twaalf',commonExpression:'tien',reviewStatus:'approved'},
{id:'v-honderd',dutch:'honderd',meaning:'hundred',article:'',plural:'',wordType:'numeral',topic:'numbers',level:'A1',audio:'honderd',imageAlt:'the digit 100',example:'Honderd euro.',related:'duizend',commonExpression:'honderd',reviewStatus:'approved'},
// --- colors (A1) ---
{id:'v-rood',dutch:'rood',meaning:'red',article:'',plural:'',wordType:'adjective',topic:'colors',level:'A1',audio:'rood',imageAlt:'a red apple',example:'De appel is rood.',related:'blauw,groen',commonExpression:'rood',reviewStatus:'approved'},
{id:'v-blauw',dutch:'blauw',meaning:'blue',article:'',plural:'',wordType:'adjective',topic:'colors',level:'A1',audio:'blauw',imageAlt:'a blue sky',example:'De hemel is blauw.',related:'rood,groen',commonExpression:'blauw',reviewStatus:'approved'},
{id:'v-groen',dutch:'groen',meaning:'green',article:'',plural:'',wordType:'adjective',topic:'colors',level:'A1',audio:'groen',imageAlt:'green grass',example:'Het gras is groen.',related:'rood,blauw',commonExpression:'groen',reviewStatus:'approved'},
{id:'v-geel',dutch:'geel',meaning:'yellow',article:'',plural:'',wordType:'adjective',topic:'colors',level:'A1',audio:'geel',imageAlt:'a yellow sun',example:'De zon is geel.',related:'oranje',commonExpression:'geel',reviewStatus:'approved'},
{id:'v-oranje',dutch:'oranje',meaning:'orange',article:'',plural:'',wordType:'adjective',topic:'colors',level:'A1',audio:'oranje',imageAlt:'an orange fruit',example:'De sinaasappel is oranje.',related:'geel,rood',commonExpression:'oranje',reviewStatus:'approved'},
{id:'v-wit',dutch:'wit',meaning:'white',article:'',plural:'',wordType:'adjective',topic:'colors',level:'A1',audio:'wit',imageAlt:'white snow',example:'De sneeuw is wit.',related:'zwart',commonExpression:'wit',reviewStatus:'approved'},
{id:'v-zwart',dutch:'zwart',meaning:'black',article:'',plural:'',wordType:'adjective',topic:'colors',level:'A1',audio:'zwart',imageAlt:'a black cat',example:'De kat is zwart.',related:'wit,grijs',commonExpression:'zwart',reviewStatus:'approved'},
// --- body (A1) ---
{id:'v-hoofd',dutch:'hoofd',meaning:'head',article:'het',plural:'hoofden',wordType:'noun',topic:'body',level:'A1',audio:'hoofd',imageAlt:'a person pointing to their head',example:'Mijn hoofd doet pijn.',related:'oog,oor',commonExpression:'het hoofd',reviewStatus:'approved'},
{id:'v-oog',dutch:'oog',meaning:'eye',article:'het',plural:'ogen',wordType:'noun',topic:'body',level:'A1',audio:'oog',imageAlt:'a human eye',example:'Ik zie met mijn ogen.',related:'oor,neus',commonExpression:'het oog',reviewStatus:'approved'},
{id:'v-oor',dutch:'oor',meaning:'ear',article:'het',plural:'oren',wordType:'noun',topic:'body',level:'A1',audio:'oor',imageAlt:'a human ear',example:'Ik hoor met mijn oren.',related:'oog,mond',commonExpression:'het oor',reviewStatus:'approved'},
{id:'v-neus',dutch:'neus',meaning:'nose',article:'de',plural:'neuzen',wordType:'noun',topic:'body',level:'A1',audio:'neus',imageAlt:'a human nose',example:'Ik ruik met mijn neus.',related:'mond,oor',commonExpression:'de neus',reviewStatus:'approved'},
{id:'v-mond',dutch:'mond',meaning:'mouth',article:'de',plural:'monden',wordType:'noun',topic:'body',level:'A1',audio:'mond',imageAlt:'a human mouth',example:'Ik eet met mijn mond.',related:'neus,tand',commonExpression:'de mond',reviewStatus:'approved'},
{id:'v-hand',dutch:'hand',meaning:'hand',article:'de',plural:'handen',wordType:'noun',topic:'body',level:'A1',audio:'hand',imageAlt:'a human hand',example:'Ik was mijn handen.',related:'vinger,arm',commonExpression:'de hand',reviewStatus:'approved'},
{id:'v-voet',dutch:'voet',meaning:'foot',article:'de',plural:'voeten',wordType:'noun',topic:'body',level:'A1',audio:'voet',imageAlt:'a human foot',example:'Ik loop op mijn voeten.',related:'knie,been',commonExpression:'de voet',reviewStatus:'approved'},
{id:'v-buik',dutch:'buik',meaning:'stomach / belly',article:'de',plural:'buiken',wordType:'noun',topic:'body',level:'A1',audio:'buik',imageAlt:'a person holding their stomach',example:'Ik heb buikpijn.',related:'pijn,lichaam',commonExpression:'de buik',reviewStatus:'approved'},
// --- family (A1) ---
{id:'v-moeder',dutch:'moeder',meaning:'mother',article:'de',plural:'moeders',wordType:'noun',topic:'family',level:'A1',audio:'moeder',imageAlt:'a mother with a child',example:'Mijn moeder heet Lena.',related:'vader,ouder',commonExpression:'de moeder',reviewStatus:'approved'},
{id:'v-vader',dutch:'vader',meaning:'father',article:'de',plural:'vaders',wordType:'noun',topic:'family',level:'A1',audio:'vader',imageAlt:'a father with a child',example:'Mijn vader werkt.',related:'moeder,ouder',commonExpression:'de vader',reviewStatus:'approved'},
{id:'v-broer',dutch:'broer',meaning:'brother',article:'de',plural:'broers',wordType:'noun',topic:'family',level:'A1',audio:'broer',imageAlt:'two brothers',example:'Ik heb een broer.',related:'zus,zoon',commonExpression:'de broer',reviewStatus:'approved'},
{id:'v-zus',dutch:'zus',meaning:'sister',article:'de',plural:'zussen',wordType:'noun',topic:'family',level:'A1',audio:'zus',imageAlt:'two sisters',example:'Ik heb een zus.',related:'broer,dochter',commonExpression:'de zus',reviewStatus:'approved'},
{id:'v-zoon',dutch:'zoon',meaning:'son',article:'de',plural:'zonen',wordType:'noun',topic:'family',level:'A1',audio:'zoon',imageAlt:'a father and son',example:'Mijn zoon is klein.',related:'dochter,ouder',commonExpression:'de zoon',reviewStatus:'approved'},
{id:'v-dochter',dutch:'dochter',meaning:'daughter',article:'de',plural:'dochters',wordType:'noun',topic:'family',level:'A1',audio:'dochter',imageAlt:'a mother and daughter',example:'Mijn dochter lacht.',related:'zoon,ouder',commonExpression:'de dochter',reviewStatus:'approved'},
// --- home (A1) ---
{id:'v-huis',dutch:'huis',meaning:'house / home',article:'het',plural:'huizen',wordType:'noun',topic:'home',level:'A1',audio:'huis',imageAlt:'a Dutch house with gable',example:'Ik woon in een huis.',related:'kamer,tuin',commonExpression:'het huis',reviewStatus:'approved'},
{id:'v-kamer',dutch:'kamer',meaning:'room',article:'de',plural:'kamers',wordType:'noun',topic:'home',level:'A1',audio:'kamer',imageAlt:'an empty room',example:'De kamer is klein.',related:'huis,slaapkamer',commonExpression:'de kamer',reviewStatus:'approved'},
{id:'v-keuken',dutch:'keuken',meaning:'kitchen',article:'de',plural:'keukens',wordType:'noun',topic:'home',level:'A1',audio:'keuken',imageAlt:'a kitchen with table',example:'Ik kook in de keuken.',related:'huis,kamer',commonExpression:'de keuken',reviewStatus:'approved'},
{id:'v-slaapkamer',dutch:'slaapkamer',meaning:'bedroom',article:'de',plural:'slaapkamers',wordType:'noun',topic:'home',level:'A1',audio:'slaapkamer',imageAlt:'a bedroom with bed',example:'Er zijn twee slaapkamers.',related:'kamer,bed',commonExpression:'de slaapkamer',reviewStatus:'approved'},
{id:'v-badkamer',dutch:'badkamer',meaning:'bathroom',article:'de',plural:'badkamers',wordType:'noun',topic:'home',level:'A1',audio:'badkamer',imageAlt:'a bathroom with sink',example:'Ik douche in de badkamer.',related:'kamer,toilet',commonExpression:'de badkamer',reviewStatus:'approved'},
{id:'v-tuin',dutch:'tuin',meaning:'garden',article:'de',plural:'tuinen',wordType:'noun',topic:'home',level:'A1',audio:'tuin',imageAlt:'a garden with flowers',example:'Er is een tuin.',related:'huis',commonExpression:'de tuin',reviewStatus:'approved'},
{id:'v-tafel',dutch:'tafel',meaning:'table',article:'de',plural:'tafels',wordType:'noun',topic:'home',level:'A1',audio:'tafel',imageAlt:'a wooden table',example:'Ik zit aan de tafel.',related:'stoel',commonExpression:'de tafel',reviewStatus:'approved'},
{id:'v-stoel',dutch:'stoel',meaning:'chair',article:'de',plural:'stoelen',wordType:'noun',topic:'home',level:'A1',audio:'stoel',imageAlt:'a wooden chair',example:'Ik zit op een stoel.',related:'tafel',commonExpression:'de stoel',reviewStatus:'approved'},
{id:'v-bed',dutch:'bed',meaning:'bed',article:'het',plural:'bedden',wordType:'noun',topic:'home',level:'A1',audio:'bed',imageAlt:'a made bed',example:'Ik slaap in een bed.',related:'slaapkamer',commonExpression:'het bed',reviewStatus:'approved'},
{id:'v-deur',dutch:'deur',meaning:'door',article:'de',plural:'deuren',wordType:'noun',topic:'home',level:'A1',audio:'deur',imageAlt:'a front door',example:'Ik open de deur.',related:'raam',commonExpression:'de deur',reviewStatus:'approved'},
{id:'v-raam',dutch:'raam',meaning:'window',article:'het',plural:'ramen',wordType:'noun',topic:'home',level:'A1',audio:'raam',imageAlt:'a house window',example:'Ik kijk uit het raam.',related:'deur',commonExpression:'het raam',reviewStatus:'approved'},
// --- shopping (A1/A2) ---
{id:'v-winkel',dutch:'winkel',meaning:'shop',article:'de',plural:'winkels',wordType:'noun',topic:'shopping',level:'A1',audio:'winkel',imageAlt:'a shop front',example:'Ik ga naar de winkel.',related:'supermarkt,markt',commonExpression:'de winkel',reviewStatus:'approved'},
{id:'v-supermarkt',dutch:'supermarkt',meaning:'supermarket',article:'de',plural:'supermarkten',wordType:'noun',topic:'shopping',level:'A1',audio:'supermarkt',imageAlt:'a supermarket entrance',example:'Ik koop melk in de supermarkt.',related:'winkel,markt',commonExpression:'de supermarkt',reviewStatus:'approved'},
{id:'v-bakker',dutch:'bakker',meaning:'baker',article:'de',plural:'bakkers',wordType:'noun',topic:'shopping',level:'A1',audio:'bakker',imageAlt:'a bakery shop',example:'Ik koop brood bij de bakker.',related:'brood,broodje',commonExpression:'de bakker',reviewStatus:'approved'},
{id:'v-apotheek',dutch:'apotheek',meaning:'pharmacy',article:'de',plural:'apotheken',wordType:'noun',topic:'shopping',level:'A1',audio:'apotheek',imageAlt:'a pharmacy cross sign',example:'Ik ga naar de apotheek.',related:'medicijn,dokter',commonExpression:'de apotheek',reviewStatus:'approved'},
{id:'v-markt',dutch:'markt',meaning:'market',article:'de',plural:'markten',wordType:'noun',topic:'shopping',level:'A1',audio:'markt',imageAlt:'an outdoor market',example:'Ik ga naar de markt.',related:'winkel',commonExpression:'de markt',reviewStatus:'approved'},
{id:'v-prijs',dutch:'prijs',meaning:'price',article:'de',plural:'prijzen',wordType:'noun',topic:'shopping',level:'A1',audio:'prijs',imageAlt:'a price tag',example:'Wat is de prijs?',related:'euro,duur',commonExpression:'de prijs',reviewStatus:'approved'},
{id:'v-euro',dutch:'euro',meaning:'euro',article:'de',plural:'euros',wordType:'noun',topic:'shopping',level:'A1',audio:'euro',imageAlt:'euro coins',example:'Dat is vier euro.',related:'cent,prijs',common_expression:'de euro',reviewStatus:'approved'},
{id:'v-bon',dutch:'bon',meaning:'receipt',article:'de',plural:'bonnen',wordType:'noun',topic:'shopping',level:'A1',audio:'bon',imageAlt:'a paper receipt',example:'Heeft u de bon?',related:'rekening',commonExpression:'de bon',reviewStatus:'approved'},
{id:'v-rekening',dutch:'rekening',meaning:'bill',article:'de',plural:'rekeningen',wordType:'noun',topic:'shopping',level:'A1',audio:'rekening',imageAlt:'a restaurant bill',example:'Mag ik de rekening?',related:'bon',commonExpression:'de rekening',reviewStatus:'approved'},
{id:'v-duur',dutch:'duur',meaning:'expensive',article:'',plural:'',wordType:'adjective',topic:'shopping',level:'A1',audio:'duur',imageAlt:'a high price tag',example:'Dat is te duur.',related:'goedkoop',commonExpression:'duur',reviewStatus:'approved'},
{id:'v-goedkoop',dutch:'goedkoop',meaning:'cheap',article:'',plural:'',wordType:'adjective',topic:'shopping',level:'A1',audio:'goedkoop',imageAlt:'a low price tag',example:'Dat is goedkoop.',related:'duur',commonExpression:'goedkoop',reviewStatus:'approved'},
// --- time (A1) ---
{id:'v-maandag',dutch:'maandag',meaning:'Monday',article:'',plural:'',wordType:'noun',topic:'time',level:'A1',audio:'maandag',imageAlt:'a calendar showing Monday',example:'Ik werk maandag.',related:'dinsdag,woensdag',commonExpression:'maandag',reviewStatus:'approved'},
{id:'v-dinsdag',dutch:'dinsdag',meaning:'Tuesday',article:'',plural:'',wordType:'noun',topic:'time',level:'A1',audio:'dinsdag',imageAlt:'a calendar showing Tuesday',example:'Dinsdag om half drie.',related:'maandag,woensdag',commonExpression:'dinsdag',reviewStatus:'approved'},
{id:'v-woensdag',dutch:'woensdag',meaning:'Wednesday',article:'',plural:'',wordType:'noun',topic:'time',level:'A1',audio:'woensdag',imageAlt:'a calendar showing Wednesday',example:'Woensdag om tien uur.',related:'dinsdag,donderdag',commonExpression:'woensdag',reviewStatus:'approved'},
{id:'v-donderdag',dutch:'donderdag',meaning:'Thursday',article:'',plural:'',wordType:'noun',topic:'time',level:'A1',audio:'donderdag',imageAlt:'a calendar showing Thursday',example:'Donderdag om half elf.',related:'woensdag,vrijdag',commonExpression:'donderdag',reviewStatus:'approved'},
{id:'v-vrijdag',dutch:'vrijdag',meaning:'Friday',article:'',plural:'',wordType:'noun',topic:'time',level:'A1',audio:'vrijdag',imageAlt:'a calendar showing Friday',example:'Vrijdag om elf uur.',related:'donderdag,zaterdag',commonExpression:'vrijdag',reviewStatus:'approved'},
{id:'v-zaterdag',dutch:'zaterdag',meaning:'Saturday',article:'',plural:'',wordType:'noun',topic:'time',level:'A1',audio:'zaterdag',imageAlt:'a calendar showing Saturday',example:'Zaterdag kan ik niet.',related:'vrijdag,zondag',commonExpression:'zaterdag',reviewStatus:'approved'},
{id:'v-zondag',dutch:'zondag',meaning:'Sunday',article:'',plural:'',wordType:'noun',topic:'time',level:'A1',audio:'zondag',imageAlt:'a calendar showing Sunday',example:'Kan het zondag?',related:'zaterdag,maandag',commonExpression:'zondag',reviewStatus:'approved'},
{id:'v-vandaag',dutch:'vandaag',meaning:'today',article:'',plural:'',wordType:'adverb',topic:'time',level:'A1',audio:'vandaag',imageAlt:'a calendar with today marked',example:'Ik werk vandaag.',related:'morgen,gisteren',commonExpression:'vandaag',reviewStatus:'approved'},
{id:'v-morgen',dutch:'morgen',meaning:'tomorrow / morning',article:'',plural:'',wordType:'adverb',topic:'time',level:'A1',audio:'morgen',imageAlt:'sunrise',example:'Morgen werk ik thuis.',related:'vandaag,gisteren',commonExpression:'morgen',reviewStatus:'approved'},
{id:'v-gisteren',dutch:'gisteren',meaning:'yesterday',article:'',plural:'',wordType:'adverb',topic:'time',level:'A1',audio:'gisteren',imageAlt:'a calendar with yesterday marked',example:'Gisteren heb ik gewerkt.',related:'vandaag,morgen',commonExpression:'gisteren',reviewStatus:'approved'},
{id:'v-uur',dutch:'uur',meaning:'hour / o\'clock',article:'het',plural:'uren',wordType:'noun',topic:'time',level:'A1',audio:'uur',imageAlt:'a clock showing ten',example:'Om tien uur.',related:'minuut,klok',commonExpression:'een uur',reviewStatus:'approved'},
{id:'v-half',dutch:'half',meaning:'half (half X = X-30)',article:'',plural:'',wordType:'adjective',topic:'time',level:'A1',audio:'half',imageAlt:'a clock showing half past',example:'Om half drie.',related:'kwart',commonExpression:'half drie',reviewStatus:'approved'},
// --- directions (A1) ---
{id:'v-rechtdoor',dutch:'rechtdoor',meaning:'straight ahead',article:'',plural:'',wordType:'adverb',topic:'directions',level:'A1',audio:'rechtdoor',imageAlt:'an arrow pointing straight',example:'Ga rechtdoor.',related:'linksaf,rechtsaf',commonExpression:'ga rechtdoor',reviewStatus:'approved'},
{id:'v-linksaf',dutch:'linksaf',meaning:'turn left',article:'',plural:'',wordType:'adverb',topic:'directions',level:'A1',audio:'linksaf',imageAlt:'an arrow turning left',example:'Sla linksaf.',related:'rechtdoor,rechtsaf',commonExpression:'sla linksaf',reviewStatus:'approved'},
{id:'v-rechtsaf',dutch:'rechtsaf',meaning:'turn right',article:'',plural:'',wordType:'adverb',topic:'directions',level:'A1',audio:'rechtsaf',imageAlt:'an arrow turning right',example:'Sla rechtsaf.',related:'rechtdoor,linksaf',commonExpression:'sla rechtsaf',reviewStatus:'approved'},
{id:'v-station',dutch:'station',meaning:'station',article:'het',plural:'stations',wordType:'noun',topic:'directions',level:'A1',audio:'station',imageAlt:'a train station',example:'Het station is daar.',related:'spoor,trein',commonExpression:'het station',reviewStatus:'approved'},
{id:'v-spoor',dutch:'spoor',meaning:'track / platform',article:'het',plural:'sporen',wordType:'noun',topic:'directions',level:'A1',audio:'spoor',imageAlt:'train tracks at a station',example:'Van welk spoor?',related:'station,trein',commonExpression:'spoor vijf',reviewStatus:'approved'},
{id:'v-naast',dutch:'naast',meaning:'next to',article:'',plural:'',wordType:'preposition',topic:'directions',level:'A1',audio:'naast',imageAlt:'two houses side by side',example:'De apotheek is naast de supermarkt.',related:'voor,achter',commonExpression:'naast',reviewStatus:'approved'},
{id:'v-hier',dutch:'hier',meaning:'here',article:'',plural:'',wordType:'adverb',topic:'directions',level:'A1',audio:'hier',imageAlt:'a person standing here',example:'Ik kom hier.',related:'daar',commonExpression:'hier',reviewStatus:'approved'},
{id:'v-daar',dutch:'daar',meaning:'there',article:'',plural:'',wordType:'adverb',topic:'directions',level:'A1',audio:'daar',imageAlt:'a person pointing there',example:'Het is daar.',related:'hier',commonExpression:'daar',reviewStatus:'approved'},
// --- health (A2) ---
{id:'v-dokter',dutch:'dokter',meaning:'doctor',article:'de',plural:'dokters',wordType:'noun',topic:'health',level:'A2',audio:'dokter',imageAlt:'a doctor in a white coat',example:'Ik ga naar de dokter.',related:'huisarts,ziekenhuis',commonExpression:'de dokter',reviewStatus:'approved'},
{id:'v-huisarts',dutch:'huisarts',meaning:'GP / family doctor',article:'de',plural:'huisartsen',wordType:'noun',topic:'health',level:'A2',audio:'huisarts',imageAlt:'a GP talking to a patient',example:'Mijn huisarts helpt mij.',related:'dokter',commonExpression:'de huisarts',reviewStatus:'approved'},
{id:'v-ziekenhuis',dutch:'ziekenhuis',meaning:'hospital',article:'het',plural:'ziekenhuizen',wordType:'noun',topic:'health',level:'A2',audio:'ziekenhuis',imageAlt:'a hospital building',example:'Ik ga naar het ziekenhuis.',related:'dokter,poli',commonExpression:'het ziekenhuis',reviewStatus:'approved'},
{id:'v-pijn',dutch:'pijn',meaning:'pain / ache',article:'',plural:'pijnen',wordType:'noun',topic:'health',level:'A2',audio:'pijn',imageAlt:'a person holding their arm in pain',example:'Ik heb pijn.',related:'buikpijn,hoofdpijn',commonExpression:'pijn',reviewStatus:'approved'},
{id:'v-buikpijn',dutch:'buikpijn',meaning:'stomachache',article:'',plural:'',wordType:'noun',topic:'health',level:'A2',audio:'buikpijn',imageAlt:'a person holding their stomach',example:'Ik heb buikpijn.',related:'pijn,keelpijn',commonExpression:'buikpijn',reviewStatus:'approved'},
{id:'v-keelpijn',dutch:'keelpijn',meaning:'sore throat',article:'',plural:'',wordType:'noun',topic:'health',level:'A2',audio:'keelpijn',imageAlt:'a person holding their throat',example:'Ik heb keelpijn.',related:'pijn,buikpijn',commonExpression:'keelpijn',reviewStatus:'approved'},
{id:'v-hoofdpijn',dutch:'hoofdpijn',meaning:'headache',article:'',plural:'',wordType:'noun',topic:'health',level:'A2',audio:'hoofdpijn',imageAlt:'a person holding their head',example:'Ik heb hoofdpijn.',related:'pijn',commonExpression:'hoofdpijn',reviewStatus:'approved'},
{id:'v-ziek',dutch:'ziek',meaning:'ill / sick',article:'',plural:'',wordType:'adjective',topic:'health',level:'A2',audio:'ziek',imageAlt:'a person in bed with a thermometer',example:'Ik ben ziek.',related:'gezond',commonExpression:'ziek',reviewStatus:'approved'},
{id:'v-gezond',dutch:'gezond',meaning:'healthy',article:'',plural:'',wordType:'adjective',topic:'health',level:'A2',audio:'gezond',imageAlt:'a person eating fruit',example:'Ik voel me gezond.',related:'ziek',commonExpression:'gezond',reviewStatus:'approved'},
{id:'v-medicijn',dutch:'medicijn',meaning:'medicine',article:'het',plural:'medicijnen',wordType:'noun',topic:'health',level:'A2',audio:'medicijn',imageAlt:'a bottle of medicine',example:'Ik neem medicijn.',related:'recept,apotheek',commonExpression:'het medicijn',reviewStatus:'approved'},
// --- appointment (A2) ---
{id:'v-afspraak',dutch:'afspraak',meaning:'appointment',article:'de',plural:'afspraken',wordType:'noun',topic:'appointment',level:'A2',audio:'afspraak',imageAlt:'a calendar appointment',example:'Ik wil een afspraak maken.',related:'maken,verzetten',commonExpression:'een afspraak',reviewStatus:'approved'},
{id:'v-maken',dutch:'maken',meaning:'to make',article:'',plural:'',wordType:'verb',topic:'appointment',level:'A2',audio:'maken',imageAlt:'a person writing',example:'Ik maak een afspraak.',related:'afspraak',commonExpression:'een afspraak maken',reviewStatus:'approved'},
{id:'v-verzetten',dutch:'verzetten',meaning:'to reschedule',article:'',plural:'',wordType:'verb',topic:'appointment',level:'A2',audio:'verzetten',imageAlt:'moving a calendar entry',example:'Kan ik verzetten?',related:'afspraak',commonExpression:'verzetten',reviewStatus:'approved'},
{id:'v-afzeggen',dutch:'afzeggen',meaning:'to cancel',article:'',plural:'',wordType:'verb',topic:'appointment',level:'A2',audio:'afzeggen',imageAlt:'crossing out an appointment',example:'Ik zeg af.',related:'afspraak',commonExpression:'afzeggen',reviewStatus:'approved'},
{id:'v-sinds',dutch:'sinds',meaning:'since',article:'',plural:'',wordType:'preposition',topic:'appointment',level:'A2',audio:'sinds',imageAlt:'a calendar start date',example:'Sinds maandag.',related:'gedurende',commonExpression:'sinds maandag',reviewStatus:'approved'}
];
var GRAMMAR=[
{id:'g-articles',title:'Definite articles de / het',level:'Pre-A1',rule:'Use de for most nouns, het for neuter nouns. There is no reliable rule—learn each noun with its article.',explanation:'Most common nouns take de (de melk, de tafel). Neuter nouns take het (het water, het brood). Always learn article + noun together.',examples:['de melk','de tafel','het water','het brood','het huis'],mistake:'het melk',correction:'de melk',prerequisites:[],practice:[{q:'Say "the water" in Dutch.',accepted:['het water'],hint:'Water is neuter: het.'}],reviewStatus:'approved'},
{id:'g-plurals',title:'Plural nouns',level:'A1',rule:'Most nouns add -en or -s. de melk ? de melken, het brood ? het broden.',explanation:'Nouns ending in a vowel usually take -s (de foto ? de foto-s). Most others take -en (de tafel ? de tafels).',examples:['de tafel ? de tafels','het bed ? de bedden','de appel ? de appellen'],mistake:'de appels',correction:'de appelen',prerequisites:['g-articles'],practice:[{q:'Plural of "de tafel".',accepted:['de tafels'],hint:'Add -s after a vowel sound.'}],reviewStatus:'approved'},
{id:'g-present',title:'Present tense of regular verbs',level:'A1',rule:'Ik werk, jij werkt, hij/zij/het werkt, wij/jullie/zij werken.',explanation:'Regular verbs drop -en and add endings. The jij form adds -t, hij/zij/het adds -t, wij form keeps -en.',examples:['Ik drink water.','Jij drinkt water.','Hij drinkt water.','Wij drinken water.'],mistake:'Ik drinkt water.',correction:'Ik drink water.',prerequisites:[],practice:[{q:'Conjugate "werken" for "ik".',accepted:['ik werk'],hint:'Drop -en from werken.'}],reviewStatus:'approved'},
{id:'g-v2',title:'Verb-second word order (main clause)',level:'A1',rule:'In a Dutch main clause the finite verb is in the second position.',explanation:'When a time expression comes first, the verb still comes second: Vandaag werk ik. Morgen werk ik thuis.',examples:['Ik werk vandaag.','Vandaag werk ik.','Morgen werk ik thuis.'],mistake:'Morgen ik werk thuis.',correction:'Morgen werk ik thuis.',prerequisites:['g-present'],practice:[{q:'Fix "Morgen ik werk thuis."',accepted:['morgen werk ik thuis'],hint:'Time phrase first, then the verb.'}],reviewStatus:'approved'},
{id:'g-modal',title:'Modal verbs + infinitive at the end',level:'A1',rule:'Ik wil graag een afspraak maken — the modal is finite (second), the main verb goes to the end.',explanation:'Verbs like will, kunnen, moeten, mogen put the second verb at the end in its infinitive form.',examples:['Ik wil graag een afspraak maken.','Kun je morgen komen?','Mag ik de rekening?'],mistake:'Ik wil maken een afspraak.',correction:'Ik wil een afspraak maken.',prerequisites:['g-present','g-v2'],practice:[{q:'Fix "Ik wil maken een afspraak."',accepted:['ik wil een afspraak maken'],hint:'Maken goes to the end.'}],reviewStatus:'approved'},
{id:'g-want',title:'want vs omdat (reason)',level:'A1',rule:'Want keeps main-clause order; omdat sends the verb to the end.',explanation:'Use want for a simple reason (Ik kan niet, want ik werk). Use omdat with verb-final order (Ik kom niet omdat ik werk).',examples:['Ik kan niet mee, want ik moet werken.','Ik kom niet omdat ik moet werken.'],mistake:'Ik kan niet, omdat ik moet werken.',correction:'Ik kan niet, want ik moet werken.',prerequisites:['g-present'],practice:[{q:'"Ik kan niet ___ ik werk."',accepted:['want'],hint:'want keeps normal word order.'}],reviewStatus:'approved'},
{id:'g-er-is',title:'er is / er zijn',level:'A1',rule:'er is for one thing, er zijn for more than one.',explanation:'Er is een tuin. Er zijn twee slaapkamers.',examples:['Er is een tuin.','Er zijn twee slaapkamers.'],mistake:'Er is twee slaapkamers.',correction:'Er zijn twee slaapkamers.',prerequisites:[],practice:[{q:'"___ een keuken."',accepted:['er is'],hint:'One kitchen ? er is.'}],reviewStatus:'approved'},
{id:'g-possessives',title:'Possessives mijn / jouw / zijn / haar',level:'A1',rule:'mijn huis, jouw stad, zijn boek, haar tas.',explanation:'Possessives come before the noun and agree with the owner.',examples:['mijn huis','jouw stad','zijn boek','haar tas'],mistake:'ik huis',correction:'mijn huis',prerequisites:[],practice:[{q:'"___ huis" (my house).',accepted:['mijn'],hint:'mijn = my.'}],reviewStatus:'approved'},
{id:'g-vraag',title:'Yes/no questions (inversion)',level:'A1',rule:'Flip subject and verb: Werk jij? Kom je?',explanation:'In a question the finite verb comes before the subject.',examples:['Werk jij?','Kom je morgen?','Heb je pijn?'],mistake:'Jij werk?',correction:'Werk jij?',prerequisites:['g-present'],practice:[{q:'Turn "Je werkt." into a question.',accepted:['werk jij','werk je'],hint:'Verb before subject.'}],reviewStatus:'approved'},
{id:'g-vraagwoorden',title:'Question words: wat, waar, wie, hoe, hoeveel',level:'A1',rule:'Question word + verb + subject: Wat drink je? Waar woon je?',explanation:'Wat = what, Waar = where, Wie = who, Hoe = how, Hoeveel = how many/much.',examples:['Wat drink je?','Waar woon je?','Hoeveel kost dat?'],mistake:'Waar jij woon?',correction:'Waar woon je?',prerequisites:['g-present'],practice:[{q:'"___ woon je?"',accepted:['waar'],hint:'Where = waar.'}],reviewStatus:'approved'},
{id:'g-perfect',title:'Present perfect (hebben + past participle)',level:'A2',rule:'Ik heb gewerkt. Zij is gegaan.',explanation:'Use hebben with most verbs; zijn with movement/change (gaan, komen). Past participle: ge- + stem + -d/-t, verb goes at end.',examples:['Ik heb gewerkt.','Gisteren heb ik de les gevolgd.','Ze is naar huis gegaan.'],mistake:'Ik heb werk.',correction:'Ik heb gewerkt.',prerequisites:['g-present'],practice:[{q:'"Ik heb ___." (worked)',accepted:['gewerkt'],hint:'ge- + werk + -t.'}],reviewStatus:'approved'},
{id:'g-sinds',title:'sinds + time (duration start)',level:'A2',rule:'Ik heb sinds maandag buikpijn — sinds introduces the starting point.',explanation:'Use sinds with a day/date to say since when something has been true.',examples:['Ik heb sinds maandag buikpijn.','Ik woon sinds 2020 hier.'],mistake:'Ik heb maandag buikpijn sinds.',correction:'Ik heb sinds maandag buikpijn.',prerequisites:['g-perfect'],practice:[{q:'"___ maandag keelpijn."',accepted:['sinds'],hint:'since = sinds.'}],reviewStatus:'approved'},
{id:'g-neem-mee',title:'neem ... mee (separable verb, bring along)',level:'A2',rule:'Neem uw paspoort mee — the prefix mee splits off to the end.',explanation:'Separable verbs put their prefix at the end of the clause.',examples:['Neem uw paspoort mee.','Ik neem de brief mee.'],mistake:'Ik neem mee mijn paspoort.',correction:'Ik neem mijn paspoort mee.',prerequisites:[],practice:[{q:'"Ik ___ mijn paspoort mee."',accepted:['neem'],hint:'neem = I take.'}],reviewStatus:'approved'},
{id:'g-werkt-niet',title:'... werkt niet (malfunction)',level:'A2',rule:'De verwarming werkt niet — report something that is broken.',explanation:'Werkt niet means "is not working / does not work".',examples:['De verwarming werkt niet.','De lamp werkt niet.'],mistake:'De verwarming werkt nie.',correction:'De verwarming werkt niet.',prerequisites:['g-present'],practice:[{q:'"De lamp ___ niet."',accepted:['werkt'],hint:'third person singular adds -t.'}],reviewStatus:'approved'},
{id:'g-te-klein',title:'te + adjective (too small)',level:'A2',rule:'Deze jas is te klein.',explanation:'te means "too" and goes before the adjective.',examples:['Deze jas is te klein.','Die schoenen zijn te groot.'],mistake:'Deze jas klein te.',correction:'Deze jas is te klein.',prerequisites:['g-present'],practice:[{q:'"De schoenen zijn te ___." (big)',accepted:['groot'],hint:'big = groot.'}],reviewStatus:'approved'},
{id:'g-ruilen',title:'ruilen (to exchange)',level:'A2',rule:'Kan ik hem ruilen? — exchange an item.',explanation:'Use hem/ze/het to refer back to the item without repeating the noun.',examples:['Kan ik hem ruilen?','Kan ik deze jas ruilen?','Deze schoenen zijn te groot. Kan ik ze ruilen?'],mistake:'Kan ik jas ruilen?',correction:'Kan ik hem ruilen?',prerequisites:[],practice:[{q:'"Kan ik ___ ruilen?" (it - the jacket)',accepted:['hem'],hint:'hem = it (the jacket).'}],reviewStatus:'approved'},
{id:'g-na',title:'na + time (after)',level:'A1',rule:'Morgen ben ik na drie uur thuis — after three.',explanation:'na introduces a time after which something happens.',examples:['Morgen ben ik na drie uur thuis.','Na het eten werk ik.'],mistake:'Morgen ben ik drie uur na thuis.',correction:'Morgen ben ik na drie uur thuis.',prerequisites:['g-v2'],practice:[{q:'"___ drie uur thuis."',accepted:['na'],hint:'after = na.'}],reviewStatus:'approved'},
{id:'g-daarna',title:'daarna (after that)',level:'A1',rule:'Daarna ontbijt ik — after that / then.',explanation:'daarna sequences events.',examples:['Ik sta op. Daarna ontbijt ik.'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"___ ontbijt ik."',accepted:['daarna'],hint:'after that = daarna.'}],reviewStatus:'approved'},
{id:'g-alstublieft',title:'alstublieft / alsjeblieft (please)',level:'Pre-A1',rule:'Polite marker when giving or requesting.',explanation:'alstublieft is slightly more formal; alsjeblieft is informal.',examples:['Een thee, alstublieft.','Hier, alsjeblieft.'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"Een kop koffie, ___."',accepted:['alstublieft','alsjeblieft'],hint:'please.'}],reviewStatus:'approved'},
{id:'g-wil-graag',title:'wil graag (I would like)',level:'A1',rule:'Ik wil graag een thee — polite request.',explanation:'wil graag softens the demand; mag ik ...? is another polite form.',examples:['Ik wil graag een thee.','Mag ik wat water?'],mistake:'Ik wil een thee.',correction:'Ik wil graag een thee.',prerequisites:['g-modal'],practice:[{q:'"___ graag een thee."',accepted:['wil'],hint:'I would like = wil graag.'}],reviewStatus:'approved'},
{id:'g-kan-het',title:'kan het ...? (propose another day)',level:'A1',rule:'Kan het zondag? — can it / what about Sunday?',explanation:'Propose an alternative time.',examples:['Zaterdag kan ik niet. Kan het zondag?'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"Kan het ___?" (Sunday)',accepted:['zondag'],hint:'Sunday = zondag.'}],reviewStatus:'approved'},
{id:'g-kan-ik-niet',title:'kan ik niet (I cannot)',level:'A1',rule:'Zaterdag kan ik niet — polite decline.',explanation:'kan ik niet = I cannot / I am not able.',examples:['Zaterdag kan ik niet.','Ik kan niet mee.'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"___ kan ik niet." (Saturday)',accepted:['zaterdag'],hint:'Saturday = zaterdag.'}],reviewStatus:'approved'},
{id:'g-samen',title:'samen (together)',level:'A1',rule:'Wil je samen naar de markt?',explanation:'samen = together.',examples:['Wil je samen komen?','We gaan samen.'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"samen" means ___.',accepted:['together'],hint:'together.'}],reviewStatus:'approved'},
{id:'g-natuurlijk',title:'natuurlijk (of course / naturally)',level:'A1',rule:'Natuurlijk — of course.',explanation:'Used to agree willingly.',examples:['Natuurlijk.','Mag ik dat? Natuurlijk.'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"___." (of course)',accepted:['natuurlijk'],hint:'of course.'}],reviewStatus:'approved'},
{id:'g-om',title:'om + clock time',level:'A1',rule:'Om tien uur — at ten o clock.',explanation:'om introduces clock times.',examples:['Om tien uur.','Dinsdag om half drie.'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"___ tien uur."',accepted:['om'],hint:'at = om.'}],reviewStatus:'approved'},
{id:'g-kwart',title:'kwart over / kwart voor (quarter past / to)',level:'A1',rule:'Kwart over tien = 10:15. Kwart voor elf = 10:45.',explanation:'Dutch quarter-hour expressions.',examples:['Kwart over tien.','Kwart voor elf.'],mistake:'',correction:'',prerequisites:['g-om'],practice:[{q:'10:15 = ___.',accepted:['kwart over tien'],hint:'quarter past ten.'}],reviewStatus:'approved'},
{id:'g-niet-maar',title:'niet ... maar ... (not ... but ...)',level:'A1',rule:'Niet van spoor drie, maar van spoor vijf.',explanation:'Contrast old and new information.',examples:['Niet van spoor drie, maar van spoor vijf.'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"___ van spoor drie, maar van spoor vijf."',accepted:['niet'],hint:'not = niet.'}],reviewStatus:'approved'},
{id:'g-naar',title:'naar (to / towards)',level:'A1',rule:'De trein naar Utrecht — naar introduces destination.',explanation:'naar = to/towards.',examples:['De trein naar Utrecht.','Ik ga naar huis.'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"de trein ___ Utrecht."',accepted:['naar'],hint:'to = naar.'}],reviewStatus:'approved'},
{id:'g-van-spoor',title:'van spoor (from track)',level:'A1',rule:'Van welk spoor vertrekt de trein?',explanation:'van spoor = from track/platform.',examples:['Van spoor vijf.','Van welk spoor?'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"Van ___ spoor?"',accepted:['welk'],hint:'which = welk.'}],reviewStatus:'approved'},
{id:'g-u',title:'u (polite you)',level:'A1',rule:'Kunt u ...? — polite form of you.',explanation:'Use u with strangers, officials, elders; jij/je with friends.',examples:['Kunt u helpen?','Uw afspraak.'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"___ helpen?" (polite)',accepted:['kunt u'],hint:'can you (polite) = kunt u.'}],reviewStatus:'approved'},
{id:'g-ik-heet',title:'ik heet (my name is)',level:'Pre-A1',rule:'Ik heet Ana — my name is.',explanation:'het = name; heet = am called.',examples:['Ik heet Ana.','Hoe heet jij?'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"___ heet Ana."',accepted:['ik'],hint:'I = ik.'}],reviewStatus:'approved'},
{id:'g-ik-woon',title:'ik woon in (I live in)',level:'A1',rule:'Ik woon in Leiden — I live in.',explanation:'woon = live; in = in.',examples:['Ik woon in Leiden.','Waar woon je?'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"Ik woon ___ Leiden."',accepted:['in'],hint:'in = in.'}],reviewStatus:'approved'},
{id:'g-hoeveel',title:'hoeveel (how much / how many)',level:'A1',rule:'Hoeveel kost dat samen?',explanation:'Ask quantity or price.',examples:['Hoeveel kost dat?','Hoeveel appels?'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"Hoeveel ___ dat?"',accepted:['kost'],hint:'costs = kost.'}],reviewStatus:'approved'},
{id:'g-wat-wilt-u',title:'Wat wilt u drinken? (what would you like)',level:'A1',rule:'Wat wilt u drinken?',explanation:'Polite way to ask what someone wants to drink.',examples:['Wat wilt u drinken?','Ik wil graag een thee.'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"Wat ___ u drinken?"',accepted:['wilt'],hint:'would you like = wilt u.'}],reviewStatus:'approved'},
{id:'g-mag-ik',title:'mag ik ...? (may I / could I)',level:'A1',rule:'Mag ik de rekening? — polite request.',explanation:'mag = may/can; ik = I.',examples:['Mag ik de rekening?','Mag ik wat water?'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"___ ik de rekening?"',accepted:['mag'],hint:'may I = mag ik.'}],reviewStatus:'approved'},
{id:'g-buikpijn-sinds',title:'Ik heb ... sinds ... (symptom + since)',level:'A2',rule:'Ik heb sinds maandag buikpijn.',explanation:'ik heb = I have; sinds = since.',examples:['Ik heb sinds maandag buikpijn.','Ik heb sinds gisteren keelpijn.'],mistake:'',correction:'',prerequisites:['g-sinds'],practice:[{q:'"Ik heb sinds ___ keelpijn."',accepted:['maandag','gisteren'],hint:'a day.'}],reviewStatus:'approved'},
{id:'g-langskomen',title:'langskomen (to come by)',level:'A2',rule:'Kan ik vandaag langskomen? — can I come by today?',explanation:'separable: kom ... langs.',examples:['Kan ik vandaag langskomen?','Morgen kom ik langs.'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"Kan ik vandaag ___?"',accepted:['langskomen'],hint:'come by = langskomen.'}],reviewStatus:'approved'},
{id:'g-doorverwezen',title:'doorverwezen (referred)',level:'A2',rule:'Mijn huisarts heeft me doorverwezen.',explanation:'past participle of doorverwijzen.',examples:['Mijn huisarts heeft me doorverwezen.'],mistake:'',correction:'',prerequisites:['g-perfect'],practice:[{q:'"Mijn huisarts heeft me ___."',accepted:['doorverwezen'],hint:'referred = doorverwezen.'}],reviewStatus:'approved'},
{id:'g-dus',title:'dus (so / therefore)',level:'A1',rule:'Dus dinsdag om half drie? — so / therefore.',explanation:'dus draws a conclusion.',examples:['Dus dinsdag om half drie?'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"___ dinsdag om half drie?"',accepted:['dus'],hint:'so = dus.'}],reviewStatus:'approved'},
{id:'g-precies',title:'precies (exactly)',level:'A1',rule:'Ja, precies. — exactly.',explanation:'Confirm something precisely.',examples:['Ja, precies.'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"Ja, ___."',accepted:['precies'],hint:'exactly.'}],reviewStatus:'approved'},
{id:'g-groet',title:'Groet (regards / greeting)',level:'A2',rule:'Groet, Lina. — regards.',explanation:'Used to close a short message.',examples:['Groet, Lina.'],mistake:'',correction:'',prerequisites:[],practice:[{q:'"___ , Lina."',accepted:['groet'],hint:'regards.'}],reviewStatus:'approved'}
];
var PRONUNCIATION={
sounds:[
 {sound:'ui',examples:['huis','tuin','muizen'],tip:'Round your lips as for "oo" and move towards a short "ee".'},
 {sound:'ij / ei',examples:['tijd','trein','huiswerk'],tip:'A long gliding vowel like English "eye" but shorter.'},
 {sound:'uu',examples:['muur','uur','tuin'],tip:'Pursed lips, tongue high and front — like a very tight "oo".'},
 {sound:'oe',examples:['boek','toen','hoe'],tip:'A clean "oo" sound as in English "too".'},
 {sound:'eu',examples:['deur','leuk','neus'],tip:'Pursed lips with an "eh" sound in the middle.'},
 {sound:'aa',examples:['maan','haar','kan'],tip:'A long open "ah" sound.'},
 {sound:'sch',examples:['school','schip','scherm'],tip:'An "s" followed by a guttural "ch" sound.'},
 {sound:'g / ch',examples:['goed','lachen','nacht'],tip:'A guttural sound from the back of the throat, like clearing the throat gently.'}
],
alphabet:[
 {letter:'a',say:'aah'}, {letter:'b',say:'bey'}, {letter:'c',say:'say'}, {letter:'d',say:'dey'}, {letter:'e',say:'uh'},
 {letter:'f',say:'eff'}, {letter:'g',say:'kheh'}, {letter:'h',say:'haa'}, {letter:'i',say:'ee'}, {letter:'j',say:'yay'},
 {letter:'k',say:'kah'}, {letter:'l',say:'ell'}, {letter:'m',say:'em'}, {letter:'n',say:'en'}, {letter:'o',say:'oh'},
 {letter:'p',say:'pay'}, {letter:'q',say:'kuu'}, {letter:'r',say:'err'}, {letter:'s',say:'ess'}, {letter:'t',say:'tay'},
 {letter:'u',say:'uu'}, {letter:'v',say:'vey'}, {letter:'w',say:'vey'}, {letter:'x',say:'iks'}, {letter:'y',say:'y'},
 {letter:'z',say:'zet'}
],
vowels:{short:'a, e, i, o, u',long:'aa, ee, oo, uu',diphthongs:'au, ou, eu, ui, ij/ei'},
consonants:{hard:'b, d, f, g, h, k, l, m, n, p, r, s, t, v, w, z',soft:'ch, sch, ng, jj'},
syllables:{rule:'A syllable usually contains one vowel sound. Open syllables end in a vowel; closed syllables end in a consonant.',examples:['win-dow ? win-doe','ta-bel ? ta-bel']},
stress:{rule:'Stress usually falls on the first syllable of a Dutch word.',examples:['ZA-kel-horlog, WIN-doe']}
};
var SENTENCES=[
{topic:'food',steps:[
 {stage:'word',dutch:'brood',meaning:'bread',note:'het brood'},
 {stage:'short',dutch:'Ik eet brood.',meaning:'I eat bread.',note:'subject + verb + object'},
 {stage:'expanded',dutch:'Ik eet elke ochtend brood.',meaning:'I eat bread every morning.',note:'time expression added'},
 {stage:'request',dutch:'Mag ik wat brood?',meaning:'May I have some bread?',note:'polite request with mag ik'},
 {stage:'explanation',dutch:'Ik eet brood omdat ik honger heb.',meaning:'I eat bread because I am hungry.',note:'omdat sends verb to end'},
 {stage:'past',dutch:'Ik heb vanmorgen brood gegeten.',meaning:'I ate bread this morning.',note:'present perfect, ge-...-en at end'}
]},
{topic:'drink',steps:[
 {stage:'word',dutch:'water',meaning:'water',note:'het water'},
 {stage:'short',dutch:'Ik drink water.',meaning:'I drink water.',note:'subject + verb + object'},
 {stage:'expanded',dutch:'Ik drink elke ochtend water.',meaning:'I drink water every morning.',note:'time expression added'},
 {stage:'request',dutch:'Mag ik wat water?',meaning:'May I have some water?',note:'polite request'},
 {stage:'explanation',dutch:'Ik drink water omdat ik dorst heb.',meaning:'I drink water because I am thirsty.',note:'omdat clause'},
 {stage:'past',dutch:'Ik heb vanmorgen water gedronken.',meaning:'I drank water this morning.',note:'gedronken at end'}
]},
{topic:'home',steps:[
 {stage:'word',dutch:'tuin',meaning:'garden',note:'de tuin'},
 {stage:'short',dutch:'Er is een tuin.',meaning:'There is a garden.',note:'er is + singular'},
 {stage:'expanded',dutch:'Er is een kleine tuin achter het huis.',meaning:'There is a small garden behind the house.',note:'adjective + place'},
 {stage:'request',dutch:'Mag ik in de tuin zitten?',meaning:'May I sit in the garden?',note:'permission request'},
 {stage:'explanation',dutch:'Ik zit in de tuin omdat de zon schijnt.',meaning:'I sit in the garden because the sun is shining.',note:'omdat'},
 {stage:'past',dutch:'Ik heb gisteren in de tuin gezeten.',meaning:'I sat in the garden yesterday.',note:'gezeten at end'}
]},
{topic:'time',steps:[
 {stage:'word',dutch:'dinsdag',meaning:'Tuesday',note:''},
 {stage:'short',dutch:'De les is dinsdag.',meaning:'The class is on Tuesday.',note:''},
 {stage:'expanded',dutch:'De les begint dinsdag om half drie.',meaning:'The class starts Tuesday at 2:30.',note:'half drie = 2:30'},
 {stage:'request',dutch:'Kan het woensdag om half drie?',meaning:'Can it be Wednesday at 2:30?',note:'propose alternative'},
 {stage:'explanation',dutch:'Ik kan dinsdag niet, want ik moet werken.',meaning:'I cannot Tuesday because I have to work.',note:'want clause'},
 {stage:'past',dutch:'Ik heb gisteren om half drie gewerkt.',meaning:'I worked at 2:30 yesterday.',note:'perfect'}
]}
];
var CONVERSATIONS=[
{id:'conv-water',category:'home',title:'Asking for water',level:'Pre-A1',goal:'Ask for a drink politely.',turns:[
 {speaker:'Host',dutch:'Wat wilt u drinken?',meaning:'What would you like to drink?',expected:['Ik wil graag water.','Ik drink water.','Mag ik wat water?'],hint:'Use Ik wil graag ...',outcome:'Drink offered'},
 {speaker:'Guest',dutch:'Mag ik wat water, alstublieft?',meaning:'May I have some water, please?',expected:['mag ik wat water','water'],hint:'Say mag ik wat water.',outcome:'Glass of water served'},
 {speaker:'Host',dutch:'Hier, alstublieft.',meaning:'Here you are.',expected:[],hint:'',outcome:'Complete'}
]},
{id:'conv-shop',category:'shopping',title:'At the bakery',level:'A1',goal:'Order the right items and quantities.',turns:[
 {speaker:'Baker',dutch:'Wat wilt u?',meaning:'What would you like?',expected:['Twee broodjes, alstublieft.','twee broodjes'],hint:'Say twee broodjes.',outcome:'Rolls selected'},
 {speaker:'Customer',dutch:'Twee broodjes en ——n appel, alstublieft.',meaning:'Two rolls and one apple, please.',expected:['twee broodjes','——n appel','appel'],hint:'Mention both items and quantities.',outcome:'Basket filled'},
 {speaker:'Baker',dutch:'Dat is vier euro vijftig.',meaning:'That is —4.50.',expected:[],hint:'',outcome:'Price given'},
 {speaker:'Customer',dutch:'Mag ik de rekening?',meaning:'May I have the bill?',expected:['rekening','mag ik de rekening'],hint:'Ask for de rekening.',outcome:'Paid'}
]},
{id:'conv-hospital',category:'healthcare',title:'Hospital appointment call (—6 journey)',level:'A2',goal:'Complete a hospital booking call: reason, symptom, duration, day, confirmation.',turns:[
 {speaker:'Receptionist',dutch:'Goedemorgen, met de polikliniek. Waarmee kan ik u helpen?',meaning:'Good morning, outpatient clinic. How can I help you?',expected:['Ik bel om een afspraak te maken.','afspraak maken'],hint:'Say why you are calling: Ik bel om een afspraak te maken.',outcome:'Purpose established',missing:'reason for call'},
 {speaker:'Learner',dutch:'Goedemorgen. Ik bel om een afspraak te maken. Ik heb sinds maandag buikpijn.',meaning:'Good morning. I am calling to make an appointment. I have had stomachache since Monday.',expected:['buikpijn','sinds maandag','afspraak'],hint:'Give symptom (buikpijn) and start (sinds maandag).',outcome:'Symptom + duration given',missing:'none'},
 {speaker:'Receptionist',dutch:'Kunt u dinsdag om half drie?',meaning:'Can you Tuesday at 2:30?',expected:['Dinsdag kan ik niet.','kan het woensdag'],hint:'Decline and propose Wednesday.',outcome:'Day negotiated',missing:'none'},
 {speaker:'Learner',dutch:'Dinsdag kan ik niet. Kan het woensdag om tien uur?',meaning:'I cannot Tuesday. Can it be Wednesday at ten?',expected:['woensdag','tien uur','kan het woensdag'],hint:'Say woensdag and tien uur.',outcome:'Slot proposed',missing:'confirmation'},
 {speaker:'Receptionist',dutch:'Ja, woensdag om tien uur. Wat is uw naam?',meaning:'Yes, Wednesday at ten. What is your name?',expected:['Ik heet ...','mijn naam is'],hint:'Give your name.',outcome:'Booking confirmed',missing:'name'},
 {speaker:'Learner',dutch:'Ik heet Sam de Jong. Dus woensdag om tien uur?',meaning:'I am Sam de Jong. So Wednesday at ten?',expected:['Sam de Jong','woensdag om tien uur'],hint:'Confirm name and slot.',outcome:'Confirmed'}
],outcome:'Hospital appointment booked'},
{id:'conv-transport',category:'transport',title:'At the train station',level:'A1',goal:'Act on a platform change.',turns:[
 {speaker:'Announcement',dutch:'De trein naar Utrecht vertrekt van spoor vijf.',meaning:'The train to Utrecht leaves from track five.',expected:['spoor vijf','Utrecht'],hint:'Listen for spoor vijf.',outcome:'Track identified'},
 {speaker:'Learner',dutch:'Van welk spoor vertrekt de trein naar Utrecht?',meaning:'From which track does the train to Utrecht leave?',expected:['van welk spoor','spoor vijf'],hint:'Ask van welk spoor.',outcome:'Confirmed track five'}
]},
{id:'conv-health',category:'healthcare',title:'Describing symptoms',level:'A2',goal:'Tell a receptionist a symptom and since when.',turns:[
 {speaker:'Receptionist',dutch:'Waar heeft u last van, en sinds wanneer?',meaning:'What is bothering you, and since when?',expected:['ik heb','sinds','buikpijn','keelpijn'],hint:'Ik heb sinds ...',outcome:'Symptom + start'},
 {speaker:'Learner',dutch:'Ik heb sinds maandag buikpijn. Kan ik vandaag langskomen?',meaning:'I have had stomachache since Monday. Can I come by today?',expected:['buikpijn','sinds maandag','langskomen'],hint:'Mention symptom, start, and ask to come today.',outcome:'Request made'}
]},
{id:'conv-social',category:'social',title:'Declining an invitation',level:'A1',goal:'Decline politely with a reason.',turns:[
 {speaker:'Friend',dutch:'Ga je vrijdag mee naar de film?',meaning:'Are you coming to the cinema on Friday?',expected:['Ik kan niet mee.','vrijdag kan ik niet'],hint:'Say ik kan niet mee.',outcome:'Decline given'},
 {speaker:'Learner',dutch:'Ik kan niet mee, want ik moet werken. Kan het zondag?',meaning:'I cannot come because I have to work. Can we do Sunday?',expected:['want ik moet werken','kan het zondag'],hint:'Use want for reason, propose zondag.',outcome:'Reason + alternative'}
]},
{id:'conv-gov',category:'government',title:'Municipality appointment',level:'A2',goal:'Confirm what to bring.',turns:[
 {speaker:'Clerk',dutch:'Neem uw paspoort en deze brief mee.',meaning:'Bring your passport and this letter.',expected:['paspoort','brief','neem ... mee'],hint:'Repeat the two items.',outcome:'Items confirmed'},
 {speaker:'Learner',dutch:'Ik kom maandag om kwart over tien. Ik neem mijn paspoort en de brief mee.',meaning:'I will come Monday at 10:15. I bring my passport and the letter.',expected:['kwart over tien','paspoort','brief'],hint:'Confirm time and items.',outcome:'Confirmed'}
]}
];
var READING=[
{level:'Pre-A1',type:'label',title:'Sign: Sluit de deur',text:'Sluit de deur.',vocab:['sluit','deur'],questions:[{q:'What does "Sluit de deur" mean?',a:'Close the door.'},{q:'Which word means door?',a:'deur'}]},
{level:'A1',type:'menu',title:'Caf— menu',text:'Koffie — —2.50\nThee — —2.00\nWater — —1.50\nAppeltaart — —3.50',vocab:['koffie','thee','water','prijs'],questions:[{q:'How much is the coffee?',a:'—2.50.'},{q:'Which is cheaper, tea or water?',a:'Water.'}]},
{level:'A1',type:'notice',title:'Shop notice',text:'Gesloten op zondag. Open maandag tot vrijdag van 9 tot 17 uur.',vocab:['gesloten','zondag','maandag','uren'],questions:[{q:'When is the shop closed?',a:'On Sunday.'},{q:'What are the opening hours?',a:'Monday to Friday, 9 to 17.'}]},
{level:'A2',type:'email',title:'Repair email',text:'Beste meneer Vos,\nDe verwarming werkt niet. Morgen ben ik na drie uur thuis. Kunt u dan langskomen?\nGroet, Lina',vocab:['verwarming','werkt niet','morgen','drie uur','langskomen'],questions:[{q:'What is broken?',a:'The heating (verwarming).'},{q:'When is Lina at home?',a:'Tomorrow after three.'}]},
{level:'A2',type:'notice',title:'Train notice',text:'De trein naar Leiden vertrekt van spoor twee. De vertrektijd blijft tien uur twintig.',vocab:['trein','spoor','vertrektijd','blijft'],questions:[{q:'Which track?',a:'Track two (spoor twee).'},{q:'What time does it leave?',a:'10:20.'}]},
{level:'B1',type:'article',title:'A new library',text:'De bibliotheek is vanavond open tot 22.00 uur. Bezoekers zijn tevreden over de nieuwe openingstijden.',vocab:['bibliotheek','open','bezoekers','openingstijden'],questions:[{q:'Until when is the library open tonight?',a:'Until 22:00.'},{q:'What are visitors satisfied about?',a:'The new opening hours.'}]}
];
// ============================================================
// Section 3 — Curriculum (modules 00A—00D, 01—16, briefs 17—40)
// ============================================================
var MODULES=[
 {id:'00A',title:'Hear and repeat',level:'Pre-A1',goal:'Separate syllables, greetings, basic Dutch vowel contrasts',game:'phrase-pairs'},
 {id:'00B',title:'Letters and numbers',level:'Pre-A1',goal:'Spell your name and understand digits in short groups',game:'phrase-pairs'},
 {id:'00C',title:'First instructions',level:'Pre-A1',goal:'Learn luister, lees, schrijf, spreek, opnieuw and langzaam',game:'service-desk'},
 {id:'00D',title:'First food and drink words',level:'Pre-A1',goal:'Hear, recognize and say water, melk, brood and vis',game:'find-use'},
 {id:'01',title:'Introduce yourself',level:'A1',goal:'Give your name and city and ask for the other person\'s name',game:'phrase-pairs'},
 {id:'02',title:'Numbers, dates and time',level:'A1',goal:'Confirm a day and time for a short appointment',game:'calendar-clash'},
 {id:'03',title:'Food and caf—s',level:'A1',goal:'Order a drink and ask for the bill',game:'market-basket'},
 {id:'04',title:'Directions',level:'A1',goal:'Follow and give two simple directions',game:'map-quest'},
 {id:'05',title:'Shops and quantities',level:'A1',goal:'Order the right quantity and ask the total',game:'find-use'},
 {id:'06',title:'Daily routines',level:'A1',goal:'Understand the order of activities and describe a routine',game:'story-sequence'},
 {id:'07',title:'Home and family',level:'A1',goal:'Understand a basic description of a home and describe a place',game:'clue-grid'},
 {id:'08',title:'Plans and invitations',level:'A1',goal:'Respond to an invitation and propose another time',game:'calendar-clash'},
 {id:'09',title:'Train and bus travel',level:'A2',goal:'Act on a platform change and ask where to board',game:'platform-detective'},
 {id:'10',title:'Appointments',level:'A2',goal:'Book or move a routine appointment',game:'service-desk'},
 {id:'11',title:'Health and help',level:'A2',goal:'Tell a receptionist what hurts and for how long',game:'service-desk'},
 {id:'12',title:'Housing repairs',level:'A2',goal:'Write a short message reporting a fault and saying when you are available',game:'message-repair'},
 {id:'13',title:'Work and study',level:'A2',goal:'Understand and report completed actions',game:'story-sequence'},
 {id:'14',title:'Returns and services',level:'A2',goal:'Explain a problem and request an exchange',game:'claim-square'},
 {id:'15',title:'Social conversations',level:'A2',goal:'Decline a plan and give a short reason',game:'sentence-builder'},
 {id:'16',title:'Public services',level:'A2',goal:'Understand a notice and confirm what to bring',game:'route-climb'}
];
var BRIEFS=[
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
// lesson task templates keyed by module id
function lessonTasks(modId,type){
  var t=[];
  if(modId==='00A'){
    t.push({type:'introduce',exerciseType:'audio',prompt:'Hallo. Goedemorgen.',accepted:['goedemorgen'],hint:'Listen to goedemorgen.',model:'Goedemorgen.',reason:'Goedemorgen means good morning.',signal:'recognition',skill:'skill-00A-A'});
    t.push({type:'guide',exerciseType:'recall',prompt:'Say goedemorgen.',accepted:['goedemorgen'],hint:'Copy the morning greeting.',model:'Goedemorgen.',signal:'recalled',skill:'skill-00A-A'});
    t.push({type:'remove',exerciseType:'audio',prompt:'Pick goedemorgen when spoken among goedenavond.',accepted:['goedemorgen'],hint:'Goedemorgen = good morning.',model:'Goedemorgen.',signal:'recognition',skill:'skill-00A-A',unseen:true});
  } else if(modId==='00B'){
    t.push({type:'introduce',exerciseType:'audio',prompt:'Twee, vier, zes.',accepted:['246'],hint:'Type the digits in order.',model:'246',signal:'recognition',skill:'skill-00B-A'});
    t.push({type:'remove',exerciseType:'recall',prompt:'Type the three digits you hear as a number.',accepted:['246'],hint:'Two four six.',model:'246',signal:'recalled',skill:'skill-00B-A'});
    t.push({type:'apply',exerciseType:'recall',prompt:'Delayed: "Drie, vijf, acht" — type the digits.',accepted:['358'],hint:'Three five eight.',model:'358',signal:'retained',skill:'skill-00B-A',unseen:true});
  } else if(modId==='00C'){
    t.push({type:'introduce',exerciseType:'audio',prompt:'Luister. Zeg hallo.',accepted:['hallo'],hint:'Zeg hallo = say hello.',model:'Hallo.',signal:'recognition',skill:'skill-00C-A'});
    t.push({type:'guide',exerciseType:'recall',prompt:'Say bedankt.',accepted:['bedankt'],hint:'Bedankt = thank you.',model:'Bedankt.',signal:'recalled',skill:'skill-00C-A'});
    t.push({type:'remove',exerciseType:'audio',prompt:'Follow: "Luister. Zeg bedankt" — say it.',accepted:['bedankt'],hint:'Say bedankt.',model:'Bedankt.',signal:'recognition',skill:'skill-00C-A',unseen:true});
  } else if(modId==='00D'){
    t.push({type:'introduce',exerciseType:'picture',prompt:'Select the picture for each word: water, melk, brood, vis.',accepted:['water','melk','brood','vis'],hint:'Match sound to picture.',model:'water — melk — brood — vis',signal:'recognition',skill:'skill-00D-A'});
    t.push({type:'guide',exerciseType:'recall',prompt:'Name the loaf: brood. Then ask for water politely.',accepted:['brood','mag ik wat water'],hint:'Brood = bread.',model:'brood. Mag ik wat water, alstublieft?',signal:'usedInContext',skill:'skill-00D-B'});
    t.push({type:'remove',exerciseType:'audio',prompt:'Play "Mag ik wat melk en brood?" and choose both items.',accepted:['melk','brood'],hint:'Choose milk and bread.',model:'melk, brood',signal:'recognition',skill:'skill-00D-B',unseen:true});
  } else {
    // generic lesson tasks for modules 01—16
    var demo={type:'demonstrate',exerciseType:'audio',prompt:'Listen to the dialogue.',accepted:[],hint:'',model:'',signal:'recognition',skill:'skill-'+modId+'-'+type};
    var guide={type:'guide',exerciseType:'recall',prompt:'Type the answer in Dutch.',accepted:[],hint:'',model:'',signal:'recalled',skill:'skill-'+modId+'-'+type};
    var rem={type:'remove',exerciseType:'recall',prompt:'Produce it independently.',accepted:[],hint:'',model:'',signal:'recognition',skill:'skill-'+modId+'-'+type,unseen:true};
    t.push(demo,guide,rem);
  }
  return t;
}
var LESSONS=[];
MODULES.forEach(function(m){['A','B'].forEach(function(ty){
 LESSONS.push({id:m.id+'-'+ty,module:m.id,type:ty,title:m.title+' — '+ty,level:m.level,goal:m.goal,game:m.game,tasks:lessonTasks(m.id,ty)});
});
});
// ============================================================
// Section 4 — Progress & spaced repetition (1/3/7/14-day)
// ============================================================
function todayKey(){return new Date().toISOString().slice(0,10);}
function ensureSkill(p,id,name,mod,type,signal){
  if(!p[id])p[id]={id:id,name:name,module:mod,type:type,signal:signal,stage:0,nextReview:Date.now(),independent:0,assisted:0,miss:0,lastAdvance:''};
  return p[id];
}
function progress(){return g('progress',{});}
function attempts(){return g('attempts',[]);}
function saveProgress(p){s('progress',p);return p;}
function saveAttempts(a){s('attempts',a);return a;}
function scheduleSkill(sk,outcome){
  var now=Date.now(),tk=todayKey();
  if(outcome==='independent'){
    sk.independent++;
    if(sk.lastAdvance!==tk){sk.stage=Math.min(sk.stage+1,4);sk.lastAdvance=tk;}
    sk.nextReview=now+INTERVALS[sk.stage];
  } else if(outcome==='assisted'){
    sk.assisted++;sk.nextReview=now+INTERVALS[0];// tomorrow
  } else {
    sk.stage=1;sk.miss++;sk.nextReview=now+INTERVALS[0];sk.lastAdvance=tk;
  }
  return sk;
}
function recordAttempt(skillId,lessonId,gameId,type,outcome,score,signal,hint,reading){
  var p=progress(),sk=ensureSkill(p,skillId,'','','',signal);
  scheduleSkill(sk,outcome);
  var a=attempts();
  a.push({id:String(Math.random()).slice(2),ts:Date.now(),skillId:skillId,lessonId:lessonId,gameId:gameId,type:type,outcome:outcome,score:score||0,signal:signal,hint:!!hint,reading:!!reading});
  saveAttempts(a);saveProgress(p);
  return sk;
}
function dueSkills(){
  var p=progress(),now=Date.now(),out=[];for(var id in p){if(p[id].nextReview<=now)out.push(p[id]);}
  out.sort(function(a,b){return a.nextReview-b.nextReview;});return out;
}
function nextReviewDate(){
  var p=progress(),d=Infinity,id=null;for(var k in p){if(p[k].nextReview<d){d=p[k].nextReview;id=k;}}
  return {date:d===Infinity?null:d,id:id};
}
function signalCounts(skill){
  var a=attempts(),r={recognition:0,recalled:0,retained:0,usedInContext:0};for(var i=0;i<a.length;i++){if(a[i].skillId===skill.id&&r.hasOwnProperty(a[i].signal))r[a[i].signal]++;}
  return r;
}
function skillName(id){var sk=progress()[id];return sk?sk.name:id;}
function moduleOf(id){for(var i=0;i<MODULES.length;i++){if(MODULES[i].id===id)return MODULES[i];}return null;}
function lessonOf(id){for(var i=0;i<LESSONS.length;i++){if(LESSONS[i].id===id)return LESSONS[i];}return null;}
// ============================================================
// Section 5 — Games data (13 games, versions, items)
// ============================================================
var GAMES=[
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
// ============================================================
// Section 6 — Game renderers (13 playable games)
// ============================================================
function newSession(gameId,versionId){
  var game=gameOf(gameId),ver=versionOf(gameId,versionId);
  return {gameId:gameId,versionId:versionId,started:Date.now(),round:0,items:shuffle([].concat(ver.items)),answers:[],finished:false,score:{independent:0,assisted:0,miss:0,recalled:0},board:null,submitted:false};
}
function gameOf(id){for(var i=0;i<GAMES.length;i++){if(GAMES[i].id===id)return GAMES[i];}return null;}
function versionOf(gameId,vid){var g=gameOf(gameId);if(!g)return null;for(var i=0;i<g.versions.length;i++){if(g.versions[i].id===vid)return g.versions[i];}return null;}
function shuffle(arr){var a=[].concat(arr);for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var tmp=a[i];a[i]=a[j];a[j]=tmp;}return a;}
function saveSession(){if(state.session)s('session',state.session);}
function submitGuard(){if(state.session&&state.session.submitted)return true;if(state.session)state.session.submitted=true;return false;}
function recordGameAttempt(item,outcome,score,hint,reading){recordAttempt(item.skill,state.lessonId,state.gameId,'game',outcome,score,item.signal,hint,reading);}
function finishGame(ses){
  ses.finished=true;saveSession();
  var total=ses.items.length,score=total?Math.round(((ses.score.independent*2+ses.score.assisted)/(total*2))*100):0;
  s('last_result',{game:state.gameId,version:state.versionId,score:score,independent:ses.score.independent,assisted:ses.score.assisted,miss:ses.score.miss,recalled:ses.score.recalled,total:total,nextReview:Date.now()+DAY});
  navigate('results');
}
function renderSessionBoard(ses,game,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(game.id==='claim-square'){renderClaimSquare(ses,ver);return;}
  if(game.id==='route-climb'){renderRouteClimb(ses,ver);return;}
  if(game.id==='clue-grid'){renderClueGrid(ses,ver);return;}
  if(game.id==='find-use'){renderFindUse(ses,ver);return;}
  if(game.id==='service-desk'){renderServiceDesk(ses,ver);return;}
  if(game.id==='sentence-builder'){renderSentenceBuilder(ses,ver);return;}
  if(game.id==='platform-detective'){renderPlatformDetective(ses,ver);return;}
  if(game.id==='market-basket'){renderMarketBasket(ses,ver);return;}
  if(game.id==='message-repair'){renderMessageRepair(ses,ver);return;}
  if(game.id==='map-quest'){renderMapQuest(ses,ver);return;}
  if(game.id==='phrase-pairs'){renderPhrasePairs(ses,ver);return;}
  if(game.id==='calendar-clash'){renderCalendarClash(ses,ver);return;}
  if(game.id==='story-sequence'){renderStorySequence(ses,ver);return;}
  task.textContent='Game '+esc(game.name)+' not yet implemented.';
}
function renderGameSession(){
  var game=gameOf(state.gameId),ver=versionOf(state.gameId,state.versionId);
  if(!game||!ver){navigate('games');return;}
  $('ses-title').textContent=game.name+' — '+ver.title;
  var board=$('ses-board'),task=$('ses-task'),prompt=$('ses-prompt'),fb=$('ses-feedback'),nextBtn=$('ses-next');
  board.innerHTML='';task.innerHTML='';prompt.innerHTML='';fb.innerHTML='';nextBtn.style.display='none';
  var ses=state.session;
  if(!(ses&&ses.gameId===state.gameId&&ses.versionId===state.versionId&&!ses.finished)){
    var stored=g('session');
    if(stored&&stored.gameId===state.gameId&&stored.versionId===state.versionId&&!stored.finished)ses=stored;
    else ses=newSession(state.gameId,state.versionId);
    state.session=ses;saveSession();
  }
  if(ses.round>=ses.items.length){finishGame(ses);return;}
  renderSessionBoard(ses,game,ver);
  nextBtn.onclick=function(){ses.round++;ses.submitted=false;saveSession();renderGameSession();};
}
// ---------- Claim the Square ----------
function renderClaimSquare(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(!ses.board){ses.board=[null,null,null,null,null,null,null,null,null];ses.turn='X';ses.mode='solo';ses.scoreX=0;ses.scoreO=0;}
  var sel=document.createElement('select');sel.id='cs-mode';
  ['solo','2-player'].forEach(function(m){var o=document.createElement('option');o.value=m;o.textContent=m==='solo'?'Solo':'Two-player';if(m===ses.mode)o.selected=true;sel.appendChild(o);});
  sel.onchange=function(){ses.mode=sel.value;saveSession();};
  var ml=document.createElement('label');ml.textContent='Mode: ';ml.appendChild(sel);board.appendChild(ml);
  var grid=document.createElement('div');grid.className='board';var cells=[];
  for(var i=0;i<9;i++){var c=document.createElement('button');c.type='button';c.className='cell';c.textContent='';grid.appendChild(c);cells.push(c);}
  board.appendChild(grid);
  var st=document.createElement('p');st.textContent='X='+ses.scoreX+' O='+ses.scoreO+' — Turn: '+ses.turn;task.appendChild(st);
  function draw(){cells.forEach(function(c,i){c.textContent=ses.board[i]||'';c.className='cell'+(ses.board[i]==='X'?' claimed-x':ses.board[i]==='O'?' claimed-o':'');c.disabled=!!ses.board[i];c.tabIndex=ses.board[i]?-1:0;});}
  draw();
  cells.forEach(function(c,i){c.onclick=function(){if(ses.finished||ses.board[i]||submitGuard())return;var item=ses.items[ses.round];var p=$('ses-task');p.innerHTML='<p>Claim square '+(i+1)+'. '+esc(item.p)+'</p>';promptUI(p,item,function(ans){handleClaim(ans,i);},null,null);if(item.audio)speak(item.audio);};});
  function handleClaim(ans,i){
    if(ses.finished||submitGuard())return;
    var item=ses.items[ses.round];var m=matchAnswer(ans,item.a);
    if(m.ok){
      ses.board[i]=ses.turn;var w=checkLine(ses.board,ses.turn);
      if(w){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Correct — independent</span><p>'+esc(item.r)+'</p><p>Three in a row! '+ses.turn+' wins.</p></div>';ses.finished=true;recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;if(ses.turn==='X')ses.scoreX++;else ses.scoreO++;saveSession();finishGame(ses);return;}
      if(ses.board.every(function(x){return x!==null;})){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Draw</span><p>Full board, no line.</p></div>';ses.finished=true;saveSession();finishGame(ses);return;}
      recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;
      if(ses.mode==='2-player')ses.turn=ses.turn==='X'?'O':'X';
      draw();st.textContent='X='+ses.scoreX+' O='+ses.scoreO+' — Turn: '+ses.turn;ses.round++;ses.submitted=false;saveSession();renderGameSession();
    } else {
      $('ses-feedback').innerHTML='<div class="feedback hint"><span class="tag">Not yet</span><p>'+esc(item.hint)+'</p></div>';
      recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;
      if(ses.mode==='2-player')ses.turn=ses.turn==='X'?'O':'X';
      draw();st.textContent='X='+ses.scoreX+' O='+ses.scoreO+' — Turn: '+ses.turn;ses.round++;ses.submitted=false;saveSession();renderGameSession();
    }
  }
  if(ses.round<ses.items.length){task.insertAdjacentHTML('afterbegin','<p>Round '+(ses.round+1)+' of '+ses.items.length+' — choose a square, then answer.</p>');}
}
function checkLine(b,p){var L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];return L.some(function(l){return l.every(function(i){return b[i]===p;});});}
// ---------- Route Climb ----------
function renderRouteClimb(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(!ses.pos){ses.pos=1;ses.turns=12;ses.transitions={4:12,9:17};ses.snakes={14:6,18:11};ses.junctions=[4,9,14,18];}
  var info=document.createElement('div');info.innerHTML='<p><strong>Position:</strong> <span id="rc-pos">'+ses.pos+'</span> of 20 &middot; <strong>Turns left:</strong> <span id="rc-turns">'+ses.turns+'</span></p><p class="hint">Accuracy tracked separately from board position.</p>';
  board.appendChild(info);
  var roll=document.createElement('button');roll.className='btn primary';roll.textContent='Roll the die';board.appendChild(roll);
  var die=document.createElement('div');die.className='hint';die.textContent='';board.appendChild(die);
  var cont=document.createElement('div');cont.id='rc-cont';board.appendChild(cont);
  if(ses.round<ses.items.length){task.innerHTML='<p>Round '+(ses.round+1)+' — answer at the junction.</p>';}
  roll.onclick=function(){
    if(ses.finished||ses.turns<=0||submitGuard())return;
    var d=Math.floor(Math.random()*6)+1;die.textContent='Rolled '+d+'.';
    var np=Math.min(20,ses.pos+d);ses.pos=np;ses.turns--;
    document.getElementById('rc-pos').textContent=np;document.getElementById('rc-turns').textContent=ses.turns;
    cont.innerHTML='';
    if(ses.junctions.indexOf(np)>=0&&ses.round<ses.items.length){
      var item=ses.items[ses.round];var p=document.createElement('div');p.className='item-card';p.innerHTML='<p>Junction at '+np+'. '+esc(item.p)+'</p>';cont.appendChild(p);
      var els=promptUI(p,item,function(ans){resolveRC(ans,item,np);},null,item.audio?null:null);
      if(item.audio)speak(item.audio);
    } else {advanceSessionRC();}
  };
  function resolveRC(ans,item,pos){
    if(submitGuard())return;
    var m=matchAnswer(ans,item.a);var up=ses.transitions[pos],down=ses.snakes[pos];
    if(m.ok){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Correct — independent</span><p>'+esc(item.r)+'</p></div>';if(up){ses.pos=up;document.getElementById('rc-pos').textContent=up;}recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;}
    else {$('ses-feedback').innerHTML='<div class="feedback hint"><span class="tag">Not yet</span><p>'+esc(item.hint)+'</p></div>';if(down){ses.pos=down;document.getElementById('rc-pos').textContent=down;}recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;}
    ses.round++;ses.submitted=false;saveSession();
    if(ses.pos>=20){$('ses-feedback').insertAdjacentHTML('beforeend','<div class="feedback ok"><p>You reached the finish!</p></div>');ses.finished=true;finishGame(ses);return;}
    if(ses.turns<=0){finishGame(ses);return;}
    setTimeout(advanceSessionRC,1000);
  }
  function advanceSessionRC(){if(ses.round>=ses.items.length){finishGame(ses);return;}renderGameSession();}
}
// ---------- Clue Grid ----------
function renderClueGrid(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  var items=ver.items;
  var maxX=0,maxY=0;items.forEach(function(it){maxX=Math.max(maxX,it.x===undefined?0:it.x+(it.dir==='h'?it.len:0));maxY=Math.max(maxY,it.y===undefined?0:it.y+(it.dir==='v'?it.len:0));});
  var cols=Math.max(maxX,1),rows=Math.max(maxY,1);
  var grid=document.createElement('table');grid.style.borderCollapse='collapse';grid.style.margin='8px auto';
  for(var r=0;r<rows;r++){var tr=document.createElement('tr');for(var c=0;c<cols;c++){var td=document.createElement('td');td.style.border='1px solid var(--color-border)';td.style.width='34px';td.style.height='34px';td.style.textAlign='center';tr.appendChild(td);}grid.appendChild(tr);}
  board.appendChild(grid);
  var cells={};
  items.forEach(function(it,ix){
    var tr=grid.rows[it.y===undefined?0:it.y];var td=tr.cells[it.x===undefined?0:it.x];
    td.textContent='';
    var n=document.createElement('span');n.textContent=(it.num===undefined?ix+1:it.num);n.style.fontSize='0.65rem';n.style.position='absolute';n.style.top='1px';n.style.left='1px';td.appendChild(n);
    var inp=document.createElement('input');inp.type='text';inp.maxLength=it.len;inp.className='slot-input';inp.value=ses.gridAnswers&&ses.gridAnswers[ix]||'';inp.dataset.ix=ix;td.appendChild(inp);
    cells[ix]=inp;
  });
  var chk=document.createElement('button');chk.className='btn primary';chk.textContent='Check words';chk.style.display='block';chk.style.margin='10px auto 0';board.appendChild(chk);
  if(!ses.gridAnswers)ses.gridAnswers=[];
  chk.onclick=function(){
    if(submitGuard())return;
    var allOk=true;
    items.forEach(function(it,ix){
      var inp=cells[ix];var val=inp.value;ses.gridAnswers[ix]=val;var m=matchAnswer(val,it.a);
      if(m.ok){inp.className='slot-input';recordGameAttempt(it,'independent',2,false,false);ses.score.independent++;}
      else {inp.focus();allOk=false;recordGameAttempt(it,'miss',0,true,false);ses.score.miss++;$('ses-feedback').innerHTML+='<div class="feedback hint"><p>'+esc(it.p)+': '+esc(it.hint)+'</p></div>';}
    });
    if(allOk){$('ses-feedback').insertAdjacentHTML('afterbegin','<div class="feedback ok"><p>Completed.</p></div>');ses.finished=true;setTimeout(function(){finishGame(ses);},800);}
  };
}
// ---------- Find & Use ----------
function renderFindUse(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  var items=ver.items;
  if(!ses.foundGrid){var item=items[0];var ans=item.a[0].toUpperCase();var size=Math.max(8,ans.length+4);var letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ';var grid=[];for(var i=0;i<size*size;i++)grid.push(letters[Math.floor(Math.random()*letters.length)]);var r=1,c=1;for(var k=0;k<ans.length;k++)grid[r*size+c+k]=ans[k];ses.foundGrid={grid:grid,size:size,ans:ans,item:item,found:false,recalled:false};saveSession();}
  var fg=ses.foundGrid,size=fg.size,grid=fg.grid,ans=fg.ans;
  task.innerHTML='<p>'+esc(fg.item.p)+'</p><div class="hint">Select the first and last letters of "'+ans+'".</div>';
  var table=document.createElement('table');table.className='ws';for(var r=0;r<size;r++){var tr=document.createElement('tr');for(var c=0;c<size;c++){var td=document.createElement('td');td.className='ws-cell';td.textContent=grid[r*size+c];td.tabIndex=0;tr.appendChild(td);}table.appendChild(tr);}
  board.appendChild(table);
  if(!fg.found){var sel=[];table.querySelectorAll('.ws-cell').forEach(function(td){td.onclick=function(){
    if(ses.finished)return;
    if(sel.length===2){sel=[];table.querySelectorAll('.ws-cell').forEach(function(x){x.classList.remove('selected');});}
    sel.push(td);td.classList.add('selected');
    if(sel.length===2){checkPath();}
  };});}
  function checkPath(){
    var a=sel[0],b=sel[1];var rows=[].slice.call(table.rows);var ri=rows.indexOf(a.parentElement),ci=[].slice.call(a.parentElement.children).indexOf(a);var rj=rows.indexOf(b.parentElement),cj=[].slice.call(b.parentElement.children).indexOf(b);var word='';
    if(ri===rj){var c1=Math.min(ci,cj),c2=Math.max(ci,cj);for(var c=c1;c<=c2;c++)word+=grid[ri*size+c];}
    else if(ci===cj){var r1=Math.min(ri,rj),r2=Math.max(ri,rj);for(var r=r1;r<=r2;r++)word+=grid[r*size+ci];}
    var ok=word===ans||word===ans.split('').reverse().join('');
    if(ok){sel.forEach(function(x){x.classList.remove('selected');x.classList.add('found');});fg.found=true;recordGameAttempt(fg.item,'independent',2,false,false);ses.score.independent++;saveSession();$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Found — recognition</span><p>'+esc(ans)+'.</p></div>';askRecall();} else {$('ses-feedback').innerHTML='<div class="feedback hint"><p>Invalid path — try again.</p></div>';sel=[];table.querySelectorAll('.ws-cell').forEach(function(x){x.classList.remove('selected');});}
  }
  function askRecall(){
    task.innerHTML='<p>Grid hidden. From meaning/sound, what was the word? '+esc(fg.item.p)+'</p>';
    board.innerHTML='';
    promptUI(board,fg.item,function(answ){
      var m=matchAnswer(answ,fg.item.a);
      if(m.ok){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Correct — recall</span><p>Recalled independently.</p></div>';recordGameAttempt(fg.item,'recalled',2,false,false);ses.score.recalled++;fg.recalled=true;saveSession();finishFindUse();}
      else {$('ses-feedback').innerHTML='<div class="feedback model"><p>'+esc(fg.item.m)+'</p><p>'+esc(fg.item.r)+'</p></div>';recordGameAttempt(fg.item,'miss',0,true,false);ses.score.miss++;saveSession();finishFindUse();}
    });
  }
  function finishFindUse(){ses.finished=true;finishGame(ses);}
}
// ---------- Service Desk ----------
function renderServiceDesk(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  var items=ver.items;
  task.innerHTML='<p><strong>Scenario:</strong> '+esc(ver.title)+'. Give one intent.</p>';
  if(ses.round>=items.length){finishGame(ses);return;}
  var item=items[ses.round];
  board.innerHTML='<div class="item-card"><strong>Staff:</strong> '+esc(item.p)+'</div>';
  promptUI(board,item,function(ans){
    if(submitGuard())return;
    var m=matchAnswer(ans,item.a);
    if(m.ok){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Accepted — advance</span><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;}
    else {$('ses-feedback').innerHTML='<div class="feedback hint"><span class="tag">Clarify</span><p>'+esc(item.hint)+'</p></div>';recordGameAttempt(item,'assisted',1,true,false);ses.score.assisted++;}
    ses.round++;ses.submitted=false;saveSession();setTimeout(function(){renderGameSession();},900);
  },null,item.audio?null:null);
  if(item.audio)speak(item.audio);
}
// ---------- Sentence Builder ----------
function renderSentenceBuilder(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(ses.round>=ver.items.length){finishGame(ses);return;}
  var item=ver.items[ses.round];
  task.innerHTML='<p>Arrange the chips: '+esc(item.p)+'</p><button class="btn ghost" id="sb-undo">Undo</button> <button class="btn ghost" id="sb-clear">Clear</button>';
  var chipsDiv=document.createElement('div');chipsDiv.className='chips';board.appendChild(chipsDiv);
  var order=[];
  var chips=shuffle([].concat(item.chips));
  chips.forEach(function(chip){
    var b=document.createElement('button');b.className='chip';b.type='button';b.textContent=chip;b.tabIndex=0;
    b.onclick=function(){if(order.indexOf(chip)>=0)return;order.push(chip);renderChips();};
    chipsDiv.appendChild(b);
  });
  function renderChips(){chipsDiv.innerHTML='';item.chips.forEach(function(chip){var b=document.createElement('button');b.className='chip'+(order.indexOf(chip)>=0?' used':'');b.type='button';b.textContent=chip;b.tabIndex=0;if(order.indexOf(chip)>=0){b.onclick=function(){order=order.filter(function(x){return x!==chip;});renderChips();};}chipsDiv.appendChild(b);});}
  renderChips();
  document.getElementById('sb-undo').onclick=function(){order.pop();renderChips();};
  document.getElementById('sb-clear').onclick=function(){order=[];renderChips();};
  var sub=document.createElement('button');sub.className='btn primary';sub.textContent='Check order';board.appendChild(sub);
  sub.onclick=function(){
    if(submitGuard())return;
    var seq=order.join(' ');var ok=item.a.some(function(a){return norm(a)===seq;});
    if(ok){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Valid order — supported</span><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,'assisted',1,true,false);ses.score.assisted++;}
    else {$('ses-feedback').innerHTML='<div class="feedback model"><p>Try a different order.</p><p>'+esc(item.m)+'</p><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;}
    ses.round++;ses.submitted=false;saveSession();setTimeout(function(){renderGameSession();},1000);
  };
}
// ---------- Platform Detective ----------
function renderPlatformDetective(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(ses.round>=ver.items.length){finishGame(ses);return;}
  var item=ver.items[ses.round];
  task.innerHTML='<p>Listen to the announcement, then select the affected platform/departure.</p>';
  board.innerHTML='<div class="item-card">'+esc(item.p)+'</div>';
  var opts=[];
  item.a.forEach(function(o){if(/^\d+$/.test(o)||/spoor/i.test(o))opts.push(o);});
  if(opts.length===0)opts=item.a.slice();
  opts=shuffle(opts).slice(0,4);
  opts.forEach(function(o){
    var b=document.createElement('button');b.className='btn';b.textContent='Track '+o;b.style.margin='4px 4px 4px 0';b.onclick=function(){
      if(submitGuard())return;
      var m=matchAnswer(o,item.a);
      if(m.ok){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Correct</span><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;}
      else {$('ses-feedback').innerHTML='<div class="feedback model"><p>Not that one.</p><p>'+esc(item.m)+'</p><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;}
      ses.round++;ses.submitted=false;saveSession();setTimeout(function(){renderGameSession();},900);
    };board.appendChild(b);
  });
}
// ---------- Market Basket ----------
function renderMarketBasket(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(ses.round>=ver.items.length){finishGame(ses);return;}
  var item=ver.items[ses.round];
  task.innerHTML='<p>Order: '+esc(item.p)+'</p>';
  var basket=document.createElement('div');basket.className='basket';board.appendChild(basket);
  var lines=[];
  item.items.forEach(function(prod){
    var div=document.createElement('div');div.className='basket-line';
    var l=document.createElement('label');l.textContent=prod.dutch+' ('+prod.meaning+')';l.style.flex='1';div.appendChild(l);
    var minus=document.createElement('button');minus.textContent='-';minus.type='button';minus.className='btn';minus.style.width='36px';div.appendChild(minus);
    var qty=document.createElement('input');qty.type='number';qty.className='qty';qty.value='0';qty.min='0';div.appendChild(qty);
    var plus=document.createElement('button');plus.textContent='+';plus.type='button';plus.className='btn';plus.style.width='36px';div.appendChild(plus);
    basket.appendChild(div);minus.onclick=function(){qty.value=Math.max(0,(parseInt(qty.value)||0)-1);};plus.onclick=function(){qty.value=(parseInt(qty.value)||0)+1;};lines.push({prod:prod,qty:qty});
  });
  var sub=document.createElement('button');sub.className='btn primary';sub.textContent='Check basket';sub.style.display='block';sub.style.margin='10px auto 0';basket.appendChild(sub);
  sub.onclick=function(){
    if(submitGuard())return;
    var ok=true,msg='';
    item.items.forEach(function(prod,ix){
      var q=parseInt(lines[ix].qty.value)||0;if(q!==prod.qty){ok=false;msg+=' '+prod.dutch+': asked '+prod.qty+', you put '+q+'.';}
    });
    var totalQty=0;item.items.forEach(function(p,ix){totalQty+=parseInt(lines[ix].qty.value)||0;});
    var needed=item.items.reduce(function(s,p){return s+p.qty;},0);
    if(ok&&totalQty===needed){
      $('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Correct</span><p>Basket matches the order.</p></div>';recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;}
    else {$('ses-feedback').innerHTML='<div class="feedback model"><span class="tag">Not quite</span><p>Specific feedback:'+msg+'</p><p>'+esc(item.m)+'</p><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;}
    ses.round++;ses.submitted=false;saveSession();setTimeout(function(){renderGameSession();},1000);
  };
}
// ---------- Message Repair ----------
function renderMessageRepair(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(ses.round>=ver.items.length){finishGame(ses);return;}
  var item=ver.items[ses.round];
  task.innerHTML='<p>Edit the flawed message:</p>';
  board.innerHTML='<textarea id="mr-edit" rows="3">'+esc(item.p.replace(/^Fix:\s*/,''))+'</textarea>';
  var sub=document.createElement('button');sub.className='btn primary';sub.textContent='Submit correction';board.appendChild(sub);
  var tried=false;
  sub.onclick=function(){
    if(submitGuard())return;
    var val=$('mr-edit').value;var m=matchAnswer(val,item.a);
    if(m.ok){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">'+(tried?'Assisted':'Accepted')+'</span><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,tried?'assisted':'independent',tried?1:2,tried,false);tried?ses.score.assisted++:ses.score.independent++;}
    else {if(!tried){tried=true;$('ses-feedback').innerHTML='<div class="feedback hint"><span class="tag">Cue</span><p>'+esc(item.hint)+'</p></div>';recordGameAttempt(item,'assisted',1,true,false);ses.score.assisted++;}
      else {$('ses-feedback').innerHTML='<div class="feedback model"><p>'+esc(item.m)+'</p><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;}}
    ses.round++;ses.submitted=false;saveSession();setTimeout(function(){renderGameSession();},1000);
  };
}
// ---------- Map Quest ----------
function renderMapQuest(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(ses.round>=ver.items.length){finishGame(ses);return;}
  var item=ver.items[ses.round];
  task.innerHTML='<p>'+esc(item.p)+'</p>';
  var map=document.createElement('div');map.className='map';
  var size=4;
  for(var r=0;r<size;r++){for(var c=0;c<size;c++){var cell=document.createElement('button');cell.type='button';cell.className='map-cell';cell.textContent=(r===0&&c===0)?'Start':'';cell.tabIndex=0;cell.dataset.r=r;cell.dataset.c=c;map.appendChild(cell);}}
  board.appendChild(map);
  var pos={r:0,c:0};
  var cells=map.querySelectorAll('.map-cell');
  function drawMap(){cells.forEach(function(cell){cell.classList.remove('current');cell.textContent='';});var cur=cells[pos.r*size+pos.c];cur.classList.add('current');cur.textContent='?';}
  drawMap();
  var dirs=[{label:'? Ga rechtdoor (up)',dr:-1,dc:0},{label:'? Sla rechtsaf (right)',dr:0,dc:1},{label:'? Ga door (down)',dr:1,dc:0},{label:'? Sla linksaf (left)',dr:0,dc:-1}];
  dirs.forEach(function(d){
    var b=document.createElement('button');b.type='button';b.className='btn dir-btn';b.textContent=d.label;b.onclick=function(){
      if(submitGuard())return;
      var nr=Math.max(0,Math.min(size-1,pos.r+d.dr)),nc=Math.max(0,Math.min(size-1,pos.c+d.dc));
      pos={r:nr,c:nc};drawMap();$('ses-feedback').innerHTML='<div class="feedback ok"><p>Moved.</p></div>';
    };
    board.appendChild(b);
  });
  var done=document.createElement('button');done.className='btn primary';done.textContent='Route complete';done.style.display='block';done.style.margin='10px auto 0';board.appendChild(done);
  done.onclick=function(){
    if(submitGuard())return;
    var dest=item.dest||{r:size-1,c:size-1};var ok=pos.r===dest.r&&pos.c===dest.c;
    if(ok){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Correct</span><p>Destination reached.</p></div>';recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;}
    else {$('ses-feedback').innerHTML='<div class="feedback model"><span class="tag">Not the destination</span><p>Try again.</p><p>'+esc(item.m)+'</p></div>';recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;}
    ses.round++;ses.submitted=false;saveSession();setTimeout(function(){renderGameSession();},900);
  };
}
// ---------- Phrase Pairs ----------
function renderPhrasePairs(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  task.innerHTML='<p>Select one card on each side.</p>';
  var items=ver.items,left=[],right=[];
  if(ses.ppLeft===undefined){ses.ppLeft=[];ses.ppRight=[];ses.ppMatched=[];ses.ppShuffleLeft=shuffle([].concat(items));ses.ppShuffleRight=shuffle([].concat(items));}
  ses.ppShuffleLeft.forEach(function(it){left.push({id:'l'+it.a[0],text:it.p,side:'left',item:it});});
  ses.ppShuffleRight.forEach(function(it){right.push({id:'r'+it.a[0],text:it.a[0],side:'right',item:it});});
  var side=function(arr){var d=document.createElement('div');d.style.display='flex';d.style.flexWrap='wrap';d.style.gap='6px';arr.forEach(function(card){if(ses.ppMatched.indexOf(card.id)>=0)return;var b=document.createElement('button');b.className='chip';b.type='button';b.textContent=card.text;b.onclick=function(){select(card);};d.appendChild(b);});return d;};
  var ldiv=side(left),rdiv=side(right);board.appendChild(ldiv);board.appendChild(rdiv);
  var selL=null,selR=null;
  function select(card){
    if(card.side==='left'){selL=card;}else{selR=card;}
    if(selL&&selR){checkMatch();}
  }
  function checkMatch(){
    if(submitGuard())return;
    var it=items.find(function(i){return i.p===selL.text&&i.a.indexOf(selR.text)>=0;});
    if(it){ses.ppMatched.push(selL.id);ses.ppMatched.push(selR.id);$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Match — recognition</span><p>'+esc(it.r)+'</p></div>';recordGameAttempt(it,'independent',2,false,false);ses.score.independent++;}
    else {$('ses-feedback').innerHTML='<div class="feedback hint"><span class="tag">Miss</span><p>Selection cleared after feedback.</p></div>';recordGameAttempt(it||{skill:''},'miss',0,true,false);ses.score.miss++;}
    selL=null;selR=null;saveSession();setTimeout(renderPhrasePairs,900);
  }
  if(ses.ppMatched.length>=items.length*2){setTimeout(function(){$('ses-feedback').insertAdjacentHTML('afterbegin','<p class="hint">All matched.</p>');ses.finished=true;finishGame(ses);},700);}
}
// ---------- Calendar Clash ----------
function renderCalendarClash(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(ses.round>=ver.items.length){finishGame(ses);return;}
  var item=ver.items[ses.round];
  task.innerHTML='<p>'+esc(item.p)+'</p>';
  promptUI(board,item,function(ans){
    if(submitGuard())return;
    var m=matchAnswer(ans,item.a);
    if(m.ok){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Slot correct</span><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;}
    else {$('ses-feedback').innerHTML='<div class="feedback model"><p>'+esc(item.m)+'</p><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;}
    ses.round++;ses.submitted=false;saveSession();setTimeout(function(){renderGameSession();},900);
  });
}
// ---------- Story Sequence ----------
function renderStorySequence(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  task.innerHTML='<p>Place events in order using the move buttons.</p>';
  var items=shuffle([].concat(ver.items));
  var order=[0,1,2];if(items.length===2)order=[0,1];
  var list=document.createElement('div');list.style.display='flex';list.style.flexDirection='column';list.style.gap='4px';
  items.forEach(function(it,ix){var row=document.createElement('div');row.style.display='flex';row.style.gap='6px';row.style.alignItems='center';row.innerHTML='<span style="width:24px;text-align:center">'+(ix+1)+'.</span><span style="flex:1">'+esc(it.p)+'</span>';var up=document.createElement('button');up.type='button';up.className='btn';up.textContent='?';up.style.width='34px';up.onclick=function(){if(ix>0){var tmp=order[ix-1];order[ix-1]=order[ix];order[ix]=tmp;render();}};var dn=document.createElement('button');dn.type='button';dn.className='btn';dn.textContent='?';dn.style.width='34px';dn.onclick=function(){if(ix<order.length-1){var tmp=order[ix+1];order[ix+1]=order[ix];order[ix]=tmp;render();}};row.appendChild(up);row.appendChild(dn);list.appendChild(row);});
  board.appendChild(list);
  var sub=document.createElement('button');sub.className='btn primary';sub.textContent='Check order';board.appendChild(sub);
  sub.onclick=function(){
    if(submitGuard())return;
    var ok=true;items.forEach(function(it,ix){if(order[ix]!==ix)ok=false;});
    if(ok){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Correct order</span><p>'+esc(items[0].r)+'</p></div>';recordGameAttempt(items[0],'independent',2,false,false);ses.score.independent++;}
    else {$('ses-feedback').innerHTML='<div class="feedback model"><p>Try again.</p><p>'+esc(items[0].m)+'</p></div>';recordGameAttempt(items[0],'miss',0,true,false);ses.score.miss++;}
    ses.finished=true;finishGame(ses);
  };
}
// ---------- Prompt UI (shared answer area) ----------
function promptUI(container,item,onSubmit,onHint,onReplay){
  container.innerHTML='';
  var t=document.createElement('p');t.textContent=item.p;container.appendChild(t);
  var ta=document.createElement('textarea');ta.rows=3;ta.placeholder='Type your answer in Dutch';container.appendChild(ta);
  var hd=document.createElement('div');hd.className='hint';hd.id='ses-hint-text';container.appendChild(hd);
  var ctrl=document.createElement('div');ctrl.className='ses-controls';
  var hb=document.createElement('button');hb.className='btn ghost';hb.id='ses-hint';hb.textContent='Hint';hb.onclick=function(){hd.textContent='Hint: '+esc(item.hint);};
  var rb=document.createElement('button');rb.className='btn ghost';rb.id='ses-replay';rb.textContent='Replay audio';rb.onclick=function(){if(item.audio)speak(item.audio);};
  var sb=document.createElement('button');sb.className='btn primary';sb.id='ses-submit';sb.textContent='Submit';sb.onclick=function(){sb.disabled=true;onSubmit(ta.value);};
  ctrl.appendChild(hb);ctrl.appendChild(rb);ctrl.appendChild(sb);container.appendChild(ctrl);
  ta.focus();
  return {ta:ta,submit:sb};
}
// ============================================================
// Section 7 — Lesson engine (—3 loop)
// ============================================================
var state={screen:'today',lessonId:null,gameId:null,versionId:null,session:null,reviewing:false,convId:null};
var lessonTaskIndex=0;
function navigate(screen,params){state.screen=screen;state.lessonId=params&&params.lessonId||null;state.gameId=params&&(params.gameId!==undefined?params.gameId:params.game)||null;state.versionId=params&&(params.versionId!==undefined?params.versionId:params.version)||null;state.session=params&&params.session||null;state.reviewing=params&&params.reviewing||false;state.convId=params&&params.convId||null;lessonTaskIndex=0;render();}
function updateNav(){document.querySelectorAll('.nav-item').forEach(function(b){b.classList.toggle('active',b.dataset.screen===state.screen);});document.querySelectorAll('.nav-bottom').forEach(function(b){b.classList.toggle('active',b.dataset.screen===state.screen);});}
function fmtDate(ms){if(!ms)return '—';var d=new Date(ms);return d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});}
// ---------- Lesson task renderers ----------
function renderLesson(){
  var les=lessonOf(state.lessonId);if(!les)return;
  document.body.className='body-lesson';
  $('les-title').textContent=les.module+'.'+les.type+' — '+esc(les.title);
  var sc=$('les-scenario');sc.innerHTML='';
  if(les.scene){les.scene.forEach(function(line){var d=document.createElement('div');d.className='item-card';d.innerHTML='<span class="speaker">'+esc(line.speaker)+'</span> <span class="dutch">'+esc(line.text)+'</span>';sc.appendChild(d);});}
  var te=$('les-teach');te.innerHTML='<strong>Teach.</strong> '+esc(les.teach);
  show('les-teach');show('les-scenario');hide('les-question');hide('les-answer-area');hide('les-feedback');hide('les-model');hide('les-next');hide('les-audio-row');
  $('les-answer').value='';$('les-hint-text').textContent='';
  var tasks=les.tasks||[];
  if(lessonTaskIndex>=tasks.length){renderLessonComplete(les);return;}
  var task=tasks[lessonTaskIndex];
  $('les-progress-fill').style.width=Math.round((lessonTaskIndex/tasks.length)*100)+'%';
  $('les-progress-text').textContent='Task '+(lessonTaskIndex+1)+' of '+tasks.length;
  $('les-stage').textContent=task.type;
  // scenario always shown for context
  var q=$('les-question');q.innerHTML='';
  var aa=$('les-answer-area');aa.style.display='none';
  var audioRow=$('les-audio-row');
  if(task.exerciseType==='audio'||task.exerciseType==='picture'||task.exerciseType==='object'){
    show('les-question');q.innerHTML='<p class="dutch">'+esc(task.prompt)+'</p>';
    show('les-audio-row');
    var ab=$('les-audio');ab.onclick=function(){speak(task.prompt,function(){$('les-audio-status').textContent='';});};$('les-audio-status').textContent='';
    var nxt=document.createElement('button');nxt.className='btn primary';nxt.textContent='I understood — next';nxt.onclick=function(){advanceLesson();};q.appendChild(nxt);
  } else if(task.exerciseType==='recall'||task.exerciseType==='sentence'||task.exerciseType==='writing'||task.exerciseType==='reading'){
    show('les-question');q.innerHTML='<p>'+esc(task.prompt)+'</p>';
    show('les-answer-area');
    $('les-prompt-text').textContent=task.prompt;
    var checked=false;
    $('les-check').onclick=function(){
      if(checked||submitGuard())return;checked=true;
      var val=$('les-answer').value;var m=matchAnswer(val,task.accepted);
      if(m.ok){giveLessonFeedback('independent',2,'Correct — '+esc(task.reason),null,task.model,null,task);setLastLesson(state.lessonId);var c=g('completedLessons',{});c[state.lessonId]=true;s('completedLessons',c);}
      else {giveLessonFeedback('miss',0,'Not quite. '+esc(task.hint),task.hint,null,null,task);$('les-retry').style.display='inline-flex';}
    };
    $('les-retry').onclick=function(){
      checked=false;$('les-feedback').innerHTML='';$('les-feedback').className='feedback';$('les-answer').disabled=false;$('les-check').disabled=false;$('les-check').style.display='inline-flex';$('les-retry').style.display='none';$('les-answer').value='';$('les-answer').focus();
    };
    $('les-next').onclick=function(){
      if(task.unseen){showUnseen(task);return;}
      advanceLesson();
    };
  } else {
    show('les-question');q.innerHTML='<p>'+esc(task.prompt)+'</p><button class="btn primary" id="les-gotit">Got it — next</button>';
    $('les-gotit').onclick=function(){advanceLesson();};
  }
}
function giveLessonFeedback(outcome,score,msg,hintTxt,modelTxt,reasonTxt,task){
  var fb=$('les-feedback');fb.innerHTML='';
  var label=document.createElement('div');label.className=outcome==='independent'?'label-ok':outcome==='assisted'?'label-hint':'label-model';
  label.textContent=outcome==='independent'?'Correct — independent':outcome==='assisted'?'Assisted after hint':'Incorrect — model response';
  fb.appendChild(label);fb.className='feedback '+(outcome==='independent'?'ok':outcome==='assisted'?'hint':'model');
  var p=document.createElement('p');p.textContent=msg;fb.appendChild(p);
  if(hintTxt){var h=document.createElement('p');h.className='hint';h.textContent='Hint: '+hintTxt;fb.appendChild(h);}
  if(modelTxt){var m=document.createElement('p');m.innerHTML='<strong>Model:</strong> '+esc(modelTxt);fb.appendChild(m);}
  if(reasonTxt){var r=document.createElement('p');r.textContent='Why: '+reasonTxt;fb.appendChild(r);}
  $('les-next').style.display='inline-flex';$('les-check').style.display='none';
  $('les-answer').disabled=true;$('les-check').disabled=true;
  recordAttempt('skill-'+state.lessonId,state.lessonId,null,'lesson',outcome,score,task.signal,hintTxt!==null,false);
}
function showUnseen(task){
  $('les-feedback').innerHTML='<div class="item-card"><strong>Unseen task.</strong> '+esc(task.prompt)+'</div><button class="btn ghost" id="les-show-model">Show model</button><div id="les-model" style="display:none;margin-top:6px"><strong>Model:</strong> '+esc(task.model||'')+'</div>';
  $('les-show-model').onclick=function(){$('les-model').style.display='block';};
  $('les-next').textContent='Mark complete';
  $('les-next').onclick=function(){var c=g('completedLessons',{});c[state.lessonId]=true;s('completedLessons',c);navigate('course');};
}
function advanceLesson(){lessonTaskIndex++;saveDraft();renderLesson();}
function renderLessonComplete(les){
  $('les-scenario').innerHTML='';$('les-teach').innerHTML='';hide('les-question');hide('les-answer-area');hide('les-feedback');hide('les-model');hide('les-next');hide('les-audio-row');
  $('les-progress-fill').style.width='100%';
  var c=document.createElement('div');c.className='completion';c.innerHTML='<h2>Lesson complete</h2><p>'+esc(les.title)+' finished.</p><button class="btn primary" id="les-done">Back to course</button>';$('les-scenario').appendChild(c);
  $('les-done').onclick=function(){navigate('course');};
}
function setLastLesson(id){s('lastLesson',id);}
function saveDraft(){var ta=$('les-answer');if(ta&&state.lessonId)s('draft_'+state.lessonId,ta.value);}
function restoreDraft(){var ta=$('les-answer');if(ta&&state.lessonId){var v=g('draft_'+state.lessonId,'');if(v!=='')ta.value=v;}}
// ============================================================
// Section 8 — UI screens
// ============================================================
function renderToday(){
  var due=dueSkills(),nr=nextReviewDate();
  $('td-due').textContent=due.length;
  $('td-next-date').textContent=nr.date?fmtDate(nr.date):'—';
  $('td-empty').style.display=due.length?'none':'block';
  var ll=g('lastLesson','00A-A'),les=lessonOf(ll);
  $('td-last').textContent=les?'Continue '+les.module+' — '+les.title:'No lesson started yet — begin with 00A.';
  $('td-continue').onclick=function(){navigate('lesson',{lessonId:ll});};
  $('td-review').onclick=function(){navigate('review-queue');};
  var rec=gameOf('phrase-pairs');$('td-game').textContent=rec?rec.name+' — '+rec.desc:'';
  $('td-play').onclick=function(){navigate('games',{game:'phrase-pairs'});};
}
function renderCourse(){
  var list=$('course-list');list.innerHTML='';
  var completed=g('completedLessons',{});
  var all=[].concat(MODULES).sort(function(a,b){return a.id.localeCompare(b.id);});
  all.forEach(function(mod){
    var card=document.createElement('div');card.className='card item-card';
    var lessons=LESSONS.filter(function(l){return l.module===mod.id;});
    var head=document.createElement('div');head.style.display='flex';head.style.justifyContent='space-between';head.style.alignItems='baseline';
    var title=document.createElement('h2');title.textContent=mod.id+'. '+mod.title+' ('+mod.level+')';
    var go=document.createElement('button');go.className='btn';go.textContent='Open';head.appendChild(title);head.appendChild(go);card.appendChild(head);
    var goal=document.createElement('p');goal.className='hint';goal.textContent=mod.goal;card.appendChild(goal);
    var box=document.createElement('div');box.style.display='none';box.style.paddingTop='8px';box.style.borderTop='1px solid var(--color-border)';box.style.marginTop='8px';
    lessons.forEach(function(les){
      var sk=progress()['skill-'+les.id];
      var stat=sk?'stage '+sk.stage+(sk.nextReview<=Date.now()?' — due':' — next '+fmtDate(sk.nextReview)):'not started';
      if(completed[les.id])stat+=' — done';
      var row=document.createElement('div');row.className='item-card';row.style.border='none';row.style.padding='8px 0';
      row.innerHTML='<strong>'+les.type+'. '+esc(les.title)+'</strong><p class="hint" style="margin:2px 0">'+esc(les.check?les.check.q:'')+'</p><span class="hint">'+stat+'</span>';
      var b=document.createElement('button');b.className='btn primary';b.style.marginTop='6px';b.textContent='Open';b.onclick=function(){navigate('lesson',{lessonId:les.id});};
      row.appendChild(b);box.appendChild(row);
    });
    card.appendChild(box);
    go.onclick=function(){box.style.display=box.style.display==='none'?'block':'none';go.textContent=box.style.display==='none'?'Open':'Close';};
    list.appendChild(card);
  });
  var br=document.createElement('div');br.className='card';var h=document.createElement('h3');h.textContent='Advanced modules 17—40 (briefs)';br.appendChild(h);
  BRIEFS.forEach(function(b){var r=document.createElement('p');r.className='hint';r.textContent=b.id+'. '+b.title+' — '+b.outcome;br.appendChild(r);});
  list.appendChild(br);
}
function renderExplore(){
  var list=$('explore-list');list.innerHTML='';
  var envs=[
    {name:'Kitchen',desc:'Food, drinks, utensils and basic actions.',words:'water, melk, brood, thee, koffie'},
    {name:'Supermarket',desc:'Products, prices, quantities and requests.',words:'broodjes, appel, prijs, bon, rekening'},
    {name:'Train station',desc:'Destinations, announcements, times and delays.',words:'station, spoor, trein, vertrek'},
    {name:'Hospital',desc:'Symptoms, appointments and clarification.',words:'buikpijn, keelpijn, dokter, afspraak'},
    {name:'Home',desc:'Rooms, furniture and household objects.',words:'huis, keuken, tuin, tafel, stoel'},
    {name:'Neighbourhood',desc:'Directions, buildings and public services.',words:'bakker, supermarkt, apotheek, rechtdoor'}
  ];
  envs.forEach(function(e){
    var card=document.createElement('div');card.className='card item-card';
    card.innerHTML='<h2 style="margin:0 0 4px">'+esc(e.name)+'</h2><p class="hint" style="margin:0 0 8px">'+esc(e.desc)+'</p><p class="hint" style="margin:0">Vocab: '+esc(e.words)+'</p>';
    list.appendChild(card);
  });
}
function renderGames(){
  var filter=$('game-filters');filter.innerHTML='';
  var cats=['all'].concat([].concat.apply([],GAMES.map(function(g){return g.category;})).filter(function(v,i,arr){return arr.indexOf(v)===i;}));
  cats.forEach(function(cat){var b=document.createElement('button');b.className='filter-btn'+(state.filter===cat?' active':'');b.textContent=cat==='all'?'All':cat[0].toUpperCase()+cat.slice(1);b.onclick=function(){state.filter=cat;renderGames();};filter.appendChild(b);});
  var list=$('game-list');list.innerHTML='';
  GAMES.forEach(function(g){if(state.filter&&state.filter!=='all'&&g.category!==state.filter)return;
    var card=document.createElement('div');card.className='card item-card';
    card.innerHTML='<h2 style="margin:0 0 4px">'+esc(g.name)+'</h2><p class="hint" style="margin:0 0 8px">'+esc(g.desc)+'</p>';
    g.versions.forEach(function(v){var b=document.createElement('button');b.className='btn';b.textContent=v.title;b.style.marginRight='6px';b.onclick=function(){navigate('game-session',{game:g.id,version:v.id});};card.appendChild(b);});
    list.appendChild(card);
  });
}
function renderConversations(){
  var list=$('conv-list');list.innerHTML='';
  CONVERSATIONS.forEach(function(c){
    var card=document.createElement('div');card.className='card item-card';
    card.innerHTML='<h2 style="margin:0 0 4px">'+esc(c.title)+'</h2><p class="hint" style="margin:0 0 8px">'+esc(c.goal)+' <span class="chip">'+esc(c.level)+'</span></p><button class="btn primary" style="margin-top:6px">Start</button>';
    card.querySelector('button').onclick=function(){navigate('conversation-session',{convId:c.id});};
    list.appendChild(card);
  });
}
function renderVocabulary(){
  var list=$('vocab-list');list.innerHTML='';
  var nb=g('vocabNotebook',{});
  var words=VOCAB.filter(function(v){return nb[v.id]||true;});
  $('vocab-search').oninput=function(){var q=$('vocab-search').value.toLowerCase();list.innerHTML='';words.filter(function(v){return v.dutch.indexOf(q)>=0||v.meaning.indexOf(q)>=0;}).forEach(renderVocabWord);};
  $('vocab-filter-all').onclick=function(){list.innerHTML='';words.forEach(renderVocabWord);};
  $('vocab-filter-book').onclick=function(){list.innerHTML='';words.filter(function(v){return nb[v.id]&&nb[v.id].bookmarked;}).forEach(renderVocabWord);};
  words.forEach(renderVocabWord);
  function renderVocabWord(v){
    var n=nb[v.id]||{};var card=document.createElement('div');card.className='vocab-card';
    var star=n.bookmarked?'?':'?';
    card.innerHTML='<div><span class="vocab-article">'+(v.article?v.article+' ':'')+'</span><span class="vocab-word">'+esc(v.dutch)+'</span> <button class="btn ghost btn-small" style="padding:2px 8px">'+star+'</button></div><div class="translation">'+esc(v.meaning)+'</div><div class="vocab-meta"><span class="chip">'+esc(v.level)+'</span><span class="chip">'+esc(v.topic)+'</span><span class="chip">'+esc(v.wordType)+'</span></div><div class="vocab-example"><span class="dutch">'+esc(v.example)+'</span></div>';
    card.querySelector('button').onclick=function(){n.bookmarked=!n.bookmarked;nb[v.id]=n;s('vocabNotebook',nb);renderVocabulary();};
    list.appendChild(card);
  }
}
function renderReviewQueue(){
  var list=$('rq-list');list.innerHTML='';
  var due=dueSkills();
  if(!due.length){list.innerHTML='<p class="hint">No reviews due. Next: '+fmtDate(nextReviewDate().date)+'.</p>';return;}
  due.forEach(function(sk){
    var div=document.createElement('div');div.className='card item-card';
    div.innerHTML='<strong>'+esc(sk.name||sk.id)+'</strong><p class="hint">Stage '+sk.stage+' — due '+fmtDate(sk.nextReview)+'</p><button class="btn primary">Review</button>';
    div.querySelector('button').onclick=function(){navigate('lesson',{lessonId:sk.id.replace('skill-',''),reviewing:true});};
    list.appendChild(div);
  });
  $('rq-back').onclick=function(){navigate('today');};
}
function renderProgress(){
  var list=$('progress-list');list.innerHTML='';
  var p=progress();var any=false;
  for(var id in p){any=true;var sk=p[id];var counts=signalCounts(sk);
    var row=document.createElement('div');row.className='card item-card';
    row.innerHTML='<strong>'+esc(sk.name||id)+'</strong> <span class="hint">stage '+sk.stage+' — '+fmtDate(sk.nextReview)+'</span><p>Recognition '+counts.recognition+' — Recalled '+counts.recalled+' — Retained '+counts.retained+' — Used in context '+counts.usedInContext+'</p>';
    var b=document.createElement('button');b.className='btn';b.textContent='Attempts';b.style.marginTop='6px';
    (function(sk){b.onclick=function(){var a=attempts().filter(function(x){return x.skillId===sk.id;});var d=document.createElement('div');d.className='card';d.innerHTML='<h3>Attempts for '+esc(sk.name||id)+'</h3>'+a.map(function(x){return '<p>'+new Date(x.ts).toLocaleString()+' — '+x.outcome+' — '+x.signal+(x.reading?' — reading-supported':'')+'</p>';}).join('')||'<p class="hint">None yet.</p>';var x=document.createElement('button');x.className='btn ghost';x.textContent='Close';x.onclick=function(){d.remove();};d.appendChild(x);document.body.appendChild(d);};})(sk);
    row.appendChild(b);list.appendChild(row);
  }
  if(!any){list.innerHTML='<p class="hint">No progress yet. Start with 00A.</p>';}
}
function renderExams(){
  var list=$('exams-list');list.innerHTML='';
  list.innerHTML='<div class="card"><h3>Placement assessment</h3><p class="hint">Short adaptive check: vocabulary, listening, reading, sentence construction.</p><button class="btn primary" id="ex-start">Start placement</button></div>';
  $('ex-start').onclick=function(){navigate('exam-session');};
}
function renderSettings(){
  var set=settings();
  $('set-reduced-motion').checked=set.reducedMotion;
  $('set-transcript').checked=set.transcriptDefault!==false;
  $('set-duration').value=set.duration||15;
  $('set-reduced-motion').onchange=function(){var p=settings();p.reducedMotion=this.checked;s('settings',p);setReducedMotion(p.reducedMotion);};
  $('set-transcript').onchange=function(){var p=settings();p.transcriptDefault=this.checked;s('settings',p);};
  $('set-duration').onchange=function(){var p=settings();p.duration=parseInt(this.value)||15;s('settings',p);};
  $('set-export').onclick=function(){var data={progress:g('progress',{}),attempts:g('attempts',[]),vocabNotebook:g('vocabNotebook',{}),completedLessons:g('completedLessons',{}),settings:set};var blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});var url=URL.createObjectURL(blob);var a=document.createElement('a');a.href=url;a.download='spreek-progress.json';a.click();};
  $('set-clear').onclick=function(){if(confirm('Clear all local data?')){localStorage.clear();location.reload();}};
}
function renderResults(){
  var r=g('last_result');if(!r){navigate('today');return;}
  $('res-score').textContent=r.score+'%';
  $('res-independent').textContent=r.independent;
  $('res-assisted').textContent=r.assisted;
  $('res-miss').textContent=r.miss;
  $('res-next').textContent=fmtDate(r.nextReview);
  $('res-mistakes').innerHTML='<p class="hint">'+r.miss+' miss(es) in this session. Review them to reset to stage 1 tomorrow.</p>';
  $('res-review-mistakes').onclick=function(){navigate('review-queue');};
  $('res-play-again').onclick=function(){navigate('games',{game:state.gameId});};
  $('res-back-course').onclick=function(){navigate('course');};
}
// ============================================================
// Section 9 — Onboarding, router, init
// ============================================================
function showModal(id){$(id).classList.remove('hide');document.body.style.overflow='hidden';}
function hideModal(id){$(id).classList.add('hide');document.body.style.overflow='';}
function onboarding(){return g('onboarding',{done:false});}
function renderOnboarding(){
  showModal('modal-onboard');
  $('ob-start').onclick=function(){
    var p={done:true,lang:$('ob-lang').value,ability:$('ob-ability').value,reason:$('ob-reason').value,duration:$('ob-duration').value};
    s('onboarding',p);hideModal('modal-onboard');navigate('today');
  };
  $('ob-skip').onclick=function(){s('onboarding',{done:true,lang:'English',ability:'Complete beginner',reason:'Personal interest',duration:'15 minutes'});hideModal('modal-onboard');navigate('today');};
}
function render(){
  updateNav();
  if(state.screen==='today'){setScreen('screen-today');document.body.className='body-today';renderToday();}
  else if(state.screen==='course'){setScreen('screen-course');document.body.className='body-course';renderCourse();}
  else if(state.screen==='explore'){setScreen('screen-explore');document.body.className='body-explore';renderExplore();}
  else if(state.screen==='games'){setScreen('screen-games');document.body.className='body-games';renderGames();}
  else if(state.screen==='conversations'){setScreen('screen-conversations');document.body.className='body-conv';renderConversations();}
  else if(state.screen==='vocabulary'){setScreen('screen-vocabulary');document.body.className='body-vocab';renderVocabulary();}
  else if(state.screen==='review-queue'){setScreen('screen-review-queue');document.body.className='body-review';renderReviewQueue();}
  else if(state.screen==='progress'){setScreen('screen-progress');document.body.className='body-progress';renderProgress();}
  else if(state.screen==='exams'){setScreen('screen-exams');document.body.className='body-exams';renderExams();}
  else if(state.screen==='settings'){setScreen('screen-settings');document.body.className='body-settings';renderSettings();}
  else if(state.screen==='lesson'){setScreen('screen-lesson');document.body.className='body-lesson';renderLesson();restoreDraft();}
  else if(state.screen==='game-session'){setScreen('screen-game-session');document.body.className='body-game';renderGameSession();}
  else if(state.screen==='results'){setScreen('screen-results');document.body.className='body-results';renderResults();}
  else {setScreen('screen-today');document.body.className='body-today';renderToday();}
}
// ---------- Init ----------
document.addEventListener('DOMContentLoaded',function(){
  var set=settings();setReducedMotion(set.reducedMotion);
  document.querySelectorAll('.nav-item').forEach(function(b){b.onclick=function(){navigate(b.dataset.screen);};});
  document.querySelectorAll('.nav-bottom').forEach(function(b){b.onclick=function(){navigate(b.dataset.screen);};});
  $('btn-menu').onclick=function(){var expanded=this.getAttribute('aria-expanded')==='true';this.setAttribute('aria-expanded',!expanded);};
  var ta=$('les-answer');if(ta){ta.addEventListener('input',saveDraft);}
  $('rq-back').onclick=function(){navigate('today');};
  $('rq-back2')&&$('rq-back2')||null;
  if(!onboarding().done){renderOnboarding();}else{navigate('today');}
})();
})();






