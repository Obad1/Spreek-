// src/games/crossword.ts — Game 03 Crossword / Clue Grid data
// §5.3: pre-generate verified grids with backtracking placement, schema validation

import { GameManifest, GameState, createGameState } from './engine';
import { DAY_MS, todayKey } from '../types';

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
  picture?: 'water' | 'milk' | 'bread' | 'fish';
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
  title?: string;
  transfer?: { id: string; prompt: string; accepted: string[] };
}

// Validate crossword variant schema before building (BUG-08)
// Each entry contains cells/start/direction, clue, normalized answer and intersections.
export function validateCrosswordGrid(grid: CrosswordGrid): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const cellMap = new Map<string, CrosswordCell>();
  const clueIds = new Set<string>();
  const covered = new Set<string>();
  const directions = new Set<string>();
  if (!Number.isInteger(grid.width) || !Number.isInteger(grid.height) ||
      grid.width < 1 || grid.height < 1 || !grid.clues.length) {
    return { valid: false, errors: ['Invalid grid dimensions or empty clue list'] };
  }
  for (const cell of grid.cells) {
    const key = `${cell.row},${cell.col}`;
    if (!Number.isInteger(cell.row) || !Number.isInteger(cell.col) ||
        cell.row < 0 || cell.row >= grid.height || cell.col < 0 || cell.col >= grid.width) {
      errors.push(`Cell ${key} is out of bounds`);
    }
    if (cellMap.has(key)) errors.push(`Duplicate cell ${key}`);
    cellMap.set(key, cell);
  }

  // Validate each clue
  for (const clue of grid.clues) {
    if (!clue.id?.trim() || clueIds.has(clue.id)) errors.push(`Missing or duplicate clue ID: ${clue.id}`);
    clueIds.add(clue.id);
    if (!clue.clueText?.trim()) errors.push(`Clue ${clue.id}: missing clue text`);
    if (clue.direction !== 'across' && clue.direction !== 'down') {
      errors.push(`Clue ${clue.id}: invalid direction "${clue.direction}"`);
    }

    if (!clue.answer || clue.answer.trim() === '') {
      errors.push(`Clue ${clue.id}: empty answer`);
      continue;
    }

    if (!/^\p{L}+$/u.test(clue.answer)) errors.push(`Clue ${clue.id}: answer must contain only letters`);

    // Check answer length matches positions
    if (clue.answer.length !== clue.positions.length) {
      errors.push(`Clue ${clue.id}: answer length ${clue.answer.length} != positions ${clue.positions.length}`);
    }

    // Check each position is within bounds and not blocked
    for (let i = 0; i < clue.positions.length; i++) {
      const pos = clue.positions[i];
      if (pos.row !== clue.startRow + (clue.direction === 'down' ? i : 0) ||
          pos.col !== clue.startCol + (clue.direction === 'across' ? i : 0)) {
        errors.push(`Clue ${clue.id}: positions must be continuous`);
      }
      if (pos.row < 0 || pos.row >= grid.height || pos.col < 0 || pos.col >= grid.width) {
        errors.push(`Clue ${clue.id}: position (${pos.row},${pos.col}) out of bounds`);
        continue;
      }
      const key = `${pos.row},${pos.col}`;
      covered.add(key);
      const directionKey = `${key}:${clue.direction}`;
      if (directions.has(directionKey)) errors.push(`Clue ${clue.id}: overlaps another ${clue.direction} clue at ${key}`);
      directions.add(directionKey);
      const cell = cellMap.get(key);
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

  cellMap.forEach((cell, key) => { if (!cell.blocked && !covered.has(key)) errors.push(`Open cell ${key} has no clue`); });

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
      clueText: 'Wat komt er uit de kraan?',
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

type CrosswordEntry = readonly [number, number, number, CrosswordClue['direction'], string, string];

const marketEntries: readonly CrosswordEntry[] = [
  [1, 1, 4, 'across', 'melk', 'Wat drinkt een kalf?'],
  [2, 1, 7, 'down', 'kom', 'Hieruit eet je vaak soep.'],
  [3, 2, 9, 'down', 'fruit', 'Appels en peren zijn …'],
  [4, 3, 7, 'across', 'markt', 'Plek met veel kraampjes.'],
  [5, 3, 11, 'down', 'tas', 'Hierin draag je je boodschappen.'],
  [6, 4, 5, 'down', 'water', 'Wat komt er uit de kraan?'],
  [7, 5, 3, 'down', 'zout', 'De tegenhanger van peper.'],
  [8, 5, 7, 'down', 'kip', 'Een vogel die eieren legt.'],
  [9, 6, 3, 'across', 'ontbijt', 'De eerste maaltijd van de dag.'],
  [10, 8, 1, 'across', 'boter', 'Dit smeer je vaak op brood.'],
  [10, 8, 1, 'down', 'bord', 'Hierop ligt je eten.'],
  [11, 8, 4, 'down', 'eten', 'Wat doe je met een maaltijd?'],
  [12, 9, 6, 'down', 'mes', 'Hiermee snijd je brood.'],
  [13, 10, 3, 'across', 'lepel', 'Hiermee roer je in de soep.'],
] as const;

function buildGrid(id: string, size: number, level: string, entries: readonly CrosswordEntry[]): CrosswordGrid {
  const clues: CrosswordClue[] = entries.map(([number, row, col, direction, answer, clueText]) => ({
    id: `${id}-${number}-${direction}`,
    number, direction, answer, clueText,
    startRow: row - 1,
    startCol: col - 1,
    answerSenseId: `market:${answer}`,
    acceptedOrthography: [],
    positions: Array.from(answer, (_, i) => ({
      row: row - 1 + (direction === 'down' ? i : 0),
      col: col - 1 + (direction === 'across' ? i : 0),
    })),
  }));

  const cells = new Map<string, CrosswordCell>();
  for (const clue of clues) {
    clue.positions.forEach(({ row, col }, i) => {
      const key = `${row},${col}`;
      if (i === 0 || !cells.has(key)) {
        cells.set(key, { row, col, number: i === 0 ? clue.number : null, blocked: false });
      }
    });
  }
  return { id, width: size, height: size, level, cells: [...cells.values()], clues };
}

export const STARTER_CROSSWORD = buildGrid('crossword-market-starter', 7, 'Pre-A1', [
  [1, 1, 1, 'across', 'melk', 'What is the Dutch word for milk?'],
  [2, 1, 4, 'down', 'kom', 'Which word means bowl?'],
  [3, 3, 4, 'across', 'mes', 'Which word means knife?'],
]);

// Vis shares no letters with the other three target words. The entry
// round has separate picture rows, then the classic puzzles add crossings.
const pictureRound = buildGrid('crossword-first-food-pictures', 7, 'Pre-A1', [
  [1, 1, 1, 'across', 'water', 'A glass of water'],
  [2, 3, 1, 'across', 'melk', 'Milk in a carton'],
  [3, 5, 1, 'across', 'brood', 'A loaf of bread'],
  [4, 7, 1, 'across', 'vis', 'A fish'],
]);
pictureRound.clues[0].picture = 'water';
pictureRound.clues[1].picture = 'milk';
pictureRound.clues[2].picture = 'bread';
pictureRound.clues[3].picture = 'fish';
export const FIRST_FOOD_CROSSWORD = pictureRound;

// The larger fixture is kept out of learner navigation until its clues are reviewed.
export const MARKET_MORNING = buildGrid('crossword-market-morning', 11, 'A2', marketEntries);

const themeBoards = [
  {
    title: 'At the market',
    grid: buildGrid('crossword-market-a1', 8, 'A1', [
      [1, 1, 5, 'down', 'melk', 'Milk'],
      [2, 3, 1, 'across', 'appel', 'An apple'],
      [3, 3, 2, 'down', 'peer', 'A pear'],
      [4, 3, 7, 'down', 'water', 'Water'],
      [5, 4, 5, 'across', 'kaas', 'Cheese'],
      [6, 6, 1, 'across', 'brood', 'Bread'],
    ]),
    transfer: { id: 'market-cheese', prompt: 'At another stall, ask politely for some cheese in Dutch.',
      accepted: ['mag ik wat kaas', 'mag ik wat kaas alstublieft', 'wat kaas graag', 'ik wil graag wat kaas'] },
  },
  {
    title: 'At the station',
    grid: buildGrid('crossword-station-a2', 9, 'A2', [
      [1, 1, 1, 'down', 'bus', 'Dit voertuig rijdt van halte naar halte.'],
      [2, 1, 6, 'down', 'spoor', 'De trein naar Utrecht vertrekt van ___ drie.'],
      [3, 3, 1, 'across', 'station', 'Hier stap je op de trein.'],
      [4, 5, 3, 'across', 'kaart', 'Je gebruikt een ___ om de weg te vinden.'],
      [5, 5, 7, 'down', 'trein', 'Dit voertuig rijdt op rails.'],
      [6, 7, 3, 'across', 'halte', 'Op deze plek stopt de bus om reizigers op te halen.'],
    ]),
    transfer: { id: 'station-platform', prompt: 'At a different station, ask which platform the train to Leiden leaves from.',
      accepted: ['van welk spoor vertrekt de trein naar leiden', 'van welk spoor gaat de trein naar leiden', 'op welk spoor vertrekt de trein naar leiden'] },
  },
  {
    title: 'Around the house',
    grid: buildGrid('crossword-house-a2', 9, 'A2', [
      [1, 1, 8, 'down', 'keuken', 'De kamer waar je kookt.'],
      [2, 3, 6, 'across', 'deur', 'Die doe je open om een kamer binnen te gaan.'],
      [3, 4, 5, 'down', 'stoel', 'Een meubel waarop één persoon kan zitten.'],
      [4, 6, 2, 'down', 'raam', 'Hierdoor zie je vanuit je kamer de straat.'],
      [5, 6, 4, 'across', 'woning', 'Een ander woord voor een huis of appartement waar je woont.'],
      [6, 8, 1, 'across', 'tafel', 'Dit meubel dek je voor het eten.'],
    ]),
    transfer: { id: 'house-chair-table', prompt: 'Tell someone in Dutch to put the chair next to the table.',
      accepted: ['zet de stoel naast de tafel', 'plaats de stoel naast de tafel', 'zet de stoel naast de tafel alstublieft'] },
  },
].map(({ grid, title, transfer }) => ({ id: grid.id, level: grid.level, grid, title, transfer }));

export const CROSSWORD_VARIANTS: CrosswordVariant[] = [
  { id: FIRST_FOOD_CROSSWORD.id, grid: FIRST_FOOD_CROSSWORD, level: FIRST_FOOD_CROSSWORD.level },
  { id: STARTER_CROSSWORD.id, grid: STARTER_CROSSWORD, level: STARTER_CROSSWORD.level },
  { id: 'crossword-a1-001', grid: CROSSWORD_GRID_A1, level: 'A1' },
  { id: 'crossword-a2-001', grid: CROSSWORD_GRID_A2, level: 'A2', title: 'Food and play' },
  ...themeBoards,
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
  levelModes: ['Pre-A1', 'A1', 'A2'],
  rulesVersion: '1.0',
  howToPlaySteps: ['Choose a clue to jump to its first empty square.', 'Enter one letter per square. A crossing shares its letter across both words.', 'Check the board, then order at the counter.'],
  tutorialVariantId: 'tutorial-first-word',
  variants: CROSSWORD_VARIANTS.map((v) => ({ id: v.id, level: v.level })),
  requiredAssets: [],
  estimatedDuration: 180,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createCrosswordState(variantId: string = FIRST_FOOD_CROSSWORD.id, mode: string = 'guided'): GameState {
  const variant = CROSSWORD_VARIANTS.find((v) => v.id === variantId) ?? CROSSWORD_VARIANTS[0];
  const state = createGameState('crossword', CROSSWORD_MANIFEST);
  const dailyDate = mode === 'daily' ? todayKey() : undefined;
  const firstFoods = FIRST_FOOD_CROSSWORD.clues;
  const rotation = dailyDate ? Math.floor(Date.parse(dailyDate) / DAY_MS) % firstFoods.length : 0;
  const dailyClues = [...firstFoods.slice(rotation), ...firstFoods.slice(0, rotation)];
  const dailyGrid = dailyDate && buildGrid(`crossword-daily-${dailyDate}`, 7, 'Pre-A1',
    dailyClues.map((clue, i) => [i + 1, i * 2 + 1, 1, 'across', clue.answer, clue.clueText]));
  if (dailyGrid) dailyGrid.clues.forEach((clue, i) => { clue.picture = dailyClues[i].picture; });
  state.boardSlots = {
    dailyDate,
    variantId: dailyDate ? FIRST_FOOD_CROSSWORD.id : variant.id,
    mode: dailyDate ? 'daily' : mode === 'independent' ? 'independent' : 'guided',
    grid: dailyGrid || variant.grid,
    completed: false,
    answers: {}, // position key -> letter
  };
  return state;
}
