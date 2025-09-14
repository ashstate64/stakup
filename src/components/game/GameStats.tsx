import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';

interface GameStatsProps {
  score: number;
  ballsRemaining: number;
}

export const GameStats = React.memo<GameStatsProps>(({ score, ballsRemaining }) => {
  const [displayScore, setDisplayScore] = useState(0);
  
  // Animate score counting up
  useEffect(() => {
    if (score !== displayScore) {
      const increment = Math.ceil((score - displayScore) / 10);
      const timer = setInterval(() => {
        setDisplayScore(prev => {
          const next = prev + increment;
          if (next >= score) {
            clearInterval(timer);
            return score;
          }
          return next;
        });
      }, 50);
      return () => clearInterval(timer);
    }
  }, [score, displayScore]);

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-slate-900/80 backdrop-blur-xl rounded-2xl p-6 shadow-2xl border border-slate-700/50"
    >
      <div className="flex items-center gap-3 mb-6">
        <TrendingUp className="w-5 h-5 text-emerald-400" />
        <h2 className="text-lg font-semibold text-white">Stats</h2>
      </div>
      
      <div className="space-y-4">
        <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-slate-300 font-medium">Winnings</span>
            <motion.span 
              className="text-emerald-400 text-xl font-bold"
              key={displayScore}
              initial={{ scale: 1.2, color: '#ffd700' }}
              animate={{ scale: 1, color: '#10b981' }}
              transition={{ duration: 0.3 }}
            >
              ${displayScore.toLocaleString()}
            </motion.span>
          </div>
        </div>

        <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-300 font-medium">Balls</span>
            <span className="text-cyan-400 text-xl font-bold">{ballsRemaining}</span>
          </div>
          
          {/* Progress bar for next guaranteed prize */}
          <div className="w-full bg-slate-700 rounded-full h-2">
            <motion.div 
              className="bg-gradient-to-r from-cyan-400 to-emerald-400 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((10 - ballsRemaining) / 10) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <p className="text-xs text-slate-400 mt-1 text-center">
            {ballsRemaining > 5 ? 'Building streak...' : ballsRemaining > 2 ? 'Getting close!' : 'Final balls!'}
          </p>
        </div>
      </div>

      <div className="mt-6 p-4 bg-slate-800/30 rounded-xl border border-slate-700/50">
        <p className="text-slate-400 text-sm text-center">
          Click to drop • Win prizes
        </p>
      </div>
    </motion.div>
  );
});

GameStats.displayName = 'GameStats';
