const scripts = {
  'path-01': 'Hallo, ik heet Sam.',
  'path-03': 'Ik kom op maandag om drie uur.',
  'path-05': 'Ik wil graag een glas water.',
  'path-07': 'Hoe kom ik bij het station?',
  'path-09': 'Kunt u de afspraak verzetten?',
  'path-10': 'Ik moet naar de dokter.',
  'path-15': 'Zou u de verwarming kunnen repareren?',
  'path-20': 'Uw aanvraag wordt behandeld.',
} as const;

export const COURSE_AUDIO = Object.entries(scripts).map(([moduleId, transcript]) => ({
  moduleId,
  transcript,
  url: `/assets/course-voice/${moduleId}.mp3`,
  locale: 'nl-NL',
  reviewStatus: 'draft',
  source: 'eSpeak NG 1.0.2',
}));
