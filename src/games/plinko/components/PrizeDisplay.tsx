import React, { useMemo } from 'react';
import type { Variants } from 'framer-motion';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Trophy, Sparkles, Target } from 'lucide-react';
import { PrizeBin } from '../../../lib/games/shared/types/game';

type Props = {
  currentPrize: PrizeBin | null;
  prizeBins: PrizeBin[];
};

const RARITY_UI = {
  mythic:    { badge: 'bg-orange-500/20 text-orange-300 border-orange-400/50', ring: 'ring-orange-400/60 shadow-orange-400/30' },
  legendary: { badge: 'bg-yellow-500/20 text-yellow-300 border-yellow-400/50', ring: 'ring-yellow-300/60 shadow-yellow-300/30' },
  epic:      { badge: 'bg-purple-500/20 text-purple-300 border-purple-400/50', ring: 'ring-purple-400/60 shadow-purple-400/30' },
  rare:      { badge: 'bg-blue-500/20 text-blue-300 border-blue-400/50',       ring: 'ring-blue-400/60 shadow-blue-400/30' },
  uncommon:  { badge: 'bg-green-500/20 text-green-300 border-green-400/50',    ring: 'ring-green-400/60 shadow-green-400/30' },
  common:    { badge: 'bg-slate-500/20 text-slate-300 border-slate-400/50',    ring: 'ring-slate-400/40 shadow-slate-400/20' },
} as const;

const fmtEUR = (v: number) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(v);

// Use cubic-bezier arrays (no string easings)
const heroVariants: Variants = {
  initial: { opacity: 0, scale: 0.92, y: 8 },
  enter: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] }, // easeOut-ish
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: -6,
    transition: { duration: 0.18, ease: [0.4, 0, 1, 1] }, // easeIn-ish
  },
};

export const PrizeDisplay = React.memo<Props>(({ currentPrize, prizeBins }) => {
  const list = useMemo(
    () => prizeBins.filter(p => p.value > 0).sort((a, b) => b.value - a.value).slice(0, 50),
    [prizeBins]
  );

  const rarity = (currentPrize?.rarity ?? 'common') as keyof typeof RARITY_UI;
  const ui = RARITY_UI[rarity];

  return (
    <motion.section
      role="complementary"
      aria-label="Prize display"
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="bg-slate-900/80 backdrop-blur-xl rounded-2xl p-6 shadow-2xl border border-slate-700/50"
    >
      <header className="flex items-center gap-3 mb-6">
        <Trophy className="w-5 h-5 text-amber-400" aria-hidden />
        <h2 className="text-lg font-semibold text-white">Prize</h2>
      </header>

      <AnimatePresence mode="wait">
        {currentPrize ? (
          <motion.div key={currentPrize.id} variants={heroVariants} initial="initial" animate="enter" exit="exit">
            {/* Hero image frame */}
            <div
              className={[
                'relative w-full h-64 rounded-2xl mb-6 overflow-hidden border-2',
                'bg-gradient-to-br from-slate-900/60 via-slate-900/40 to-slate-800/30',
                'ring-1',
                ui.ring,
                'border-white/15',
              ].join(' ')}
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.08),transparent_45%)]" />

              <div className="absolute inset-0 grid place-items-center p-3">
                {currentPrize.image ? (
                  <Image
                    src={currentPrize.image}
                    alt={currentPrize.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 420px"
                    className="object-contain drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]"
                    priority
                  />
                ) : (
                  <div className="w-24 h-16 rounded-lg bg-slate-700/40 animate-pulse" />
                )}
              </div>

              <div
                className={[
                  'absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] tracking-wide font-bold border',
                  ui.badge,
                ].join(' ')}
              >
                {rarity.toUpperCase()}
              </div>

              {currentPrize.value >= 1000 && (
                <Sparkles className="absolute top-3 right-3 w-7 h-7 text-yellow-300 animate-pulse drop-shadow" aria-hidden />
              )}
            </div>

            <h3 className="text-lg font-extrabold text-white mb-1 line-clamp-2">{currentPrize.name}</h3>
            {currentPrize.description && (
              <p className="text-slate-400 text-sm mb-4 leading-relaxed line-clamp-3">{currentPrize.description}</p>
            )}

            {currentPrize.value > 0 ? (
              <div className="rounded-xl p-3 text-center border bg-emerald-500/10 border-emerald-500/30">
                <div className="text-emerald-400 font-bold text-lg">{fmtEUR(currentPrize.value)}</div>
              </div>
            ) : (
              <div className="rounded-xl p-3 text-center border bg-slate-700/10 border-slate-600/30">
                <p className="text-slate-400 text-sm">Try again</p>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div key="idle" variants={heroVariants} initial="initial" animate="enter" exit="exit" className="text-center py-8">
            <div className="w-12 h-12 bg-slate-800 rounded-full grid place-items-center mx-auto mb-3">
              <Target className="w-6 h-6 text-slate-500" aria-hidden />
            </div>
            <p className="text-slate-400 text-sm">Drop a ball</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prize list */}
      <div className="mt-6 p-4 bg-slate-800/30 rounded-xl border border-slate-700/50">
        <h3 className="text-sm font-medium text-slate-300 mb-3">Prizes</h3>
        <ul className="space-y-1 max-h-44 overflow-y-auto pr-1">
          {list.map((bin) => {
            const r = (bin.rarity ?? 'common') as keyof typeof RARITY_UI;
            return (
              <li
                key={bin.id}
                className="flex items-center justify-between gap-3 p-2 rounded-lg hover:bg-slate-700/30 transition-colors"
                aria-label={`${bin.name} worth ${fmtEUR(bin.value)}`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {bin.image ? (
                    <div className="relative w-7 h-7 rounded-md bg-slate-900/40 border border-white/10 overflow-hidden">
                      <Image src={bin.image} alt="" fill sizes="28px" className="object-contain" />
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-md bg-slate-700/30" />
                  )}
                  <span className="text-white text-xs font-medium truncate">{bin.name}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="hidden sm:inline text-[10px] px-2 py-0.5 rounded-full border font-semibold uppercase tracking-wide
                                   text-slate-300 border-slate-500/40 bg-slate-700/20">
                    {r}
                  </span>
                  <span className="text-slate-300 text-xs tabular-nums">{fmtEUR(bin.value)}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </motion.section>
  );
});

PrizeDisplay.displayName = 'PrizeDisplay';
