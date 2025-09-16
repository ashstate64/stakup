// STAKUP PLINKO PRIZE STRUCTURE
// Complete authentic Nike Jordan collection with business-optimized values

import { Rarity, PrizeBin } from '../../../lib/games/shared/types/game';

export interface RarityBin {
  id: string;
  rarity: Rarity;
  probability: number; // must sum to 1 across all bins
  color: string;
}

// --------------- PLINKO PRIZE BINS ---------------
export const RARITY_BINS: Readonly<RarityBin[]> = [
  { id: 'bin-1', rarity: 'common',    probability: 0.75,   color: '#9ca3af' },  // Grey (Common)
  { id: 'bin-2', rarity: 'common',    probability: 0.15,   color: '#9ca3af' },  // Grey (Common)
  { id: 'bin-3', rarity: 'uncommon',  probability: 0.06,   color: '#22c55e' },  // Green (Uncommon)
  { id: 'bin-4', rarity: 'rare',      probability: 0.025,  color: '#3b82f6' },  // Blue (Rare)
  { id: 'bin-5', rarity: 'epic',      probability: 0.01,   color: '#9333ea' },  // Purple (Epic)
  { id: 'bin-6', rarity: 'legendary', probability: 0.004,  color: '#ffa500' },  // Gold (Legendary)
  { id: 'bin-7', rarity: 'mythic',    probability: 0.0008, color: '#ff8c00' },  // Orange (Mythic)
  { id: 'bin-8', rarity: 'exotic',    probability: 0.0002, color: '#22d3ee' },  // Cyan (Exotic)
] as const;

// Convenience aggregates
const RARITY_TOTALS: Record<Rarity, number> = RARITY_BINS.reduce((acc, b) => {
  acc[b.rarity] = (acc[b.rarity] || 0) + b.probability;
  return acc;
}, {} as Record<Rarity, number>);

// --------------- COMPLETE PRIZE POOLS ---------------
export const PRIZE_POOLS = {
  common: [
    { id: 'voucher', name: '€12 Voucher', value: 12, probability: 0.30, description: 'HypeDrop €12 Voucher - Use for future drops', image: '/images/voucher.png', rarity: 'common' as const },
    { id: 'jordan-1-mid-reverse-bred', name: 'Jordan 1 Mid Reverse Bred', value: 19, probability: 0.25, description: 'Nike Jordan 1 Mid Reverse Bred (2021) (GS)', image: '/prizes/Jordan 1 Mid Reverse Bred (2021) (GS).png', rarity: 'common' as const },
    { id: 'jordan-1-mid-pollen', name: 'Jordan 1 Mid Pollen', value: 17, probability: 0.20, description: 'Nike Jordan 1 Mid Pollen (GS)', image: '/prizes/Jordan 1 Mid White Pollen Black (GS).png', rarity: 'common' as const },
    { id: 'jordan-1-low-w', name: 'Jordan 1 Low (W)', value: 16, probability: 0.15, description: 'Nike Jordan 1 Low (W)', image: '/prizes/Jordan 1 Low Wolf Grey (W).png', rarity: 'common' as const },
    { id: 'jordan-1-mid-armory-navy', name: 'Jordan 1 Mid Armory Navy', value: 15, probability: 0.10, description: 'Nike Jordan 1 Mid Armory Navy (GS)', image: '/prizes/Jordan 1 Mid Armory Navy (GS).png', rarity: 'common' as const },
  ],
  uncommon: [
    { id: 'jordan-1-mid-anthracite', name: 'Jordan 1 Mid Anthracite', value: 35, probability: 0.125, description: 'Nike Jordan 1 Mid Light Smoke Grey Anthracite', image: '/prizes/Jordan 1 Mid Light Smoke Grey Anthracite.png', rarity: 'uncommon' as const },
    { id: 'jordan-1-mid-tropical-twist', name: 'Jordan 1 Mid Tropical Twist', value: 32, probability: 0.125, description: 'Nike Jordan 1 Mid Tropical Twist Igloo', image: '/prizes/Jordan 1 Mid Tropical Twist Igloo.png', rarity: 'uncommon' as const },
    { id: 'jordan-1-mid-tan-gum', name: 'Jordan 1 Mid Tan Gum', value: 38, probability: 0.125, description: 'Nike Jordan 1 Mid Tan Gum', image: '/prizes/Jordan 1 Mid Tan Gum.png', rarity: 'uncommon' as const },
    { id: 'jordan-1-retro-high-pollen', name: 'Jordan 1 Retro High Pollen', value: 34, probability: 0.125, description: 'Nike Jordan 1 Retro High Pollen', image: '/prizes/Jordan 1 Retro High Pollen.png', rarity: 'uncommon' as const },
    { id: 'jordan-1-mid-banned', name: 'Jordan 1 Mid Banned', value: 33, probability: 0.125, description: 'Nike Jordan 1 Mid Banned (2020)', image: '/prizes/Jordan 1 Mid Banned (2020).png', rarity: 'uncommon' as const },
    { id: 'jordan-1-mid-se-coconut', name: 'Jordan 1 Mid SE Coconut Milk', value: 36, probability: 0.125, description: 'Nike Jordan 1 Mid SE Coconut Milk Particle Grey', image: '/prizes/Jordan 1 Mid SE Coconut Milk Particle Grey.png', rarity: 'uncommon' as const },
    { id: 'jordan-1-high-seafoam', name: 'Jordan 1 High OG Seafoam', value: 37, probability: 0.125, description: 'Nike Jordan 1 High OG Seafoam (W)', image: '/prizes/Jordan 1 High OG Seamfoam (W).png', rarity: 'uncommon' as const },
    { id: 'jordan-1-mid-wolf-aluminum', name: 'Jordan 1 Mid Wolf Aluminum', value: 31, probability: 0.125, description: 'Nike Jordan 1 Mid Wolf Aluminum (W)', image: '/prizes/Jordan 1 Mid Wolf Grey Aluminum (W).png', rarity: 'uncommon' as const },
  ],
  rare: [
    { id: 'jordan-1-mid-pink-quartz', name: 'Jordan 1 Mid Pink Quartz', value: 55, probability: 0.167, description: 'Nike Jordan 1 Mid Pink Quartz (GS)', image: '/prizes/Jordan 1 Mid Pink Quartz (GS).png', rarity: 'rare' as const },
    { id: 'jordan-1-low-wolf-w', name: 'Jordan 1 Low Wolf (W)', value: 52, probability: 0.167, description: 'Nike Jordan 1 Low Wolf (W)', image: '/prizes/Jordan 1 Low Wolf Grey (W).png', rarity: 'rare' as const },
    { id: 'jordan-11-retro-cool', name: 'Jordan 11 Retro Cool', value: 68, probability: 0.167, description: 'Nike Jordan 11 Retro Cool Grey (2021)', image: '/prizes/Jordan 11 Retro Cool Grey (2021).png', rarity: 'rare' as const },
    { id: 'jordan-5-moonlight', name: 'Jordan 5 Retro Moonlight', value: 72, probability: 0.167, description: 'Nike Jordan 5 Retro Moonlight (2021)', image: '/prizes/Jordan 5 Retro Moonlight (2021).png', rarity: 'rare' as const },
    { id: 'jordan-1-shadow-20', name: 'Jordan 1 Shadow 2.0', value: 58, probability: 0.166, description: 'Nike Jordan 1 Retro High Shadow 2.0', image: '/prizes/Jordan 1 Retro High Shadow 2.0.png', rarity: 'rare' as const },
    { id: 'jordan-1-low-standard', name: 'Jordan 1 Low Shadow', value: 62, probability: 0.166, description: 'Nike Jordan 1 Low Shadow', image: '/prizes/Jordan 1 Low Shadow.png', rarity: 'rare' as const },
  ],
  epic: [
    { id: 'jordan-1-dark-mocha', name: 'Jordan 1 Dark Mocha', value: 85, probability: 0.20, description: 'Nike Jordan 1 Retro High Dark Mocha', image: '/prizes/Jordan 1 Retro High Dark Mocha.png', rarity: 'epic' as const },
    { id: 'jordan-6-bordeaux', name: 'Jordan 6 Retro Bordeaux', value: 88, probability: 0.20, description: 'Nike Jordan 6 Retro Bordeaux', image: '/prizes/Jordan 6 Retro Bordeaux_low_quality.png', rarity: 'epic' as const },
    { id: 'jordan-1-obsidian-unc', name: 'Jordan 1 Obsidian UNC', value: 92, probability: 0.20, description: 'Nike Jordan 1 Retro High Obsidian UNC', image: '/prizes/Jordan 1 Retro High Obsidian UNC.png', rarity: 'epic' as const },
    { id: 'jordan-4-taupe-haze', name: 'Jordan 4 Taupe Haze', value: 120, probability: 0.20, description: 'Nike Jordan 4 Retro Taupe Haze', image: '/prizes/Jordan 4 Retro Taupe Haze.png', rarity: 'epic' as const },
    { id: 'jordan-3-a-ma-maniere', name: 'Jordan 3 A Ma Maniére', value: 105, probability: 0.20, description: 'Nike Jordan 3 Retro A Ma Maniére (W)', image: '/prizes/Jordan 3 Retro A Ma Maniére (W).png', rarity: 'epic' as const },
  ],
  legendary: [
    { id: 'nike-x-travis-scott-jordan-1-retro-low-og-sp-1', name: 'Nike x Travis Scott Jordan 1 Retro Low OG SP', value: 1212, probability: 0.25, description: 'Nike x Travis Scott Jordan 1 Retro Low OG SP', image: '/prizes/Jordan 1 Retro Low OG SP Travis Scott Black Phantom_low_quality.png', rarity: 'legendary' as const },
    { id: 'nike-x-travis-scott-jordan-1-retro-low-og-sp-2', name: 'Nike x Travis Scott Jordan 1 Retro Low OG SP', value: 960, probability: 0.25, description: 'Nike x Travis Scott Jordan 1 Retro Low OG SP', image: '/prizes/Nike x Travis Scott Jordan 1 Retro Low OG SP_low_quality.avif', rarity: 'legendary' as const },
    { id: 'nike-x-off-white-jordan-2-retro-low-sp-1', name: 'Nike x Off-White Jordan 2 Retro Low SP', value: 876, probability: 0.25, description: 'Nike x Off-White Jordan 2 Retro Low SP', image: '/prizes/Jordan 2 Retro Low SP Off-White White Red.png', rarity: 'legendary' as const },
    { id: 'nike-x-off-white-jordan-2-retro-low-sp-2', name: 'Nike x Off-White Jordan 2 Retro Low SP', value: 456, probability: 0.25, description: 'Nike x Off-White Jordan 2 Retro Low SP', image: '/prizes/Jordan 2 Retro Low SP.png', rarity: 'legendary' as const },
  ],
  mythic: [
    { id: 'mythic-jordan-1-fragment-travis-scott', name: 'Nike x Travis Scott x Fragment Jordan 1 Low', value: 2460, probability: 0.33, description: 'Nike x Travis Scott x Fragment Jordan 1 Low', image: '/prizes/Jordan 1 Low fragment design x Travis Scott.png', rarity: 'mythic' as const },
    { id: 'mythic-jordan-1-travis-scott-high', name: 'Nike x Travis Scott Jordan 1 Retro High', value: 1740, probability: 0.33, description: 'Nike x Travis Scott Jordan 1 Retro High', image: '/prizes/Jordan 1 Retro High Travis Scott.png', rarity: 'mythic' as const },
    { id: 'mythic-jordan-1-trophy-room-chicago', name: 'Nike Jordan 1 Retro High Trophy Room Chicago', value: 1584, probability: 0.34, description: 'Nike Jordan 1 Retro High Trophy Room Chicago', image: '/prizes/Jordan 1 Retro High Trophy Room Chicago.png', rarity: 'mythic' as const },
  ],
  exotic: [
    { id: 'jordan-1-off-white-retro-high', name: 'Nike x Off-White Jordan 1 Retro High', value: 2976, probability: 1.0, description: 'Nike x Off-White Jordan 1 Retro High - Ultra Rare', image: '/prizes/Jordan 1 Retro High Off-White University Blue.png', rarity: 'exotic' as const },
  ],
} as const;

// --------------- FAIRNESS HELPERS ---------------
const EPS = 1e-8;

function assertAlmostEqual(a: number, b: number, where: string) {
  if (Math.abs(a - b) > 1e-6) {
    if (process.env.NODE_ENV !== 'production') {
      throw new Error(`Fairness check failed at ${where}: ${a} != ${b} (diff: ${Math.abs(a-b)})`);
    }
  }
}

function normalizeWeights(items: readonly { probability?: number }[]): number[] {
  const weights = items.map(i => Math.max(0, i.probability ?? 0));
  const sum = weights.reduce((s, w) => s + w, 0);
  if (sum <= EPS) return items.map(() => 1 / Math.max(1, items.length));
  return weights.map(w => w / sum);
}

function buildCDF(weights: readonly number[]): number[] {
  const cdf: number[] = [];
  let sum = 0;
  for (const w of weights) {
    sum += w;
    cdf.push(sum);
  }
  return cdf;
}

function pickIndexFromCDF(u: number, cdf: readonly number[]): number {
  let lo = 0;
  while (lo < cdf.length && u > cdf[lo]) lo++;
  return Math.min(lo, cdf.length - 1);
}

// --------------- PUBLIC API ---------------

export function pickRarityBin(u: number): { binIndex: number; rarity: Rarity; color: string } {
  const cdf = buildCDF(RARITY_BINS.map(b => b.probability));
  const idx = pickIndexFromCDF(u, cdf);
  const bin = RARITY_BINS[idx];
  return { binIndex: idx, rarity: bin.rarity, color: bin.color };
}

export function pickPrizeInRarity(rarity: Rarity, u: number): PrizeBin {
  const pool = PRIZE_POOLS[rarity];
  const weights = normalizeWeights(pool);
  const cdf = buildCDF(weights);
  const i = pickIndexFromCDF(u, cdf);
  const p = pool[i];

  const color = RARITY_BINS.find(b => b.rarity === rarity)?.color || '#6b7280';
  const rarityTotal = RARITY_TOTALS[rarity] ?? 0;
  const localProb = weights[i];
  const displayProbability = rarityTotal * localProb;

  return {
    ...p,
    color,
    probability: displayProbability,
    position: { x: 0, width: 100 },
  };
}

export function getPrizeFromRarity(rarity: string): PrizeBin | null {
  const r = (rarity as Rarity);
  if (!PRIZE_POOLS[r]?.length) return null;
  const u = Math.random();
  return pickPrizeInRarity(r, u);
}

export function getAllPrizes(): PrizeBin[] {
  const out: PrizeBin[] = [];
  (Object.keys(PRIZE_POOLS) as Rarity[]).forEach((rarity) => {
    const pool = PRIZE_POOLS[rarity];
    const weights = normalizeWeights(pool);
    const rarityTotal = RARITY_TOTALS[rarity] ?? 0;
    pool.forEach((p, i) => {
      const color = RARITY_BINS.find(b => b.rarity === rarity)?.color || '#6b7280';
      const displayProbability = rarityTotal * weights[i];
      out.push({
        ...p,
        color,
        probability: displayProbability,
        position: { x: 0, width: 100 },
      });
    });
  });
  return out;
}

// Back-compat: expose bins as PrizeBin array
export const PRIZE_BINS: PrizeBin[] = RARITY_BINS.map((bin, index) => ({
  id: bin.id,
  name: bin.rarity,
  value: 0,
  probability: bin.probability,
  color: bin.color,
  description: `${bin.rarity} rarity tier`,
  rarity: bin.rarity,
  position: { x: index * 100, width: 100 },
}));

// --------------- DEV FAIRNESS CHECKS ---------------
if (process.env.NODE_ENV !== 'production') {
  const raritySum = RARITY_BINS.reduce((s, b) => s + b.probability, 0);
  assertAlmostEqual(raritySum, 1, 'RARITY_BINS sum');

  (Object.keys(PRIZE_POOLS) as Rarity[]).forEach((rarity) => {
    const pool = PRIZE_POOLS[rarity];
    if (!pool?.length) throw new Error(`Empty pool for rarity ${rarity}`);
    const norm = normalizeWeights(pool);
    const sum = norm.reduce((s, w) => s + w, 0);
    assertAlmostEqual(sum, 1, `pool:${rarity} normalized sum`);
  });
}
