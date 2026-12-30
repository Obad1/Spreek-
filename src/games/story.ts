// src/games/story.ts — Game 11 Story Builder data
// §5.11: construct, order and repair meaningful Dutch; sentence chips, story sequence, message repair

import { GameManifest, GameState, createGameState } from './engine';
import { norm } from '../types';

export interface StoryWordChip {
  id: string;
  text: string;
  position: number;
}

export interface StoryEvent {
  id: string;
  text: string;
  nlText: string;
  order: number;
}

export interface StorySentence {
  id: string;
  dutch: string;
  meaning: string;
  words: StoryWordChip[];
  accepted: string[];
  hint: string;
}

export const STORY_SENTENCES: StorySentence[] = [
  {
    id: 'story-01',
    dutch: 'Ik woon in Lagos.',
    meaning: 'I live in Lagos.',
    words: [
      { id: 'w1', text: 'Ik', position: 0 },
      { id: 'w2', text: 'woon', position: 1 },
      { id: 'w3', text: 'in', position: 2 },
      { id: 'w4', text: 'Lagos', position: 3 },
      { id: 'w5', text: 'morgen', position: 4 },
      { id: 'w6', text: 'de', position: 5 },
    ],
    accepted: ['ik woon in lagos'],
    hint: 'Ik woon in … gives your city.',
  },
  {
    id: 'story-02',
    dutch: 'Morgen ga ik naar school.',
    meaning: 'Tomorrow I go to school.',
    words: [
      { id: 'w1', text: 'Morgen', position: 0 },
      { id: 'w2', text: 'ga', position: 1 },
      { id: 'w3', text: 'ik', position: 2 },
      { id: 'w4', text: 'naar', position: 3 },
      { id: 'w5', text: 'school', position: 4 },
      { id: 'w6', text: 'fiets', position: 5 },
    ],
    accepted: ['morgen ga ik naar school'],
    hint: 'Time-first: Morgen ga ik …',
  },
  {
    id: 'story-03',
    dutch: 'Ik ga naar huis, want ik ben moe.',
    meaning: 'I go home, because I am tired.',
    words: [
      { id: 'w1', text: 'Ik', position: 0 },
      { id: 'w2', text: 'ga', position: 1 },
      { id: 'w3', text: 'naar', position: 2 },
      { id: 'w4', text: 'huis', position: 3 },
      { id: 'w5', text: 'want', position: 4 },
      { id: 'w6', text: 'ik', position: 5 },
      { id: 'w7', text: 'ben', position: 6 },
      { id: 'w8', text: 'moe', position: 7 },
      { id: 'w9', text: 'vroeg', position: 8 },
    ],
    accepted: ['ik ga naar huis want ik ben moe'],
    hint: 'Want = because, keeps main-clause order.',
  },
];

export const STORY_EVENTS: StoryEvent[] = [
  { id: 'e1', text: 'Wake up', nlText: 'Ontwaken', order: 1 },
  { id: 'e2', text: 'Eat breakfast', nlText: 'Ontbijten', order: 2 },
  { id: 'e3', text: 'Cycle to work', nlText: 'Naar het werk fietsen', order: 3 },
  { id: 'e4', text: 'Work', nlText: 'Werken', order: 4 },
  { id: 'e5', text: 'Come home', nlText: 'Thuis komen', order: 5 },
];

export const STORY_MANIFEST: GameManifest = {
  id: 'story',
  title: 'Story Builder',
  coverId: 'cover-story',
  description: 'Build Dutch sentences with word chips, order story events, and repair messages.',
  learningOutcomes: ['Sentence construction', 'Word order (V2)', 'Narrative building', 'Message repair'],
  prerequisiteSkills: ['sentence-basic'],
  levelModes: ['A1', 'A2'],
  rulesVersion: '1.0',
  howToPlaySteps: [
    'Drag word chips into the correct order.',
    'Press Confirm to check the sentence.',
    'Or put story events in sequence.',
    'Repair the message and explain what changed.',
  ],
  tutorialVariantId: 'tutorial-first-sentence',
  variants: STORY_SENTENCES.map((s) => ({ id: s.id, level: 'A1' })),
  requiredAssets: [],
  estimatedDuration: 240,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createStoryState(): GameState {
  const state = createGameState('story', STORY_MANIFEST);
  state.boardSlots = {
    sentences: STORY_SENTENCES,
    currentSentenceIndex: 0,
    selectedWords: [],
    completed: [],
    score: 0,
  } as any;
  state.phase = 'ready';
  return state;
}

export function getCurrentStorySentence(state: GameState): StorySentence | null {
  const slots = state.boardSlots as any;
  const idx = slots.currentSentenceIndex;
  if (idx >= STORY_SENTENCES.length) return null;
  return STORY_SENTENCES[idx];
}

export function evaluateStoryAnswer(
  state: GameState,
  answer: string
): { ok: boolean; msg: string; hint?: string } {
  const slots = state.boardSlots as any;
  const sentence = getCurrentStorySentence(state);
  if (!sentence) {
    return { ok: false, msg: 'No current sentence.' };
  }

  const n = norm(answer);
  const matched = sentence.accepted.some((a) => norm(a) === n || n.includes(norm(a)));

  if (matched) {
    slots.completed.push(sentence.id);
    slots.currentSentenceIndex++;
    slots.score++;
    return {
      ok: true,
      msg: `Goed. ${sentence.meaning}.`,
    };
  }

  return {
    ok: false,
    msg: `Nog niet helemaal. ${sentence.hint}`,
    hint: sentence.hint,
  };
}

export function shuffleStoryWords(words: StoryWordChip[]): StoryWordChip[] {
  return [...words].sort(() => Math.random() - 0.5);
}
