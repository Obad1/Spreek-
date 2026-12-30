// src/games/football.ts — Game 08 Football Manager data

import { GameManifest, GameState, createGameState } from './engine';

export const FOOTBALL_MANIFEST: GameManifest = {
  id: 'football',
  title: 'Football Manager',
  coverId: 'cover-football',
  description: 'Verbs, direction, and negotiation in a football context.',
  learningOutcomes: ['Direction verbs', 'Pass and shot', 'Team communication'],
  prerequisiteSkills: ['vocab-sports', 'verbs-movement'],
  levelModes: ['A1', 'A2'],
  rulesVersion: '1.0',
  howToPlaySteps: ['Select players', 'Call plays', 'Score goals'],
  tutorialVariantId: 'tutorial-first-play',
  variants: [],
  requiredAssets: [],
  estimatedDuration: 240,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createFootballState(): GameState {
  return createGameState('football', FOOTBALL_MANIFEST);
}
