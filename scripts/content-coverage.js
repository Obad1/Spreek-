import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const { outputFiles } = await build({
  stdin: {
    contents: `
      export { validateDictionaryEntries } from './src/content/dictionary-pack';
      export { COURSE_AUDIO } from './src/content/course-audio';
      export { ADVANCED_READING } from './src/content/advanced-reading';
      export { STARTER_AUDIO } from './src/content/starter-audio';
      export { COURSE_VOCABULARY } from './src/content/vocabulary';
      export { ALL_GAMES } from './src/screens/games';
      export { CROSSWORD_VARIANTS, MARKET_MORNING, validateCrosswordGrid } from './src/games/crossword';
      export { LESSONS } from './src/content/lessons';
      export { COURSE_PLAN, DAILY_STUDY } from './src/content/course-plan';
      export { FIRST_FOOD_AUDIO, FIRST_FOOD_EXPLANATIONS, MILK_MEDIA, MILK_WORD_MEDIA } from './src/content/first-food';
    `,
    resolveDir: process.cwd(),
  },
  plugins: [{
    name: 'raw-text',
    setup(plugin) {
      plugin.onResolve({ filter: /\?raw$/ }, args => ({
        path: resolve(args.resolveDir, args.path.slice(0, -4)),
        namespace: 'raw-text',
      }));
      plugin.onLoad({ filter: /.*/, namespace: 'raw-text' }, async args => ({
        contents: await readFile(args.path, 'utf8'),
        loader: 'text',
      }));
    },
  }],
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
});
const { COURSE_AUDIO, ADVANCED_READING, validateDictionaryEntries, STARTER_AUDIO, COURSE_VOCABULARY, ALL_GAMES, CROSSWORD_VARIANTS, MARKET_MORNING, validateCrosswordGrid, LESSONS, COURSE_PLAN, DAILY_STUDY, FIRST_FOOD_AUDIO, FIRST_FOOD_EXPLANATIONS, MILK_MEDIA, MILK_WORD_MEDIA } =
  await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);
const pack = JSON.parse(await readFile('dist/first-food-pack.json', 'utf8'));
const packaged = new Set(pack.assets.map(asset => asset.url));

const taskIds = new Set();
const lessons = Object.entries(LESSONS).map(([id, lesson]) => {
  if (id !== lesson.id) throw new Error(`Lesson key does not match ${lesson.id}`);
  for (const prereq of lesson.prereqs ?? []) {
    if (!LESSONS[prereq] || prereq === id) throw new Error(`Invalid prerequisite ${prereq} in ${id}`);
  }
  const byExercise = {};
  for (const task of lesson.tasks) {
    if (task.lessonId !== id || taskIds.has(task.id)) throw new Error(`Invalid or duplicate task ${task.id} in ${id}`);
    taskIds.add(task.id);
    byExercise[task.exerciseType] = (byExercise[task.exerciseType] ?? 0) + 1;
  }
  return {
    id,
    module: lesson.module,
    level: lesson.level,
    title: lesson.title,
    reviewStatus: lesson.reviewStatus ?? 'unrecorded',
    byExercise,
    hasWrittenCheck: Boolean(lesson.check),
    bundledAudioTasks: lesson.tasks.filter(task => FIRST_FOOD_AUDIO[task.id]).map(task => task.id),
  };
});
for (const [id, url] of Object.entries(FIRST_FOOD_AUDIO)) {
  if (!taskIds.has(id) || !packaged.has(url)) throw new Error(`Invalid bundled audio reference ${id}`);
}
for (const url of [MILK_MEDIA.video, MILK_MEDIA.webm, MILK_MEDIA.captions, MILK_MEDIA.reference,
  MILK_WORD_MEDIA.video, MILK_WORD_MEDIA.captions, ...FIRST_FOOD_EXPLANATIONS.map(item => item.audio)]) {
  if (!packaged.has(url)) throw new Error(`Missing first-food media ${url}`);
}
for (const module of COURSE_PLAN) {
  if (module.terms.length > DAILY_STUDY.newTermsLimit ||
      module.terms.some(term => !term.english || !term.dutch)) throw new Error(`Invalid terms in ${module.id}`);
}
for (const { id, url, transcript } of STARTER_AUDIO) {
  if (!packaged.has(url) || !transcript.trim()) throw new Error(`Missing audio or transcript for ${id}`);
}
if (new Set(COURSE_VOCABULARY.map(entry => entry.id)).size !== COURSE_VOCABULARY.length) {
  throw new Error('Duplicate dictionary sense ID');
}
for (const module of COURSE_PLAN) {
  if (!module.reading?.text || !module.reading.accepted.length) throw new Error(`Missing reading task in ${module.id}`);
}

const previousDictionary = validateDictionaryEntries(JSON.parse(await readFile('dist/dictionary/town-v1.json', 'utf8')));
const dictionaryPack = validateDictionaryEntries(JSON.parse(await readFile('dist/dictionary/town-v2.json', 'utf8')));
const dictionaryIds = new Set(dictionaryPack.map(entry => entry.id));
if (previousDictionary.some(entry => !dictionaryIds.has(entry.id))) throw new Error('Dictionary update removes an existing sense ID');
const games = ALL_GAMES.map(({ id, title, rulesVersion, levelModes, variants, howToPlaySteps }) =>
  ({ id, title, rulesVersion, levelModes, variants: variants.map(variant => variant.id), walkthroughSteps: howToPlaySteps.length }));
if (games.length !== 13 || new Set(games.map(game => game.id)).size !== 13 || games[0].id !== 'crossword' ||
    games.some(game => !game.title || !game.walkthroughSteps)) throw new Error('Invalid game catalogue');
for (const grid of [...CROSSWORD_VARIANTS.map(variant => variant.grid), MARKET_MORNING]) {
  const validation = validateCrosswordGrid(grid);
  if (!validation.valid) throw new Error(`Invalid crossword ${grid.id}: ${validation.errors.join(', ')}`);
}
const courseAudio = await Promise.all(COURSE_AUDIO.map(async clip => {
  const module = COURSE_PLAN.find(item => item.id === clip.moduleId);
  if (module?.example !== clip.transcript) throw new Error(`Course audio transcript mismatch for ${clip.moduleId}`);
  const bytes = await readFile(`dist${clip.url}`);
  if (!bytes.length) throw new Error(`Empty course audio for ${clip.moduleId}`);
  return { ...clip, sizeBytes: bytes.length };
}));
await writeFile('dist/content-coverage.json', JSON.stringify({
  lessons,
  courseAudio,
  advancedDraftReading: ADVANCED_READING.map(({ id, level, title }) => ({ id, level, title })),
  games,
  dictionary: { senses: COURSE_VOCABULARY.length, downloadableDraftSenses: dictionaryPack.length, starter: COURSE_VOCABULARY.filter(entry => entry.status === 'starter').length },
  draftAudio: STARTER_AUDIO.map(clip => ({ ...clip, sha256: pack.assets.find(asset => asset.url === clip.url).sha256 })),
  coursePlan: COURSE_PLAN.map(({ id, title, level, status }) => ({ id, title, level, status, readingTasks: 1, writtenTasks: 1 })),
  firstFoodMedia: pack.assets,
}, null, 2));
