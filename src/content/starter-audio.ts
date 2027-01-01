const directory = '/assets/lessons/00d';
const clips = {
  'example-water': ['Mag ik een glas water?', 1.985306],
  'example-milk': ['Een fles melk, graag.', 2.220408],
  'example-bread': ['Mag ik een brood?', 1.515102],
  'example-fish': ['De vis zwemt.', 1.48898],
  'clinic-intake': ['Goedemorgen, met de polikliniek. Waarmee kan ik u helpen?', 4.702041],
  'clinic-symptoms': ['Wat zijn uw klachten en sinds wanneer heeft u die?', 3.552653],
  'clinic-offer': ['Kunt u dinsdag om half drie komen?', 2.847347],
  'clinic-confirm': ['Woensdag om tien uur kan. Kunt u de dag en de tijd bevestigen?', 5.146122],
} as const;

export const STARTER_AUDIO = Object.entries(clips).map(([id, [transcript, durationSeconds]]) => ({
  id, transcript, durationSeconds, locale: 'nl-NL', source: 'eSpeak NG 1.0.2', reviewStatus: 'draft',
  purpose: id.startsWith('clinic-') ? 'dialogue' : 'example',
  url: `${directory}/${id}.mp3`,
}));

export function starterAudioFor(transcript: string): string | undefined {
  return STARTER_AUDIO.find(clip => clip.transcript === transcript)?.url;
}
