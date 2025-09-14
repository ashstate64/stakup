import { GameConfig } from '@/types/game';
export { PRIZE_BINS, RARITY_BINS, PRIZE_POOLS, getPrizeFromRarity, getAllPrizes } from './prize-pools';

export const GAME_CONFIG: GameConfig = {
  boardWidth: 800,
  boardHeight: 600,
  pegRows: 12,
  pegSpacing: 60,
  ballRadius: 8,
  gravity: 0.8,
  restitution: 0.6,
  friction: 0.001,
};


export const PHYSICS_CATEGORIES = {
  PEG: 0x0001,
  BALL: 0x0002,
  BIN: 0x0004,
  WALL: 0x0008,
} as const;

export const GAME_CONSTANTS = {
  COST_PER_DROP: 5, // $5 per drop
  MIN_DROP_INTERVAL: 1000, // 1 second between drops
  MAX_BALLS_PER_SESSION: 50,
  BALL_SPAWN_VARIANCE: 20, // pixels of horizontal variance
} as const;
