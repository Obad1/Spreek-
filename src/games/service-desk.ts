// src/games/service-desk.ts — §5.6 Game 06 Conversation Simulator / Service Desk + Calendar Clash
// Dialogue graph with slots, branching clarification, hospital scenario

import { GameManifest, GameState, createGameState, generateAttemptId, canTransition, computeGameResult, GameAttempt } from './engine';
import { matchAnswer, esc, norm } from '../types';
import { speak } from '../media/audio';
import { announce } from '../accessibility/a11y';

export const SERVICE_DESK_MANIFEST: GameManifest = {
  id: 'service-desk',
  title: 'Service Desk',
  coverId: 'cover-service-desk',
  description: 'Branching conversation practice. Respond to receptionists, clarify missing details, complete appointments and service interactions.',
  learningOutcomes: [
    'State reason for calling and symptoms clearly',
    'Negotiate appointment times and alternatives',
    'Confirm booking details accurately',
  ],
  prerequisiteSkills: ['vocab-health', 'numbers-time'],
  levelModes: ['A1', 'A2'],
  rulesVersion: '1.0',
  howToPlaySteps: [
    'Listen to the receptionist.',
    'Type your response in Dutch.',
    'If a detail is missing, clarify it.',
    'Confirm the final day and time.',
    'Complete the booking or service task.',
  ],
  tutorialVariantId: 'tutorial-opening',
  variants: [],
  requiredAssets: ['char-receptionist'],
  estimatedDuration: 240,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export interface ConversationState {
  nodeId: string;
  slots: Record<string, string>;
  knownFacts: string[];
  learnerConstraints: string[];
  offeredSlots: string[];
  selectedSlot: string | null;
  requiredIntentIds: string[];
  visitedNodes: string[];
  correctionCount: number;
  support: 'none' | 'hint' | 'model';
  maxTurns: number;
}

export const CONVERSATION_SCENARIOS: Record<string, any> = {
  'conv-hospital': {
    id: 'conv-hospital',
    title: 'Hospital appointment call',
    goal: 'Book a hospital outpatient appointment with reason, symptom, duration, day, and confirmation.',
    level: 'A2',
    turns: [
      {
        speaker: 'Receptionist',
        dutch: 'Goedemorgen, met de polikliniek. Waarmee kan ik u helpen?',
        meaning: 'Good morning, outpatient clinic. How can I help you?',
        accepted: ['Ik bel om een afspraak te maken', 'afspraak maken', 'Ik wil graag een afspraak maken'],
        hint: 'Say why you are calling: Ik bel om een afspraak te maken.',
        outcome: 'Purpose established',
        required: ['reason'],
      },
      {
        speaker: 'Learner',
        dutch: 'Goedemorgen. Ik bel om een afspraak te maken. Ik heb sinds maandag buikpijn. Mijn huisarts heeft me doorverwezen.',
        meaning: 'Good morning. I am calling to make an appointment. I have had stomach pain since Monday. My GP referred me.',
        accepted: ['buikpijn', 'sinds maandag', 'afspraak', 'doorverwezen'],
        hint: 'Give symptom (buikpijn) and start (sinds maandag).',
        outcome: 'Symptom + duration given',
        required: ['symptom', 'duration'],
      },
      {
        speaker: 'Receptionist',
        dutch: 'Kunt u dinsdag om half drie?',
        meaning: 'Can you come on Tuesday at 2:30?',
        accepted: ['Dinsdag kan ik niet', 'kan het woensdag'],
        hint: 'Decline and propose Wednesday.',
        outcome: 'Day negotiated',
        required: ['availability'],
      },
      {
        speaker: 'Learner',
        dutch: 'Dinsdag kan ik niet. Kan het woensdag?',
        meaning: "I can't on Tuesday. Is Wednesday possible?",
        accepted: ['woensdag', 'kan het woensdag'],
        hint: 'Say woensdag.',
        outcome: 'Slot proposed',
        required: ['confirmation'],
      },
      {
        speaker: 'Receptionist',
        dutch: 'Ja, woensdag om tien uur. Wat is uw naam?',
        meaning: 'Yes, Wednesday at ten. What is your name?',
        accepted: ['Ik heet', 'mijn naam is'],
        hint: 'Give your name.',
        outcome: 'Booking confirmed',
        required: ['name'],
      },
      {
        speaker: 'Learner',
        dutch: 'Ik heet Sam de Jong. Dus woensdag om tien uur?',
        meaning: 'My name is Sam de Jong. So Wednesday at ten?',
        accepted: ['Sam de Jong', 'woensdag om tien uur'],
        hint: 'Confirm name and slot.',
        outcome: 'Confirmed',
        required: ['confirmation'],
      },
    ],
    outcome: 'Hospital appointment booked',
  },
};

export function createServiceDeskState(scenarioId: string = 'conv-hospital'): GameState {
  const state = createGameState('service-desk', SERVICE_DESK_MANIFEST);
  state.phase = 'ready';
  const scenario = CONVERSATION_SCENARIOS[scenarioId];
  state.boardSlots = {
    scenario,
    nodeIndex: 0,
    collected: {},
    turnIndex: 0,
  };
  return state;
}

export function evaluateConversationAnswer(answer: string, turn: any): { ok: boolean; infoCommunicated: string[]; missing: string[]; msg: string } {
  const n = norm(answer);
  const infoKeywords: Record<string, string[]> = {
    reason: ['afspraak', 'afspraak maken', 'bel', 'afspraak te maken'],
    symptom: ['buikpijn', 'keelpijn', 'hoofdpijn', 'pijn'],
    duration: ['sinds', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag', 'gisteren'],
    availability: ['kan het', 'kan ik niet', 'dinsdag', 'woensdag', 'tien uur', 'half drie', 'kwart over'],
    name: ['ik heet', 'mijn naam is', 'sam', 'lena', 'ana'],
    confirmation: ['dus', 'precies', 'ja', 'bevestig'],
  };

  const infoCommunicated: string[] = [];
  const missing: string[] = [];

  (turn.required || []).forEach((field: string) => {
    const keywords = infoKeywords[field] || [];
    if (keywords.some((k) => n.includes(k))) {
      infoCommunicated.push(field);
    } else {
      missing.push(field);
    }
  });

  const result = matchAnswer(answer, turn.accepted);
  const ok = result.ok || infoCommunicated.length === (turn.required?.length || 0);

  return {
    ok,
    infoCommunicated,
    missing,
    msg: ok ? 'Accepted — ' + turn.outcome : `Still needed: ${missing.join(', ')}. ${turn.hint}`,
  };
}

// BUG-07: dedicated renderer with explicit Submit callback (onSubmit is a function)
export function renderServiceDeskGame(
  container: HTMLElement,
  state: GameState,
  onComplete: (result: any) => void
): void {
  const slots = state.boardSlots as any;
  const scenario = slots.scenario;
  const nodeIndex = slots.nodeIndex ?? 0;
  const turn = scenario.turns[nodeIndex];

  container.innerHTML = `
    <div class="service-desk-game" role="region" aria-label="Service Desk conversation">
      <div class="sd-header">
        <h2>Service Desk</h2>
        <div class="sd-turn">${nodeIndex + 1} of ${scenario.turns.length}</div>
      </div>

      <div class="sd-dialogue">
        <div class="sd-turn-bubble sd-turn-receptionist" aria-live="polite">
          <span class="sd-speaker">${turn.speaker}</span>
          <p class="sd-dutch" lang="nl">${esc(turn.dutch)}</p>
          <p class="sd-meaning">${esc(turn.meaning)}</p>
        </div>
      </div>

      <div class="sd-input-area">
        <input
          type="text"
          id="sd-answer"
          placeholder="Type your response in Dutch"
          class="sd-input"
          lang="nl"
          autocapitalize="sentences"
          autocomplete="off"
        />
        <div class="sd-actions">
          <button class="btn btn-primary" id="sd-submit">Submit</button>
          <button class="btn btn-outline" id="sd-hint">Hint</button>
        </div>
        <div id="sd-feedback" class="sd-feedback" aria-live="polite"></div>
      </div>

      <div class="sd-result" id="sd-result" style="display:none">
        <h2 id="sd-result-title">Conversation Complete</h2>
        <p id="sd-result-text"></p>
        <button class="btn btn-primary" id="sd-play-again">Play again</button>
        <button class="btn btn-outline" id="sd-back-to-games">Back to games</button>
      </div>
    </div>
  `;

  const input = document.getElementById('sd-answer') as HTMLInputElement | null;
  const submitBtn = document.getElementById('sd-submit') as HTMLButtonElement | null;
  const hintBtn = document.getElementById('sd-hint') as HTMLButtonElement | null;
  const feedbackDiv = document.getElementById('sd-feedback') as HTMLDivElement | null;
  const resultDiv = document.getElementById('sd-result') as HTMLDivElement | null;
  const resultTitle = document.getElementById('sd-result-title') as HTMLHeadingElement | null;
  const resultText = document.getElementById('sd-result-text') as HTMLParagraphElement | null;

  input?.focus();

  const showFeedback = (msg: string, ok: boolean): void => {
    if (!feedbackDiv) return;
    feedbackDiv.innerHTML = `
      <div class="sd-feedback-item ${ok ? 'sd-feedback-ok' : 'sd-feedback-miss'}">
        <span class="sd-feedback-tag">${ok ? 'Correct' : 'Not yet'}</span>
        <p>${esc(msg)}</p>
      </div>
    `;
    feedbackDiv.style.display = 'block';
  };

  const clearFeedback = (): void => {
    if (feedbackDiv) {
      feedbackDiv.style.display = 'none';
      feedbackDiv.innerHTML = '';
    }
  };

  const submitAnswer = (): void => {
    if (!input || !turn || !submitBtn) return;
    const answer = input.value.trim();
    if (!answer) {
      showFeedback('Please type a response before submitting.', false);
      return;
    }

    // Explicit Submit callback — one submit action per turn (BUG-07)
    submitBtn.disabled = true;
    clearFeedback();

    const evaluation = evaluateConversationAnswer(answer, turn);

    if (evaluation.ok) {
      showFeedback(evaluation.msg, true);

      // Advance to next turn
      setTimeout(() => {
        const nextIndex = nodeIndex + 1;
        if (nextIndex < scenario.turns.length) {
          slots.nodeIndex = nextIndex;
          renderServiceDeskGame(container, state, onComplete);
        } else {
          // Conversation complete
          if (resultDiv) resultDiv.style.display = 'block';
          if (resultTitle) resultTitle.textContent = 'Conversation Complete';
          if (resultText) resultText.textContent = `${scenario.outcome}. ${evaluation.msg}`;
          announce('Conversation complete. ' + scenario.outcome);
        }
      }, 1500);
    } else {
      showFeedback(evaluation.msg, false);
      if (submitBtn) submitBtn.disabled = false;
      input.focus();
    }
  };

  submitBtn?.addEventListener('click', submitAnswer);

  input?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      submitAnswer();
    }
  });

  hintBtn?.addEventListener('click', () => {
    if (!turn) return;
    showFeedback(`Hint: ${turn.hint}`, false);
  });

  document.getElementById('sd-play-again')?.addEventListener('click', () => {
    slots.nodeIndex = 0;
    renderServiceDeskGame(container, state, onComplete);
  });
  document.getElementById('sd-back-to-games')?.addEventListener('click', () => {
    onComplete({ gameId: 'service-desk', score: 0, completed: false });
  });
}
