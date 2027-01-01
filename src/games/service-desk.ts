import { starterAudioFor } from '../content/starter-audio';
import { roundProgress } from './round-progress';
// src/games/service-desk.ts — §5.6 Game 06 Conversation Simulator / Service Desk + Calendar Clash
// Dialogue graph with slots, branching clarification, hospital scenario

import { GameManifest, GameState, createGameState, generateAttemptId, canTransition, computeGameResult, GameAttempt } from './engine';
import { activeProfileId } from '../data/profile';
import { mountRecording } from '../media/recording';
import { put } from '../data/storage';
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
  'conv-bakery': {
    id: 'conv-bakery',
    title: 'At the Bakery',
    goal: 'Order a loaf of bread in Dutch.',
    level: 'A1',
    turns: [{
      speaker: 'Clerk',
      dutch: 'Goedemorgen. Wat wilt u bestellen?',
      meaning: 'Good morning. What would you like to order?',
      intent: 'order-bread',
      requiredSlots: ['bread'],
      acceptedForms: ['een brood graag', 'mag ik een brood', 'ik wil graag een brood'],
      slots: [{ id: 'bread', extract: (answer) => /\been brood\b/.test(answer), clarification: 'Ask for one loaf of bread.' }],
      hint: 'Start with Mag ik…',
      outcome: 'Bread ordered',
    }],
    outcome: 'Bread ordered',
  },
  'conv-work-shift': {
    id: 'conv-work-shift',
    title: 'Call in sick for a shift',
    goal: 'Tell your manager you are sick, explain which shift you will miss and confirm when you will call back.',
    level: 'A2',
    turns: [
      {
        speaker: 'Host',
        dutch: 'Goedemorgen. Waarom bel je?',
        meaning: 'Good morning. Why are you calling?',
        intent: 'report-sick',
        requiredSlots: ['reason'],
        acceptedForms: [],
        slots: [{ id: 'reason', extract: (answer) => /^(ik ben ziek|ik meld me ziek|ik ben ziek geworden)$/.test(answer), clarification: 'Say that you are sick.' }],
        hint: 'Ik ben ziek.',
        outcome: 'Reason understood',
      },
      {
        speaker: 'Host',
        dutch: 'Welke dienst kun je vandaag niet werken?',
        meaning: 'Which shift can you not work today? Tell your manager you cannot work the evening shift.',
        intent: 'miss-shift',
        requiredSlots: ['shift'],
        acceptedForms: [],
        slots: [{ id: 'shift', extract: (answer) => /^(ik kan de avonddienst niet werken|ik kan vanavond niet werken|vanavond kan ik niet werken)$/.test(answer), clarification: 'Name the evening shift and say that you cannot work.' }],
        hint: 'Ik kan vanavond niet werken.',
        outcome: 'Evening shift understood',
      },
      {
        speaker: 'Host',
        dutch: 'Dank je. Bel je morgen om tien uur terug?',
        meaning: 'Thank you. Will you call back tomorrow at ten?',
        intent: 'confirm-call-back',
        requiredSlots: ['confirmation'],
        acceptedForms: [],
        slots: [{ id: 'confirmation', extract: (answer) => /^(ja )?(ik bel morgen om (tien|10) uur terug|morgen om (tien|10) uur bel ik terug)$/.test(answer), clarification: 'Confirm tomorrow at ten using terugbellen.' }],
        hint: 'Ik bel morgen om tien uur terug.',
        outcome: 'Callback confirmed',
      },
    ],
    outcome: 'Evening shift and tomorrow’s callback confirmed',
  },

  'conv-hospital': {
    id: 'conv-hospital',
    title: 'Hospital appointment',
    goal: 'Call the clinic for a fictional patient. You have stomach pain since Monday, cannot come Tuesday, and can come Wednesday.',
    level: 'A2',
    turns: [
      {
        speaker: 'Receptionist',
        dutch: 'Goedemorgen, met de polikliniek. Waarmee kan ik u helpen?',
        meaning: 'Good morning, outpatient clinic. How can I help?',
        intent: 'make-appointment',
        requiredSlots: ['reason'],
        acceptedForms: ['ik bel om een afspraak te maken', 'ik wil graag een afspraak'],
        slots: [{ id: 'reason', extract: (answer) => /\bafspraak\b/.test(answer), clarification: 'Say that you are calling to make an appointment.' }],
        hint: 'Ik bel om een afspraak te maken.',
        outcome: 'Appointment request understood',
      },
      {
        speaker: 'Receptionist',
        dutch: 'Wat zijn uw klachten en sinds wanneer heeft u die?',
        meaning: 'What symptoms do you have and when did they start?',
        intent: 'report-symptom',
        requiredSlots: ['symptom', 'onset'],
        acceptedForms: [],
        slots: [
          { id: 'symptom', extract: (answer) => /\b(buikpijn|maagpijn|pijn in mijn buik|pijn in mijn maag)\b/.test(answer), clarification: 'Say that you have stomach pain.' },
          { id: 'onset', extract: (answer) => /\b(vanaf|sinds) maandag\b/.test(answer), clarification: 'Sinds wanneer? Say that it started Monday.' },
        ],
        hint: 'Ik heb sinds maandag buikpijn.',
        outcome: 'Symptom and onset understood',
      },
      {
        speaker: 'Receptionist',
        dutch: 'Kunt u dinsdag om half drie komen?',
        meaning: 'Can you come on Tuesday at 2:30 p.m.?',
        intent: 'propose-slot',
        requiredSlots: ['decline', 'alternative'],
        acceptedForms: [],
        slots: [
          { id: 'decline', extract: (answer) => /\b(dinsdag.{0,25}niet|niet.{0,20}dinsdag)\b/.test(answer), clarification: 'Politely decline Tuesday.' },
          { id: 'alternative', extract: (answer) => /\b(kan het woensdag|woensdag kan ik|ik kan woensdag|is woensdag mogelijk|kan ik woensdag)\b/.test(answer), clarification: 'Ask whether Wednesday is possible.' },
        ],
        hint: 'Dinsdag kan ik niet. Kan het woensdag?',
        outcome: 'Wednesday requested',
      },
      {
        speaker: 'Receptionist',
        dutch: 'Woensdag om tien uur kan. Kunt u de dag en de tijd bevestigen?',
        meaning: 'Wednesday at ten is available. Can you confirm the day and time?',
        intent: 'confirm-booking',
        requiredSlots: ['day', 'time'],
        acceptedForms: [],
        slots: [
          { id: 'day', extract: (answer) => /\bwoensdag\b/.test(answer) && !/\bniet\b/.test(answer), clarification: 'Repeat the agreed day.' },
          { id: 'time', extract: (answer) => /\b(tien uur|10 00|10 uur)\b/.test(answer), clarification: 'Repeat the agreed time too.' },
        ],
        hint: 'Dus woensdag om tien uur.',
        outcome: 'Day and time confirmed',
      },
    ],
    outcome: 'Wednesday at 10:00 confirmed',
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
  const requested = Object.hasOwn(CONVERSATION_SCENARIOS, scenarioId) ? CONVERSATION_SCENARIOS[scenarioId] : undefined;
  const scenario = requested && !requested.heldBack ? requested : CONVERSATION_SCENARIOS['conv-hospital'];
  state.boardSlots = {
    scenario,
    nodeIndex: 0,
    collected: {},
    turnIndex: 0,
    attemptId: crypto.randomUUID(),
    completed: false,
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
  const progress = roundProgress(`service-desk:${scenario.id}`, slots, ['nodeIndex', 'attemptId', 'completed']);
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
  const voice = document.createElement('div');
  input?.parentElement?.appendChild(voice);
  if (voice.isConnected) mountRecording(voice);
  const listen = document.createElement('button');
  listen.type = 'button';
  listen.textContent = 'Listen to the receptionist';
  listen.onclick = () => speak(turn.dutch, { clipUrl: starterAudioFor(turn.dutch), onError: () => announce('Dutch audio unavailable. Read the receptionist’s line.') });
  input?.parentElement?.insertBefore(listen, input);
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

  if (slots.completed) {
    if (submitBtn) submitBtn.disabled = true;
    if (input) input.readOnly = true;
    const next = container.querySelector('#sd-back-to-games');
    if (next) next.textContent = 'Try a new situation';
    if (resultDiv) resultDiv.style.display = 'block';
    if (resultTitle) resultTitle.textContent = 'Conversation Complete';
    if (resultText) resultText.textContent = scenario.outcome;
  }

  const submitAnswer = (): void => {
    if (!input || !turn || !submitBtn || submitBtn.disabled) return;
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
      setTimeout(async () => {
        if (!container.isConnected) return;
        const nextIndex = nodeIndex + 1;
        if (nextIndex < scenario.turns.length) {
          slots.nodeIndex = nextIndex;
          progress.save();
          renderServiceDeskGame(container, state, onComplete);
        } else {
          try {
            await put('attempts', {
              attemptId: slots.attemptId, profileId: activeProfileId(), gameId: 'service-desk',
              scenarioId: scenario.id, outcome: 'completed', modality: 'writing',
              score: scenario.turns.length, contentVersion: '4.6', occurredAt: Date.now(),
            });
          } catch {
            submitBtn.disabled = false;
            showFeedback('The response was correct but could not be saved. Submit again to retry.', false);
            return;
          }
          if (!container.isConnected) return;
          slots.completed = true;
          progress.save();
          const next = container.querySelector('#sd-back-to-games');
          if (next) next.textContent = 'Try a new situation';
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
    slots.completed = false;
    slots.attemptId = crypto.randomUUID();
    renderServiceDeskGame(container, state, onComplete);
  });
  document.getElementById('sd-back-to-games')?.addEventListener('click', () => {
    onComplete({ gameId: 'service-desk', score: slots.completed ? scenario.turns.length : 0, completed: !!slots.completed });
  });
}
