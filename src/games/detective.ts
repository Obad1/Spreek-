// src/games/detective.ts — Game 10 Detective Adventure / Dutch Detective data

import { GameManifest, GameState, createGameState } from './engine';

export const DETECTIVE_MANIFEST: GameManifest = {
  id: 'detective',
  title: 'Detective Adventure',
  coverId: 'cover-detective',
  description: 'Reading, listening, and inference practice.',
  learningOutcomes: ['Reading comprehension', 'Listening inference', 'Evidence evaluation'],
  prerequisiteSkills: ['vocab-basic', 'reading-a1'],
  levelModes: ['A2', 'B1'],
  rulesVersion: '1.0',
  howToPlaySteps: ['Examine evidence', 'Interview witnesses', 'Solve the case'],
  tutorialVariantId: 'tutorial-first-case',
  variants: [],
  requiredAssets: [],
  estimatedDuration: 300,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createDetectiveState(): GameState {
  return createGameState('detective', DETECTIVE_MANIFEST);
}
