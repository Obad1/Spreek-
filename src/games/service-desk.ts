// src/games/service-desk.ts — §5.6 Game 06 Conversation Simulator / Service Desk + Calendar Clash
// Dialogue graph with slots, branching clarification, hospital scenario

import { GameManifest, GameState, createGameState, generateAttemptId, canTransition, computeGameResult, GameAttempt } from './engine';
import { esc, norm } from '../types';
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

export interface TurnSlot {
  id: string;
  extract: (answer: string) => boolean;
  clarification: string;
}

export interface ConversationTurn {
  speaker: 'Learner' | 'Receptionist' | 'Chef' | 'Host' | 'Clerk';
  dutch: string;
  meaning: string;
  intent: string;           // required intent id this turn targets
  requiredSlots: string[];  // slots that must be communicated by learner
  acceptedForms: string[];  // explicit accepted answer patterns (normalized)
  slots: TurnSlot[];        // slot extractors + clarification prompts
  hint: string;
  outcome: string;
}

export interface ConversationScenario {
  id: string;
  title: string;
  goal: string;
  level: 'Pre-A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  turns: ConversationTurn[];
  outcome?: string;
  heldBack?: boolean;       // not visible to practice; assessment only
}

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

export const CONVERSATION_SCENARIOS: Record<string, ConversationScenario> = {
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
        intent: 'make-appointment',
        requiredSlots: ['reason'],
        acceptedForms: ['ik bel om een afspraak te maken', 'afspraak maken', 'ik wil graag een afspraak maken'],
        slots: [
          {
            id: 'reason',
            extract: (a) => /afspraak/.test(a),
            clarification: 'Say why you are calling: Ik bel om een afspraak te maken.',
          },
        ],
        hint: 'Say why you are calling: Ik bel om een afspraak te maken.',
        outcome: 'Purpose established',
      },
      {
        speaker: 'Learner',
        dutch: 'Goedemorgen. Ik bel om een afspraak te maken. Ik heb sinds maandag buikpijn. Mijn huisarts heeft me doorverwezen.',
        meaning: 'Good morning. I am calling to make an appointment. I have had stomach pain since Monday. My GP referred me.',
        intent: 'report-symptom',
        requiredSlots: ['symptom', 'duration'],
        acceptedForms: [],
        slots: [
          {
            id: 'symptom',
            extract: (a) => /buikpijn|pijn|keelpijn|hoofdpijn/.test(a),
            clarification: 'Give your symptom: Ik heb buikpijn.',
          },
          {
            id: 'duration',
            extract: (a) => /sinds|maandag|dinsdag|woensdag|donderdag|vrijdag|gisteren|dagen/.test(a),
            clarification: 'Say when it started: sinds maandag.',
          },
        ],
        hint: 'Give symptom (buikpijn) and start (sinds maandag).',
        outcome: 'Symptom + duration given',
      },
      {
        speaker: 'Receptionist',
        dutch: 'Kunt u dinsdag om half drie?',
        meaning: 'Can you come on Tuesday at 2:30?',
        intent: 'propose-slot',
        requiredSlots: ['availability'],
        acceptedForms: ['dinsdag kan ik niet', 'kan het woensdag'],
        slots: [
          {
            id: 'availability',
            extract: (a) => /kan het|kan ik niet|dinsdag|woensdag|tien uur|half drie|kwart over/.test(a),
            clarification: 'Say if you can come and when: Dinsdag kan ik niet.',
          },
        ],
        hint: 'Decline and propose Wednesday.',
        outcome: 'Day negotiated',
      },
      {
        speaker: 'Learner',
        dutch: 'Dinsdag kan ik niet. Kan het woensdag?',
        meaning: "I can't on Tuesday. Is Wednesday possible?",
        intent: 'propose-slot',
        requiredSlots: ['confirmation'],
        acceptedForms: ['woensdag', 'kan het woensdag'],
        slots: [
          {
            id: 'confirmation',
            extract: (a) => /woensdag/.test(a),
            clarification: 'Say woensdag.',
          },
        ],
        hint: 'Say woensdag.',
        outcome: 'Slot proposed',
      },
      {
        speaker: 'Receptionist',
        dutch: 'Ja, woensdag om tien uur. Wat is uw naam?',
        meaning: 'Yes, Wednesday at ten. What is your name?',
        intent: 'give-name',
        requiredSlots: ['name'],
        acceptedForms: ['ik heet', 'mijn naam is'],
        slots: [
          {
            id: 'name',
            extract: (a) => /ik heet|mijn naam is/.test(a),
            clarification: 'Give your name.',
          },
        ],
        hint: 'Give your name.',
        outcome: 'Booking confirmed',
      },
      {
        speaker: 'Learner',
        dutch: 'Ik heet Sam de Jong. Dus woensdag om tien uur?',
        meaning: 'My name is Sam de Jong. So Wednesday at ten?',
        intent: 'confirm-booking',
        requiredSlots: ['confirmation'],
        acceptedForms: ['sam de jong', 'woensdag om tien uur'],
        slots: [
          {
            id: 'confirmation',
            extract: (a) => /woensdag|tien uur/.test(a),
            clarification: 'Confirm name and slot.',
          },
        ],
        hint: 'Confirm name and slot.',
        outcome: 'Confirmed',
      },
    ],
    outcome: 'Hospital appointment booked',
  },

  // Held-back Friday variant — assessment only, not visible to practice (§5.6)
  'conv-hospital-friday': {
    id: 'conv-hospital-friday',
    title: 'Friday knee-pain appointment',
    goal: 'Book a Friday appointment for knee pain, handling an unavailable slot and an offered alternative.',
    level: 'A2',
    heldBack: true,
    turns: [
      {
        speaker: 'Receptionist',
        dutch: 'Goedemorgen, met de polikliniek. Waarmee kan ik u helpen?',
        meaning: 'Good morning, outpatient clinic. How can I help you?',
        intent: 'make-appointment',
        requiredSlots: ['reason'],
        acceptedForms: ['ik bel om een afspraak te maken', 'afspraak maken'],
        slots: [
          {
            id: 'reason',
            extract: (a) => /afspraak/.test(a),
            clarification: 'Say why you are calling: Ik bel om een afspraak te maken.',
          },
        ],
        hint: 'Say why you are calling: Ik bel om een afspraak te maken.',
        outcome: 'Purpose established',
      },
      {
        speaker: 'Learner',
        dutch: 'Goedemorgen. Ik bel om een afspraak te maken. Ik heb sinds donderdag kniepijn.',
        meaning: 'Good morning. I am calling to make an appointment. I have had knee pain since Thursday.',
        intent: 'report-symptom',
        requiredSlots: ['symptom', 'duration'],
        acceptedForms: [],
        slots: [
          {
            id: 'symptom',
            extract: (a) => /kniepijn|pijn/.test(a),
            clarification: 'Give your symptom: Ik heb kniepijn.',
          },
          {
            id: 'duration',
            extract: (a) => /sinds|donderdag|dagen/.test(a),
            clarification: 'Say when it started: sinds donderdag.',
          },
        ],
        hint: 'Give symptom (kniepijn) and start (sinds donderdag).',
        outcome: 'Symptom + duration given',
      },
      {
        speaker: 'Receptionist',
        dutch: 'Vrijdag kan niet. Kunt u maandag om elf uur?',
        meaning: 'Friday is not possible. Can you come Monday at eleven?',
        intent: 'propose-slot',
        requiredSlots: ['availability'],
        acceptedForms: ['vrijdag kan ik niet', 'kan het maandag'],
        slots: [
          {
            id: 'availability',
            extract: (a) => /kan het|kan ik niet|vrijdag|maandag|elf uur/.test(a),
            clarification: 'Say if you can come and when: Vrijdag kan ik niet.',
          },
        ],
        hint: 'Decline Friday and propose Monday.',
        outcome: 'Day negotiated',
      },
      {
        speaker: 'Learner',
        dutch: 'Vrijdag kan ik niet. Kan het maandag?',
        meaning: "I can't on Friday. Is Monday possible?",
        intent: 'propose-slot',
        requiredSlots: ['confirmation'],
        acceptedForms: ['maandag', 'kan het maandag'],
        slots: [
          {
            id: 'confirmation',
            extract: (a) => /maandag/.test(a),
            clarification: 'Say maandag.',
          },
        ],
        hint: 'Say maandag.',
        outcome: 'Slot proposed',
      },
      {
        speaker: 'Receptionist',
        dutch: 'Ja, maandag om elf uur. Wat is uw naam?',
        meaning: 'Yes, Monday at eleven. What is your name?',
        intent: 'give-name',
        requiredSlots: ['name'],
        acceptedForms: ['ik heet', 'mijn naam is'],
        slots: [
          {
            id: 'name',
            extract: (a) => /ik heet|mijn naam is/.test(a),
            clarification: 'Give your name.',
          },
        ],
        hint: 'Give your name.',
        outcome: 'Booking confirmed',
      },
      {
        speaker: 'Learner',
        dutch: 'Ik heet Lena. Dus maandag om elf uur?',
        meaning: 'My name is Lena. So Monday at eleven?',
        intent: 'confirm-booking',
        requiredSlots: ['confirmation'],
        acceptedForms: ['lena', 'maandag om elf uur'],
        slots: [
          {
            id: 'confirmation',
            extract: (a) => /maandag|elf uur/.test(a),
            clarification: 'Confirm name and slot.',
          },
        ],
        hint: 'Confirm name and slot.',
        outcome: 'Confirmed',
      },
    ],
    outcome: 'Friday knee-pain appointment booked',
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

export function evaluateConversationAnswer(
  answer: string,
  turn: ConversationTurn
): {
  ok: boolean;
  communicationScore: 0 | 1 | 2;   // 0 missing, 1 intent only, 2 intent+required details
  infoCommunicated: string[];
  missing: string[];
  msg: string;
  needsClarification: boolean;
} {
  const n = norm(answer);

  // 1. Intent communicated? Explicit accepted forms first, then slot extraction.
  const intentMatched =
    turn.acceptedForms.some((f) => n.includes(norm(f))) ||
    turn.slots.some((s) => s.extract(n));

  // 2. Required slots present?
  const infoCommunicated: string[] = [];
  const missing: string[] = [];
  for (const slot of turn.slots) {
    if (slot.extract(n)) {
      infoCommunicated.push(slot.id);
    } else {
      missing.push(slot.id);
    }
  }

  const allSlotsPresent = missing.length === 0;

  // Communication score: 0 missing, 1 intent only, 2 intent + required details (§3.6)
  let communicationScore: 0 | 1 | 2;
  if (!intentMatched && infoCommunicated.length === 0) {
    communicationScore = 0;
  } else if (intentMatched && !allSlotsPresent) {
    communicationScore = 1;
  } else {
    communicationScore = 2;
  }

  const needsClarification = communicationScore < 2;
  const ok = communicationScore === 2;

  let msg: string;
  if (ok) {
    msg = `Accepted — ${turn.outcome}`;
  } else if (communicationScore === 0) {
    msg = `Not yet. ${turn.hint}`;
  } else {
    // Intent only — clarify missing slots
    const missingClarifications = missing.map((m) => {
      const slot = turn.slots.find((s) => s.id === m);
      return slot ? slot.clarification : m;
    });
    msg = `You stated the intent, but still need: ${missing.join(', ')}. ${missingClarifications.join(' ')}`;
  }

  return {
    ok,
    communicationScore,
    infoCommunicated,
    missing,
    msg,
    needsClarification,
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

    if (evaluation.communicationScore === 2) {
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
    } else if (evaluation.communicationScore === 1) {
      // Intent communicated but required slots missing → clarify, do not advance
      showFeedback(evaluation.msg, false);
      if (submitBtn) submitBtn.disabled = false;
      input.focus();
    } else {
      // No intent communicated → miss, retry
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
