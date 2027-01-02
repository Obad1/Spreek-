import { DICTIONARY_REFERENCE } from './dictionary-reference';
import { COURSE_PLAN } from './course-plan';

export const FIRST_WORDS = [
  { id: 'water.liquid', word: 'het water', english: 'water', plural: '', example: 'Mag ik een glas water?', translation: 'May I have a glass of water?' },
  { id: 'melk.drink', word: 'de melk', english: 'milk', plural: '', example: 'Een fles melk, graag.', translation: 'A bottle of milk, please.' },
  { id: 'brood.food', word: 'het brood', english: 'bread, loaf', plural: 'broden', example: 'Mag ik een brood?', translation: 'May I have a loaf of bread?' },
  { id: 'vis.animal', word: 'de vis', english: 'fish (animal)', plural: 'vissen', example: 'De vis zwemt.', translation: 'The fish is swimming.' },
  { id: 'vis.food', word: 'de vis', english: 'fish (food)', plural: '', example: 'Ik eet vis.', translation: 'I eat fish.' },
  { id: 'afspraak.meeting', word: 'de afspraak', english: 'appointment', plural: 'afspraken', example: 'Ik wil graag een afspraak maken.', translation: 'I would like to make an appointment.' },
  { id: 'ziekenhuis.place', word: 'het ziekenhuis', english: 'hospital', plural: 'ziekenhuizen', example: 'Ik bel het ziekenhuis.', translation: 'I am calling the hospital.' },
  { id: 'fiets.vehicle', word: 'de fiets', english: 'bicycle, bike', plural: 'fietsen', example: 'Mijn fiets staat bij het station.', translation: 'My bike is by the station.' },
  { id: 'spoor.platform', word: 'het spoor', english: 'track, platform number', plural: 'sporen', example: 'Vertrekt de trein van spoor drie?', translation: 'Does the train leave from platform three?' },
];

export const COURSE_VOCABULARY = [
  ...DICTIONARY_REFERENCE,
  { id: 'appel.fruit', word: 'de appel', english: 'apple', plural: 'appels / appelen', example: 'Ik koop twee appels.', translation: 'I buy two apples.', module: 'At the shop', status: 'draft' },
  { id: 'eten.verb', word: 'eten', english: 'to eat', plural: '', forms: ['eet', 'at', 'aten', 'gegeten'], grammar: 'Ik eet, jij eet, wij eten, ik at, wij aten, ik heb gegeten.', example: 'Ik heb al gegeten.', translation: 'I have already eaten.', module: 'Everyday verbs', status: 'draft' },
  { id: 'opstaan.verb', word: 'opstaan', english: 'to get up', plural: '', forms: ['sta op', 'stond op', 'opgestaan', 'opsta'], grammar: 'Separable verb. Ik sta op. Ik stond op. Ik ben opgestaan. … omdat ik vroeg opsta.', example: 'Ik sta om zeven uur op.', translation: 'I get up at seven.', module: 'Daily routine', status: 'draft' },
  { id: 'bank.finance', word: 'de bank', english: 'bank, financial institution', plural: 'banken', example: 'Ik stort geld bij de bank.', translation: 'I deposit money at the bank.', module: 'Services', status: 'draft' },
  { id: 'bank.seat', word: 'de bank', english: 'bench', plural: 'banken', example: 'Wij zitten op een bank in het park.', translation: 'We sit on a bench in the park.', module: 'Places', status: 'draft' },
  { id: 'bank.sofa', word: 'de bank', english: 'sofa, couch', plural: 'banken', example: 'De bank staat naast het raam.', translation: 'The sofa is next to the window.', module: 'Home', status: 'draft' },
  { id: 'half-drie.time', word: 'half drie', english: 'half past two', plural: '', grammar: 'Halfway to three. Use the context to distinguish 02:30 from 14:30.', example: 'De afspraak is om half drie.', translation: 'The appointment is at half past two.', module: 'Time', status: 'draft' },
  ...FIRST_WORDS.map((entry) => ({ ...entry, module: 'First words', status: 'starter' })),
  { id: 'verwarming.system', word: 'de verwarming', english: 'heating', plural: 'verwarmingen', example: 'De verwarming doet het niet.', translation: 'The heating is not working.', module: 'Report a repair', status: 'draft' },
  { id: 'lek.damage', word: 'het lek', english: 'leak', plural: 'lekken', example: 'Er is een lek in de keuken.', translation: 'There is a leak in the kitchen.', module: 'Report a repair', status: 'draft' },
  { id: 'monteur.repair', word: 'de monteur', english: 'technician', plural: 'monteurs', example: 'Kan de monteur woensdag komen?', translation: 'Can the technician come on Wednesday?', module: 'Report a repair', status: 'draft' },
  ...COURSE_PLAN.flatMap((module) => module.terms.map((entry, index) => ({
    id: `${module.id}:term-${index + 1}`,
    word: entry.dutch,
    english: entry.english,
    plural: '',
    example: '',
    translation: '',
    module: module.title,
    status: module.status,
  }))).filter((entry) => !FIRST_WORDS.some((first) => first.word === entry.word &&
    first.english.split(/[ ,(]/)[0] === entry.english) && !['het water', 'de melk', 'het brood', 'de vis'].includes(entry.word)),
];
