// src/games/index.ts — Barrel export for all game modules

export { CLAIM_SQUARE_MANIFEST, createClaimSquareState, getEmptyCells, evaluateClaimSquareAnswer, claimCell, checkWinner, botMove, WIN_LINES, type CellState } from './claim-square';
export { SERVICE_DESK_MANIFEST, createServiceDeskState, evaluateConversationAnswer, CONVERSATION_SCENARIOS, type ConversationState } from './service-desk';
export { CITY_EXPLORER_MANIFEST, createCityExplorerState, moveToNode, CITY_NODES, CITY_EDGES, CITY_MISSIONS, type MapNode, type MapEdge, type MapMission } from './city-explorer';
export { MARKET_BASKET_MANIFEST, createMarketState, evaluateBasket, formatEUR, MARKET_ITEMS, MARKET_SCENARIOS, type MarketItem, type RequiredItem, type MarketScenario } from './market-basket';
export { RAILWAY_MANIFEST, createRailwayState, RAILWAY_STOPS, RAILWAY_BRANCHES, RAILWAY_QUESTIONS, getStopPosition, getBranch, isShortcutOrigin, isRetryOrigin, evaluateAnswer, moveTrain, commitPosition, checkWin } from './railway';
