// src/screens/lesson.ts — §2.2 Lesson screen + §3.6 task phases
// Per-task-type renderers: audio, picture, recall, sentence, writing, reading, object.
// Recall displays labelled real input + check button, never hidden answer area.
// Lesson completion: all mandatory tasks complete + final checkpoint (BUG-04).

import { activeProfileId, profileKey } from '../data/profile';
import { mountRecording } from '../media/recording';
import { Router } from '../router';
import { AppState, Lesson, LessonTask, esc, matchAnswer } from '../types';
import { updateMainContent, qwertyKeyboard } from '../ui/shell';
import { announce } from '../accessibility/a11y';
import { speak, stop } from '../media/audio';
import { FIRST_FOOD_AUDIO, FIRST_FOOD_EXPLANATIONS, FIRST_FOOD_SCENES, FIRST_FOOD_CHECK_ITEMS, MILK_MEDIA, MILK_WORD_MEDIA } from '../content/first-food';
import { gradeTask, recordWrittenPractice, saveLessonProgress, announceFeedback } from '../learning/lesson-engine';

export function renderLessonScreen(
  lesson: Lesson,
  router: Router,
  state: AppState
): void {
  // Restore persisted task index and results if available

  let taskIndex = 0;
  let taskResults = new Map<string, 'independent' | 'assisted' | 'miss'>();

  try {
    localStorage.setItem(profileKey('last-lesson'), lesson.id);
    const stored = localStorage.getItem(profileKey(`lesson-draft:${lesson.id}`));
    if (stored) {
      const parsed = JSON.parse(stored);
      taskIndex = parsed.taskIndex ?? 0;
      taskResults = new Map(parsed.taskResults ?? []);
    }
  } catch {
    // Resume from the start when the draft is unavailable.
  }

  const required = lesson.requiredTaskIds ?? lesson.tasks.filter((task) => task.type !== 'demonstrate').map((task) => task.id);
  const firstMissing = lesson.tasks.findIndex((task) => required.includes(task.id) &&
    !['independent', 'assisted'].includes(taskResults.get(task.id) ?? ''));
  if (firstMissing >= 0) taskIndex = Math.min(Math.max(0, taskIndex), firstMissing);
  else taskIndex = lesson.tasks.length;
  renderTask(lesson, taskIndex, router, state, taskResults);
}

function renderTask(
  lesson: Lesson,
  taskIndex: number,
  router: Router,
  state: AppState,
  taskResults: Map<string, 'independent' | 'assisted' | 'miss'>
): void {
  const tasks = lesson.tasks;
  if (taskIndex >= tasks.length) {
    renderCheckpoint(lesson, router);
    return;
  }

  const task = tasks[taskIndex];
  const progressPct = Math.round(((taskIndex) / tasks.length) * 100);

  updateMainContent(`
    <section class="screen lesson-screen" aria-labelledby="lesson-title">
      <header class="screen-header">
        <h1 id="lesson-title">${esc(lesson.title)}</h1>
        ${lesson.reviewStatus === 'draft' ? '<p class="chip">Draft for teacher review</p>' : ''}
        <p class="screen-sub">${esc(lesson.goal)}</p>
      </header>

      <div class="lesson-progress">
        <div class="progress-label">Task ${taskIndex + 1} of ${tasks.length}</div>
        <div class="progress-track">
          <div class="progress-bar" style="width: ${progressPct}%"></div>
        </div>
        <div class="progress-text">${taskIndex + 1} / ${tasks.length}</div>
      </div>

      <div class="lesson-scene" id="lesson-scene">
        ${lesson.teach && ['introduce', 'guide'].includes(task.type) ? `<p class="lesson-teach"><strong>Teach.</strong> ${esc(lesson.teach)}</p>` : ''}
      </div>

      <div class="lesson-task" id="lesson-task">
        <p class="task-prompt" id="task-prompt">${esc(task.prompt)}</p>
        ${lesson.id === '00D-A' && taskIndex === 0 ? `<details>
          <summary>Learn one idea at a time</summary>
          ${FIRST_FOOD_EXPLANATIONS.map((item, index) => `<details>
            <summary>${esc(item.title)}</summary>
            <p lang="nl">${esc(item.dutch)}</p><p>${esc(item.meaning)}</p>
            ${'clip' in item ? `<div class="milk-explanation">
              <video controls playsinline preload="none" aria-label="${esc(item.title)} in Dutch">
                <source src="/assets/lessons/00d/${item.clip}.mp4" type="video/mp4">
                <track kind="captions" src="/assets/lessons/00d/${item.clip}.nl.vtt" srclang="nl" label="Nederlands" default>
              </video>
            </div>` : ''}
            <button type="button" data-food-model="${index}">Listen to this example</button>
          </details>`).join('')}
          <p id="food-media-status" role="status"></p>
        </details>` : ''}
      </div>

      <div class="lesson-answer" id="lesson-answer"></div>

      <div id="lesson-feedback" class="feedback" aria-live="polite"></div>
      <div id="lesson-model" class="model-answer" style="display:none"></div>
    </section>
  `);

  const foodClips = document.querySelectorAll<HTMLVideoElement>('#lesson-task video');
  foodClips.forEach((clip) => {
    clip.addEventListener('play', () => {
      stop();
      foodClips.forEach((other) => { if (other !== clip) other.pause(); });
    });
    clip.closest('details')?.addEventListener('toggle', (event) => {
      if (!(event.currentTarget as HTMLDetailsElement).open) clip.pause();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('button[data-food-model]').forEach((button) => {
    button.onclick = () => {
      const clip = FIRST_FOOD_EXPLANATIONS[Number(button.dataset.foodModel)];
      const status = document.getElementById('food-media-status');
      foodClips.forEach((video) => video.pause());
      if (status) status.textContent = '';
      if (clip) speak(clip.dutch, { clipUrl: clip.audio, onError: () => {
        if (status) status.textContent = 'Dutch playback is unavailable. Read this example above.';
      } });
    };
  });
  renderTaskType(task, lesson, router, state, taskIndex, taskResults);
}

function renderTaskType(
  task: LessonTask,
  lesson: Lesson,
  router: Router,
  state: AppState,
  taskIndex: number,
  taskResults: Map<string, 'independent' | 'assisted' | 'miss'>
): void {
  const container = document.getElementById('lesson-answer');
  if (!container) return;

  switch (task.exerciseType) {
    case 'audio':
    case 'picture':
      renderListeningTask(container, task, lesson, router, state, taskIndex, taskResults);
      break;
    case 'recall':
    case 'writing':
      renderRecallTask(container, task, lesson, router, state, taskIndex, taskResults);
      break;
    case 'sentence':
      renderRecallTask(container, task, lesson, router, state, taskIndex, taskResults);
      break;
    case 'reading':
      renderReadingTask(container, task, lesson, router, state, taskIndex, taskResults);
      break;
    case 'object':
      renderRecallTask(container, task, lesson, router, state, taskIndex, taskResults);
      break;
    default:
      renderRecallTask(container, task, lesson, router, state, taskIndex, taskResults);
      break;
  }
}

function renderListeningTask(
  container: HTMLElement,
  task: LessonTask,
  lesson: Lesson,
  router: Router,
  state: AppState,
  taskIndex: number,
  taskResults: Map<string, 'independent' | 'assisted' | 'miss'>
): void {
  const scene = FIRST_FOOD_SCENES[task.id as keyof typeof FIRST_FOOD_SCENES];
  container.innerHTML = `
    ${scene ? `<figure class="lesson-food">
      <span class…3885 tokens truncated…n.id === '00D-A' ? '<button class="btn btn-outline" id="btn-first-crossword">Play picture Crossword</button><button type="button" class="btn btn-outline" data-screen="walkthrough">Back to your first session</button>' : ''}
          ${followOnGame ? `<button class="btn btn-outline" id="btn-follow-on-game">Practise in ${esc(followOnGame)}</button>` : ''}
          ${['00D-B', '00D-C', '00D-D', '00D-E'].includes(lesson.id) ? '<button class="btn btn-outline" id="btn-food-game">Practise in Market Basket</button>' : ''}
          <button class="btn btn-primary" id="btn-lesson-done">Back to course</button>
        </section>
      `);
      document.getElementById('btn-follow-on-game')?.addEventListener('click', () => router.navigate('game', { gameId: lesson.game, ...(lesson.id === '18-A' ? { convId: 'conv-work-shift' } : {}) }));
      document.getElementById('btn-food-game')?.addEventListener('click', () => router.navigate('game', { gameId: 'market-basket', versionId: lesson.id === '00D-E' ? 'scenario-tea-coffee' : 'scenario-apples-bread' }));
      document.getElementById('btn-first-crossword')?.addEventListener('click', () => router.navigate('game', { gameId: 'crossword' }));
      document.getElementById('btn-lesson-done')?.addEventListener('click', () => router.navigate('learn'));
    } catch {
      submit.disabled = false;
      feedback.textContent = 'Could not save completion. Try again.';
    }
  };
}
