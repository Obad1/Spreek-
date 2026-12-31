// src/games/market-basket.ts — §5.5 Game 05 Market Shopping / Market Basket

import { GameManifest, GameState, createGameState, generateAttemptId, canTransition, computeGameResult, GameAttempt } from './engine';
import { norm, matchAnswer, esc } from '../types';
import { speak, playClip } from '../media/audio';
import { announce } from '../accessibility/a11y';

export const MARKET_BASKET_MANIFEST: GameManifest = {
  id: 'market-basket',
  title: 'Market Basket',
  coverId: 'cover-market',
  description: 'Listen to a customer order, assemble the exact basket, understand quantities, prices and polite interaction, then checkout.',
  learningOutcomes: [
    'Recognise food and drink words by sound and meaning',
    'Use correct quantities (een, twee, drie...)',
    'Calculate prices in EUR cents',
    'Polite shopping interaction (Mag ik ..., alstublieft)',
  ],
  prerequisiteSkills: ['vocab-food-drink', 'numbers-1-10'],
  levelModes: ['Pre-A1', 'A1', 'A2', 'B1'],
  rulesVersion: '1.0',
  howToPlaySteps: [
    'Listen to the shopping list.',
    'Tap or drag the exact items into the basket.',
    'Adjust quantities with +/−.',
    'Confirm the order and check the total.',
    'Answer the customer follow-up in Dutch.',
  ],
  tutorialVariantId: 'tutorial-water',
  variants: [],
  requiredAssets: ['prop-shopping-basket', 'prop-coin', 'prop-card', 'shelf', 'checkout', 'vendor-face'],
  estimatedDuration: 180, // seconds
  resultsKind: 'practice',
  accessibilityMode: true,
};

export interface MarketItem {
  id: string;
  dutch: string;
  english: string;
  unit: 'piece' | 'packet' | 'kg' | 'liter';
  countable: boolean;
  priceCents: number;
  stock: number;
  imageId: string;
}

export interface RequiredItem extends MarketItem {
  qty: number;
}

export interface MarketScenario {
  id: string;
  orderText: string;
  audioId: string;
  required: RequiredItem[];
  distractors: MarketItem[];
  budgetCents?: number;
  level: 'Pre-A1' | 'A1' | 'A2' | 'B1';
}

export const MARKET_ITEMS: Record<string, MarketItem> = {
  water: { id: 'water', dutch: 'water', english: 'water', unit: 'liter', countable: false, priceCents: 150, stock: 99, imageId: 'vocab-water-glass' },
  melk: { id: 'melk', dutch: 'melk', english: 'milk', unit: 'liter', countable: false, priceCents: 150, stock: 99, imageId: 'vocab-milk-glass' },
  brood: { id: 'brood', dutch: 'brood', english: 'bread', unit: 'piece', countable: false, priceCents: 240, stock: 99, imageId: 'vocab-bread-loaf' },
  peer: { id: 'peer', dutch: 'peer', english: 'pear', unit: 'piece', countable: true, priceCents: 85, stock: 99, imageId: 'vocab-pear' },
  appel: { id: 'appel', dutch: 'appel', english: 'apple', unit: 'piece', countable: true, priceCents: 80, stock: 99, imageId: 'vocab-apple' },
  kaas: { id: 'kaas', dutch: 'kaas', english: 'cheese', unit: 'piece', countable: false, priceCents: 320, stock: 99, imageId: 'vocab-cheese' },
  ei: { id: 'ei', dutch: 'ei', english: 'egg', unit: 'piece', countable: true, priceCents: 40, stock: 99, imageId: 'vocab-egg' },
  thee: { id: 'thee', dutch: 'thee', english: 'tea', unit: 'piece', countable: false, priceCents: 120, stock: 99, imageId: 'vocab-tea-cup' },
  koffie: { id: 'koffie', dutch: 'koffie', english: 'coffee', unit: 'piece', countable: false, priceCents: 140, stock: 99, imageId: 'vocab-coffee-cup' },
  wortel: { id: 'wortel', dutch: 'wortel', english: 'carrot', unit: 'piece', countable: true, priceCents: 60, stock: 99, imageId: 'vocab-carrot' },
  ui: { id: 'ui', dutch: 'ui', english: 'onion', unit: 'piece', countable: true, priceCents: 50, stock: 99, imageId: 'vocab-onion' },
  tomaat: { id: 'tomaat', dutch: 'tomaat', english: 'tomato', unit: 'piece', countable: true, priceCents: 70, stock: 99, imageId: 'vocab-tomato' },
};

export const MARKET_SCENARIOS: MarketScenario[] = [
  // Pre-A1 — single item pictorial
  {
    id: 'scenario-water-1',
    orderText: 'Mag ik wat water, alstublieft?',
    audioId: 'audio-water-request',
    required: [{ ...MARKET_ITEMS.water, qty: 1 }],
    distractors: [MARKET_ITEMS.melk, MARKET_ITEMS.brood],
    level: 'Pre-A1',
  },
  // A1 — 2-4 items
  {
    id: 'scenario-apples-bread',
    orderText: 'Ik wil graag twee appels, een brood en een liter melk.',
    audioId: 'audio-shopping-list-1',
    required: [
      { ...MARKET_ITEMS.appel, qty: 2 },
      { ...MARKET_ITEMS.brood, qty: 1 },
      { ...MARKET_ITEMS.melk, qty: 1 },
    ],
    distractors: [MARKET_ITEMS.thee, MARKET_ITEMS.koffie],
    level: 'A1',
  },
  {
    id: 'scenario-cheese-eggs',
    orderText: 'Twee eieren en een stuk kaas, alstublieft.',
    audioId: 'audio-shopping-list-2',
    required: [
      { ...MARKET_ITEMS.ei, qty: 2 },
      { ...MARKET_ITEMS.kaas, qty: 1 },
    ],
    distractors: [MARKET_ITEMS.wortel, MARKET_ITEMS.ui],
    level: 'A1',
  },
  {
    id: 'scenario-market-substitute',
    orderText: 'De appels zijn op. Neem twee peren en een brood. U hebt vier euro en vijftig cent.',
    audioId: 'audio-market-substitute',
    required: [{ ...MARKET_ITEMS.peer, qty: 2 }, { ...MARKET_ITEMS.brood, qty: 1 }],
    distractors: [{ ...MARKET_ITEMS.appel, stock: 0 }, MARKET_ITEMS.kaas],
    budgetCents: 450,
    level: 'A2',
  },
  {
    id: 'scenario-tea-coffee',
    orderText: 'Een thee en een koffie, alstublieft.',
    audioId: 'audio-tea-coffee',
    required: [{ ...MARKET_ITEMS.thee, qty: 1 }, { ...MARKET_ITEMS.koffie, qty: 1 }],
    distractors: [MARKET_ITEMS.water, MARKET_ITEMS.melk],
    level: 'A1',
  },
];

export function createMarketState(scenario: MarketScenario): GameState {
  const state = createGameState('market-basket', MARKET_BASKET_MANIFEST);
  state.phase = 'ready';
  // Store scenario in boardSlots for reference
  (state.boardSlots as any).scenario = scenario;
  (state.boardSlots as any).basket = {};
  return state;
}

export function evaluateBasket(
  basket: Record<string, number>,
  scenario: MarketScenario
): { ok: boolean; msg: string; discrepancies: string[]; totalCents: number } {
  const discrepancies: string[] = [];
  let totalCents = 0;
  let allRequired = true;

  // Check required items
  for (const req of scenario.required) {
    const qty = basket[req.id] || 0;
    if (qty === req.qty) {
      totalCents += req.priceCents * qty;
    } else if (qty > req.qty) {
      discrepancies.push(`${req.dutch}: asked ${req.qty}, you put ${qty}`);
      allRequired = false;
      totalCents += req.priceCents * req.qty; // charge for required amount
    } else {
      discrepancies.push(`${req.dutch}: asked ${req.qty}, you put ${qty}`);
      allRequired = false;
    }
  }

  // Check for extras (items not in required list)
  const requiredIds = new Set(scenario.required.map((r) => r.id));
  for (const [itemId, qty] of Object.entries(basket)) {
    if (!requiredIds.has(itemId) && qty > 0) {
      const item = MARKET_ITEMS[itemId];
      if (item) {
        discrepancies.push(`Extra ${item.dutch} not in order`);
        allRequired = false;
      }
    }
  }

  return {
    ok: allRequired && discrepancies.length === 0,
    msg: allRequired ? 'Basket matches the order.' : 'Check your basket.',
    discrepancies,
    totalCents,
  };
}

export function formatEUR(cents: number): string {
  const euros = Math.floor(cents / 100);
  const remainingCents = cents % 100;
  return `€${euros}.${remainingCents.toString().padStart(2, '0')}`;
}
