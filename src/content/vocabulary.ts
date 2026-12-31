import { COURSE_PLAN } from './course-plan';

export const FIRST_WORDS = [
  { id: 'water.liquid', word: 'het water', english: 'water', plural: '', example: 'Mag ik een glas water?', translation: 'May I have a glass of water?' },
  { id: 'melk.drink', word: 'de melk', english: 'milk', plural: '', example: 'Een fles melk, graag.', translation: 'A bottle of milk, please.' },
  { id: 'brood.food', word: 'het brood', english: 'bread, loaf', plural: 'broden', example: 'Mag ik een brood?', translation: 'May I have a loaf of bread?' },
  { id: 'vis.animal', word: 'de vis', english: 'fish (animal)', plural: 'vissen', example: 'De vis zwemt.', translation: 'The fish is swimming.' },
  { id: 'vis.food', word: 'de vis', english: 'fish (food)', plural: '', example: 'Ik eet vis.', translation: 'I eat fish.' },
  { id: 'afspraak.meeting', word: 'de afspraak', english: 'appointment', plural: 'afspraken', example: 'Ik wil graag een afspraak maken.', translation: 'I would like to make an appointment.' },
  { id: 'ziekenhuis.place', word: 'het ziekenhuis', english: 'hospital', plural: 'ziekenhuizen', example: 'Ik bel het ziekenhuis.', translation: 'I am calling the hospital.' },
  { id: 'spoor.platform', word: 'het spoor', english: 'track, platform number', plural: 'sporen', example: 'Vertrekt de trein van spoor drie?', translation: 'Does the train leave from platform three?' },
];

export const COURSE_VOCABULARY = [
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
