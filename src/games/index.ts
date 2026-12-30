// src/games/index.ts — Barrel export for all game modules

export { CLAIM_SQUARE_MANIFEST, createClaimSquareState, getEmptyCells, evaluateClaimSquareAnswer, claimCell, checkWinner, botMove, WIN_LINES, type CellState } from './claim-square';
export { SERVICE_DESK_MANIFEST, createServiceDeskState, evaluateConversationAnswer, CONVERSATION_SCENARIOS, type ConversationState } from './service-desk';
export { CITY_EXPLORER_MANIFEST, createCityExplorerState, moveToNode, CITY_NODES, CITY_EDGES, CITY_MISSIONS, type MapNode, type MapEdge, type MapMission } from './city-explorer';
export { MARKET_BASKET_MANIFEST, createMarketState, evaluateBasket, formatEUR, MARKET_ITEMS, MARKET_SCENARIOS, type MarketItem, type RequiredItem, type MarketScenario } from './market-basket';
export { RAILWAY_MANIFEST, createRailwayState, RAILWAY_STOPS, RAILWAY_BRANCHES, RAILWAY_QUESTIONS, getStopPosition, getBranch, isShortcutOrigin, isRetryOrigin, evaluateAnswer, moveTrain, commitPosition, checkWin } from './railway';
export { renderRailwayGame } from './railway-renderer';
export { renderClaimSquareGame } from './claim-square-renderer';
export { renderCrosswordGame } from './crossword-renderer';
export { renderBoardRaceGame, renderCookingGame, renderFootballGame, renderHouseGame, renderDetectiveGame, renderStoryGame, renderMemoryGame } from './simple-renderers';
export { CROSSWORD_MANIFEST, createCrosswordState } from './crossword';
export { BOARD_RACE_MANIFEST, createBoardRaceState } from './board-race';
export { COOKING_MANIFEST, createCookingState } from './cooking';
export { FOOTBALL_MANIFEST, createFootballState } from './football';
export { HOUSE_MANIFEST, createHouseState } from './house';
export { DETECTIVE_MANIFEST, createDetectiveState } from './detective';
export { STORY_MANIFEST, createStoryState } from './story';
export { MEMORY_MANIFEST, createMemoryState } from './memory';
