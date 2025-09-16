'use client';

import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { PlinkoEngine } from '../engine/PlinkoEngine';
import { GAME_CONFIG, getAllPrizes } from '@/lib/games/shared/config';
import { PrizeSidebar } from './PrizeSidebar';
import { PrizeBin } from '../../../lib/games/shared/types/game';
import { motion } from 'framer-motion';
import { TopNav } from '../../../components/layout/TopNav';
import Image from 'next/image';

export function PlinkoGame() {
  const engineRef = useRef<PlinkoEngine | null>(null);
  const [gameState, setGameState] = useState({
    isPlaying: false,
    currentPrize: null as PrizeBin | null,
    score: 0,
  });
  const [engineReady, setEngineReady] = useState(false);
  const [recentWins, setRecentWins] = useState<PrizeBin[]>([]);
  const [cameraShake, setCameraShake] = useState(false);
  const [selectedPrize, setSelectedPrize] = useState<PrizeBin | null>(null);
  const [showModal, setShowModal] = useState(false);
  // const [lastWin, setLastWin] = useState<PrizeBin | null>(null); // Removed for now
  

  // canvas callback ref
  const canvasCallbackRef = useCallback((canvas: HTMLCanvasElement | null) => {
    if (!canvas) return;

    const initEngine = async () => {
      try {
        console.log('🔧 Initializing PlinkoEngine (v2.0 - Fixed Prize Matching)...');
        const physicsEngine = new PlinkoEngine(GAME_CONFIG);
        console.log('🔧 PlinkoEngine created, calling init...');
        await physicsEngine.init(canvas);
        console.log('🔧 Engine initialized successfully!');

        physicsEngine.setOnBallLand((prize: PrizeBin | null) => {
          // play score sound (non-blocking)
          const scoreSound = new Audio('/sounds/score.wav');
          scoreSound.volume = 0.3;
          void scoreSound.play().catch(() => {});

          if (prize && prize.value > 1000) {
            setCameraShake(true);
            setTimeout(() => setCameraShake(false), 500);
          }

          if (prize && prize.value > 0) {
            setRecentWins((prev) => [prize, ...prev.slice(0, 4)]);
          }

          // Set last win for reel highlighting - removed for now
          // setLastWin(prize);
          
          setGameState((prev) => ({
            ...prev,
            isPlaying: false,
            currentPrize: prize,
            score: prev.score + (prize?.value || 0),
          }));
        });

        engineRef.current = physicsEngine;
        console.log('🔧 Engine ready, setting state...');
        setEngineReady(true);
        console.log('✅ PlinkoEngine v2.0 fully initialized with fixed prize matching!');
      } catch (err) {
        console.error('🚨 Engine initialization failed:', err);
        console.error('Error details:', err);
      }
    };

    initEngine();
  }, []);

  useEffect(() => {
    return () => {
      engineRef.current?.destroy();
    };
  }, []);

  const dropBall = useCallback(() => {
    if (!engineRef.current || gameState.isPlaying) return;

    const clickSound = new Audio('/sounds/click.wav');
    clickSound.volume = 0.4;
    clickSound.play().catch(() => {});

    const seed = Math.random().toString(36).slice(2);
    engineRef.current.dropBall(GAME_CONFIG.boardWidth / 2, seed);
    setGameState((prev) => ({ ...prev, isPlaying: true, currentPrize: null }));
  }, [gameState.isPlaying]);

  const canDrop = useMemo(
    () => engineReady && !gameState.isPlaying,
    [engineReady, gameState.isPlaying]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-slate-900 to-gray-900 relative overflow-hidden">
      <TopNav />

      {/* Navigation spacer - exactly matches nav height */}
      <div className="h-16"></div>

      {/* Background */}
      <div className="absolute inset-0 opacity-10">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 25% 25%, #22d3ee 1px, transparent 1px), radial-gradient(circle at 75% 75%, #a855f7 1px, transparent 1px)',
            backgroundSize: 'clamp(50px, 10vw, 100px) clamp(50px, 10vw, 100px)',
            animation: 'float 20s ease-in-out infinite',
          }}
        />
      </div>

      {/* Mobile-First Layout */}
      <main className="w-full">
        {/* Board Section - Mobile Full Screen */}
        <section className="relative px-1 sm:px-4 md:px-6 lg:px-8 pt-16 sm:pt-20">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{
                opacity: 1,
                scale: 1,
                x: cameraShake ? [0, -2, 2, -2, 2, 0] : 0,
                y: cameraShake ? [0, -1, 1, -1, 1, 0] : 0,
              }}
              transition={{ duration: 0.5, delay: cameraShake ? 0 : 0.2 }}
              className="relative w-full bg-slate-900/80 backdrop-blur-xl rounded-none sm:rounded-lg lg:rounded-2xl p-1 sm:p-4 md:p-6 shadow-2xl border-0 sm:border border-slate-700/50"
            >
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-cyan-500/5 rounded-lg sm:rounded-2xl" />

            {/* HUD - Mobile Optimized */}
            <div className="absolute top-2 left-2 z-10 flex items-center gap-1.5 bg-black/70 backdrop-blur-sm rounded-lg px-2 py-1 border border-slate-700/50">
              <span className="text-sm">💰</span>
              <motion.span
                key={gameState.score}
                initial={{ scale: 1.1, color: '#10b981' }}
                animate={{ scale: 1, color: '#ffffff' }}
                transition={{ duration: 0.3 }}
                className="text-sm font-bold"
              >
                €{gameState.score.toLocaleString()}
              </motion.span>
            </div>

            {/* Canvas - Perfectly Centered */}
            <div className="flex justify-center items-center w-full">
              <canvas
                ref={canvasCallbackRef}
                width={GAME_CONFIG.boardWidth}
                height={GAME_CONFIG.boardHeight}
                className="rounded-none sm:rounded-lg border-0 sm:border border-emerald-500/30 bg-slate-900 shadow-xl touch-none"
                style={{
                  imageRendering: 'pixelated',
                  touchAction: 'manipulation',
                  width: '100%',
                  height: 'auto',
                  aspectRatio: `${GAME_CONFIG.boardWidth}/${GAME_CONFIG.boardHeight}`,
                  maxWidth: '100%',
                }}
              />
            </div>
          </motion.div>

          {/* Floating Drop Button - Thumb Reachable */}
          <div className="flex justify-center mt-4">
            <div className="relative">
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-slate-800 to-black border-2 border-slate-600 shadow-xl" />

                {canDrop && (
                  <>
                    <div className="absolute inset-0 rounded-full bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 animate-pulse" />
                    <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-emerald-400/10 to-cyan-400/10 animate-ping" />
                  </>
                )}

                <button
                  onClick={() => {
                    if (!canDrop) return;
                    const clunkSound = new Audio('/sounds/click.wav');
                    clunkSound.volume = 0.8;
                    void clunkSound.play().catch(() => {});
                    dropBall();
                  }}
                  disabled={!canDrop}
                  className={`relative w-14 h-14 sm:w-18 sm:h-18 rounded-full transition-all duration-150 transform ${
                    canDrop
                      ? 'bg-gradient-to-br from-emerald-400 via-emerald-500 to-emerald-600 hover:from-emerald-300 hover:via-emerald-400 hover:to-emerald-500 active:scale-95'
                      : 'bg-gradient-to-br from-slate-600 to-slate-800 cursor-not-allowed opacity-50'
                  }`}
                  style={{
                    boxShadow: canDrop
                      ? '0 0 20px rgba(16, 185, 129, 0.6), inset 0 2px 4px rgba(255, 255, 255, 0.2), inset 0 -1px 2px rgba(0, 0, 0, 0.2)'
                      : 'inset 0 2px 4px rgba(0, 0, 0, 0.5)',
                  }}
                  aria-label={gameState.isPlaying ? 'Dropping' : 'Drop'}
                >
                  <div className="absolute inset-1 rounded-full bg-gradient-to-br from-white/20 via-white/5 to-transparent" />
                  <div className="flex flex-col items-center justify-center h-full">
                    <span className="text-xl sm:text-2xl drop-shadow-lg">⚡</span>
                    <span className="text-[9px] sm:text-xs font-black text-white uppercase tracking-wider drop-shadow-lg">
                      DROP
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Recent Wins */}
        {recentWins.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 sm:mt-8 bg-slate-900/70 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-slate-700/50 p-3 sm:p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <h3 className="text-lg font-bold text-white">Recent Wins</h3>
              <div className="flex-1 h-px bg-slate-700" />
            </div>

            <div className="flex gap-2 sm:gap-4 overflow-x-auto pb-2">
              {recentWins.map((win, index) => (
                <motion.div
                  key={`${win.id}-${index}`}
                  initial={{ scale: 0, x: 50 }}
                  animate={{ scale: 1, x: 0 }}
                  exit={{ scale: 0, x: -50 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="flex-shrink-0 bg-slate-800/60 rounded-lg sm:rounded-xl p-2 sm:p-3 border border-slate-600/50 min-w-[80px] sm:min-w-[100px] hover:bg-slate-800/80 transition-colors cursor-pointer"
                  onClick={() => {
                    setSelectedPrize(win);
                    setShowModal(true);
                  }}
                >
                  <div className="relative w-12 h-12 sm:w-16 sm:h-16 mb-1 sm:mb-2 flex items-center justify-center bg-black/30 rounded-md sm:rounded-lg overflow-hidden">
                    <Image
                      src={win.image || (win.name === '€1 Voucher' ? '/images/voucher.png' : '/images/placeholder.png')}
                      alt={win.name}
                      fill
                      sizes="64px"
                      className="object-contain brightness-110"
                    />
                  </div>

                  <div className="text-center">
                    <p className="text-white text-[10px] sm:text-xs font-bold mb-0.5 sm:mb-1">€{win.value}</p>
                    <p className="text-slate-400 text-[9px] sm:text-xs truncate">{win.name.split(' ').slice(0, 2).join(' ')}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

          </div>
        </section>

      </main>

      {/* Treasure Vault - Full Screen */}
      <section className="w-full bg-slate-900/20 mt-4 sm:mt-8 lg:mt-12 py-6 sm:py-8 lg:py-12">
        <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 lg:px-6">
            <div className="text-center mb-4 sm:mb-6">
              <h3 className="text-xl sm:text-2xl lg:text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-500 to-yellow-400 bg-clip-text text-transparent mb-1 sm:mb-2">
                TREASURE VAULT
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm lg:text-base">Authentic Nike Jordan Collection</p>
            </div>

          {/* Mobile & Tablet: Carousels per rarity */}
          <div className="block lg:hidden space-y-4 sm:space-y-6">
            {(['exotic', 'mythic', 'legendary', 'epic', 'rare', 'uncommon', 'common'] as const).map((rarity) => {
              const items = getAllPrizes().filter(p => p.rarity === rarity);
              if (!items.length) return null;
              
              const rarityColors = {
                exotic: { bg: 'bg-cyan-500', text: 'text-cyan-400' },
                mythic: { bg: 'bg-orange-500', text: 'text-orange-400' },
                legendary: { bg: 'bg-yellow-500', text: 'text-yellow-400' },
                epic: { bg: 'bg-purple-500', text: 'text-purple-400' },
                rare: { bg: 'bg-blue-500', text: 'text-blue-400' },
                uncommon: { bg: 'bg-green-500', text: 'text-green-400' },
                common: { bg: 'bg-gray-500', text: 'text-gray-400' },
              };

              return (
                <div key={rarity}>
                  <div className="flex items-center gap-2 mb-3 px-2">
                    <div className={`w-3 h-3 rounded-full ${rarityColors[rarity].bg}`} />
                    <h4 className={`font-bold uppercase text-sm tracking-wider ${rarityColors[rarity].text}`}>
                      {rarity}
                    </h4>
                    <div className="text-slate-500 text-xs">({items.length})</div>
                  </div>
                  
                  <div className="overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-2">
                    <div className="flex gap-2 sm:gap-3 px-2 pb-2">
                      {items.map((prize) => (
                        <div
                          key={prize.id}
                          className="snap-start shrink-0 w-[42vw] sm:w-[32vw] md:w-[28vw]"
                          onClick={() => {
                            setSelectedPrize(prize);
                            setShowModal(true);
                          }}
                        >
                          <div className="relative bg-slate-900/90 rounded-lg sm:rounded-xl border border-slate-700/50 overflow-hidden cursor-pointer hover:bg-slate-900 transition-colors">
                            {/* Rarity border */}
                            <div className={`absolute top-0 left-0 w-full h-0.5 sm:h-1 ${rarityColors[rarity].bg}`} />
                            
                            {/* Image */}
                            <div className="relative w-full aspect-square bg-black/40">
                              <Image
                                src={prize.image || '/images/placeholder.png'}
                                alt={prize.name}
                                fill
                                sizes="(max-width: 640px) 42vw, (max-width: 768px) 32vw, (max-width: 1024px) 28vw, 200px"
                                className="object-contain p-2 sm:p-3"
                                loading="lazy"
                              />
                            </div>
                            
                            {/* Content */}
                            <div className="p-2 sm:p-3">
                              <h5 className="text-white font-bold text-xs sm:text-sm leading-tight line-clamp-2 mb-1">
                                {prize.name}
                              </h5>
                              <div className={`font-black text-sm sm:text-base ${rarityColors[rarity].text}`}>
                                €{prize.value >= 1000 ? `${(prize.value / 1000).toFixed(1)}K` : prize.value}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Large Desktop: Original Grid */}
          <div className="hidden lg:block">
            <div className="flex items-center justify-center gap-3 text-xs bg-slate-800/30 rounded-full px-6 py-2 border border-slate-700/50 mx-auto w-fit mb-8">
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-cyan-400" /><span className="text-slate-400 font-medium">EXOTIC</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-orange-500" /><span className="text-slate-400 font-medium">MYTHIC</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-yellow-500" /><span className="text-slate-400 font-medium">LEGENDARY</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-purple-500" /><span className="text-slate-400 font-medium">EPIC</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-blue-500" /><span className="text-slate-400 font-medium">RARE</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-green-500" /><span className="text-slate-400 font-medium">UNCOMMON</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-gray-500" /><span className="text-slate-400 font-medium">COMMON</span></div>
            </div>

            <div className="grid grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-8">
              {getAllPrizes()
                .sort((a, b) => {
                  const rarityOrder = { exotic: 7, mythic: 6, legendary: 5, epic: 4, rare: 3, uncommon: 2, common: 1 } as const;
                  const aR = rarityOrder[a.rarity as keyof typeof rarityOrder] || 0;
                  const bR = rarityOrder[b.rarity as keyof typeof rarityOrder] || 0;
                  if (aR !== bR) return bR - aR;
                  return b.value - a.value;
                })
                .map((prize, index) => (
                  <motion.div
                    key={prize.id}
                    initial={{ opacity: 0, y: 30, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      duration: 0.5,
                      delay: 0.8 + index * 0.02,
                    }}
                    className="group relative w-full"
                  >
                    <div
                      onClick={() => {
                        setSelectedPrize(prize);
                        setShowModal(true);
                      }}
                      className="relative bg-slate-900/95 backdrop-blur-sm rounded-xl lg:rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 shadow-lg hover:shadow-2xl border border-slate-700/50 w-full h-[240px] lg:h-[280px]"
                    >
                      {/* Rarity Top Border */}
                      <div
                        className="absolute top-0 left-0 w-full h-2 z-10"
                        style={{
                          backgroundColor:
                            prize.rarity === 'exotic'
                              ? '#22d3ee'
                              : prize.rarity === 'mythic'
                              ? '#ff8c00'
                              : prize.rarity === 'legendary'
                              ? '#ffa500'
                              : prize.rarity === 'epic'
                              ? '#9333ea'
                              : prize.rarity === 'rare'
                              ? '#3b82f6'
                              : prize.rarity === 'uncommon'
                              ? '#22c55e'
                              : '#9ca3af',
                        }}
                      />

                      <div className="flex h-full pt-2">
                        <div className="w-1/2 h-full flex items-center justify-center bg-black/50 relative overflow-hidden">
                          <Image
                            src={prize.image || '/images/placeholder.png'}
                            alt={prize.name}
                            fill
                            sizes="(max-width: 768px) 160px, (max-width: 1024px) 180px, 220px"
                            className="object-contain brightness-[1.15] contrast-[1.1] p-3 lg:p-4"
                            loading="lazy"
                          />
                        </div>

                        <div className="w-1/2 h-full p-3 lg:p-4 flex flex-col justify-between relative">
                          <div className="flex justify-end mb-2">
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              prize.rarity === 'exotic' ? 'bg-cyan-500/30 border-cyan-400' :
                              prize.rarity === 'mythic' ? 'bg-orange-500/30 border-orange-400' :
                              prize.rarity === 'legendary' ? 'bg-yellow-500/30 border-yellow-400' :
                              prize.rarity === 'epic' ? 'bg-purple-500/30 border-purple-400' :
                              prize.rarity === 'rare' ? 'bg-blue-500/30 border-blue-400' :
                              prize.rarity === 'uncommon' ? 'bg-green-500/30 border-green-400' :
                              'bg-gray-500/30 border-gray-400'
                            }`}>
                              <div className="w-2 h-2 rounded-full" style={{
                                backgroundColor: prize.rarity === 'exotic' ? '#22d3ee' :
                                prize.rarity === 'mythic' ? '#ff8c00' :
                                prize.rarity === 'legendary' ? '#ffa500' :
                                prize.rarity === 'epic' ? '#9333ea' :
                                prize.rarity === 'rare' ? '#3b82f6' :
                                prize.rarity === 'uncommon' ? '#22c55e' : '#9ca3af'
                              }} />
                            </div>
                          </div>

                          <div className="flex-1 flex flex-col justify-center min-h-0">
                            <h4 className="text-white font-bold text-base lg:text-lg leading-tight mb-3 line-clamp-4">
                              {prize.name}
                            </h4>
                          </div>

                          <div className="text-right">
                            <div className={`font-black text-xl lg:text-2xl ${
                              prize.rarity === 'exotic' ? 'text-cyan-300' :
                              prize.rarity === 'mythic' ? 'text-orange-300' :
                              prize.rarity === 'legendary' ? 'text-yellow-300' :
                              prize.rarity === 'epic' ? 'text-purple-300' :
                              prize.rarity === 'rare' ? 'text-blue-300' :
                              prize.rarity === 'uncommon' ? 'text-green-300' : 'text-gray-400'
                            }`}>
                              €{prize.value >= 1000 ? `${(prize.value / 1000).toFixed(1)}K` : prize.value}
                            </div>
                          </div>
                        </div>
                      </div>

                      {(prize.rarity === 'rare' || prize.rarity === 'epic' || prize.rarity === 'legendary' || prize.rarity === 'mythic' || prize.rarity === 'exotic') && (
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1500 ease-out pointer-events-none" />
                      )}
                    </div>
                  </motion.div>
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* Prize Detail Sidebar */}
      <PrizeSidebar
        prize={selectedPrize}
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedPrize(null);
        }}
      />
    </div>
  );
}

// Default export for dynamic imports
export default PlinkoGame;
