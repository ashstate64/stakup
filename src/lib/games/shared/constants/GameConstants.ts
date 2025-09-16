import { GameConfig } from '../types/game';

export const GAME_CONFIG: GameConfig = {
  boardWidth: 1000, // Expanded for bigger canvas
  boardHeight: 700,  // Taller for more dramatic drops
  pegRows: 14,       // More rows for longer gameplay
  pegSpacing: 65,    // Slightly wider spacing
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
  COST_PER_DROP: 26.27, // €26.27 per drop
  MIN_DROP_INTERVAL: 800, // 0.8 seconds between drops (faster gameplay)
  MAX_BALLS_PER_SESSION: 50,
  BALL_SPAWN_VARIANCE: 20, // pixels of horizontal variance
} as const;

export const REEL_CONFIG = {
  BASE_SPEED: 130, // HypeDrop-ish tuned speed
  ITEM_SPAN: 116,  // Default card width + spacing
  REEL_LENGTH: 200, // Number of cards in reel
} as const;

export const PHYSICS_CONFIG = {
  PEG_RADIUS: 4,
  BLACK_HOLE_RADIUS: 12,
  BALL_RADIUS: 8,
  MAX_TRAIL_LENGTH: 15,
} as const;
