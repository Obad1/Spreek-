// src/screens/lesson.ts — §2.2 Lesson screen + §3.6 task phases

import { Router } from '../router';
import { AppState, Lesson, esc, matchAnswer, norm } from '../types';
import { updateMainContent, showToast, qwertyKeyboard } from '../ui/shell';
import { announce } from '../accessibility/a11y';
import { speak } from '../media/audio';
import { gradeTask, scheduleSkill, computeLessonStatus, saveAttempt, saveMastery, saveLessonProgress, announceFeedback } from '../learning/lesson-engine';

export function renderLessonScreen(
  lesson: Lesson,
  router: Router,
  state: AppState
): void {
  const lessonTaskIndex = 0; // In production, persist per-lesson in IndexedDB

  renderTask(lesson, lessonTaskIndex, router, state, lessonTaskIndex === 0 ? true : false);
}

function renderTask(
  lesson: Lesson,
  taskIndex: number,
  router: Router,
  state: AppState,
  isFirst: boolean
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

      <div class="lesson-answer" id="lesson-answer">
        ${task.exerciseType === 'audio' || task.exerciseType === 'picture'
          ? `
            <button class="btn btn-primary" id="btn-audio">Play audio</button>
            <button class="btn btn-outline" id="btn-next-audio">I understood — next</button>
          `
          : `
            <div id="keyboard-container"></div>
            <button class="btn btn-primary" id="btn-confirm" disabled>Confirm</button>
            <button class="btn btn-outline" id="btn-next" style="display:none">Next</button>
          `
        }
      </div>

      <div id="lesson-feedback" class="feedback" aria-live="polite"></div>
      <div id="lesson-model" class="model-answer" style="display:none"></div>
    </section>
  `);

  // Set up task interactions
  if (task.exerciseType === 'audio' || task.exerciseType === 'picture') {
    const btnAudio = document.getElementById('btn-audio');
    const btnNext = document.getElementById('btn-next-audio');

    btnAudio?.addEventListener('click', () => {
      speak(task.prompt, {
        onEnd: () => {
          announce('Audio finished.');
        },
      });
    });

    btnNext?.addEventListener('click', () => {
      advanceTask(lesson, taskIndex + 1, router, state);
    });
  } else {
    // Recall/writing task with QWERTY keyboard
    const kbContainer = document.getElementById('keyboard-container');
    if (kbContainer) {
      const keyboard = qwertyKeyboard((ch) => {
        const input = document.getElementById('lesson-answer-input') as HTMLInputElement;
        if (!input) return;
        if (ch === 'BACKSPACE') {
          input.value = input.value.slice(0, -1);
        } else if (ch === 'ENTER') {
          // handled by confirm
        } else {
          input.value += ch;
        }
        updateConfirmState(input.value, task);
      }, { accentRow: true, showBackspace: true, showEnter: false });

      // Add a visible input field
      const inputEl = document.createElement('input');
      inputEl.id = 'lesson-answer-input';
      inputEl.type = 'text';
      inputEl.placeholder = 'Type your answer in Dutch';
      inputEl.className = 'lesson-input';
      inputEl.lang = 'nl';
      inputEl.addEventListener('input', (e) => {
        updateConfirmState((e.target as HTMLInputElement).value, task);
      });

      // Insert input before keyboard
      kbContainer.parentNode?.insertBefore(inputEl, kbContainer);
      kbContainer.appendChild(keyboard);
    }

    const btnConfirm = document.getElementById('btn-confirm') as HTMLButtonElement | null;
    const btnNext = document.getElementById('btn-next') as HTMLButtonElement | null;

    btnConfirm?.addEventListener('click', () => {
      const input = document.getElementById('lesson-answer-input') as HTMLInputElement;
      if (!input) return;
      evaluateAnswer(input.value, task, lesson, router, state, taskIndex);
    });

    btnNext?.addEventListener('click', () => {
      advanceTask(lesson, taskIndex + 1, router, state);
    });
  }

  // Auto-play audio for first task
  if (isFirst && (task.exerciseType === 'audio' || task.exerciseType === 'picture')) {
    setTimeout(() => {
      speak(task.prompt, {
        onEnd: () => {
          announce('Audio finished.');
        },
      });
    }, 500);
  }
}

function updateConfirmState(value: string, task: any): void {
    const btn = document.getElementById('btn-confirm') as HTMLButtonElement | null;
    if (btn) {
    btn.disabled = value.trim() === '';
  }
}

function evaluateAnswer(
  answer: string,
  task: any,
  lesson: Lesson,
  router: Router,
  state: AppState,
  taskIndex: number
): void {
  const hintUsed = false; // In production, track hint usage
  const result = gradeTask(task, answer, hintUsed);

  const feedbackEl = document.getElementById('lesson-feedback');
  const modelEl = document.getElementById('lesson-model');
  const btnConfirm = document.getElementById('btn-confirm') as HTMLButtonElement | null;
  const btnNext = document.getElementById('btn-next') as HTMLButtonElement | null;

  if (result.outcome === 'independent') {
    feedbackEl!.innerHTML = `
      <div class="feedback ok">
        <span class="feedback-tag">Correct — independent</span>
        <p>${esc(result.explanation)}</p>
      </div>
    `;
    feedbackEl!.className = 'feedback ok';
    announceFeedback('independent', result.explanation);

    if (btnConfirm) btnConfirm.style.display = 'none';
    btnNext!.style.display = 'inline-flex';
    btnNext!.textContent = 'Next';

    // Auto-advance after short delay
    setTimeout(() => {
      advanceTask(lesson, taskIndex + 1, router, state);
    }, 1500);
  } else if (result.outcome === 'assisted') {
    feedbackEl!.innerHTML = `
      <div class="feedback assisted">
        <span class="feedback-tag">Assisted</span>
        <p>${esc(result.explanation)}</p>
      </div>
    `;
    feedbackEl!.className = 'feedback assisted';
    announceFeedback('assisted', result.explanation);

    if (btnConfirm) btnConfirm.style.display = 'none';
    btnNext!.style.display = 'inline-flex';
    btnNext!.textContent = 'Next';

    setTimeout(() => {
      advanceTask(lesson, taskIndex + 1, router, state);
    }, 1500);
  } else {
    // Miss — show cue, allow one retry
    feedbackEl!.innerHTML = `
      <div class="feedback miss">
        <span class="feedback-tag">Not yet</span>
        <p>${esc(result.explanation)}</p>
        <button class="btn btn-outline" id="btn-retry">Try again</button>
      </div>
    `;
    feedbackEl!.className = 'feedback miss';
    announceFeedback('miss', result.explanation);

    if (btnConfirm) btnConfirm.disabled = true;

    document.getElementById('btn-retry')?.addEventListener('click', () => {
      const input = document.getElementById('lesson-answer-input') as HTMLInputElement;
      input.value = '';
      feedbackEl!.innerHTML = '';
      if (btnConfirm) btnConfirm.disabled = false;
      btnNext!.style.display = 'none';
      input.focus();
    });
  }
}

function advanceTask(
  lesson: Lesson,
  nextIndex: number,
  router: Router,
  state: AppState
): void {
  renderTask(lesson, nextIndex, router, state, false);
}

function renderLessonComplete(lesson: Lesson, router: Router): void {
  updateMainContent(`
    <section class="screen lesson-complete" aria-labelledby="lesson-complete-title">
      <div class="completion-card">
        <h2 id="lesson-complete-title">Lesson complete</h2>
        <p>${esc(lesson.title)} finished.</p>
        <button class="btn btn-primary btn-block" id="btn-lesson-done">Back to course</button>
      </div>
    </section>
  `);

  document.getElementById('btn-lesson-done')?.addEventListener('click', () => {
    router.navigate('learn');
  });
}
