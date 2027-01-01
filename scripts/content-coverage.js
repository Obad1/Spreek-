import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';

const { outputFiles } = await build({
  stdin: {
    contents: `
      export { LESSONS } from './src/content/lessons';
      export { COURSE_PLAN, DAILY_STUDY } from './src/content/course-plan';
      export { FIRST_FOOD_AUDIO, FIRST_FOOD_EXPLANATIONS, MILK_MEDIA, MILK_WORD_MEDIA } from './src/content/first-food';
    `,
    resolveDir: process.cwd(),
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
});
const { LESSONS, COURSE_PLAN, DAILY_STUDY, FIRST_FOOD_AUDIO, FIRST_FOOD_EXPLANATIONS, MILK_MEDIA, MILK_WORD_MEDIA } =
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
await writeFile('dist/content-coverage.json', JSON.stringify({
  lessons,
  coursePlan: COURSE_PLAN.map(({ id, title, level, status }) => ({ id, title, level, status })),
  firstFoodMedia: pack.assets,
}, null, 2));
