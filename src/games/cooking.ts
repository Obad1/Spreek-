// src/games/cooking.ts — Game 07 Cooking Challenge / Kitchen Rush
// §5.7: follow Dutch instructions and sequence, utensils/ingredients and quantity/verb order
// Fictional simulation, not real-world cooking/safety instructions.

import { GameManifest, GameState, createGameState, generateAttemptId } from './engine';
import { norm } from '../types';

export interface CookingIngredient {
  itemId: string;
  unit: 'piece' | 'packet' | 'kg' | 'liter' | 'slice';
  qty: number;
}

export interface CookingStep {
  id: string;
  action: 'pakken' | 'snijden' | 'toevoegen' | 'roeren' | 'serveren';
  target: string;      // ingredient itemId or utensil
  qty: number;
  predecessors: string[];
  requiredSkill: string;
}

export interface CookingRecipe {
  recipeId: string;
  title: string;
  ingredients: CookingIngredient[];
  steps: CookingStep[];
  desiredDishId: string;
  allowedAlternateOrders: string[][];
}

export interface CookingGameState {
  recipe: CookingRecipe;
  currentStepIndex: number;
  selectedIngredient: string | null;
  selectedQty: number;
  completedSteps: string[];
  bowlContents: Record<string, number>; // itemId -> qty
  potContents: Record<string, number>;
  attempts: number;
  hints: number;
}

export const COOKING_RECIPES: CookingRecipe[] = [
  {
    recipeId: 'recipe-soup',
    title: 'Groentesoep',
    ingredients: [
      { itemId: 'tomato', unit: 'piece', qty: 2 },
      { itemId: 'onion', unit: 'piece', qty: 1 },
      { itemId: 'carrot', unit: 'piece', qty: 1 },
      { itemId: 'water', unit: 'liter', qty: 1 },
    ],
    steps: [
      {
        id: 'step-1', action: 'pakken', target: 'tomato', qty: 2, predecessors: [], requiredSkill: 'vocab-food',
      },
      {
        id: 'step-2', action: 'snijden', target: 'tomato', qty: 2, predecessors: ['step-1'], requiredSkill: 'verbs-basic',
      },
      {
        id: 'step-3', action: 'toevoegen', target: 'tomato', qty: 2, predecessors: ['step-2'], requiredSkill: 'vocab-food',
      },
      {
        id: 'step-4', action: 'roeren', target: 'pan', qty: 0, predecessors: ['step-3'], requiredSkill: 'verbs-basic',
      },
      {
        id: 'step-5', action: 'serveren', target: 'soep', qty: 0, predecessors: ['step-4'], requiredSkill: 'vocab-food',
      },
    ],
    desiredDishId: 'dish-soup',
    allowedAlternateOrders: [],
  },
  {
    recipeId: 'recipe-salad',
    title: 'Salade',
    ingredients: [
      { itemId: 'tomato', unit: 'piece', qty: 1 },
      { itemId: 'onion', unit: 'piece', qty: 1 },
      { itemId: 'lettuce', unit: 'piece', qty: 1 },
    ],
    steps: [
      {
        id: 'step-1', action: 'pakken', target: 'lettuce', qty: 1, predecessors: [], requiredSkill: 'vocab-food',
      },
      {
        id: 'step-2', action: 'snijden', target: 'lettuce', qty: 1, predecessors: ['step-1'], requiredSkill: 'verbs-basic',
      },
      {
        id: 'step-3', action: 'toevoegen', target: 'tomato', qty: 1, predecessors: ['step-2'], requiredSkill: 'vocab-food',
      },
      {
        id: 'step-4', action: 'serveren', target: 'salade', qty: 0, predecessors: ['step-3'], requiredSkill: 'vocab-food',
      },
    ],
    desiredDishId: 'dish-salad',
    allowedAlternateOrders: [],
  },
];

export const COOKING_MANIFEST: GameManifest = {
  id: 'cooking',
  title: 'Cooking Challenge',
  coverId: 'cover-cooking',
  description: 'Follow Dutch kitchen instructions. Choose the ingredient and amount, then the action. Serve the correct meal.',
  learningOutcomes: ['Kitchen verbs', 'Cooking commands', 'Sequence practice', 'Quantities and units'],
  prerequisiteSkills: ['vocab-food', 'verbs-basic'],
  levelModes: ['A1', 'A2'],
  rulesVersion: '1.0',
  howToPlaySteps: [
    'Listen to or read the chef instruction.',
    'Choose the ingredient and amount.',
    'Choose the action (pakken, snijden, toevoegen, roeren, serveren).',
    'Press Confirm to execute the step.',
    'Complete all steps in order to serve the dish.',
  ],
  tutorialVariantId: 'tutorial-first-recipe',
  variants: COOKING_RECIPES.map((r) => ({ id: r.recipeId, level: 'A1' })),
  requiredAssets: ['char-chef', 'prop-pot', 'prop-knife-board'],
  estimatedDuration: 240,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createCookingState(recipeId: string = 'recipe-soup'): GameState {
  const recipe = COOKING_RECIPES.find((r) => r.recipeId === recipeId) || COOKING_RECIPES[0];
  const state = createGameState('cooking', COOKING_MANIFEST);
  state.boardSlots = {
    recipe,
    currentStepIndex: 0,
    selectedIngredient: null,
    selectedQty: 0,
    completedSteps: [],
    bowlContents: {},
    potContents: {},
    attempts: 0,
    hints: 0,
  } as any;
  state.phase = 'ready';
  return state;
}

export function evaluateCookingAction(
  state: GameState,
  action: string,
  target: string,
  qty: number
): { ok: boolean; msg: string; hint?: string; nextStep?: boolean } {
  const slots = state.boardSlots as any;
  const recipe = slots.recipe;
  const currentStepIndex = slots.currentStepIndex;
  const step = recipe.steps[currentStepIndex];

  if (!step) {
    return { ok: false, msg: 'No current step. All steps complete.' };
  }

  // Check predecessors complete
  for (const pred of step.predecessors) {
    if (!slots.completedSteps.includes(pred)) {
      return {
        ok: false,
        msg: `Je moet eerst stap ${pred} afronden.`,
        hint: 'Volg de stappen in volgorde.',
      };
    }
  }

  // Validate action matches step
  if (action !== step.action) {
    return {
      ok: false,
      msg: `De chef zei: ${step.action} ${step.target}. Jij zei: ${action}.`,
      hint: `Gebruik het commando: ${step.action}.`,
    };
  }

  // Validate target matches step
  if (target !== step.target) {
    return {
      ok: false,
      msg: `De chef zei: ${step.action} ${step.target}. Jij pakte: ${target}.`,
      hint: `Doel: ${step.target}.`,
    };
  }

  // Validate quantity matches step
  if (qty !== step.qty && step.qty > 0) {
    return {
      ok: false,
      msg: `De chef zei: ${step.qty} ${step.target}. Jij nam: ${qty}.`,
      hint: `Aantal: ${step.qty}.`,
    };
  }

  if (action === 'toevoegen') {
    const contents = recipe.recipeId === 'recipe-soup' ? slots.potContents : slots.bowlContents;
    contents[target] = (contents[target] ?? 0) + qty;
  }
  slots.completedSteps.push(step.id);
  slots.currentStepIndex++;
  slots.selectedIngredient = null;
  slots.selectedQty = 0;

  const allDone = slots.currentStepIndex >= recipe.steps.length;
  return {
    ok: true,
    msg: `Goed. ${step.action} ${step.target} ${step.qty > 0 ? step.qty : ''} is af.`,
    nextStep: allDone,
  };
}

export function getCurrentStep(state: GameState): CookingStep | null {
  const slots = state.boardSlots as any;
  const recipe = slots.recipe;
  const idx = slots.currentStepIndex;
  if (idx >= recipe.steps.length) return null;
  return recipe.steps[idx];
}

export function getRemainingSteps(state: GameState): number {
  const slots = state.boardSlots as any;
  return Math.max(0, slots.recipe.steps.length - slots.currentStepIndex);
}
