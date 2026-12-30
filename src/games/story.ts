// src/games/story.ts — Game 11 Story Builder data

import { GameManifest, GameState, createGameState } from './engine';

export const STORY_MANIFEST: GameManifest = {
  id: 'story',
  title: 'Story Builder',
  coverId: 'cover-story',
  description: 'Construction, narrative, and writing practice.',
  learningOutcomes: ['Sentence construction', 'Narrative building', 'Writing practice'],
  prerequisiteSkills: ['sentence-basic'],
  levelModes: ['A1', 'A2'],
  rulesVersion: '1.0',
  howToPlaySteps: ['Arrange sentence chips', 'Build the story', 'Read the result'],
  tutorialVariantId: 'tutorial-first-sentence',
  variants: [],
  requiredAssets: [],
  estimatedDuration: 240,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createStoryState(): GameState {
  return createGameState('story', STORY_MANIFEST);
}
