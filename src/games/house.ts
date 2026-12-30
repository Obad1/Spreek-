// src/games/house.ts — Game 09 House Explorer / Build My House data

import { GameManifest, GameState, createGameState } from './engine';

export const HOUSE_MANIFEST: GameManifest = {
  id: 'house',
  title: 'House Explorer',
  coverId: 'cover-house',
  description: 'Home, prepositions, and daily activity practice.',
  learningOutcomes: ['House vocabulary', 'Prepositions', 'Daily routines'],
  prerequisiteSkills: ['vocab-home'],
  levelModes: ['A1', 'A2'],
  rulesVersion: '1.0',
  howToPlaySteps: ['Explore rooms', 'Place furniture', 'Follow routines'],
  tutorialVariantId: 'tutorial-first-room',
  variants: [],
  requiredAssets: [],
  estimatedDuration: 240,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createHouseState(): GameState {
  return createGameState('house', HOUSE_MANIFEST);
}
