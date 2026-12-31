// src/games/house.ts — Game 09 House Explorer / Build My House data
// §5.9: household items/actions, rooms, spatial prepositions, routines and repair requests

import { GameManifest, GameState, createGameState } from './engine';
import { norm } from '../types';

export interface HouseRoom {
  id: string;
  name: string;
  nlName: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface HouseFurniture {
  id: string;
  name: string;
  nlName: string;
  room: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface HouseInstruction {
  id: string;
  dutch: string;
  meaning: string;
  type: 'identify' | 'place' | 'routine' | 'repair';
  target: string;      // furniture id or room id
  relation?: string;   // 'nextTo', 'inRoom', 'under', 'on', 'leftOf', 'rightOf'
  relationTarget?: string;
  accepted: string[];
  hint: string;
}

export const HOUSE_ROOMS: HouseRoom[] = [
  { id: 'kitchen', name: 'Kitchen', nlName: 'keuken', x: 10, y: 10, w: 240, h: 180 },
  { id: 'living', name: 'Living Room', nlName: 'woonkamer', x: 260, y: 10, w: 240, h: 180 },
  { id: 'bedroom', name: 'Bedroom', nlName: 'slaapkamer', x: 10, y: 200, w: 240, h: 180 },
  { id: 'bathroom', name: 'Bathroom', nlName: 'badkamer', x: 260, y: 200, w: 240, h: 180 },
];

export const HOUSE_FURNITURE: HouseFurniture[] = [
  { id: 'sofa', name: 'Sofa', nlName: 'bank', room: 'living', x: 280, y: 40, w: 60, h: 40 },
  { id: 'table', name: 'Table', nlName: 'tafel', room: 'kitchen', x: 30, y: 40, w: 50, h: 40 },
  { id: 'chair', name: 'Chair', nlName: 'stoel', room: 'kitchen', x: 90, y: 40, w: 40, h: 40 },
  { id: 'bed', name: 'Bed', nlName: 'bed', room: 'bedroom', x: 30, y: 230, w: 70, h: 50 },
  { id: 'cupboard', name: 'Cupboard', nlName: 'kast', room: 'bedroom', x: 110, y: 230, w: 50, h: 50 },
  { id: 'fridge', name: 'Fridge', nlName: 'koelkast', room: 'kitchen', x: 150, y: 40, w: 40, h: 60 },
  { id: 'sink', name: 'Sink', nlName: 'gootsteen', room: 'kitchen', x: 200, y: 40, w: 40, h: 30 },
  { id: 'shower', name: 'Shower', nlName: 'douche', room: 'bathroom', x: 280, y: 230, w: 40, h: 40 },
  { id: 'mirror', name: 'Mirror', nlName: 'spiegel', room: 'bathroom', x: 280, y: 280, w: 50, h: 30 },
  { id: 'keys', name: 'Keys', nlName: 'sleutels', room: 'kitchen', x: 38, y: 44, w: 28, h: 15 },
  { id: 'window', name: 'Window', nlName: 'raam', room: 'living', x: 405, y: 20, w: 53, h: 15 },
  { id: 'lamp', name: 'Lamp', nlName: 'lamp', room: 'living', x: 330, y: 40, w: 30, h: 30 },
];

export const HOUSE_INSTRUCTIONS: HouseInstruction[] = [
  {
    id: 'house-01',
    dutch: 'Waar is de tafel?',
    meaning: 'Where is the table?',
    type: 'identify',
    target: 'table',
    accepted: ['keuken', 'in de keuken', 'tafel'],
    hint: 'De tafel staat in de keuken.',
  },
  {
    id: 'house-02',
    dutch: 'Zet de stoel naast de tafel.',
    meaning: 'Put the chair next to the table.',
    type: 'place',
    target: 'chair',
    relation: 'nextTo',
    relationTarget: 'table',
    accepted: ['stoel', 'naast de tafel'],
    hint: 'Naast = next to.',
  },
  {
    id: 'house-03',
    dutch: 'De sleutels liggen op de tafel.',
    meaning: 'The keys are on the table.',
    type: 'identify',
    target: 'keys',
    relation: 'on',
    relationTarget: 'table',
    accepted: ['sleutels', 'op de tafel'],
    hint: 'Op = on.',
  },
  {
    id: 'house-04',
    dutch: 'Het raam sluit niet goed.',
    meaning: 'The window does not close properly.',
    type: 'repair',
    target: 'window',
    accepted: ['raam', 'sluit niet', 'reparatie'],
    hint: 'Meld de defect bij de verhuurder.',
  },
  {
    id: 'house-05',
    dutch: 'De lamp staat in de woonkamer.',
    meaning: 'The lamp is in the living room.',
    type: 'identify',
    target: 'lamp',
    relation: 'inRoom',
    relationTarget: 'living',
    accepted: ['lamp', 'woonkamer', 'in de woonkamer'],
    hint: 'In de woonkamer = in the living room.',
  },
];

export const HOUSE_MANIFEST: GameManifest = {
  id: 'house',
  title: 'House Explorer',
  coverId: 'cover-house',
  description: 'Explore the rooms. Listen to the request, find or place an object in the correct room or position. Confirm the arrangement and describe it.',
  learningOutcomes: ['House vocabulary', 'Prepositions', 'Daily routines', 'Repair requests'],
  prerequisiteSkills: ['vocab-home'],
  levelModes: ['A1', 'A2'],
  rulesVersion: '1.0',
  howToPlaySteps: [
    'Listen to or read the request.',
    'Find the object in the correct room.',
    'Or place furniture in the right position.',
    'Confirm the arrangement.',
    'Describe what you did in Dutch.',
  ],
  tutorialVariantId: 'tutorial-first-room',
  variants: HOUSE_INSTRUCTIONS.map((i) => ({ id: i.id, level: 'A1' })),
  requiredAssets: ['prop-sofa', 'prop-door'],
  estimatedDuration: 240,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createHouseState(): GameState {
  const state = createGameState('house', HOUSE_MANIFEST);
  state.boardSlots = {
    rooms: HOUSE_ROOMS,
    furniture: HOUSE_FURNITURE,
    currentInstructionIndex: 0,
    completed: [],
    score: 0,
  } as any;
  state.phase = 'ready';
  return state;
}

export function getCurrentHouseInstruction(state: GameState): HouseInstruction | null {
  const slots = state.boardSlots as any;
  const idx = slots.currentInstructionIndex;
  if (idx >= HOUSE_INSTRUCTIONS.length) return null;
  return HOUSE_INSTRUCTIONS[idx];
}

export function evaluateHouseAnswer(
  state: GameState,
  answer: string
): { ok: boolean; msg: string; hint?: string } {
  const slots = state.boardSlots as any;
  const instruction = getCurrentHouseInstruction(state);
  if (!instruction) {
    return { ok: false, msg: 'No current instruction.' };
  }

  const n = norm(answer);
  const matched = instruction.accepted.some((a) => norm(a) === n);

  if (matched) {
    slots.completed.push(instruction.id);
    slots.currentInstructionIndex++;
    slots.score++;
    return {
      ok: true,
      msg: `Goed. ${instruction.meaning}.`,
    };
  }

  return {
    ok: false,
    msg: `Nog niet helemaal. ${instruction.hint}`,
    hint: instruction.hint,
  };
}

export function getHouseFurnitureInRoom(roomId: string): HouseFurniture[] {
  return HOUSE_FURNITURE.filter((f) => f.room === roomId);
}
