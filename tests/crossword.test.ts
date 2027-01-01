// src/games/crossword tests — BUG-08 validateCrosswordGrid fail-closed
import { describe, it, expect } from 'vitest';
import {
  validateCrosswordGrid,
  CROSSWORD_GRID_A1,
  CROSSWORD_VARIANTS,
  MARKET_MORNING,
} from '../src/games/crossword';
import { CrosswordGrid } from '../src/games/crossword';

function cloneGrid(grid: CrosswordGrid): CrosswordGrid {
  return JSON.parse(JSON.stringify(grid)) as CrosswordGrid;
}

describe('validateCrosswordGrid — BUG-08', () => {
  it('validates the sample A1 grid as valid', () => {
    const result = validateCrosswordGrid(CROSSWORD_GRID_A1);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('rejects duplicate clue identities and overlapping clues in the same direction', () => {
    const grid = cloneGrid(CROSSWORD_GRID_A1);
    grid.clues.push(structuredClone(grid.clues[0]));
    const { errors } = validateCrosswordGrid(grid);
    expect(errors.some((error) => error.includes('duplicate clue ID'))).toBe(true);
    expect(errors.some((error) => error.includes('overlaps another across clue'))).toBe(true);
  });

  it('rejects orphan open cells and duplicate coordinates', () => {
    const grid = cloneGrid(CROSSWORD_GRID_A1);
    grid.cells.find((cell) => cell.row === 4 && cell.col === 4)!.blocked = false;
    grid.cells.push({ ...grid.cells[0] });
    const { errors } = validateCrosswordGrid(grid);
    expect(errors).toContain('Open cell 4,4 has no clue');
    expect(errors).toContain('Duplicate cell 0,0');
  });

  it('rejects invalid direction', () => {
    const grid = cloneGrid(CROSSWORD_GRID_A1);
    grid.clues[0].direction = 'diagonal' as any;
    const result = validateCrosswordGrid(grid);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('invalid direction'))).toBe(true);
  });

  it('rejects empty answer', () => {
    const grid = cloneGrid(CROSSWORD_GRID_A1);
    grid.clues[0].answer = '';
    const result = validateCrosswordGrid(grid);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('empty answer'))).toBe(true);
  });

  it('rejects answer length != positions length', () => {
    const grid = cloneGrid(CROSSWORD_GRID_A1);
    grid.clues[0].answer = 'BROO'; // 4 letters but 5 positions
    const result = validateCrosswordGrid(grid);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('answer length'))).toBe(true);
  });

  it('rejects position out of bounds', () => {
    const grid = cloneGrid(CROSSWORD_GRID_A1);
    grid.clues[0].positions[0] = { row: 9, col: 9 };
    const result = validateCrosswordGrid(grid);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('out of bounds'))).toBe(true);
  });

  it('rejects crossing mismatch', () => {
    const grid = cloneGrid(CROSSWORD_GRID_A1);
    grid.clues[1].answer = 'BLUE'; // crossing R vs L mismatch
    const result = validateCrosswordGrid(grid);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('Crossing mismatch'))).toBe(true);
  });

  it('fail-closed: all published variants valid at load', () => {
    for (const v of CROSSWORD_VARIANTS) {
      const result = validateCrosswordGrid(v.grid);
      expect(result.valid, `Variant ${v.id} should be valid`).toBe(true);
    }
  });

  it('validates the deferred Market Morning fixture', () => {
    expect(validateCrosswordGrid(MARKET_MORNING).errors).toEqual([]);
    expect(MARKET_MORNING.clues).toHaveLength(14);
    expect(MARKET_MORNING.cells).toHaveLength(46);
    expect(CROSSWORD_VARIANTS.some((variant) => variant.id === MARKET_MORNING.id)).toBe(false);
  });

  it('rejects first position != start cell', () => {
    const grid = cloneGrid(CROSSWORD_GRID_A1);
    grid.clues[0].positions[0] = { row: 0, col: 1 };
    const result = validateCrosswordGrid(grid);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('first position'))).toBe(true);
  });

  it('rejects accepted orthography variant wrong length', () => {
    const grid = cloneGrid(CROSSWORD_GRID_A1);
    grid.clues[0].acceptedOrthography = ['BROOD', 'BROODS']; // BROODS is 6 letters
    const result = validateCrosswordGrid(grid);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('accepted variant'))).toBe(true);
  });
});
