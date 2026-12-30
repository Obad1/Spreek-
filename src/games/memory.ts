// src/games/memory.ts — Game 12 Memory Match data

import { GameManifest, GameState, createGameState } from './engine';

export const MEMORY_MANIFEST: GameManifest = {
  id: 'memory',
  title: 'Memory Match',
  coverId: 'cover-memory',
  description: 'Retention and form/meaning practice.',
  learningOutcomes: ['Word recognition', 'Form-meaning mapping', 'Memory retention'],
  prerequisiteSkills: ['vocab-basic'],
  levelModes: ['Pre-A1', 'A1'],
  rulesVersion: '1.0',
  howToPlaySteps: ['Flip cards', 'Find matching pairs', 'Clear the board'],
  tutorialVariantId: 'tutorial-first-pair',
  variants: [],
  requiredAssets: [],
  estimatedDuration: 180,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createMemoryState(): GameState {
  return createGameState('memory', MEMORY_MANIFEST);
}
