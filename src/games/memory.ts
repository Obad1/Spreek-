// src/games/memory.ts — Game 12 Memory Match data
// §5.12: word meaning, pronunciation, form and retention; then recall without visible choices

import { GameManifest, GameState, SeededRNG, createGameState } from './engine';

export interface MemoryPair {
  id: string;
  word: string;       // Dutch word
  meaning: string;    // English meaning
  imageId?: string;   // picture asset id
  audioId?: string;   // pronunciation clip
}

export interface MemoryGameState {
  pairs: MemoryPair[];
  board: MemoryCard[];
  flipped: string[];
  matched: string[];
  attempts: number;
  score: number;
}

export interface MemoryCard {
  id: string;
  pairId: string;
  type: 'word' | 'meaning' | 'image';
  content: string;
}

export const MEMORY_PAIRS: MemoryPair[] = [
  { id: 'm1', word: 'water', meaning: 'water', imageId: 'vocab-water-glass', audioId: 'audio-water' },
  { id: 'm2', word: 'melk', meaning: 'milk', imageId: 'vocab-milk-glass', audioId: 'audio-milk' },
  { id: 'm3', word: 'brood', meaning: 'bread', imageId: 'vocab-bread-loaf', audioId: 'audio-bread' },
  { id: 'm4', word: 'vis', meaning: 'fish', imageId: 'vocab-fish', audioId: 'audio-fish' },
  { id: 'm5', word: 'appel', meaning: 'apple', imageId: 'vocab-apple', audioId: 'audio-appel' },
  { id: 'm6', word: 'kaas', meaning: 'cheese', imageId: 'vocab-cheese', audioId: 'audio-kaas' },
];

export function buildMemoryBoard(pairs: MemoryPair[], seed = Date.now()): MemoryCard[] {
  const cards: MemoryCard[] = [];
  for (const pair of pairs) {
    cards.push({ id: `${pair.id}-word`, pairId: pair.id, type: 'word', content: pair.word });
    cards.push({ id: `${pair.id}-meaning`, pairId: pair.id, type: 'meaning', content: pair.meaning });
  }
  const random = new SeededRNG(seed || 1);
  for (let index = cards.length - 1; index > 0; index--) {
    const other = Math.min(index, random.nextInt(index + 1));
    [cards[index], cards[other]] = [cards[other], cards[index]];
  }
  return cards;
}

export const MEMORY_MANIFEST: GameManifest = {
  id: 'memory',
  title: 'Memory Match',
  coverId: 'cover-memory',
  description: 'Turn over two cards. Match Dutch word with meaning or picture. Matched pairs stay visible. Then recall without cards.',
  learningOutcomes: ['Word recognition', 'Form-meaning mapping', 'Memory retention', 'Pronunciation'],
  prerequisiteSkills: ['vocab-basic'],
  levelModes: ['Pre-A1', 'A1'],
  rulesVersion: '1.0',
  howToPlaySteps: [
    'Turn over two cards.',
    'Match the Dutch word with its meaning or picture.',
    'Matched pairs remain visible.',
    'Clear all pairs to finish.',
    'Then recall the words without cards.',
  ],
  tutorialVariantId: 'tutorial-first-pair',
  variants: MEMORY_PAIRS.map((p) => ({ id: p.id, level: 'Pre-A1' })),
  requiredAssets: [],
  estimatedDuration: 180,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createMemoryState(): GameState {
  const seed = crypto.getRandomValues(new Uint32Array(1))[0];
  const state = createGameState('memory', MEMORY_MANIFEST, seed);
  const board = buildMemoryBoard(MEMORY_PAIRS, seed);
  state.boardSlots = {
    pairs: MEMORY_PAIRS,
    board,
    flipped: [],
    matched: [],
    attempts: 0,
    score: 0,
  } as any;
  state.phase = 'ready';
  return state;
}

export function getMemoryPair(pairId: string): MemoryPair | undefined {
  return MEMORY_PAIRS.find((p) => p.id === pairId);
}
