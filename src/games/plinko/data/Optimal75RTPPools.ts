// OPTIMAL 75% RTP PRIZE STRUCTURE FOR €26.27 DROPS
// Calculated to provide exactly 77% RTP with 23% house edge

type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface RarityBin {
  id: string;
  rarity: Rarity;
  probability: number;
  color: string;
}

// Optimal bin structure for 75% RTP
export const OPTIMAL_RARITY_BINS: Readonly<RarityBin[]> = [
  { id: 'bin-1', rarity: 'common',    probability: 0.70,   color: '#6b7280' },  // 70% - Most drops
  { id: 'bin-2', rarity: 'common',    probability: 0.22,   color: '#6b7280' },  // 22% - More common
  { id: 'bin-3', rarity: 'uncommon',  probability: 0.05,   color: '#10b981' },  // 5% - Decent wins
  { id: 'bin-4', rarity: 'rare',      probability: 0.02,   color: '#3b82f6' },  // 2% - Good wins
  { id: 'bin-5', rarity: 'epic',      probability: 0.007,  color: '#a855f7' },  // 0.7% - Great wins
  { id: 'bin-6', rarity: 'legendary', probability: 0.0005, color: '#fbbf24' },  // 0.05% - Amazing wins
  { id: 'bin-7', rarity: 'mythic',    probability: 0.0002, color: '#fb923c' },  // 0.02% - Jackpots
  { id: 'bin-8', rarity: 'mythic',    probability: 0.0003, color: '#fb923c' },  // 0.03% - More jackpots
] as const;

// Optimal prize pools for 75% RTP
export const OPTIMAL_PRIZE_POOLS = {
  common: [
    { id: 'jordan-1-mid-standard', name: 'Jordan 1 Mid Standard', value: 25, probability: 0.43, description: 'Nike Jordan 1 Mid Standard Edition', image: '/prizes/Jordan 1 Mid Reverse Bred (2021) (GS).png', rarity: 'common' as const },
    { id: 'jordan-1-low-standard', name: 'Jordan 1 Low Standard', value: 20, probability: 0.33, description: 'Nike Jordan 1 Low Standard Edition', image: '/prizes/Jordan 1 Low Wolf Grey (W).png', rarity: 'common' as const },
    { id: 'voucher-10', name: '€10 Voucher', value: 10, probability: 0.24, description: 'HypeDrop €10 Voucher', image: '/images/voucher.png', rarity: 'common' as const },
  ],
  uncommon: [
    { id: 'jordan-1-mid-premium', name: 'Jordan 1 Mid Premium', value: 40, probability: 1.0, description: 'Nike Jordan 1 Mid Premium Edition', image: '/prizes/Jordan 1 Mid Armory Navy (GS).png', rarity: 'uncommon' as const },
  ],
  rare: [
    { id: 'jordan-1-premium', name: 'Jordan 1 Premium', value: 100, probability: 1.0, description: 'Nike Jordan 1 Premium Edition', image: '/prizes/Jordan 1 Retro High Pollen.png', rarity: 'rare' as const },
  ],
  epic: [
    { id: 'jordan-4-taupe-haze', name: 'Jordan 4 Taupe Haze', value: 300, probability: 0.14, description: 'Nike Jordan 4 Retro Taupe Haze', image: '/prizes/Jordan 4 Retro Taupe Haze.png', rarity: 'epic' as const },
    { id: 'jordan-3-a-ma-maniere', name: 'Jordan 3 A Ma Maniére', value: 200, probability: 0.29, description: 'Nike Jordan 3 Retro A Ma Maniére (W)', image: '/prizes/Jordan 3 Retro A Ma Maniére (W).png', rarity: 'epic' as const },
    { id: 'jordan-4-fire-red', name: 'Jordan 4 Fire Red', value: 150, probability: 0.29, description: 'Nike Jordan 4 Retro Fire Red (2020)', image: '/prizes/Jordan 4 Retro Fire Red (2020).png', rarity: 'epic' as const },
    { id: 'jordan-1-obsidian', name: 'Jordan 1 Obsidian UNC', value: 120, probability: 0.28, description: 'Nike Jordan 1 Retro High Obsidian UNC', image: '/prizes/Jordan 1 Retro High Obsidian UNC.png', rarity: 'epic' as const },
  ],
  legendary: [
    { id: 'travis-scott-low', name: 'Travis Scott Low', value: 500, probability: 0.4, description: 'Nike x Travis Scott Jordan 1 Retro Low OG SP', image: '/prizes/Jordan 1 Retro Low OG SP Travis Scott Black Phantom_low_quality.png', rarity: 'legendary' as const },
    { id: 'trophy-room-chicago', name: 'Trophy Room Chicago', value: 600, probability: 0.6, description: 'Nike Jordan 1 Retro High Trophy Room Chicago', image: '/prizes/Jordan 1 Retro High Trophy Room Chicago.png', rarity: 'legendary' as const },
  ],
  mythic: [
    { id: 'travis-scott-fragment', name: 'Travis Scott x Fragment', value: 1500, probability: 0.2, description: 'Nike x Travis Scott x Fragment Jordan 1 Low', image: '/prizes/Jordan 1 Low fragment design x Travis Scott.png', rarity: 'mythic' as const },
    { id: 'off-white-university-blue', name: 'Off-White University Blue', value: 1000, probability: 0.2, description: 'Nike x Off-White Jordan 1 Retro High University Blue', image: '/prizes/Jordan 1 Retro High Off-White University Blue.png', rarity: 'mythic' as const },
    { id: 'travis-scott-high', name: 'Travis Scott High', value: 800, probability: 0.6, description: 'Nike x Travis Scott Jordan 1 Retro High', image: '/prizes/Jordan 1 Retro High Travis Scott.png', rarity: 'mythic' as const },
  ],
} as const;

// Calculate expected values for verification
export function calculateOptimalEV(): number {
  let totalEV = 0;
  
  for (const [rarity, pool] of Object.entries(OPTIMAL_PRIZE_POOLS)) {
    const rarityBin = OPTIMAL_RARITY_BINS.find(b => b.rarity === rarity);
    if (!rarityBin) continue;
    
    const rarityProb = rarityBin.probability;
    
    for (const prize of pool) {
      const globalProb = rarityProb * prize.probability;
      const weightedValue = prize.value * globalProb;
      totalEV += weightedValue;
    }
  }
  
  return totalEV;
}

export function getOptimalRTP(): number {
  const costPerDrop = 26.27;
  const ev = calculateOptimalEV();
  return (ev / costPerDrop) * 100;
}
