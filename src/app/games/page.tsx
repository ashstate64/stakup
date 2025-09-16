'use client';

import { GameRegistry } from '@/lib/games/shared/GameRegistry';
import { TopNav } from '@/components/layout/TopNav';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function GamesPage() {
  const activeGames = GameRegistry.getActive();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <TopNav />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-black text-white mb-4">
            Game Arcade
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            Choose your adventure! Drop, spin, and win amazing prizes across our collection of exciting games.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {activeGames.map((game, index) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link href={`/games/${game.id}`}>
                <div className="group relative bg-slate-900/90 backdrop-blur-sm rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:-translate-y-2 shadow-xl hover:shadow-2xl border border-slate-700/50">
                  
                  {/* Game Thumbnail */}
                  <div className="relative h-48 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-6xl opacity-20">🎮</div>
                    </div>
                    
                    {/* Category Badge */}
                    <div className="absolute top-4 right-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${
                        game.category === 'arcade' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' :
                        game.category === 'casino' ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
                        game.category === 'puzzle' ? 'bg-green-500/20 text-green-300 border border-green-500/30' :
                        'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      }`}>
                        {game.category}
                      </span>
                    </div>
                  </div>

                  {/* Game Info */}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-300 transition-colors">
                      {game.name}
                    </h3>
                    <p className="text-slate-400 text-sm leading-relaxed mb-4">
                      {game.description}
                    </p>
                    
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{game.minPlayers === game.maxPlayers ? `${game.minPlayers} Player` : `${game.minPlayers}-${game.maxPlayers} Players`}</span>
                      <span>{game.estimatedPlayTime}</span>
                    </div>
                  </div>

                  {/* Hover Glow Effect */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 rounded-2xl" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {activeGames.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🎮</div>
            <h3 className="text-2xl font-bold text-slate-400 mb-2">No Games Available</h3>
            <p className="text-slate-500">Check back soon for exciting new games!</p>
          </div>
        )}
      </main>
    </div>
  );
}
