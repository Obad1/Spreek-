// src/games/city-explorer.ts — §5.13 Game 13 City Explorer / Map Quest
// Graph-based town navigation with landmarks and routes

import { GameManifest, GameState, createGameState, generateAttemptId, canTransition, computeGameResult, GameAttempt } from './engine';
import { matchAnswer, esc, norm } from '../types';
import { speak } from '../media/audio';
import { announce } from '../accessibility/a11y';

export const CITY_EXPLORER_MANIFEST: GameManifest = {
  id: 'city-explorer',
  title: 'City Explorer',
  coverId: 'cover-city-explorer',
  description: 'Navigate the illustrated town map. Follow directions, reach landmarks, and complete missions.',
  learningOutcomes: [
    'Follow directional instructions in Dutch',
    'Identify landmarks and buildings',
    'Give and understand directions',
  ],
  prerequisiteSkills: ['vocab-directions', 'vocab-places'],
  levelModes: ['A1', 'A2'],
  rulesVersion: '1.0',
  howToPlaySteps: [
    'Read or listen to the mission directions.',
    'Move along roads by selecting directions.',
    'Reach the destination and identify landmarks.',
    'Complete the mission and confirm the route.',
  ],
  tutorialVariantId: 'tutorial-first-move',
  variants: [],
  requiredAssets: [],
  estimatedDuration: 240,
  resultsKind: 'win-loss',
  accessibilityMode: true,
};

export interface MapNode { id: string; x: number; y: number; landmark?: string; label: string }
export interface MapEdge { from: string; to: string; meters: number; direction: string; conditions?: string[] }
export interface MapMission { scenarioId: string; waypoints: string[]; requiredTasks: string[]; allowedPaths: string[][]; goal: string }

export const CITY_NODES: MapNode[] = [
  { id: 'station', x: 930, y: 130, landmark: 'station', label: 'Station' },
  { id: 'bakery', x: 260, y: 180, landmark: 'bakery', label: 'Bakery' },
  { id: 'market', x: 560, y: 180, landmark: 'supermarket', label: 'Supermarket' },
  { id: 'cafe', x: 360, y: 370, landmark: 'cafe', label: 'Café / Kitchen' },
  { id: 'school', x: 740, y: 365, landmark: 'school', label: 'School / Library' },
  { id: 'house', x: 160, y: 565, landmark: 'house', label: 'House' },
  { id: 'hospital', x: 970, y: 560, landmark: 'hospital', label: 'Hospital' },
  { id: 'stadium', x: 540, y: 650, landmark: 'stadium', label: 'Stadium' },
  { id: 'civic', x: 820, y: 655, landmark: 'civic', label: 'Civic Centre' },
];

export const CITY_EDGES: MapEdge[] = [
  { from: 'house', to: 'bakery', meters: 200, direction: 'rechtdoor' },
  { from: 'bakery', to: 'market', meters: 300, direction: 'rechtdoor' },
  { from: 'market', to: 'station', meters: 150, direction: 'rechtsaf' },
  { from: 'station', to: 'civic', meters: 350, direction: 'rechtdoor' },
  { from: 'market', to: 'cafe', meters: 250, direction: 'linksaf' },
  { from: 'cafe', to: 'school', meters: 400, direction: 'rechtdoor' },
  { from: 'school', to: 'civic', meters: 350, direction: 'rechtsaf' },
  { from: 'civic', to: 'hospital', meters: 200, direction: 'rechtdoor' },
  { from: 'hospital', to: 'stadium', meters: 300, direction: 'linksaf' },
  { from: 'stadium', to: 'house', meters: 450, direction: 'linksaf' },
];

export const CITY_MISSIONS: MapMission[] = [
  {
    scenarioId: 'mission-1',
    waypoints: ['house', 'bakery', 'market'],
    requiredTasks: ['reach-bakery', 'reach-market'],
    allowedPaths: [['house', 'bakery', 'market']],
    goal: 'Buy bread rolls at the bakery and apples at the supermarket.',
  },
  {
    scenarioId: 'mission-2',
    waypoints: ['station', 'civic', 'hospital'],
    requiredTasks: ['reach-station', 'reach-civic', 'reach-hospital'],
    allowedPaths: [['station', 'civic', 'hospital']],
    goal: 'Take the train, then go to the civic centre and hospital.',
  },
];

export function createCityExplorerState(missionIndex: number = 0): GameState {
  const state = createGameState('city-explorer', CITY_EXPLORER_MANIFEST);
  state.phase = 'ready';
  state.boardSlots = {
    currentNode: 'house',
    visitedNodes: ['house'],
    mission: CITY_MISSIONS[missionIndex],
    route: [],
    landmarksHit: [],
  };
  return state;
}

export function nextWaypoint(mission: MapMission, route: string[]): string | undefined {
  let stop = 0;
  for (const node of route) {
    if (node === mission.waypoints[stop]) stop++;
  }
  return mission.waypoints[stop];
}

export function moveToNode(state: GameState, nodeId: string): { valid: boolean; msg: string; reachedGoal: boolean } {
  const slots = state.boardSlots as any;
  const current = slots.currentNode;
  const edge = CITY_EDGES.find((e) => e.from === current && e.to === nodeId);

  if (!edge) {
    return { valid: false, msg: 'You cannot go directly there. Follow the roads.', reachedGoal: false };
  }

  const newSlots = { ...slots };
  newSlots.currentNode = nodeId;
  if (!newSlots.visitedNodes.includes(nodeId)) {
    newSlots.visitedNodes.push(nodeId);
  }
  newSlots.route = [...(newSlots.route || []), nodeId];

  // Check landmarks
  const node = CITY_NODES.find((n) => n.id === nodeId);
  const label = node ? node.label : nodeId;
  if (node?.landmark && !newSlots.landmarksHit.includes(node.landmark)) {
    newSlots.landmarksHit.push(node.landmark);
  }

  const mission = slots.mission as MapMission;
  const reachedGoal = nextWaypoint(mission, ['house', ...newSlots.route]) === undefined;

  return {
    valid: true,
    msg: `Moved to ${label}.`,
    reachedGoal,
  };
}
