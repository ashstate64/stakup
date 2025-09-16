'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { Play, Star, Trophy, Shield, Zap } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { TopNav } from '@/components/layout/TopNav';

export default function HomePage() {
  const featured = [
    {
      name: 'Travis Scott x Fragment',
      value: '€2,370',
      rarity: 'mythic' as const,
      image: '/prizes/Jordan 1 Low fragment design x Travis Scott.png',
    },
    {
      name: 'Off-White University Blue',
      value: '€2,286',
      rarity: 'mythic' as const,
      image: '/prizes/Jordan 1 Retro High Off-White University Blue.png',
    },
    {
      name: 'Travis Scott High',
      value: '€1,590',
      rarity: 'legendary' as const,
      image: '/prizes/Jordan 1 Retro High Travis Scott.png',
    },
    {
      name: 'Trophy Room Chicago',
      value: '€1,362',
      rarity: 'legendary' as const,
      image: '/prizes/Jordan 1 Retro High Trophy Room Chicago.png',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-slate-900 to-gray-900 relative overflow-hidden">
      {/* Background Pattern */}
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

      {/* Top Navigation (assumed fixed) */}
      <TopNav />
      {/* Spacer equal to nav height to prevent overlap */}
      <div className="h-[72px] sm:h-[88px]" aria-hidden />

      <div className="relative z-10">
        {/* Hero Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-green-400 via-emerald-500 to-yellow-400 bg-clip-text text-transparent mb-6 leading-tight">
                Win Authentic Jordans
                <br />
                <span className="text-3xl sm:text-4xl lg:text-5xl">with StakUp Plinko</span>
              </h1>

              <p className="text-lg sm:text-xl text-slate-400 max-w-3xl mx-auto mb-8 leading-relaxed">
                Drop the ball and win exclusive Nike Jordan collaborations including Travis Scott, Off-White,
                and Fragment designs. Authentic prizes with transparent odds.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
                <Link href="/game">
                  <Button className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white font-bold py-4 px-8 rounded-xl shadow-lg transition-all duration-300 transform hover:scale-105 flex items-center gap-2">
                    <Play className="w-5 h-5" />
                    Play Now
                  </Button>
                </Link>

                <div className="flex items-center gap-2 text-slate-400">
                  <Star className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm">Authentic Nike Jordans</span>
                </div>
              </div>
            </motion.div>

            {/* Feature Cards */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mt-16"
            >
              <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-6 text-center">
                <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Trophy className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Authentic Prizes</h3>
                <p className="text-slate-400">
                  Real Nike Jordan collaborations including Travis Scott, Off-White, and Fragment designs
                </p>
              </div>

              <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-6 text-center">
                <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Transparent Odds</h3>
                <p className="text-slate-400">Provably fair system with exact probabilities displayed for every prize</p>
              </div>

              <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-6 text-center">
                <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Instant Wins</h3>
                <p className="text-slate-400">Real-time physics simulation with immediate prize delivery</p>
              </div>
            </motion.div>

            {/* Prize Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="mt-16"
            >
              <h2 className="text-3xl font-bold text-white text-center mb-8">Featured Prizes</h2>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
                {featured.map((prize, index) => (
                  <motion.div
                    key={prize.name}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.8 + index * 0.1 }}
                    className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-4 text-center hover:scale-105 transition-transform duration-300"
                  >
                    <div className="w-full h-32 sm:h-40 mb-4 flex items-center justify-center bg-black/30 rounded-xl overflow-hidden">
                      <Image
                        src={prize.image}
                        alt={prize.name}
                        width={320}
                        height={160}
                        className="object-contain w-auto h-full"
                        priority={index === 0}
                        sizes="(max-width: 768px) 50vw, 25vw"
                      />
                    </div>

                    <div
                      className={`text-xs font-bold px-2 py-1 rounded-full mb-2 ${
                        prize.rarity === 'mythic'
                          ? 'bg-orange-500/20 text-orange-400'
                          : 'bg-yellow-500/20 text-yellow-400'
                      }`}
                    >
                      {prize.rarity.toUpperCase()}
                    </div>

                    <h4 className="text-white font-bold text-sm mb-1 line-clamp-2">{prize.name}</h4>
                    <p className="text-emerald-400 font-bold">{prize.value}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-slate-800 mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center text-slate-500">
              <p>&copy; 2025 StakUp. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
