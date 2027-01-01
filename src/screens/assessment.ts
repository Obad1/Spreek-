// src/screens/assessment.ts — §2.2 + §3.7 Assessment screen
// Placement (optional), module checkpoints, level portfolios
// No answers shown until end; fresh packet per skill; XP never advances level

import { Router } from '../router';
import { updateMainContent } from '../ui/shell';
import { get, put, saveAssessmentSnapshot } from '../data/storage';
import { activeProfileId } from '../data/profile';
import { esc, matchAnswer } from '../types';
import {
  createAssessmentSession,
  recordAnswer,
  computeAssessmentResult,
  type AssessmentSession,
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
  { id: 'p5', assessmentId: 'placement-a1', formId: 'f1', skillId: 'skill-00D-food', taskType: 'writing', prompt: 'Write "I drink milk" in Dutch', accepted: ['ik drink melk'], hint: 'Ik drink melk.', model: 'Ik drink melk.' },
];

const CHECKPOINT_ITEMS: AssessmentItem[] = [
  { id: 'c1', assessmentId: 'checkpoint-01', formId: 'f1', skillId: 'skill-00D-food', taskType: 'recall', prompt: 'What is water in Dutch?', accepted: ['water'], hint: 'H2O.', model: 'water' },
  { id: 'c2', assessmentId: 'checkpoint-01', formId: 'f1', skillId: 'skill-00D-food', taskType: 'writing', prompt: 'Say "a glass of milk"', accepted: ['een glas melk'], hint: 'Een glas melk.', model: 'Een glas melk.' },
  { id: 'c3', assessmentId: 'checkpoint-01', formId: 'f1', skillId: 'skill-00D-food', taskType: 'recall', prompt: 'vis is:', accepted: ['fish'], hint: 'Fish.', model: 'vis' },
  { id: 'c4', assessmentId: 'checkpoint-01', formId: 'f1', skillId: 'skill-00D-food', taskType: 'recall', prompt: 'Wat is dit? (bread)', accepted: ['brood'], hint: 'Bread.', model: 'brood' },
  { id: 'c5', assessmentId: 'checkpoint-01', formId: 'f1', skillId: 'skill-00D-food', taskType: 'writing', prompt: 'The waiter asks what you would like. Ask for some milk politely, in Dutch.', accepted: ['mag ik wat melk alstublieft', 'mag ik wat melk', 'ik wil graag wat melk', 'wat melk graag'], hint: 'Mag ik wat melk, alstublieft?', model: 'Mag ik wat melk, alstublieft?' },
  { id: 'c6', assessmentId: 'checkpoint-01', formId: 'f1', skillId: 'skill-00D-food', taskType: 'recall', prompt: 'How do you ask for bread politely?', accepted: ['mag ik wat brood'], hint: 'Mag ik wat brood.', model: 'Mag ik wat brood.' },
];

const PORTFOLIO_ITEMS: AssessmentItem[] = [
  { id: 'f1', assessmentId: 'portfolio-a1', formId: 'f1', skillId: 'skill-00A-greetings', taskType: 'recall', prompt: 'Translate: good morning', accepted: ['goedemorgen'], hint: 'Morning greeting.', model: 'goedemorgen' },
  { id: 'f2', assessmentId: 'portfolio-a1', formId: 'f1', skillId: 'skill-00B-numbers', taskType: 'writing', prompt: 'The room number is vier-vijf-acht. Write its digits.', accepted: ['458'], hint: 'Four five eight.', model: '458' },
  { id: 'f3', assessmentId: 'portfolio-a1', formId: 'f1', skillId: 'skill-00D-food', taskType: 'recall', prompt: 'What is vis?', accepted: ['fish'], hint: 'Fish.', model: 'vis' },
];

const forms = {
  placement: [PLACEMENT_BLUEPRINT, PLACEMENT_ITEMS, 'Placement'],
  checkpoint: [CHECKPOINT_BLUEPRINT, CHECKPOINT_ITEMS, 'Checkpoint'],
  portfolio: [PORTFOLIO_BLUEPRINT, PORTFOLIO_ITEMS, 'Portfolio'],
} as const;

const alternativeQuestions: Record<keyof typeof forms, ReadonlyArray<readonly [string, string[]]>> = {
  placement: [
    ['What does goedenavond mean?', ['good evening']],
    ['Write the digits: drie, acht, één.', ['381']],
    ['What does tot ziens mean?', ['goodbye', 'see you later']],
    ['A list says vis. What food is on the list?', ['fish']],
    ['Write “I drink water” in Dutch.', ['ik drink water']],
  ],
  checkpoint: [
    ['The host offers a bottle of water. Write “a bottle of water” in Dutch.', ['een fles water']],
    ['Write “two loaves of bread” in Dutch.', ['twee broden']],
    ['The market sign says verse vis. Which food is available?', ['fish']],
    ['Write the Dutch word for milk with its definite article.', ['de melk']],
    ['Ask politely for some water at a café.', ['mag ik wat water', 'mag ik wat water alstublieft', 'ik wil graag wat water']],
    ['Ask politely for some fish at a market.', ['mag ik wat vis', 'mag ik wat vis alstublieft', 'mag ik een vis alstublieft', 'ik wil graag wat vis']],
  ],
  portfolio: [
    ['You arrive in the evening. Write an appropriate Dutch greeting.', ['goedenavond']],
    ['The room number is drie-zeven-twee. Write its digits.', ['372']],
    ['The shop sign says brood. What does it sell?', ['bread']],
  ],
};

function makeAlternate(items: AssessmentItem[], mode: keyof typeof forms): AssessmentItem[] {
  return items.map((item, index) => {
    const [prompt, accepted] = alternativeQuestions[mode][index];
    return { ...item, id: `${item.id}-b`, formId: 'f2', prompt, accepted, hint: '', model: '' };
  });
}

export function renderAssessmentScreen(router: Router, mode?: string): void {
  const selected = Object.hasOwn(forms, mode ?? '') ? forms[mode as keyof typeof forms] : undefined;
  if (selected) {
    updateMainContent('<section class="screen"><h1>Assessment</h1><p id="assessment-loading" role="status">Opening saved work…</p><button class="btn btn-outline" data-screen="assessment">Back to Assessment</button></section>');
    const loading = document.getElementById('assessment-loading')!;
    void startAssessment(router, selected[0], selected[1], selected[2], loading, mode as keyof typeof forms).catch(() => {
      if (loading.isConnected) loading.textContent = 'Could not open this assessment. Go back and try again.';
    });
    return;
  }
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

  for (const mode of Object.keys(forms)) {
    document.getElementById(`assess-${mode}`)?.addEventListener('click', () => {
      router.navigate('assessment', { mode });
    });
  }
}

async function startAssessment(
  router: Router,
  blueprint: AssessmentBlueprint,
  items: AssessmentItem[],
  modeLabel: string,
  loading: HTMLElement,
  mode: keyof typeof forms,
): Promise<void> {
  const owner = activeProfileId();
  const key = `assessment:${owner}:${blueprint.assessmentId}`;
  const stored = await get<{ sessionId: string; profileId: string; session: AssessmentSession }>('sessions', key);
  if (!loading.isConnected || activeProfileId() !== owner) return;
  let session = stored?.profileId === owner ? stored.session : createAssessmentSession(blueprint, items, 'f1');
  const snapshot = (next: AssessmentSession) => ({ sessionId: key, profileId: owner, session: next });

  function render(): void {
    if (session.completed) {
      renderResult();
      return;
    }

    const item = session.items[session.currentIndex];
    if (!item) {
      renderResult();
      return;
    }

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
    input.setAttribute('aria-label', 'Type your answer');
    input.placeholder = 'Type your answer';
    const submitBtn = document.createElement('button');
    submitBtn.className = 'btn btn-primary';
    submitBtn.id = 'assess-submit';
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submit answer';
    let saving = false;
    input.addEventListener('input', () => { submitBtn.disabled = saving || !input.value.trim(); });
    submitBtn.addEventListener('click', async () => {
      if (saving || !input.isConnected || activeProfileId() !== owner) return;
      const next = recordAnswer(session, item.id, input.value.trim());
      if (next === session) return;
      saving = true;
      submitBtn.disabled = input.readOnly = true;
      try {
        const result = next.completed ? grade(next) : undefined;
        await saveAssessmentSnapshot(snapshot(next), result && {
          ...result, attemptId: next.sessionId, occurredAt: result.completedAt,
        });
        session = next;
        if (input.isConnected && activeProfileId() === owner) render();
      } catch {
        saving = submitBtn.disabled = input.readOnly = false;
        if (feedbackEl) feedbackEl.textContent = 'Could not save your answer. Try again.';
      }
    });

    answerArea.appendChild(input);
    controlsArea.appendChild(submitBtn);

    // Focus the input
    setTimeout(() => input.focus(), 50);
  }

  function grade(current: AssessmentSession) {
    return computeAssessmentResult(current, (item, answer) => ({
      score: Number(matchAnswer(answer, item.accepted).ok),
      max: 1,
    }));
  }

  function renderResult(): void {
    const result = grade(session);
    updateMainContent(`
      <section class="screen assessment-screen" aria-labelledby="assess-title">
        <header class="screen-header">
          <h1 id="assess-title">${modeLabel} complete</h1>
          <p class="screen-sub">Here are your results.</p>
        </header>

        <div class="assess-result">
          <div class="assess-score">
            <span class="assess-score-value">${result.score}%</span>
            <span class="assess-score-label">${result.independent + result.assisted} / ${result.independent + result.assisted + result.miss} correct</span>
          </div>
          <div class="assess-skill-results">
            ${result.skillResults.map((sr) => `
              <div class="assess-skill">
                <span>${esc(({ 'skill-00A-greetings': 'Greetings', 'skill-00B-numbers': 'Numbers', 'skill-00D-food': 'Food and drink' } as Record<string, string>)[sr.skillId] ?? 'Dutch practice')}</span>
                <div class="assess-skill-bar">
                  <div class="assess-skill-fill" style="width: ${sr.score}%"></div>
                </div>
                <span>${sr.score}%</span>
              </div>
            `).join('')}
          </div>
          <p class="assess-summary">This sample checked typed responses. Speaking and listening are unassessed.</p>
          <p id="assessment-save" role="status"></p>
          <div class="assess-actions">
            <button class="btn btn-primary" id="assess-retry">Try again</button>
            <button class="btn btn-outline" id="assess-done">Back to Assessment</button>
          </div>
        </div>
      </section>
    `);

    const retry = document.querySelector<HTMLButtonElement>('#assess-retry')!;
    retry.onclick = async () => {
      retry.disabled = true;
      const fresh = session.formId === 'f1'
        ? createAssessmentSession(blueprint, makeAlternate(items, mode), 'f2')
        : createAssessmentSession(blueprint, items, 'f1');
      try {
        await put('sessions', snapshot(fresh));
        session = fresh;
        if (retry.isConnected && activeProfileId() === owner) render();
      } catch {
        retry.disabled = false;
        const status = document.getElementById('assessment-save');
        if (status) status.textContent = 'Could not start another attempt.';
      }
    };
    document.getElementById('assess-done')?.addEventListener('click', () => {
      router.navigate('assessment');
    });
  }

  if (!stored) await put('sessions', snapshot(session));
  if (loading.isConnected && activeProfileId() === owner) render();
}
