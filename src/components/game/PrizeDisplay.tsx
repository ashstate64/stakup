import React from 'react';
import { PrizeBin } from '@/types/game';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Sparkles, Target } from 'lucide-react';

interface PrizeDisplayProps {
  currentPrize: PrizeBin | null;
  prizeBins: PrizeBin[];
}

export const PrizeDisplay = React.memo<PrizeDisplayProps>(({ currentPrize, prizeBins }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="bg-slate-900/80 backdrop-blur-xl rounded-2xl p-6 shadow-2xl border border-slate-700/50"
    >
      <div className="flex items-center gap-3 mb-6">
        <Trophy className="w-5 h-5 text-amber-400" />
        <h2 className="text-lg font-semibold text-white">Prize</h2>
      </div>
      
      <AnimatePresence mode="wait">
        {currentPrize ? (
          <motion.div
            key={currentPrize.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            {/* Large Hero Product Image like HypeDrop */}
            <div className="relative w-full h-64 rounded-2xl mb-6 overflow-hidden border-2 border-white/30 bg-gradient-to-br from-black/50 to-slate-900/50">
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent"></div>
              
              {currentPrize.image ? (
                <div className="relative w-full h-full flex items-center justify-center p-4">
                  <img 
                    src={currentPrize.image} 
                    alt={currentPrize.name}
                    className="max-w-full max-h-full object-contain filter brightness-110 contrast-105 drop-shadow-2xl"
                  />
                  
                  {/* Rarity Badge Overlay */}
                  <div className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold border ${
                    currentPrize.rarity === 'mythic' ? 'bg-orange-500/20 text-orange-400 border-orange-500/50' :
                    currentPrize.rarity === 'legendary' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50' :
                    currentPrize.rarity === 'epic' ? 'bg-purple-500/20 text-purple-400 border-purple-500/50' :
                    currentPrize.rarity === 'rare' ? 'bg-blue-500/20 text-blue-400 border-blue-500/50' :
                    currentPrize.rarity === 'uncommon' ? 'bg-green-500/20 text-green-400 border-green-500/50' :
                    'bg-gray-500/20 text-gray-400 border-gray-500/50'
                  }`}>
                    {currentPrize.rarity?.toUpperCase()}
                  </div>
                  
                  {/* Sparkle Effect for High Value */}
                  {currentPrize.value > 1000 && (
                    <div className="absolute top-3 right-3">
                      <Sparkles className="w-8 h-8 text-yellow-400 animate-pulse drop-shadow-lg" />
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center">
                    <Sparkles className="w-16 h-16 text-slate-500 mx-auto mb-4" />
                    <p className="text-slate-400">€1 Voucher</p>
                  </div>
                </div>
              )}
            </div>
            
            <h3 className="text-lg font-bold text-white mb-2">
              {currentPrize.name}
            </h3>
            
            <p className="text-slate-400 text-sm mb-4 leading-relaxed">
              {currentPrize.description}
            </p>
            
            {currentPrize.value > 0 ? (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3">
                <div className="text-emerald-400 font-bold text-lg text-center">
                  ${currentPrize.value.toLocaleString()}
                </div>
              </div>
            ) : (
              <div className="bg-slate-500/10 border border-slate-500/30 rounded-xl p-3">
                <p className="text-slate-400 text-center text-sm">
                  Try again
                </p>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="no-prize"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-8"
          >
            <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
              <Target className="w-6 h-6 text-slate-500" />
            </div>
            <p className="text-slate-400 text-sm">Drop a ball</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-6 p-4 bg-slate-800/30 rounded-xl border border-slate-700/50">
        <h3 className="text-sm font-medium text-slate-300 mb-3">Prizes</h3>
        <div className="space-y-1 max-h-40 overflow-y-auto">
          {prizeBins
            .filter(bin => bin.value > 0)
            .sort((a, b) => b.value - a.value)
            .map((bin) => (
              <div 
                key={bin.id}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-700/30 transition-colors duration-200"
              >
                <span className="text-white text-xs font-medium truncate">
                  {bin.name}
                </span>
                <span className="text-slate-400 text-xs">
                  ${bin.value.toLocaleString()}
                </span>
              </div>
            ))}
        </div>
      </div>
    </motion.div>
  );
});

PrizeDisplay.displayName = 'PrizeDisplay';
