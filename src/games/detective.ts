// src/games/detective.ts — Game 10 Detective Adventure / Dutch Detective data
// §5.10: collect clues using listening/reading, compare evidence, deduce and explain

import { GameManifest, GameState, createGameState } from './engine';
import { norm } from '../types';

export interface DetectiveClue {
  id: string;
  medium: 'text' | 'audio';
  prompt: string;
  source: string;      // witness, receipt, timetable, note
  requiredFactIds: string[];
  redHerrings: string[];
  audioId?: string;
}

export interface DetectiveCase {
  caseId: string;
  title: string;
  description: string;
  facts: Record<string, string>;
  clues: DetectiveClue[];
  locations: string[];
  hypotheses: string[];
  correctHypothesis: string;
  requiredEvidenceIds: string[];
  solution: string;
  rubric: string;
}

export const DETECTIVE_CASES: DetectiveCase[] = [
  {
    caseId: 'case-ticket',
    title: 'The Missing Ticket',
    description: 'A passenger lost their train ticket. Find out what happened.',
    facts: {
      train: 'naar Utrecht',
      platform: 'spoor vijf',
      time: 'tien uur twintig',
    },
    clues: [
      {
        id: 'clue-1',
        medium: 'audio',
        prompt: 'De trein naar Utrecht vertrekt niet van spoor drie, maar van spoor vijf.',
        source: 'station announcement',
        requiredFactIds: ['platform'],
        redHerrings: ['spoor drie'],
        audioId: 'detective-ticket-1',
      },
      {
        id: 'clue-2',
        medium: 'text',
        prompt: 'De reiziger zei dat hij het ticket op de bank had gelaten.',
        source: 'witness statement',
        requiredFactIds: ['ticket'],
        redHerrings: [],
      },
    ],
    locations: ['station', 'cafe', 'bank'],
    hypotheses: ['ticket at station', 'ticket at cafe', 'ticket on the bench'],
    correctHypothesis: 'ticket on the bench',
    requiredEvidenceIds: ['clue-1', 'clue-2'],
    solution: 'The ticket is on the bench. The train leaves from platform five.',
    rubric: 'Identifies the bench and supports the platform change with the announcement.',
  },
  {
    caseId: 'case-bag',
    title: 'The Lost Bag',
    description: 'A traveler left their bag somewhere in town.',
    facts: {
      location: 'cafe',
      time: 'twaalf uur',
      item: 'leren tas',
    },
    clues: [
      {
        id: 'clue-3',
        medium: 'text',
        prompt: 'De serveerster zag de tas bij de koffiebar om twaalf uur.',
        source: 'waitress statement',
        requiredFactIds: ['location'],
        redHerrings: ['station'],
      },
    ],
    locations: ['cafe', 'station', 'market'],
    hypotheses: ['bag at cafe', 'bag at station', 'bag at market'],
    correctHypothesis: 'bag at cafe',
    requiredEvidenceIds: ['clue-3'],
    solution: 'The bag is at the cafe. The waitress saw it at 12:00.',
    rubric: 'Correctly identifies cafe as the bag location.',
  },
];

export const DETECTIVE_MANIFEST: GameManifest = {
  id: 'detective',
  title: 'Detective Adventure',
  coverId: 'cover-detective',
  description: 'Read or listen to the clues. Visit locations. Pin the relevant evidence. Choose what happened and explain why.',
  learningOutcomes: ['Reading comprehension', 'Listening inference', 'Evidence evaluation', 'Logical deduction'],
  prerequisiteSkills: ['vocab-basic', 'reading-a1'],
  levelModes: ['A2', 'B1'],
  rulesVersion: '1.0',
  howToPlaySteps: [
    'Read or listen to the case introduction.',
    'Visit locations to collect clues.',
    'Pin relevant evidence on the board.',
    'Choose the hypothesis supported by evidence.',
    'Explain your conclusion.',
  ],
  tutorialVariantId: 'tutorial-first-case',
  variants: DETECTIVE_CASES.map((c) => ({ id: c.caseId, level: 'A2' })),
  requiredAssets: ['char-detective', 'prop-notebook'],
  estimatedDuration: 300,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createDetectiveState(caseId: string = 'case-ticket'): GameState {
  const caseData = DETECTIVE_CASES.find((c) => c.caseId === caseId) || DETECTIVE_CASES[0];
  const state = createGameState('detective', DETECTIVE_MANIFEST);
  state.boardSlots = {
    case: caseData,
    visitedClues: [],
    pinnedEvidence: [],
    selectedHypothesis: null,
    score: 0,
  } as any;
  state.phase = 'ready';
  return state;
}

export function getCurrentCase(state: GameState): DetectiveCase | null {
  const slots = state.boardSlots as any;
  return slots.case;
}

export function evaluateDetectiveAnswer(
  state: GameState,
  hypothesis: string,
  evidenceIds: string[]
): { ok: boolean; msg: string; hint?: string } {
  const slots = state.boardSlots as any;
  const caseData = slots.case;

  const allEvidenceCollected = caseData.requiredEvidenceIds.every((id: string) => evidenceIds.includes(id));
  const correctHypothesis = norm(hypothesis) === norm(caseData.correctHypothesis);

  if (!allEvidenceCollected) {
    return {
      ok: false,
      msg: 'You need more evidence before making a conclusion.',
      hint: 'Visit more locations and collect all clues.',
    };
  }

  if (correctHypothesis) {
    slots.score++;
    return {
      ok: true,
      msg: `Correct. ${caseData.solution}`,
    };
  }

  return {
    ok: false,
    msg: 'That conclusion is not supported by the evidence.',
    hint: 'Review the pinned evidence and try again.',
  };
}
