import { pronunciationPose } from '../content/pronunciation-cues';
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
      <span class="first-food-picture picture-${scene.picture}" role="img" aria-label="${esc(scene.meaning)}"></span>
      <figcaption lang="nl">${esc(scene.word)}</figcaption>
    </figure>` : ''}
    ${task.id === '00D-A-2' ? `<div class="milk-explanation">
      <h2>Hear the word</h2>
      <video id="milk-word-video" controls playsinline preload="none" aria-label="Dutch example: melk">
        <source src="${MILK_WORD_MEDIA.video}" type="video/mp4">
        <track kind="captions" src="${MILK_WORD_MEDIA.captions}" srclang="nl" label="Nederlands" default>
      </video>
      <p><span lang="nl">Melk.</span> This means milk.</p>
      <h2>Learn the article with the word</h2>
      <video id="milk-video" controls playsinline preload="metadata" aria-label="Dutch explanation: de melk">
        <source src="${MILK_MEDIA.webm}" type="video/webm">
        <source src="${MILK_MEDIA.video}" type="video/mp4">
        <track kind="captions" src="${MILK_MEDIA.captions}" srclang="nl" label="Nederlands" default>
      </video>
      <p><span lang="nl">De melk.</span> Learn <span lang="nl">de</span> and <span lang="nl">melk</span> together.</p>
      <div id="milk-voice"></div>
    </div>` : ''}
    ${scene ? `<figure class="pronunciation-guide">
      <div class="pronunciation-portrait" aria-hidden="true" data-mouth="rest">
        <span class="pronunciation-hair"></span>
        <span class="pronunciation-face">
          <span class="pronunciation-eyes"></span>
          <span class="pronunciation-mouth"></span>
        </span>
        <span class="pronunciation-shirt"></span>
      </div>
      <figcaption>Watch the animated guide as you listen. <strong lang="nl">${esc(scene.word)}</strong></figcaption>
    </figure>` : ''}
    <div class="lesson-audio-controls">
      <button type="button" class="btn btn-primary" id="btn-audio">Play audio</button>
      <button type="button" class="btn btn-outline" id="btn-audio-slow">Play slowly</button>
      <button type="button" class="btn btn-outline" id="btn-audio-replay" hidden>Replay audio</button>
    </div>
    <details id="audio-text"><summary>Read instead</summary><p lang="nl">${esc(task.model)}</p></details>
    <p id="audio-status" role="status"></p>
    <button class="btn btn-outline" id="btn-next-audio">Continue</button>
  `;

  const milkPractice = container.querySelector<HTMLElement>('#milk-voice');
  const videos = container.querySelectorAll('video');
  if (milkPractice) {
    mountRecording(milkPractice, MILK_MEDIA.phrase, MILK_MEDIA.reference);
    milkPractice.addEventListener('click', () => videos.forEach((video) => video.pause()), true);
    videos.forEach((video) => {
      video.addEventListener('play', () => {
        stop();
        videos.forEach((other) => { if (other !== video) other.pause(); });
      });
      video.addEventListener('error', () => {
        const feedback = document.getElementById('audio-status');
        if (feedback) feedback.textContent = 'Video unavailable. You can listen to the example or read the phrase.';
      }, true);
    });
  }

  const replay = container.querySelector<HTMLButtonElement>('#btn-audio-replay')!;
  const portrait = container.querySelector<HTMLElement>('.pronunciation-portrait');
  let lastSpeed = 1;
  function playExample(speed: number): void {
    const feedback = document.getElementById('audio-status');
    videos.forEach((video) => video.pause());
    if (feedback) feedback.textContent = '';
    speak(task.model, {
      clipUrl: FIRST_FOOD_AUDIO[task.id],
      speed,
      onClipProgress: portrait && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? seconds => {
          const mouth = seconds === null ? 'rest' : pronunciationPose(task.id, seconds);
          if (portrait.dataset.mouth !== mouth) portrait.dataset.mouth = mouth;
        }
        : undefined,
      onEnd: () => {
        replay.hidden = false;
        if (feedback) feedback.textContent = 'Audio finished.';
      },
      onError: () => { if (feedback) feedback.textContent = 'Dutch audio unavailable. Try again or choose Read instead.'; },
    });
    lastSpeed = speed;
  }
  container.querySelector('#btn-audio')?.addEventListener('click', () => playExample(1));
  container.querySelector('#btn-audio-slow')?.addEventListener('click', () => playExample(0.8));
  replay.onclick = () => playExample(lastSpeed);

  document.getElementById('btn-next-audio')?.addEventListener('click', () => {
    taskResults.set(task.id, 'assisted');
    persistTaskResults(lesson.id, taskIndex + 1, taskResults);
    advanceTask(lesson, taskIndex + 1, router, state, taskResults);
  });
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
    <div id="voice-practice"></div>
  `;
  let usedSupport = false;
  if (lesson.module === '00D') {
    mountRecording(document.getElementById('voice-practice')!, task.model, undefined, () => { usedSupport = true; });
  }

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
        renderCheckpoint(lesson, router);
      }, { once: true });
    } else {
      nextBtn?.addEventListener('click', () => {
        advanceTask(lesson, taskIndex + 1, router, state, taskResults);
      }, { once: true });
    }
  };

  let attemptId = crypto.randomUUID();
  confirmBtn?.addEventListener('click', async () => {
    if (!input) return;
    const answer = input.value.trim();
    if (!answer) return;

    confirmBtn.disabled = true;
    hideModel();

    const result = gradeTask(task, answer, usedSupport);
    input.disabled = true;
    try {
      await recordWrittenPractice(activeProfileId(), lesson, task, attemptId, result.outcome, answer);
    } catch {
      if (input.isConnected) {
        input.disabled = false;
        confirmBtn.disabled = false;
        feedbackEl.textContent = 'Your answer could not be saved. Try again.';
      }
      return;
    }
    if (!input.isConnected) return;
    input.disabled = false;
    attemptId = crypto.randomUUID();

    if (result.outcome === 'independent') {
      showFeedback(result.explanation, 'ok');
      completeTask('independent', result.explanation);
    } else if (result.outcome === 'assisted') {
      showFeedback(result.explanation, 'assisted');
      completeTask('assisted', result.explanation);
    } else {
      // Miss — show cue, allow one retry
      usedSupport = true;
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
  stop();
  const results = taskResults ?? new Map();
  renderTask(lesson, nextIndex, router, state, results);
}

function persistTaskResults(
  lessonId: string,
  taskIndex: number,
  taskResults: Map<string, 'independent' | 'assisted' | 'miss'>
): void {
  try {
    localStorage.setItem(
      profileKey(`lesson-draft:${lessonId}`),
      JSON.stringify({ taskIndex, taskResults: Array.from(taskResults.entries()) })
    );
  } catch {
    // ignore storage errors
  }
}

function renderCheckpoint(lesson: Lesson, router: Router): void {
  const check = lesson.check;
  const extraItems = lesson.id === '00D-A' ? FIRST_FOOD_CHECK_ITEMS : [];
  const resultKey = profileKey(`checkpoint:${lesson.id}:answers-v1`);
  updateMainContent(`
    <section class="screen lesson-complete">
      <h1>${check ? 'Final check' : 'Finish lesson'}</h1>
      ${lesson.id === '00D-A' ? `<p>At a different counter, ask to buy the item shown. You can record a try or type your request below.</p>
        <figure class="lesson-food"><span class="first-food-picture picture-fish" role="img" aria-label="A fish"></span></figure>
        <div id="checkpoint-voice"></div>` : ''}
      <form id="lesson-check">
        ${extraItems.map((item) => `<div class="lesson-check-item">
          <figure class="lesson-food"><span class="first-food-picture picture-${item.picture}" role="img" aria-label="${esc(item.label)}"></span></figure>
          <label for="${item.id}">${esc(item.prompt)}</label>
          <input class="lesson-input" id="${item.id}" required autocomplete="off">
        </div>`).join('')}
        ${check ? `<label for="checkpoint-answer">${esc(check.q)}</label>
        <input class="lesson-input" id="checkpoint-answer" required autocomplete="off">` : ''}
        <button class="btn btn-primary">${check ? 'Check answer' : 'Save completion'}</button>
      </form>
      <p id="checkpoint-feedback" role="status"></p>
    </section>
  `);
  const form = document.querySelector<HTMLFormElement>('#lesson-check')!;
  const feedback = document.getElementById('checkpoint-feedback')!;
  const voice = document.getElementById('checkpoint-voice');
  if (voice) mountRecording(voice);
  const extraInputs = extraItems.map((item) => form.querySelector<HTMLInputElement>(`#${item.id}`)!);
  const finalInput = form.querySelector<HTMLInputElement>('#checkpoint-answer');
  const draftInputs = extraItems.length && finalInput ? [...extraInputs, finalInput] : [];
  if (draftInputs.length) {
    try {
      const saved = JSON.parse(localStorage.getItem(resultKey) ?? '[]');
      draftInputs.forEach((input, index) => { if (typeof saved[index] === 'string') input.value = saved[index]; });
    } catch { /* A new attempt can proceed without the draft. */ }
    form.addEventListener('input', () => {
      try { localStorage.setItem(resultKey, JSON.stringify(draftInputs.map((input) => input.value))); }
      catch { feedback.textContent = 'Your answers could not be saved for resuming.'; }
    });
  }
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (form.querySelector('button')?.disabled) return;
    const answer = document.querySelector<HTMLInputElement>('#checkpoint-answer')?.value ?? '';
    const correct = extraItems.filter((item, index) => matchAnswer(extraInputs[index].value, [...item.accepted]).ok).length
      + Number(!check || matchAnswer(answer, check.accepted).ok);
    const total = extraItems.length + 1;
    if (correct < total) {
      feedback.textContent = `${extraItems.length ? `${correct}/${total} correct. ` : ''}Try again. Your lesson progress has been kept.`;
      return;
    }
    const submit = form.querySelector('button')!;
    submit.disabled = true;
    try {
      const preview = lesson.reviewStatus === 'draft';
      if (!preview) await saveLessonProgress(activeProfileId(), lesson.id, 'completed');
      if (!form.isConnected) return;
      const followOnGameNames: Record<string, string> = {
        'city-explorer': 'City Explorer', 'market-basket': 'Market Basket', 'story': 'Story Builder',
        'house': 'House', 'service-desk': 'Service Desk', 'railway': 'Railway',
        'claim-square': 'Claim the Square', 'memory': 'Memory Match', 'detective': 'Dutch Detective',
      };
      const followOnGame = lesson.reviewStatus === 'draft' ? followOnGameNames[lesson.game] : undefined;
      updateMainContent(`
        <section class="screen lesson-complete">
          <h1>${preview ? 'Preview complete' : 'Lesson complete'}</h1>
          <p>${preview ? 'This practice did not change your course progress or review queue.' : `${esc(lesson.title)} finished. Speaking review is pending.`}</p>
          ${extraItems.length ? `<p>Written check: ${correct}/${total} correct.</p>` : ''}
          ${lesson.id === '00D-A' ? '<button class="btn btn-outline" id="btn-first-crossword">Play picture Crossword</button><button type="button" class="btn btn-outline" data-screen="walkthrough">Back to your first session</button>' : ''}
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
