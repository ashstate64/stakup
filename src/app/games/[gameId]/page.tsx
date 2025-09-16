'use client';

import { GameRegistry } from '@/lib/games/shared/GameRegistry';
import { notFound } from 'next/navigation';
import { Suspense, lazy } from 'react';

interface GamePageProps {
  params: {
    gameId: string;
  };
}

export default function GamePage({ params }: GamePageProps) {
  const game = GameRegistry.get(params.gameId);
  
  if (!game || !game.isActive) {
    notFound();
  }

  // Dynamically import the game component
  const GameComponent = lazy(() => game.component());

  return (
    <Suspense 
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-white">Loading {game.name}...</h2>
            <p className="text-slate-400 mt-2">Get ready for an amazing experience!</p>
          </div>
        </div>
      }
    >
      <GameComponent />
    </Suspense>
  );
}
