// src/screens/assessment.ts — §2.2 + §3.7 Assessment screen
// Placement (optional), module checkpoints, level portfolios
// No answers shown until end; fresh packet per skill; XP never advances level

import { Router } from '../router';
import { updateMainContent, qwertyKeyboard } from '../ui/shell';
import { announce } from '../accessibility/a11y';
import { esc } from '../types';
import {
  createAssessmentSession,
  recordAnswer,
  computeAssessmentResult,
  shouldAdvanceLevel,
  isOptionalPlacement,
  validateAssessmentSecrets,
} from '../learning/assessment';
import { AssessmentItem, AssessmentBlueprint } from '../types';

export const PLACEMENT_BLUEPRINT: AssessmentBlueprint = {
  assessmentId: 'placement-a1',
  level: 'A1',
  targetDescriptors: ['Recognize greetings, numbers, time'],
  taskIds: ['p1', 'p2', 'p3', 'p4', 'p5'],
  requiredSkills: ['skill-00A-greetings', 'skill-00B-numbers'],
  timePolicy: '~20 min, optional, no timer',
  scoreInterpretation: 'placement: recommend starting module based on independent score',
};

const CHECKPOINT_BLUEPRINT: AssessmentBlueprint = {
  assessmentId: 'checkpoint-01',
  level: 'A1',
  targetDescriptors: ['Apply first food words in context'],
  taskIds: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
  requiredSkills: ['skill-00D-food'],
  timePolicy: '~10 min, no timer',
  scoreInterpretation: 'checkpoint: >=80% independent advances module',
};

const PORTFOLIO_BLUEPRINT: AssessmentBlueprint = {
  assessmentId: 'portfolio-a1',
  level: 'A1',
  targetDescriptors: ['Summarize skills across modules'],
  taskIds: ['f1', 'f2', 'f3'],
  requiredSkills: ['skill-00A-greetings', 'skill-00B-numbers', 'skill-00D-food'],
  timePolicy: '~30 min',
  scoreInterpretation: 'portfolio: review skills, no level promotion',
};

// Sample items — in production these come from content/manifests
export const PLACEMENT_ITEMS: AssessmentItem[] = [
  { id: 'p1', assessmentId: 'placement-a1', formId: 'f1', skillId: 'skill-00A-greetings', taskType: 'recall', prompt: 'Goedemorgen means:', accepted: ['good morning'], hint: 'Morning greeting.', model: 'Goedemorgen' },
  { id: 'p2', assessmentId: 'placement-a1', formId: 'f1', skillId: 'skill-00B-numbers', taskType: 'writing', prompt: 'Type the digits: twee, vier, zes', accepted: ['246'], hint: 'Two four six.', model: '246' },
  { id: 'p3', assessmentId: 'placement-a1', formId: 'f1', skillId: 'skill-00A-greetings', taskType: 'recall', prompt: 'What does bedankt mean?', accepted: ['thank you'], hint: 'Thanks.', model: 'bedankt' },
  { id: 'p4', assessmentId: 'placement-a1', formId: 'f1', skillId: 'skill-00D-food', taskType: 'recall', prompt: 'brood is:', accepted: ['bread'], hint: 'A baked loaf.', model: 'brood' },
  { id: 'p5', assessmentId: 'placement-a1', formId: 'f1', skillId: 'skill-00D-food', taskType: 'writing', prompt: 'Say "I drink milk" in Dutch', accepted: ['ik drink melk'], hint: 'Ik drink melk.', model: 'Ik drink melk.' },
];

const CHECKPOINT_ITEMS: AssessmentItem[] = [
  { id: 'c1', assessmentId: 'checkpoint-01', formId: 'f1', skillId: 'skill-00D-food', taskType: 'recall', prompt: 'What is water in Dutch?', accepted: ['water'], hint: 'H2O.', model: 'water' },
  { id: 'c2', assessmentId: 'checkpoint-01', formId: 'f1', skillId: 'skill-00D-food', taskType: 'writing', prompt: 'Say "a glass of milk"', accepted: ['een glas melk'], hint: 'Een glas melk.', model: 'Een glas melk.' },
  { id: 'c3', assessmentId: 'checkpoint-01', formId: 'f1', skillId: 'skill-00D-food', taskType: 'recall', prompt: 'vis is:', accepted: ['fish'], hint: 'Fish.', model: 'vis' },
  { id: 'c4', assessmentId: 'checkpoint-01', formId: 'f1', skillId: 'skill-00D-food', taskType: 'recall', prompt: 'Wat is dit? (bread)', accepted: ['brood'], hint: 'Bread.', model: 'brood' },
  { id: 'c5', assessmentId: 'checkpoint-01', formId: 'f1', skillId: 'skill-00D-food', taskType: 'writing', prompt: 'Say "Mag ik wat melk, alstublieft?"', accepted: ['mag ik wat melk'], hint: 'Mag ik wat melk, alstublieft?', model: 'Mag ik wat melk, alstublieft?' },
  { id: 'c6', assessmentId: 'checkpoint-01', formId: 'f1', skillId: 'skill-00D-food', taskType: 'recall', prompt: 'How do you ask for bread politely?', accepted: ['mag ik wat brood'], hint: 'Mag ik wat brood.', model: 'Mag ik wat brood.' },
];

const PORTFOLIO_ITEMS: AssessmentItem[] = [
  { id: 'f1', assessmentId: 'portfolio-a1', formId: 'f1', skillId: 'skill-00A-greetings', taskType: 'recall', prompt: 'Translate: good morning', accepted: ['goedemorgen'], hint: 'Morning greeting.', model: 'goedemorgen' },
  { id: 'f2', assessmentId: 'portfolio-a1', formId: 'f1', skillId: 'skill-00B-numbers', taskType: 'writing', prompt: 'Type 458', accepted: ['458'], hint: 'Four five eight.', model: '458' },
  { id: 'f3', assessmentId: 'portfolio-a1', formId: 'f1', skillId: 'skill-00D-food', taskType: 'recall', prompt: 'What is vis?', accepted: ['fish'], hint: 'Fish.', model: 'vis' },
];

export function renderAssessmentScreen(router: Router): void {
  updateMainContent(`
    <section class="screen assessment-screen" aria-labelledby="assess-title">
      <header class="screen-header">
        <h1 id="assess-title">Assessment</h1>
        <p class="screen-sub">Check your Dutch level. Optional placement, module checkpoints, and level portfolios.</p>
      </header>

      <div class="assessment-options">
        <div class="assess-card">
          <h3>Placement Test</h3>
          <p class="assess-sub">Optional short check to find your starting level.</p>
          <span class="chip">~20 min</span>
          <button class="btn btn-primary" id="assess-placement">Start Placement</button>
        </div>
        <div class="assess-card">
          <h3>Module Checkpoints</h3>
          <p class="assess-sub">Test your knowledge after completing modules.</p>
          <span class="chip">~10 min</span>
          <button class="btn btn-outline" id="assess-checkpoint">Start Checkpoint</button>
        </div>
        <div class="assess-card">
          <h3>Level Portfolios</h3>
          <p class="assess-sub">Review your work across levels.</p>
          <span class="chip">~30 min</span>
          <button class="btn btn-outline" id="assess-portfolio">View Portfolios</button>
        </div>
      </div>

      <div class="assess-note">
        <p>This is a learning tool, not a certification. Results help guide your study plan.</p>
      </div>
    </section>
  `);

  document.getElementById('assess-placement')?.addEventListener('click', () => {
    startAssessment(router, PLACEMENT_BLUEPRINT, PLACEMENT_ITEMS, 'Placement');
  });
  document.getElementById('assess-checkpoint')?.addEventListener('click', () => {
    startAssessment(router, CHECKPOINT_BLUEPRINT, CHECKPOINT_ITEMS, 'Checkpoint');
  });
  document.getElementById('assess-portfolio')?.addEventListener('click', () => {
    startAssessment(router, PORTFOLIO_BLUEPRINT, PORTFOLIO_ITEMS, 'Portfolio');
  });
}

function startAssessment(
  router: Router,
  blueprint: AssessmentBlueprint,
  items: AssessmentItem[],
  modeLabel: string
): void {
  // Reset answers fresh for this form
  let session = createAssessmentSession(blueprint, items, 'f1');
  const itemsById = new Map(items.map((i) => [i.id, i]));

  function render(): void {
    if (session.completed) {
      renderResult(router, session, itemsById, blueprint, modeLabel);
      return;
    }

    const item = session.items[session.currentIndex];
    if (!item) {
      renderResult(router, session, itemsById, blueprint, modeLabel);
      return;
    }

    const answered = session.answers.get(item.id);
    updateMainContent(`
      <section class="screen assessment-screen" aria-labelledby="assess-title">
        <header class="screen-header">
          <h1 id="assess-title">${modeLabel}</h1>
          <p class="screen-sub">Question ${session.currentIndex + 1} of ${session.items.length}. No answers are shown until the end.</p>
        </header>

        <div class="assess-progress">
          <div class="assess-progress-bar">
            <div class="assess-progress-fill" style="width: ${Math.round(((session.currentIndex) / session.items.length) * 100)}%"></div>
          </div>
          <div class="assess-progress-text">${session.currentIndex + 1} / ${session.items.length}</div>
        </div>

        <div class="assess-question" role="region" aria-label="Assessment question">
          <p class="assess-prompt">${esc(item.prompt)}</p>
          <div class="assess-answer" id="assess-answer"></div>
          <div class="assess-controls" id="assess-controls"></div>
          <div class="assess-feedback" id="assess-feedback" aria-live="polite"></div>
        </div>
      </section>
    `);

    const answerArea = document.getElementById('assess-answer');
    const controlsArea = document.getElementById('assess-controls');
    const feedbackEl = document.getElementById('assess-feedback');

    if (!answerArea || !controlsArea) return;

    // Free-text answer input (all items are typed)
    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'assess-input';
    input.className = 'assess-input';
    input.lang = 'nl';
    input.autocomplete = 'off';
    input.placeholder = 'Type your answer';
    input.addEventListener('input', () => {
      // Enable submit when there is input
      const submitBtn = document.getElementById('assess-submit') as HTMLButtonElement | null;
      if (submitBtn) submitBtn.disabled = input.value.trim() === '';
    });

    answerArea.appendChild(input);

    const submitBtn = document.createElement('button');
    submitBtn.className = 'btn btn-primary';
    submitBtn.id = 'assess-submit';
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submit answer';
    submitBtn.addEventListener('click', () => {
      if (!input.value.trim()) return;
      const answer = input.value.trim();

      // Guard: no answers before end — store and advance without feedback
      // Keep answers (never clear) so scoring can grade once at the end (§3.7, P0).
      session = recordAnswer(session, item.id, answer);

      // Hide feedback until the end (no answer shown prematurely)
      if (feedbackEl) feedbackEl.textContent = '';
      input.style.display = 'none';
      submitBtn.style.display = 'none';

      // Advance to next question
      setTimeout(() => render(), 300);
    });

    controlsArea.appendChild(input);
    controlsArea.appendChild(submitBtn);

    // Focus the input
    setTimeout(() => input.focus(), 50);
  }

  function renderResult(
    router: Router,
    session: any,
    itemsById: Map<string, AssessmentItem>,
    blueprint: AssessmentBlueprint,
    modeLabel: string
  ): void {
    // Compute result
    const result = computeAssessmentResult(session, (item, answer) => {
      // Simple matching scoring
      const match = (answer: string, accepted: string[]) => {
        const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
        const a = norm(answer);
        for (const acc of accepted) {
          if (norm(acc) === a) return 1;
        }
        return 0;
      };
      const s = match(answer, item.accepted);
      return { score: s, max: 1 };
    });

    // Validate no secrets leaked
    const secretCheck = validateAssessmentSecrets(session, itemsById);
    if (!secretCheck.valid) {
      console.warn('[assessment] secrets leaked:', secretCheck.errors);
    }

    const advanced = shouldAdvanceLevel(result);

    updateMainContent(`
      <section class="screen assessment-screen" aria-labelledby="assess-title">
        <header class="screen-header">
          <h1 id="assess-title">${modeLabel} complete</h1>
          <p class="screen-sub">Here are your results.</p>
        </header>

        <div class="assess-result">
          <div class="assess-score">
            <span class="assess-score-value">${result.score}%</span>
            <span class="assess-score-label">${result.score} / ${result.total} correct</span>
          </div>
          <div class="assess-skill-results">
            ${result.skillResults.map((sr) => `
              <div class="assess-skill">
                <span>${esc(sr.skillId)}</span>
                <div class="assess-skill-bar">
                  <div class="assess-skill-fill" style="width: ${sr.score}%"></div>
                </div>
                <span>${sr.score}%</span>
              </div>
            `).join('')}
          </div>
          <p class="assess-summary">${advanced ? 'You met the threshold for the next module.' : 'Keep practising this module.'}</p>
          <div class="assess-actions">
            <button class="btn btn-primary" id="assess-retry">Try again</button>
            <button class="btn btn-outline" id="assess-done">Back to Assessment</button>
          </div>
        </div>
      </section>
    `);

    document.getElementById('assess-retry')?.addEventListener('click', () => {
      // Reset and restart
      const fresh = createAssessmentSession(blueprint, items, 'f1');
      // Replace session with fresh
      Object.assign(session, fresh);
      render();
    });
    document.getElementById('assess-done')?.addEventListener('click', () => {
      router.navigate('assessment');
    });
  }

  render();
}
