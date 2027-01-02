import { getReviewTask } from '../content/review-tasks';
// src/screens/learn.ts — §2.2 Learn screen, driven from the course graph (not static)
import { Router } from '../router';
import { updateMainContent } from '../ui/shell';
import { esc } from '../types';
import { LESSONS, getLessonIds } from '../content/lessons';
import { buildCourseGraph, getNextLesson, isLessonUnlocked } from '../learning/course-graph';
import { activeProfileId } from '../data/profile';
import { buildReviewQueue, DAILY_REVIEW_LIMIT } from '../learning/review';
import { SkillMastery } from '../types';
import { getAll } from '../data/storage';

export async function renderLearn(router: Router): Promise<void> {
  const route = router.state;
  const profileId = activeProfileId();
  const lessonIds = getLessonIds();
  const lessonsById = new Map(lessonIds.map((id) => [id, LESSONS[id]]));

  // Group lessons into modules/chapters in manifest order.
const moduleOrder: string[] = [];
const modules = new Map<string, { id: string; title: string; level: string; goal: string; prerequisiteIds: string[]; lessonIds: string[] }>();
for (const id of lessonIds) {
  const l = LESSONS[id];
  if (!modules.has(l.module)) {
    moduleOrder.push(l.module);
    modules.set(l.module, {
      id: l.module,
      title: l.module === '00D' ? 'First food and drink' : l.title,
      level: l.level,
      goal: l.goal,
      prerequisiteIds: [],
      lessonIds: [],
    });
  }
  modules.get(l.module)!.lessonIds.push(id);
}

  // Load completion state from preferences.
  let completedIds = new Set<string>();
  let newMaterialPaused = false;
  try {
    const [prefs, mastery] = await Promise.all([
      getAll<{ id: string; status: string; profileId?: string; lessonId?: string }>('preferences'),
      getAll<SkillMastery & { profileId: string }>('mastery'),
    ]);
    newMaterialPaused = buildReviewQueue(mastery.filter((row) => row.profileId === profileId && getReviewTask(row.skillId))).length >= DAILY_REVIEW_LIMIT;
    for (const p of prefs) {
      if (p.profileId === profileId && p.status === 'completed' && p.lessonId && lessonsById.get(p.lessonId)?.reviewStatus !== 'draft') {
        completedIds.add(p.lessonId);
      }
    }
  } catch {
    // Completion unavailable offline/corrupt; treat all as not started.
  }

  if (router.state !== route || activeProfileId() !== profileId) return;
  const graph = buildCourseGraph(Array.from(modules.values()), lessonsById);
  const nextLessonId = getNextLesson(lessonIds, completedIds, lessonsById);

  const chapterHtml = moduleOrder.map((moduleId) => {
    const m = modules.get(moduleId)!;
    const lessonsHtml = m.lessonIds.map((id) => {
      const l = lessonsById.get(id)!;
      const done = completedIds.has(id);
      const unlocked = !newMaterialPaused && isLessonUnlocked(id, lessonsById, completedIds);
      const isNext = id === nextLessonId;
      let status: string;
      let btn: string;
      if (l.reviewStatus === 'draft') {
        status = 'Preview';
      } else if (done) {
        status = 'Done';
      } else if (!unlocked) {
        status = 'Locked';
      } else if (isNext) {
        status = 'Next';
      } else {
        status = 'Not started';
      }
      if (l.reviewStatus === 'draft') {
        btn = `<button class="btn btn-outline btn-block" id="btn-start-${id}">Preview</button>`;
      } else if (done) {
        btn = `<button class="btn btn-outline btn-block" id="btn-start-${id}">Practise again</button>`;
      } else if (!unlocked) {
        btn = `<button class="btn btn-outline btn-block" disabled>Locked</button>`;
      } else if (isNext) {
        btn = `<button class="btn btn-primary btn-block" id="btn-start-${id}">Start</button>`;
      } else {
        btn = `<button class="btn btn-outline btn-block" id="btn-start-${id}">Start</button>`;
      }
      return `
        <div class="lesson-row">
          <div class="lesson-info">
            <div class="lesson-title">${esc(l.title)}</div>
            ${l.goal !== l.title ? `<div class="lesson-goal">${esc(l.goal)}</div>` : ''}
            ${l.reviewStatus === 'draft' ? '<span class="chip">Draft for teacher review</span>' : ''}
            <span class="status-chip ${done ? 'status-done' : unlocked ? 'status-next' : 'status-locked'}">${esc(status)}</span>
          </div>
          ${btn}
        </div>
      `;
    }).join('');

    return `
      <article class="chapter-card" aria-label="${esc(m.title)}" data-module="${esc(m.id)}">
        <div class="chapter-info">
          <span class="chip level-tag">${esc(m.level)}</span>
          <h2>${esc(m.title)}</h2>
          ${m.goal !== m.title ? `<p class="chapter-goal">${esc(m.goal)}</p>` : ''}
        </div>
        <div class="lesson-list">
          ${lessonsHtml}
        </div>
      </article>
    `;
  }).join('');

  const journey = [
    { title: 'First words', id: '00D-A', art: 'first-food', example: 'Water, milk, bread and fish' },
    { title: 'At the market', id: '05-A', art: 'market', example: 'Quantities and requests' },
    { title: 'Travel by train', id: '09-A', art: 'train', example: 'Times and platforms' },
    { title: 'Make an appointment', id: '11-B', art: 'clinic', example: 'A reason and a time' },
  ];
  const journeyCards = journey.map(stage => {
    const lesson = lessonsById.get(stage.id)!;
    const preview = lesson.reviewStatus === 'draft';
    const available = preview || (!newMaterialPaused && isLessonUnlocked(stage.id, lessonsById, completedIds));
    return `<article class="card journey-stop">
      <div class="journey-scene journey-${stage.art}" aria-hidden="true"></div>
      <div class="journey-copy">
        <h3>${esc(stage.title)}</h3>
        <p>${esc(stage.example)}</p>
        <button type="button" class="btn btn-outline" data-journey="${stage.id}" ${available ? '' : 'disabled'}>
          ${preview ? 'Preview lesson' : completedIds.has(stage.id) ? 'Practise again' : available ? 'Open first words' : 'Locked'}
        </button>
      </div>
    </article>`;
  }).join('');

  updateMainContent(`
    <section class="screen learn-screen" aria-labelledby="learn-title">
      <header class="world-hero learn-hero">
        <div class="world-hero-copy">
          <h1 id="learn-title">Learn</h1>
          <p>Follow your Dutch course from your first words to everyday conversations.</p>
          ${nextLessonId && !newMaterialPaused ? `<p>Up next <strong>${esc(LESSONS[nextLessonId].title)}</strong></p>` : ''}
          <div class="world-actions">
            ${nextLessonId && !newMaterialPaused ? '<button type="button" id="learn-next" class="btn btn-primary">Open next lesson</button>' : ''}
            <button class="btn world-secondary" data-screen="course-preview">Explore the draft A1–B1 course</button>
          </div>
        </div>
        <img class="world-hero-image" src="/assets/game-covers/market-basket.webp" alt="" width="640" height="360">
      </header>
      ${newMaterialPaused ? '<p>New lessons pause while your review queue is full. <button class="btn btn-outline" data-screen="review">Start review</button></p>' : ''}
      <section class="learn-journey" aria-labelledby="learn-journey-title">
        <h2 id="learn-journey-title">Your learning path</h2>
        <div class="journey-stops">${journeyCards}</div>
      </section>
      <h2>All chapters</h2>
      <div class="chapter-list" aria-label="Chapters">
        ${chapterHtml}
      </div>

    </section>
  `);

  document.getElementById('learn-next')?.addEventListener('click', () => {
    if (nextLessonId) router.navigate('lesson', { lessonId: nextLessonId });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-journey]').forEach(button => {
    button.onclick = () => {
      const lessonId = button.dataset.journey!;
      router.navigate('lesson', { lessonId, mode: lessonsById.get(lessonId)?.reviewStatus === 'draft' ? 'preview' : undefined });
    };
  });

  for (const id of lessonIds) {
    const btn = document.getElementById(`btn-start-${id}`);
    if (btn) {
      btn.addEventListener('click', () => {
        router.navigate('lesson', { lessonId: id, mode: LESSONS[id].reviewStatus === 'draft' ? 'preview' : undefined });
      });
    }
  }
}
