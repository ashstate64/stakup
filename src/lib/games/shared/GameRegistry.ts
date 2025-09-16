import React from 'react';

export interface GameDefinition {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  category: 'arcade' | 'casino' | 'puzzle' | 'strategy';
  minPlayers: number;
  maxPlayers: number;
  estimatedPlayTime: string;
  component: () => Promise<{ default: React.ComponentType<unknown> }>;
  isActive: boolean;
}

export class GameRegistry {
  private static games: Map<string, GameDefinition> = new Map();

  static register(game: GameDefinition): void {
    this.games.set(game.id, game);
  }

  static get(id: string): GameDefinition | undefined {
    return this.games.get(id);
  }

  static getAll(): GameDefinition[] {
    return Array.from(this.games.values());
  }

  static getActive(): GameDefinition[] {
    return this.getAll().filter(game => game.isActive);
  }

  static getByCategory(category: GameDefinition['category']): GameDefinition[] {
    return this.getAll().filter(game => game.category === category);
  }
}

// Register Plinko game
GameRegistry.register({
  id: 'plinko',
  name: 'Plinko Drop',
  description: 'Drop balls and win amazing prizes! Watch them bounce through pegs to land on incredible rewards.',
  thumbnail: '/images/games/plinko-thumbnail.png',
  category: 'arcade',
  minPlayers: 1,
  maxPlayers: 1,
  estimatedPlayTime: '2-5 minutes',
  component: () => import('../../../games/plinko/components/PlinkoGame'),
  isActive: true,
});

export default GameRegistry;
