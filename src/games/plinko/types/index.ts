// Re-export shared types
export * from '../../../lib/games/shared/types/game';

// Import types for use in interfaces
import { PrizeBin } from '../../../lib/games/shared/types/game';

// Plinko-specific types
export interface PlinkoGameState {
  phase: 'ready' | 'dropping' | 'locking' | 'locked' | 'showing_result';
  score: number;
  recentWins: PrizeBin[];
  selectedPrize: PrizeBin | null;
  showModal: boolean;
}

export interface PlinkoConfig {
  boardWidth: number;
  boardHeight: number;
  gravity: number;
  pegRows: number;
  pegSpacing: number;
  ballRadius: number;
  reelSpeed: number;
  maxRecentWins: number;
}

export interface PegPosition {
  x: number;
  y: number;
  radius: number;
}

export interface BlackHole {
  x: number;
  y: number;
  radius: number;
  active: boolean;
}

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  landed: boolean;
  binIndex?: number;
}

export interface PrizeReel {
  offsetPx: number;
  widthPx: number;
  itemSpanPx: number;
  spinning: boolean;
  frozen: boolean;
}

// Re-export for backward compatibility
export type { PrizeBin, Rarity } from '../../../lib/games/shared/types/game';
