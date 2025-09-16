export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'exotic';

export interface PrizeBin {
  id: string;
  name: string;
  value: number;
  probability: number;
  color: string;
  image?: string;
  description: string;
  position: { x: number; width: number };
  rarity?: Rarity;
}

export interface GameConfig {
  boardWidth: number;
  boardHeight: number;
  pegRows: number;
  pegSpacing: number;
  ballRadius: number;
  gravity: number;
  restitution: number;
  friction: number;
}

export interface GameState {
  isPlaying: boolean;
  ballPosition: { x: number; y: number };
  ballVelocity: { x: number; y: number };
  currentPrize: PrizeBin | null;
  score: number;
  ballsRemaining: number;
}

export interface Drop {
  id: string;
  userId: string;
  startX: number;
  seed: string;
  result: PrizeBin | null;
  timestamp: number;
  verified: boolean;
}

export interface User {
  id: string;
  username: string;
  balance: number;
  totalWinnings: number;
  gamesPlayed: number;
}

export interface GameSession {
  id: string;
  userId: string;
  drops: Drop[];
  totalSpent: number;
  totalWon: number;
  createdAt: number;
}
