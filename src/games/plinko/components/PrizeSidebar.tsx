'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Info, Package, Truck, Shield } from 'lucide-react';
import { PrizeBin } from '../../../lib/games/shared/types/game';
import Image from 'next/image';

interface PrizeSidebarProps {
  prize: PrizeBin | null;
  isOpen: boolean;
  onClose: () => void;
}

export function PrizeSidebar({ prize, isOpen, onClose }: PrizeSidebarProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Subtle backdrop - doesn't block game view */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 z-40"
            onClick={onClose}
          />
          
          {/* Sidebar - Full height from top to bottom */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 h-full w-full sm:w-80 lg:w-96 max-w-md bg-slate-900/98 backdrop-blur-xl border-l border-slate-700/50 shadow-2xl z-50 overflow-y-auto"
            data-sidebar
          >
            {/* Header */}
            <div className="sticky top-0 bg-slate-900/95 backdrop-blur-xl border-b border-slate-700/50 p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">Prize Details</h2>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-slate-800 rounded-lg transition-colors group"
                >
                  <X className="w-5 h-5 text-slate-400 group-hover:text-white" />
                </button>
              </div>
            </div>

            {/* Content */}
            {prize && (
              <div className="p-4 space-y-6">
                {/* Responsive Hero Product Image */}
                <div className="relative w-full h-48 sm:h-64 lg:h-72 rounded-xl overflow-hidden bg-gradient-to-br from-black/60 to-slate-800/60 border border-slate-600/50">
                  {prize.image ? (
                    <Image 
                      src={prize.image} 
                      alt={prize.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 400px"
                      className="object-contain brightness-115 contrast-110 drop-shadow-2xl p-3 sm:p-4"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-4xl sm:text-6xl mb-2 sm:mb-4">💳</div>
                        <p className="text-slate-400 text-sm sm:text-lg">HypeDrop Voucher</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Responsive Value Badge */}
                  <div className="absolute top-2 sm:top-4 right-2 sm:right-4 bg-black/90 backdrop-blur-sm rounded-lg sm:rounded-xl px-2 sm:px-4 py-1 sm:py-2 border border-white/30">
                    <div className={`text-sm sm:text-xl font-black ${
                      prize.rarity === 'mythic' ? 'text-orange-300' : 
                      prize.rarity === 'legendary' ? 'text-yellow-300' : 
                      prize.rarity === 'epic' ? 'text-purple-300' : 
                      prize.rarity === 'rare' ? 'text-blue-300' :
                      prize.rarity === 'uncommon' ? 'text-green-300' : 'text-slate-400'
                    }`}>
                      €{prize.value.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Product Title & Rarity */}
                <div className="space-y-3">
                  <h3 className="text-2xl font-bold text-white leading-tight">
                    {prize.name}
                  </h3>
                  
                  <div className="flex items-center justify-between">
                    <div className={`px-4 py-2 rounded-full text-sm font-bold border ${
                      prize.rarity === 'mythic' ? 'bg-orange-500/20 text-orange-400 border-orange-500/50' :
                      prize.rarity === 'legendary' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50' :
                      prize.rarity === 'epic' ? 'bg-purple-500/20 text-purple-400 border-purple-500/50' :
                      prize.rarity === 'rare' ? 'bg-blue-500/20 text-blue-400 border-blue-500/50' :
                      prize.rarity === 'uncommon' ? 'bg-green-500/20 text-green-400 border-green-500/50' :
                      'bg-gray-500/20 text-gray-400 border-gray-500/50'
                    }`}>
                      {prize.rarity?.toUpperCase()} RARITY
                    </div>
                    
                    {'probability' in prize && (
                      <div className="text-right">
                        <div className="text-lg font-bold text-cyan-400">
                          {(prize.probability * 100).toFixed(prize.probability < 0.001 ? 4 : prize.probability < 0.01 ? 3 : prize.probability < 0.1 ? 2 : 1)}%
                        </div>
                        <div className="text-xs text-slate-400">drop chance</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                  <div className="flex items-center gap-2 mb-3">
                    <Info className="w-4 h-4 text-cyan-400" />
                    <h4 className="font-semibold text-white">Description</h4>
                  </div>
                  
                  <div className="space-y-3 text-slate-300 text-sm leading-relaxed">
                    <p>{prize.description}</p>
                    
                    {/* Authentic Jordan descriptions */}
                    {prize.name.includes('Off-White') && (
                      <p className="bg-slate-700/30 rounded p-3 border-l-2 border-blue-400">
                        <strong className="text-blue-400">Virgil Abloh Design:</strong> These Jordan 1s feature the iconic deconstructed 
                        aesthetic with Off-White detailing throughout. Part of the legendary &ldquo;The Ten&rdquo; collection.
                      </p>
                    )}
                    
                    {prize.name.includes('Travis Scott') && (
                      <p className="bg-slate-700/30 rounded p-3 border-l-2 border-yellow-400">
                        <strong className="text-yellow-400">Cactus Jack Collaboration:</strong> Exclusive Travis Scott design featuring 
                        premium materials and signature details. Part of the highly coveted Cactus Jack collection.
                      </p>
                    )}
                    
                    {prize.name.includes('Fragment') && (
                      <p className="bg-slate-700/30 rounded p-3 border-l-2 border-purple-400">
                        <strong className="text-purple-400">Triple Collaboration:</strong> The ultimate partnership between Nike, 
                        Travis Scott, and Fragment Design. Extremely limited production makes this ultra-exclusive.
                      </p>
                    )}
                  </div>
                </div>

                {/* Product Details Grid */}
                <div className="grid grid-cols-1 gap-3">
                  <div className="bg-slate-800/30 rounded-lg p-3 border border-slate-700/50">
                    <div className="flex items-center gap-2 mb-2">
                      <Package className="w-4 h-4 text-emerald-400" />
                      <span className="text-white font-medium text-sm">Authenticity</span>
                    </div>
                    <p className="text-slate-400 text-xs">100% Authentic Nike Jordan</p>
                    <p className="text-slate-400 text-xs">Verified by StakUp Partners</p>
                  </div>
                  
                  <div className="bg-slate-800/30 rounded-lg p-3 border border-slate-700/50">
                    <div className="flex items-center gap-2 mb-2">
                      <Truck className="w-4 h-4 text-blue-400" />
                      <span className="text-white font-medium text-sm">Shipping</span>
                    </div>
                    <p className="text-slate-400 text-xs">Free worldwide shipping</p>
                    <p className="text-slate-400 text-xs">3-5 business days delivery</p>
                  </div>
                  
                  <div className="bg-slate-800/30 rounded-lg p-3 border border-slate-700/50">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="w-4 h-4 text-purple-400" />
                      <span className="text-white font-medium text-sm">Guarantee</span>
                    </div>
                    <p className="text-slate-400 text-xs">14-day return policy</p>
                    <p className="text-slate-400 text-xs">StakUp buyer protection</p>
                  </div>
                </div>

                {/* Rarity Stats */}
                <div className="bg-gradient-to-r from-slate-800/40 to-slate-700/40 rounded-xl p-4 border border-slate-600/50">
                  <div className="flex items-center gap-2 mb-4">
                    <Star className="w-5 h-5 text-yellow-400" />
                    <h4 className="text-lg font-bold text-white">Rarity Stats</h4>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Drop Chance</span>
                      <span className="text-cyan-400 font-bold">
                        {'probability' in prize ? (prize.probability * 100).toFixed(prize.probability < 0.01 ? 3 : 2) : '0'}%
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Market Value</span>
                      <span className="text-emerald-400 font-bold">€{prize.value.toLocaleString()}</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Rarity Tier</span>
                      <span className={`font-bold ${
                        prize.rarity === 'mythic' ? 'text-orange-400' : 
                        prize.rarity === 'legendary' ? 'text-yellow-400' : 
                        prize.rarity === 'epic' ? 'text-purple-400' : 
                        prize.rarity === 'rare' ? 'text-blue-400' :
                        prize.rarity === 'uncommon' ? 'text-green-400' : 'text-slate-400'
                      }`}>
                        {prize.rarity?.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
