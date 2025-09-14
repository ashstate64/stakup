'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { WorkingPhysicsEngine } from '@/lib/game/working-physics';
import { GAME_CONFIG, PRIZE_BINS, getAllPrizes } from '@/lib/game/config';
import { Button } from '@/components/ui/Button';
import { PrizeDisplay } from './PrizeDisplay';
import { GameStats } from './GameStats';
import { PrizeSidebar } from './PrizeSidebar';
import { PrizeBin } from '@/types/game';
import { Star } from 'lucide-react';
import { motion } from 'framer-motion';
import Image from 'next/image';

export function WorkingPlinko() {
  const engineRef = useRef<WorkingPhysicsEngine | null>(null);
  const [gameState, setGameState] = useState({
    isPlaying: false,
    currentPrize: null as PrizeBin | null,
    score: 0,
    ballsRemaining: 10,
  });
  const [engineReady, setEngineReady] = useState(false);
  const [recentWins, setRecentWins] = useState<PrizeBin[]>([]);
  const [cameraShake, setCameraShake] = useState(false);
  const [selectedPrize, setSelectedPrize] = useState<PrizeBin | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Use callback ref instead of useRef to ensure we get the canvas when it mounts
  const canvasCallbackRef = useCallback((canvas: HTMLCanvasElement | null) => {
    if (!canvas) return;

    console.log('✅ Canvas mounted via callback ref!');
    
    // Initialize asynchronously
    const initEngine = async () => {
      try {
        console.log('Initializing physics engine...');
        const engine = new WorkingPhysicsEngine(GAME_CONFIG);
        await engine.init(canvas);
        
        engine.setOnBallLand((prize) => {
          console.log('Ball landed:', prize?.name);
          
          // Play score sound
          const scoreSound = new Audio('/sounds/score.wav');
          scoreSound.volume = 0.3;
          scoreSound.play().catch(() => {});
          
          // Add camera shake effect for big wins
          if (prize && prize.value > 1000) {
            setCameraShake(true);
            setTimeout(() => setCameraShake(false), 500);
          }
          
          // Add to recent wins history
          if (prize && prize.value > 0) {
            setRecentWins(prev => [prize, ...prev.slice(0, 4)]);
          }
          
          setGameState(prev => ({
            ...prev,
            isPlaying: false,
            currentPrize: prize,
            score: prev.score + (prize?.value || 0),
            ballsRemaining: Math.max(0, prev.ballsRemaining - 1),
          }));
        });

        engineRef.current = engine;
        setEngineReady(true);
        console.log('🎮 Physics engine ready!');
      } catch (error) {
        console.error('❌ Engine init failed:', error);
      }
    };
    
    initEngine();
  }, []);

  useEffect(() => {
    return () => {
      if (engineRef.current) {
        engineRef.current.destroy();
      }
    };
  }, []);

  const dropBall = useCallback(() => {
    if (!engineRef.current || gameState.isPlaying || gameState.ballsRemaining <= 0) return;

    // Play click sound
    const clickSound = new Audio('/sounds/click.wav');
    clickSound.volume = 0.4;
    clickSound.play().catch(() => {}); // Ignore errors if sound fails

    const seed = Math.random().toString(36).substring(2, 15);
    
    // Always drop from center - engine handles randomness
    engineRef.current.dropBall(GAME_CONFIG.boardWidth / 2, seed);
    setGameState(prev => ({
      ...prev,
      isPlaying: true,
      currentPrize: null,
    }));
  }, [gameState.isPlaying, gameState.ballsRemaining]);

  // Remove user control over drop position - always drop from center with randomness

  const resetGame = useCallback(() => {
    setGameState({
      isPlaying: false,
      currentPrize: null,
      score: 0,
      ballsRemaining: 10,
    });
  }, []);

  const canDrop = engineReady && gameState.ballsRemaining > 0 && !gameState.isPlaying;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-slate-900 to-gray-900 relative overflow-hidden">
      {/* Animated background grid */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, #22d3ee 2px, transparent 2px), radial-gradient(circle at 75% 75%, #a855f7 2px, transparent 2px)`,
          backgroundSize: '100px 100px',
          animation: 'float 20s ease-in-out infinite'
        }}></div>
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto p-6">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center mb-8">
            <Image 
              src="/logo.png" 
              alt="StakUp" 
              width={160}
              height={80}
              className="h-16 md:h-20"
              style={{ width: 'auto', height: 'auto' }}
              priority
            />
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Game Stats */}
          <div className="lg:col-span-1 order-1">
            <GameStats 
              score={gameState.score}
              ballsRemaining={gameState.ballsRemaining}
            />
          </div>

          {/* Game Board */}
          <div className="lg:col-span-2 order-2">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ 
                opacity: 1, 
                scale: 1,
                x: cameraShake ? [0, -2, 2, -2, 2, 0] : 0,
                y: cameraShake ? [0, -1, 1, -1, 1, 0] : 0
              }}
              transition={{ 
                duration: cameraShake ? 0.5 : 0.5,
                delay: cameraShake ? 0 : 0.2
              }}
              className="relative bg-slate-900/80 backdrop-blur-xl rounded-2xl p-6 shadow-2xl border border-slate-700/50"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-cyan-500/5 rounded-2xl"></div>
              
              {/* Canvas */}
              <canvas
                ref={canvasCallbackRef}
                width={GAME_CONFIG.boardWidth}
                height={GAME_CONFIG.boardHeight}
                className="relative w-full h-auto rounded-xl border-2 border-emerald-500/30 bg-slate-900 shadow-2xl"
                style={{ 
                  maxWidth: '100%',
                  aspectRatio: `${GAME_CONFIG.boardWidth}/${GAME_CONFIG.boardHeight}`
                }}
              />
              
              {/* Game controls */}
              <div className="mt-6 flex gap-4 justify-center">
                <Button
                  onClick={dropBall}
                  disabled={!canDrop}
                  className={`relative overflow-hidden bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 disabled:from-slate-600 disabled:to-slate-700 text-white font-bold py-4 px-12 rounded-2xl shadow-2xl transition-all duration-300 transform hover:scale-110 disabled:hover:scale-100 ${
                    canDrop ? 'neon-glow shimmer' : ''
                  }`}
                  style={{ 
                    boxShadow: canDrop ? '0 0 30px rgba(16, 185, 129, 0.6), 0 0 60px rgba(6, 182, 212, 0.4)' : 'none'
                  }}
                >
                  <span className="relative z-10">
                    {gameState.isPlaying ? 'DROPPING...' : 'DROP BALL'}
                  </span>
                </Button>
                
                <Button
                  onClick={resetGame}
                  variant="outline"
                  className="border-2 border-slate-500 text-slate-300 hover:bg-slate-700 hover:text-white hover:border-slate-400 py-4 px-8 rounded-2xl transition-all duration-300 transform hover:scale-105"
                >
                  RESET
                </Button>
              </div>
            </motion.div>
          </div>

          {/* Prize Display */}
          <div className="lg:col-span-1 order-3">
            <PrizeDisplay 
              currentPrize={gameState.currentPrize}
              prizeBins={PRIZE_BINS}
            />
          </div>
        </div>

        {/* Recent Wins History Reel */}
        {recentWins.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-6 bg-slate-900/60 backdrop-blur-sm rounded-xl border border-slate-700/50 p-4"
          >
            <h3 className="text-lg font-semibold text-white mb-3 text-center">🔥 Recent Wins</h3>
            <div className="flex gap-3 justify-center overflow-x-auto">
              {recentWins.map((win, index) => (
                <motion.div
                  key={`${win.id}-${index}`}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="flex-shrink-0 bg-slate-800/50 rounded-lg p-3 border border-slate-600/50 min-w-[80px]"
                >
                  {win.image ? (
                    <div className="w-12 h-12 mb-2 flex items-center justify-center bg-black/20 rounded">
                      <img 
                        src={win.image} 
                        alt={win.name}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                  ) : (
                    <div 
                      className="w-12 h-12 mb-2 rounded flex items-center justify-center"
                      style={{ backgroundColor: win.color + '40' }}
                    >
                      <div 
                        className="w-6 h-6 rounded-full"
                        style={{ backgroundColor: win.color }}
                      />
                    </div>
                  )}
                  <p className="text-white text-xs font-bold text-center">${win.value}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Jordan Prize Vault - Like HypeDrop */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12"
        >
          <div className="text-center mb-8">
            <h3 className="text-4xl font-bold bg-gradient-to-r from-red-400 via-orange-500 to-yellow-400 bg-clip-text text-transparent mb-2">
              JORDAN VAULT
            </h3>
            <p className="text-slate-400">Authentic Nike Jordan Collection</p>
          </div>
          
          {/* Display all prizes from all rarity pools */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {getAllPrizes().map((prize, index) => (
                <motion.div 
                  key={prize.id}
                  initial={{ opacity: 0, y: 20, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.4, delay: 0.6 + index * 0.02 }}
                  className="group relative"
                >
                  <div 
                    onClick={() => {
                      setSelectedPrize(prize);
                      setShowModal(true);
                    }}
                    className={`relative overflow-hidden rounded-2xl p-3 transition-all duration-500 hover:scale-105 hover:-translate-y-1 cursor-pointer ${
                    prize.rarity === 'mythic' 
                      ? 'bg-gradient-to-br from-orange-500/40 to-red-500/40 border-2 border-orange-400 shadow-2xl shadow-orange-500/40' 
                      : prize.rarity === 'legendary'
                      ? 'bg-gradient-to-br from-yellow-500/40 to-orange-500/40 border-2 border-yellow-400 shadow-2xl shadow-yellow-500/30'
                      : prize.rarity === 'epic'
                      ? 'bg-gradient-to-br from-purple-500/40 to-pink-500/40 border-2 border-purple-400 shadow-xl shadow-purple-500/30'
                      : prize.rarity === 'rare'
                      ? 'bg-gradient-to-br from-blue-500/40 to-cyan-500/40 border-2 border-blue-400 shadow-lg shadow-blue-500/20'
                      : prize.rarity === 'uncommon'
                      ? 'bg-gradient-to-br from-green-500/40 to-emerald-500/40 border-2 border-green-400 shadow-lg shadow-green-500/20'
                      : 'bg-gradient-to-br from-slate-700/60 to-slate-800/60 border border-slate-500'
                  }`}>
                    
                    {/* Large Jordan Image */}
                    {prize.image ? (
                      <div className="w-full h-24 mb-3 flex items-center justify-center bg-black/60 rounded-xl border border-white/40 p-2">
                        <img 
                          src={prize.image} 
                          alt={prize.name}
                          className="max-w-full max-h-full object-contain filter brightness-110 contrast-105 drop-shadow-xl"
                        />
                      </div>
                    ) : (
                      <div className="w-full h-24 mb-3 flex items-center justify-center bg-black/60 rounded-xl border border-white/40">
                        <div className="text-center">
                          <div className="text-2xl mb-1">💳</div>
                          <p className="text-xs text-white">Voucher</p>
                        </div>
                      </div>
                    )}
                    
                    {/* Rarity Badge with Probability */}
                    <div className="flex items-center justify-between mb-2">
                      <div className={`text-xs font-bold px-2 py-1 rounded-full ${
                        prize.rarity === 'mythic' ? 'bg-orange-500/30 text-orange-300 border border-orange-500/50' :
                        prize.rarity === 'legendary' ? 'bg-yellow-500/30 text-yellow-300 border border-yellow-500/50' :
                        prize.rarity === 'epic' ? 'bg-purple-500/30 text-purple-300 border border-purple-500/50' :
                        prize.rarity === 'rare' ? 'bg-blue-500/30 text-blue-300 border border-blue-500/50' :
                        prize.rarity === 'uncommon' ? 'bg-green-500/30 text-green-300 border border-green-500/50' :
                        'bg-gray-500/30 text-gray-300 border border-gray-500/50'
                      }`}>
                        {prize.rarity?.toUpperCase()}
                      </div>
                      
                      {/* Exact HypeDrop Probability */}
                      {'probability' in prize && (
                        <div className="text-xs text-slate-400 font-bold">
                          {(prize.probability * 100).toFixed(prize.probability < 0.001 ? 4 : prize.probability < 0.01 ? 3 : prize.probability < 0.1 ? 2 : 1)}%
                        </div>
                      )}
                    </div>
                    
                    <h4 className="text-white font-bold text-sm text-center leading-tight mb-2">
                      {prize.name}
                    </h4>
                    
                    <div className={`text-center font-black text-lg ${
                      prize.rarity === 'mythic' ? 'text-orange-300' : 
                      prize.rarity === 'legendary' ? 'text-yellow-300' : 
                      prize.rarity === 'epic' ? 'text-purple-300' : 
                      prize.rarity === 'rare' ? 'text-blue-300' :
                      prize.rarity === 'uncommon' ? 'text-green-300' : 'text-slate-400'
                    }`}>
                      €{prize.value.toLocaleString()}
                    </div>
                    
                    {/* Shimmer effect */}
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/10 via-transparent to-transparent rounded-2xl pointer-events-none shimmer"></div>
                    
                    {/* Premium badge for high-value */}
                    {prize.value > 1000 && (
                      <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                        <Star className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>
                </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
      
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
