// src/games/crossword.ts — Game 03 Crossword / Clue Grid data

import { GameManifest, GameState, createGameState } from './engine';

export const CROSSWORD_MANIFEST: GameManifest = {
  id: 'crossword',
  title: 'Crossword',
  coverId: 'cover-crossword',
  description: 'Spelling and meaning practice with crossword grids.',
  learningOutcomes: ['Spelling', 'Word meaning', 'Vocabulary recall'],
  prerequisiteSkills: ['vocab-basic'],
  levelModes: ['A1', 'A2'],
  rulesVersion: '1.0',
  howToPlaySteps: ['Read the clue', 'Type the answer', 'Complete the grid'],
  tutorialVariantId: 'tutorial-first-word',
  variants: [],
  requiredAssets: [],
  estimatedDuration: 180,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createCrosswordState(): GameState {
  return createGameState('crossword', CROSSWORD_MANIFEST);
}
