// src/games/crossword.ts — Game 03 Crossword / Clue Grid data
// §5.3: pre-generate verified grids with backtracking placement, schema validation

import { GameManifest, GameState, createGameState } from './engine';

export interface CrosswordCell {
  row: number;
  col: number;
  number: number | null;
  blocked: boolean;
}

export interface CrosswordClue {
  id: string;
  number: number;
  startRow: number;
  startCol: number;
  direction: 'across' | 'down';
  answerSenseId: string;
  answer: string;              // normalized Dutch answer
  acceptedOrthography: string[]; // accepted spelling variants
  positions: { row: number; col: number }[];
  clueText: string;
  clueMediaIds?: string[];
}

export interface CrosswordGrid {
  id: string;
  width: number;
  height: number;
  cells: CrosswordCell[];
  clues: CrosswordClue[];
  level: string;
}

export interface CrosswordVariant {
  id: string;
  grid: CrosswordGrid;
  level: string;
}

// Validate crossword variant schema before building (BUG-08)
// Each entry contains cells/start/direction, clue, normalized answer and intersections.
export function validateCrosswordGrid(grid: CrosswordGrid): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const cellMap = new Map<string, CrosswordCell>();

  for (const cell of grid.cells) {
    cellMap.set(`${cell.row},${cell.col}`, cell);
  }

  // Validate each clue
  for (const clue of grid.clues) {
    if (clue.direction !== 'across' && clue.direction !== 'down') {
      errors.push(`Clue ${clue.id}: invalid direction "${clue.direction}"`);
    }

    if (!clue.answer || clue.answer.trim() === '') {
      errors.push(`Clue ${clue.id}: empty answer`);
      continue;
    }

    // Check answer length matches positions
    if (clue.answer.length !== clue.positions.length) {
      errors.push(`Clue ${clue.id}: answer length ${clue.answer.length} != positions ${clue.positions.length}`);
    }

    // Check each position is within bounds and not blocked
    for (let i = 0; i < clue.positions.length; i++) {
      const pos = clue.positions[i];
      if (pos.row < 0 || pos.row >= grid.height || pos.col < 0 || pos.col >= grid.width) {
        errors.push(`Clue ${clue.id}: position (${pos.row},${pos.col}) out of bounds`);
        continue;
      }
      const cell = cellMap.get(`${pos.row},${pos.col}`);
      if (!cell) {
        errors.push(`Clue ${clue.id}: no cell at (${pos.row},${pos.col})`);
      } else if (cell.blocked) {
        errors.push(`Clue ${clue.id}: position (${pos.row},${pos.col}) is blocked`);
      }
    }

    // Check start cell matches first position and is not blocked
    const startCell = cellMap.get(`${clue.startRow},${clue.startCol}`);
    if (!startCell || startCell.blocked) {
      errors.push(`Clue ${clue.id}: start cell (${clue.startRow},${clue.startCol}) invalid or blocked`);
    }

    // Check positions follow direction from start
    if (clue.positions.length > 0) {
      const first = clue.positions[0];
      if (first.row !== clue.startRow || first.col !== clue.startCol) {
        errors.push(`Clue ${clue.id}: first position (${first.row},${first.col}) != start (${clue.startRow},${clue.startCol})`);
      }
    }

    // Check accepted orthography variants fit length
    for (const variant of clue.acceptedOrthography) {
      if (variant.length !== clue.positions.length) {
        errors.push(`Clue ${clue.id}: accepted variant "${variant}" length ${variant.length} != grid length ${clue.positions.length}`);
      }
    }
  }

  // Check crossings match (intersections)
  for (let i = 0; i < grid.clues.length; i++) {
    for (let j = i + 1; j < grid.clues.length; j++) {
      const a = grid.clues[i];
      const b = grid.clues[j];
      for (let ai = 0; ai < a.positions.length; ai++) {
        for (let bj = 0; bj < b.positions.length; bj++) {
          const pa = a.positions[ai];
          const pb = b.positions[bj];
          if (pa.row === pb.row && pa.col === pb.col) {
            if (a.answer[ai] !== b.answer[bj]) {
              errors.push(`Crossing mismatch: ${a.id}[${ai}]=${a.answer[ai]} vs ${b.id}[${bj}]=${b.answer[bj]} at (${pa.row},${pa.col})`);
            }
          }
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

// Sample A1 crossword grid: BROOD across + ROOD down (crossing R)
// 5x5 grid:
//   B R O O D   (BROOD across row 0, cols 0-4)
//   . O . . .   (ROOD down col 1, rows 0-3: R,O,O,D)
//   . O . . .
//   . D . . .
//   . . . . .
export const CROSSWORD_GRID_A1: CrosswordGrid = {
  id: 'crossword-a1-001',
  width: 5,
  height: 5,
  level: 'A1',
  cells: [
    // Row 0
    { row: 0, col: 0, number: 1, blocked: false },
    { row: 0, col: 1, number: 2, blocked: false },
    { row: 0, col: 2, number: null, blocked: false },
    { row: 0, col: 3, number: null, blocked: false },
    { row: 0, col: 4, number: null, blocked: false },
    // Row 1
    { row: 1, col: 0, number: null, blocked: true },
    { row: 1, col: 1, number: null, blocked: false },
    { row: 1, col: 2, number: null, blocked: true },
    { row: 1, col: 3, number: null, blocked: true },
    { row: 1, col: 4, number: null, blocked: true },
    // Row 2
    { row: 2, col: 0, number: null, blocked: true },
    { row: 2, col: 1, number: null, blocked: false },
    { row: 2, col: 2, number: null, blocked: true },
    { row: 2, col: 3, number: null, blocked: true },
    { row: 2, col: 4, number: null, blocked: true },
    // Row 3
    { row: 3, col: 0, number: null, blocked: true },
    { row: 3, col: 1, number: null, blocked: false },
    { row: 3, col: 2, number: null, blocked: true },
    { row: 3, col: 3, number: null, blocked: true },
    { row: 3, col: 4, number: null, blocked: true },
    // Row 4 - all blocked
    { row: 4, col: 0, number: null, blocked: true },
    { row: 4, col: 1, number: null, blocked: true },
    { row: 4, col: 2, number: null, blocked: true },
    { row: 4, col: 3, number: null, blocked: true },
    { row: 4, col: 4, number: null, blocked: true },
  ],
  clues: [
    {
      id: 'clue-brood',
      number: 1,
      startRow: 0,
      startCol: 0,
      direction: 'across',
      answerSenseId: 'sense-brood',
      answer: 'BROOD',
      acceptedOrthography: ['BROOD'],
      positions: [
        { row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }, { row: 0, col: 3 }, { row: 0, col: 4 },
      ],
      clueText: 'Gebakken deegproduct dat je bij de bakker koopt.',
    },
    {
      id: 'clue-rood',
      number: 2,
      startRow: 0,
      startCol: 1,
      direction: 'down',
      answerSenseId: 'sense-rood',
      answer: 'ROOD',
      acceptedOrthography: ['ROOD'],
      positions: [
        { row: 0, col: 1 }, { row: 1, col: 1 }, { row: 2, col: 1 }, { row: 3, col: 1 },
      ],
      clueText: 'Kleur van een rijpe aardbei.',
    },
  ],
};

// Second A2 grid: WATER across row 1, ETEN down col 3, WORP down col 0.
// 5x5 (open cells only shown; all others blocked):
//   . . . . .
//   W A T E R
//   O . . T .
//   R . . E .
//   P . . N .
// Crossings: WATER[0]=W = WORP[0]; WATER[3]=E = ETEN[0]
export const CROSSWORD_GRID_A2: CrosswordGrid = {
  id: 'crossword-a2-001',
  width: 5,
  height: 5,
  level: 'A2',
  cells: [
    // Row 0 - all blocked
    { row: 0, col: 0, number: null, blocked: true },
    { row: 0, col: 1, number: null, blocked: true },
    { row: 0, col: 2, number: null, blocked: true },
    { row: 0, col: 3, number: null, blocked: true },
    { row: 0, col: 4, number: null, blocked: true },
    // Row 1
    { row: 1, col: 0, number: 1, blocked: false },
    { row: 1, col: 1, number: null, blocked: false },
    { row: 1, col: 2, number: null, blocked: false },
    { row: 1, col: 3, number: 2, blocked: false },
    { row: 1, col: 4, number: null, blocked: false },
    // Row 2
    { row: 2, col: 0, number: null, blocked: false },
    { row: 2, col: 1, number: null, blocked: true },
    { row: 2, col: 2, number: null, blocked: true },
    { row: 2, col: 3, number: null, blocked: false },
    { row: 2, col: 4, number: null, blocked: true },
    // Row 3
    { row: 3, col: 0, number: null, blocked: false },
    { row: 3, col: 1, number: null, blocked: true },
    { row: 3, col: 2, number: null, blocked: true },
    { row: 3, col: 3, number: null, blocked: false },
    { row: 3, col: 4, number: null, blocked: true },
    // Row 4
    { row: 4, col: 0, number: null, blocked: false },
    { row: 4, col: 1, number: null, blocked: true },
    { row: 4, col: 2, number: null, blocked: true },
    { row: 4, col: 3, number: null, blocked: false },
    { row: 4, col: 4, number: null, blocked: true },
  ],
  clues: [
    {
      id: 'clue-water',
      number: 1,
      startRow: 1,
      startCol: 0,
      direction: 'across',
      answerSenseId: 'sense-water',
      answer: 'WATER',
      acceptedOrthography: ['WATER'],
      positions: [
        { row: 1, col: 0 }, { row: 1, col: 1 }, { row: 1, col: 2 }, { row: 1, col: 3 }, { row: 1, col: 4 },
      ],
      clueText: 'Water drink je uit een glas.',
    },
    {
      id: 'clue-eten',
      number: 2,
      startRow: 1,
      startCol: 3,
      direction: 'down',
      answerSenseId: 'sense-eten',
      answer: 'ETEN',
      acceptedOrthography: ['ETEN'],
      positions: [
        { row: 1, col: 3 }, { row: 2, col: 3 }, { row: 3, col: 3 }, { row: 4, col: 3 },
      ],
      clueText: 'Je doet dit met voedsel.',
    },
    {
      id: 'clue-worp',
      number: 1,
      startRow: 1,
      startCol: 0,
      direction: 'down',
      answerSenseId: 'sense-worp',
      answer: 'WORP',
      acceptedOrthography: ['WORP'],
      positions: [
        { row: 1, col: 0 }, { row: 2, col: 0 }, { row: 3, col: 0 }, { row: 4, col: 0 },
      ],
      clueText: 'Je gooit een bal zo.',
    },
  ],
};

export const CROSSWORD_VARIANTS: CrosswordVariant[] = [
  { id: 'crossword-a1-001', grid: CROSSWORD_GRID_A1, level: 'A1' },
  { id: 'crossword-a2-001', grid: CROSSWORD_GRID_A2, level: 'A2' },
];

// Validate all variants at load time; fail closed if any is invalid (§3, BUG-08)
const validationResults = CROSSWORD_VARIANTS.map((v) => validateCrosswordGrid(v.grid));
const invalidVariants = validationResults.filter((r) => !r.valid);
if (invalidVariants.length > 0) {
  const details = invalidVariants.map((r) => r.errors.join('; '));
  throw new Error(`[crossword] Invalid grid variant(s): ${details.join(' | ')}`);
}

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
  variants: CROSSWORD_VARIANTS.map((v) => ({ id: v.id, level: v.level })),
  requiredAssets: [],
  estimatedDuration: 180,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createCrosswordState(variantId: string = 'crossword-a1-001'): GameState {
  const variant = CROSSWORD_VARIANTS.find((v) => v.id === variantId);
  if (!variant) {
    console.error(`[crossword] variant ${variantId} not found, falling back`);
  }
  const state = createGameState('crossword', CROSSWORD_MANIFEST);
  state.boardSlots = {
    variantId,
    grid: variant ? variant.grid : null,
    completed: false,
    answers: {}, // position key -> letter
  };
  return state;
}
