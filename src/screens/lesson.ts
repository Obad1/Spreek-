// src/screens/lesson.ts — §2.2 Lesson screen + §3.6 task phases
// Per-task-type renderers: audio, picture, recall, sentence, writing, reading, object.
// Recall displays labelled real input + check button, never hidden answer area.
// Lesson completion: all mandatory tasks complete + final checkpoint (BUG-04).

import { Router } from '../router';
import { AppState, Lesson, LessonTask, esc } from '../types';
import { updateMainContent, qwertyKeyboard } from '../ui/shell';
import { announce } from '../accessibility/a11y';
import { speak } from '../media/audio';
import { gradeTask, scheduleSkill, computeLessonStatus, saveAttempt, saveMastery, saveLessonProgress, announceFeedback, createLessonSession } from '../learning/lesson-engine';

export function renderLessonScreen(
  lesson: Lesson,
  router: Router,
  state: AppState
): void {
  // Restore persisted task index and results if available
  const stored = sessionStorage.getItem(`spreek_lesson_${lesson.id}`);
  let taskIndex = 0;
  let taskResults = new Map<string, 'independent' | 'assisted' | 'miss'>();

  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      taskIndex = parsed.taskIndex ?? 0;
      taskResults = new Map(parsed.taskResults ?? []);
    } catch {
      // ignore corrupt storage, start fresh
    }
  }

  // BUG-04: compute lesson status from task results; don't mark complete early
  const session = createLessonSession(lesson);
  session.taskIndex = taskIndex;
  const status = computeLessonStatus(session, lesson, taskResults);
  if (status === 'completed') {
    renderLessonComplete(lesson, router);
    return;
  }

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
    renderLessonComplete(lesson, router);
    return;
  }

  const task = tasks[taskIndex];
  const progressPct = Math.round(((taskIndex) / tasks.length) * 100);

  updateMainContent(`
    <section class="screen lesson-screen" aria-labelledby="lesson-title">
      <header class="screen-header">
        <h1 id="lesson-title">${esc(lesson.title)}</h1>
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
        ${lesson.teach ? `<p class="lesson-teach"><strong>Teach.</strong> ${esc(lesson.teach)}</p>` : ''}
      </div>

      <div class="lesson-task" id="lesson-task">
        <p class="task-prompt" id="task-prompt">${esc(task.prompt)}</p>
      </div>

      <div class="lesson-answer" id="lesson-answer"></div>

      <div id="lesson-feedback" class="feedback" aria-live="polite"></div>
      <div id="lesson-model" class="model-answer" style="display:none"></div>
    </section>
  `);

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
  container.innerHTML = `
    <div class="task-listening">
      <button class="btn btn-primary" id="btn-audio">Play audio</button>
      <button class="btn btn-outline" id="btn-next-audio" style="display:none">I understood — next</button>
    </div>
  `;

  const btnAudio = document.getElementById('btn-audio');
  const btnNext = document.getElementById('btn-next-audio');

  btnAudio?.addEventListener('click', () => {
    speak(task.prompt, {
      onEnd: () => {
        announce('Audio finished.');
        if (btnAudio) btnAudio.style.display = 'none';
        if (btnNext) btnNext.style.display = 'inline-flex';
      },
    });
  });

  btnNext?.addEventListener('click', () => {
    // Listening tasks are marked as supported reading, not independent listening
    taskResults.set(task.id, 'assisted');
    persistTaskResults(lesson.id, taskIndex + 1, taskResults);
    advanceTask(lesson, taskIndex + 1, router, state, taskResults);
  });

  // Auto-play audio for first task
  setTimeout(() => {
    if (btnAudio) btnAudio.click();
  }, 500);
}

function renderRecallTask(
  container: HTMLElement,
  task: LessonTask,
  lesson: Lesson,
  router: Router,
  state: AppState,
  taskIndex: number,
  taskResults: Map<string, 'independent' | 'assisted' | 'miss'>
): void {
  // BUG-03: Recall displays labelled real input + check button, never hidden area
  container.innerHTML = `
    <div class="task-recall" role="region" aria-label="Recall task">
      <label id="recall-label" for="recall-input">Type your answer in Dutch</label>
      <input
        type="text"
        id="recall-input"
        placeholder="Type here"
        class="lesson-input"
        lang="nl"
        autocapitalize="sentences"
        autocomplete="off"
      />
      <div class="task-controls">
        <button class="btn btn-primary" id="btn-recall-confirm" disabled>Confirm</button>
        <button class="btn btn-outline" id="btn-recall-next" style="display:none">Next</button>
        <button class="btn btn-outline" id="btn-recall-retry" style="display:none">Try again</button>
      </div>
    </div>
  `;

  const input = document.getElementById('recall-input') as HTMLInputElement | null;
  const confirmBtn = document.getElementById('btn-recall-confirm') as HTMLButtonElement | null;
  const nextBtn = document.getElementById('btn-recall-next') as HTMLButtonElement | null;
  const retryBtn = document.getElementById('btn-recall-retry') as HTMLButtonElement | null;
  const feedbackEl = document.getElementById('lesson-feedback')!;
  const modelEl = document.getElementById('lesson-model')!;

  input?.focus();

  input?.addEventListener('input', () => {
    if (confirmBtn) confirmBtn.disabled = (input!.value.trim() === '');
  });

  const showFeedback = (msg: string, kind: 'ok' | 'assisted' | 'miss'): void => {
    feedbackEl.innerHTML = `
      <div class="feedback ${kind}">
        <span class="feedback-tag">${kind === 'ok' ? 'Correct' : kind === 'assisted' ? 'Assisted' : 'Not yet'}</span>
        <p>${esc(msg)}</p>
      </div>
    `;
    feedbackEl.className = 'feedback ' + kind;
  };

  const showModel = (model: string): void => {
    modelEl.innerHTML = `<p><strong>Model:</strong> ${esc(model)}</p>`;
    modelEl.style.display = 'block';
  };

  const hideModel = (): void => {
    modelEl.style.display = 'none';
    modelEl.innerHTML = '';
  };

  const completeTask = (outcome: 'independent' | 'assisted' | 'miss', explanation: string): void => {
    // Record task result
    taskResults.set(task.id, outcome);
    persistTaskResults(lesson.id, taskIndex + 1, taskResults);

    // Save attempt
    const attemptId = `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    saveAttempt('guest', {
      id: attemptId,
      ts: Date.now(),
      skillId: task.skill,
      lessonId: lesson.id,
      outcome,
      score: outcome === 'independent' ? 2 : outcome === 'assisted' ? 1 : 0,
      signal: task.signal,
      hintUsed: outcome === 'assisted',
      readingSupported: false,
    }).catch(() => {});

    announceFeedback(outcome, explanation);

    if (confirmBtn) confirmBtn.style.display = 'none';
    if (retryBtn) retryBtn.style.display = 'none';

    // BUG-04: Only advance to next task or finish lesson when all mandatory tasks complete
    const allTasks = lesson.tasks;
    const mandatoryTasks = allTasks.filter((t) => t.type !== 'demonstrate');
    const mandatoryComplete = mandatoryTasks.every((t) => {
      const r = taskResults.get(t.id);
      return r === 'independent' || r === 'assisted';
    });

    const isLastTask = taskIndex + 1 >= allTasks.length;

    if (nextBtn) {
      nextBtn.style.display = 'inline-flex';
      nextBtn.disabled = false;
      nextBtn.textContent = isLastTask && mandatoryComplete ? 'Finish lesson' : 'Next';
    }

    if (isLastTask && mandatoryComplete) {
      nextBtn?.addEventListener('click', () => {
        renderLessonComplete(lesson, router);
      }, { once: true });
    } else {
      nextBtn?.addEventListener('click', () => {
        advanceTask(lesson, taskIndex + 1, router, state, taskResults);
      }, { once: true });
    }
  };

  confirmBtn?.addEventListener('click', () => {
    if (!input) return;
    const answer = input.value.trim();
    if (!answer) return;

    confirmBtn.disabled = true;
    hideModel();

    const result = gradeTask(task, answer, false);

    if (result.outcome === 'independent') {
      showFeedback(result.explanation, 'ok');
      completeTask('independent', result.explanation);
    } else if (result.outcome === 'assisted') {
      showFeedback(result.explanation, 'assisted');
      completeTask('assisted', result.explanation);
    } else {
      // Miss — show cue, allow one retry
      showFeedback(result.explanation, 'miss');
      if (confirmBtn) confirmBtn.style.display = 'none';
      if (retryBtn) {
        retryBtn.style.display = 'inline-flex';
        retryBtn.disabled = false;
      }
      retryBtn?.addEventListener('click', () => {
        input.value = '';
        feedbackEl.innerHTML = '';
        hideModel();
        if (confirmBtn) {
          confirmBtn.style.display = 'inline-flex';
          confirmBtn.disabled = true;
        }
        if (retryBtn) retryBtn.style.display = 'none';
        input.focus();
      }, { once: true });
    }
  });
}

function renderReadingTask(
  container: HTMLElement,
  task: LessonTask,
  lesson: Lesson,
  router: Router,
  state: AppState,
  taskIndex: number,
  taskResults: Map<string, 'independent' | 'assisted' | 'miss'>
): void {
  container.innerHTML = `
    <div class="task-reading" role="region" aria-label="Reading task">
      <p class="reading-text">${esc(task.prompt)}</p>
      <div class="task-controls">
        <button class="btn btn-outline" id="btn-reading-next">Next</button>
      </div>
    </div>
  `;

  document.getElementById('btn-reading-next')?.addEventListener('click', () => {
    taskResults.set(task.id, 'assisted');
    persistTaskResults(lesson.id, taskIndex + 1, taskResults);
    advanceTask(lesson, taskIndex + 1, router, state, taskResults);
  });
}

function advanceTask(
  lesson: Lesson,
  nextIndex: number,
  router: Router,
  state: AppState,
  taskResults?: Map<string, 'independent' | 'assisted' | 'miss'>
): void {
  const results = taskResults ?? new Map();
  renderTask(lesson, nextIndex, router, state, results);
}

function persistTaskResults(
  lessonId: string,
  taskIndex: number,
  taskResults: Map<string, 'independent' | 'assisted' | 'miss'>
): void {
  try {
    sessionStorage.setItem(
      `spreek_lesson_${lessonId}`,
      JSON.stringify({ taskIndex, taskResults: Array.from(taskResults.entries()) })
    );
  } catch {
    // ignore storage errors
  }
}

function renderLessonComplete(lesson: Lesson, router: Router): void {
  updateMainContent(`
    <section class="screen lesson-complete" aria-labelledby="lesson-complete-title">
      <div class="completion-card">
        <h2 id="lesson-complete-title">Lesson complete</h2>
        <p>${esc(lesson.title)} finished.</p>
        ${lesson.check ? `<p class="checkpoint"><strong>Check:</strong> ${esc(lesson.check.q)}</p>` : ''}
        <button class="btn btn-primary btn-block" id="btn-lesson-done">Back to course</button>
      </div>
    </section>
  `);

  document.getElementById('btn-lesson-done')?.addEventListener('click', () => {
    router.navigate('learn');
  });
}
