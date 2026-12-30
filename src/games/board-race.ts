// src/games/board-race.ts — Game 04 Board Race / Market Sprint data

import { GameManifest, GameState, createGameState } from './engine';

export const BOARD_RACE_MANIFEST: GameManifest = {
  id: 'board-race',
  title: 'Board Race',
  coverId: 'cover-board-race',
  description: 'Mixed retrieval and turn-based board game.',
  learningOutcomes: ['Mixed retrieval', 'Turn-taking', 'Vocabulary practice'],
  prerequisiteSkills: ['vocab-basic'],
  levelModes: ['A1', 'A2'],
  rulesVersion: '1.0',
  howToPlaySteps: ['Roll the die', 'Answer the question', 'Advance on correct'],
  tutorialVariantId: 'tutorial-first-roll',
  variants: [],
  requiredAssets: [],
  estimatedDuration: 180,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createBoardRaceState(): GameState {
  return createGameState('board-race', BOARD_RACE_MANIFEST);
}
