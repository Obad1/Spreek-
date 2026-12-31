import type { Lesson, LessonTask } from '../types';

type Drill = readonly [prompt: string, model: string, accepted: readonly string[]];
interface LessonDraft {
  id: string;
  level: 'A1' | 'A2';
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
    level: draft.level, title: draft.title, goal: draft.title, teach: draft.teach,
    tasks: [sample, ...drills], prereqs: [draft.previous], game: draft.game,
    check: { q, accepted: [...accepted], hint: model },
  };
  return [lesson.id, lesson];
}));
