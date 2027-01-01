export const FIRST_FOOD_EXPLANATIONS = [
  { title: 'The word', dutch: 'Melk.', meaning: 'Melk is the Dutch word for milk.', audio: '/assets/lessons/00d/melk.mp4' },
  { title: 'The article', dutch: 'De melk.', meaning: 'Learn de together with melk.', audio: '/assets/lessons/00d/de-melk.mp3' },
  { title: 'A plural', dutch: 'Eén brood. Twee broden.', meaning: 'Brood means one loaf. Broden means loaves.', clip: 'plural', audio: '/assets/lessons/00d/plural.mp4' },
  { title: 'A request', dutch: 'Mag ik wat melk, alstublieft?', meaning: 'May I have some milk, please?', clip: 'request', audio: '/assets/lessons/00d/request.mp4' },
] as const;

export const FIRST_FOOD_SCENES = {
  '00D-A-1': { picture: 'water', meaning: 'A glass of water', word: 'het water' },
  '00D-A-2': { picture: 'milk', meaning: 'A carton of milk', word: 'de melk' },
  '00D-A-3': { picture: 'bread', meaning: 'A loaf of bread', word: 'het brood' },
  '00D-A-4': { picture: 'fish', meaning: 'A fish', word: 'de vis' },
} as const;

export const FIRST_FOOD_AUDIO: Record<string, string> = {
  '00D-A-1': '/assets/lessons/00d/water.mp3',
  '00D-A-2': '/assets/lessons/00d/melk.mp3',
  '00D-A-3': '/assets/lessons/00d/brood.mp3',
  '00D-A-4': '/assets/lessons/00d/vis.mp3',
};

export const MILK_WORD_MEDIA = {
  video: '/assets/lessons/00d/melk.mp4',
  captions: '/assets/lessons/00d/melk.nl.vtt',
} as const;

export const MILK_MEDIA = {
  webm: '/assets/lessons/00d/de-melk.webm',
  video: '/assets/lessons/00d/de-melk.mp4',
  captions: '/assets/lessons/00d/de-melk.nl.vtt',
  reference: '/assets/lessons/00d/de-melk.mp3',
  phrase: 'De melk.',
} as const;

export const MILK_ORDER_TASK = {
  id: '00D-A-counter-melk',
  lessonId: '00D-A',
  type: 'apply',
  exerciseType: 'writing',
  prompt: 'Ask for a bottle of milk in Dutch.',
  accepted: ['een fles melk graag', 'mag ik een fles melk', 'mag ik een fles melk alstublieft', 'ik wil graag een fles melk'],
  hint: 'Use een fles for “one bottle”.',
  model: 'Een fles melk, graag.',
  signal: 'usedInContext',
  skill: 'skill-00D-food',
} satisfies import('../types').LessonTask;

export const MILK_NEXT_DAY_TASK: import('../types').LessonTask = {
  ...MILK_ORDER_TASK,
  prompt: 'At a different café, ask for a glass of milk in Dutch.',
  accepted: ['een glas melk graag', 'mag ik een glas melk', 'mag ik een glas melk alstublieft', 'ik wil graag een glas melk'],
  hint: 'Use een glas for “one glass”.',
  model: 'Een glas melk, graag.',
};


export const FIRST_FOOD_CHECK_ITEMS = [
  { id: 'checkpoint-breakfast', prompt: 'At breakfast, write the Dutch word for the drink shown.', picture: 'milk', label: 'A carton on a breakfast table', accepted: ['melk', 'de melk'] },
  { id: 'checkpoint-bakery', prompt: 'At a bakery, write the Dutch word for the food shown.', picture: 'bread', label: 'A loaf at a bakery', accepted: ['brood', 'het brood', 'een brood'] },
] as const;
