// src/games/cooking.ts — Game 07 Cooking Challenge / Kitchen Rush data

import { GameManifest, GameState, createGameState } from './engine';

export const COOKING_MANIFEST: GameManifest = {
  id: 'cooking',
  title: 'Cooking Challenge',
  coverId: 'cover-cooking',
  description: 'Kitchen simulation with commands, verbs, and sequence practice.',
  learningOutcomes: ['Kitchen verbs', 'Cooking commands', 'Sequence practice'],
  prerequisiteSkills: ['vocab-food', 'verbs-basic'],
  levelModes: ['A1', 'A2'],
  rulesVersion: '1.0',
  howToPlaySteps: ['Read the recipe', 'Select ingredients', 'Follow the steps'],
  tutorialVariantId: 'tutorial-first-recipe',
  variants: [],
  requiredAssets: [],
  estimatedDuration: 240,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createCookingState(): GameState {
  return createGameState('cooking', COOKING_MANIFEST);
}
