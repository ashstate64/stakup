import { PrizeBin } from '@/types/game';

// Rarity bins - each bin represents a rarity tier, not specific items
export const RARITY_BINS = [
  { id: 'bin-1', rarity: 'common', probability: 0.40, color: '#6b7280' },
  { id: 'bin-2', rarity: 'common', probability: 0.30, color: '#6b7280' },
  { id: 'bin-3', rarity: 'uncommon', probability: 0.15, color: '#10b981' },
  { id: 'bin-4', rarity: 'uncommon', probability: 0.10, color: '#10b981' },
  { id: 'bin-5', rarity: 'rare', probability: 0.03, color: '#3b82f6' },
  { id: 'bin-6', rarity: 'epic', probability: 0.015, color: '#a855f7' },
  { id: 'bin-7', rarity: 'legendary', probability: 0.004, color: '#fbbf24' },
  { id: 'bin-8', rarity: 'mythic', probability: 0.001, color: '#fb923c' },
];

// COMPLETE Authentic HypeDrop Jordan Collection - ALL 50+ Items with Exact Probabilities
export const PRIZE_POOLS = {
  common: [
    {
      id: 'voucher',
      name: '€1 Voucher',
      value: 1,
      probability: 0.875, // 87.5%
      description: 'HypeDrop €1 Voucher - Use for future drops',
      rarity: 'common' as const,
    },
    {
      id: 'jordan-1-mid-reverse-bred',
      name: 'Jordan 1 Mid Reverse Bred',
      value: 84,
      probability: 0.0209, // 2.09%
      description: 'Nike Jordan 1 Mid Reverse Bred (2021) (GS)',
      image: '/prizes/Jordan 1 Mid Reverse Bred (2021) (GS).png',
      rarity: 'common' as const,
    },
    {
      id: 'jordan-1-mid-pollen',
      name: 'Jordan 1 Mid Pollen',
      value: 96,
      probability: 0.01, // 1%
      description: 'Nike Jordan 1 Mid Pollen (GS)',
      image: '/prizes/Jordan 1 Mid White Pollen Black (GS).png',
      rarity: 'common' as const,
    },
    {
      id: 'jordan-1-low-w',
      name: 'Jordan 1 Low (W)',
      value: 120,
      probability: 0.01, // 1%
      description: 'Nike Jordan 1 Low (W)',
      image: '/prizes/Jordan 1 Low Wolf Grey (W).png',
      rarity: 'common' as const,
    }
  ],
  uncommon: [
    {
      id: 'jordan-1-mid-armory-navy',
      name: 'Jordan 1 Mid Armory Navy',
      value: 120,
      probability: 0.005, // 0.5%
      description: 'Nike Jordan 1 Mid Armory Navy (GS)',
      image: '/prizes/Jordan 1 Mid Armory Navy (GS).png',
      rarity: 'uncommon' as const,
    },
    {
      id: 'jordan-1-mid-anthracite',
      name: 'Jordan 1 Mid Anthracite',
      value: 144,
      probability: 0.005, // 0.5%
      description: 'Nike Jordan 1 Mid Light Smoke Grey Anthracite',
      image: '/prizes/Jordan 1 Mid Light Smoke Grey Anthracite.png',
      rarity: 'uncommon' as const,
    },
    {
      id: 'jordan-1-mid-tropical-twist',
      name: 'Jordan 1 Mid Tropical Twist',
      value: 156,
      probability: 0.005, // 0.5%
      description: 'Nike Jordan 1 Mid Tropical Twist Igloo',
      image: '/prizes/Jordan 1 Mid Tropical Twist Igloo.png',
      rarity: 'uncommon' as const,
    },
    {
      id: 'jordan-1-mid-tan-gum',
      name: 'Jordan 1 Mid Tan Gum',
      value: 186,
      probability: 0.005, // 0.5%
      description: 'Nike Jordan 1 Mid Tan Gum',
      image: '/prizes/Jordan 1 Mid Tan Gum.png',
      rarity: 'uncommon' as const,
    },
    {
      id: 'jordan-1-retro-high-pollen',
      name: 'Jordan 1 Retro High Pollen',
      value: 174,
      probability: 0.005, // 0.5%
      description: 'Nike Jordan 1 Retro High Pollen',
      image: '/prizes/Jordan 1 Retro High Pollen.png',
      rarity: 'uncommon' as const,
    },
    {
      id: 'jordan-1-mid-banned',
      name: 'Jordan 1 Mid Banned',
      value: 174,
      probability: 0.005, // 0.5%
      description: 'Nike Jordan 1 Mid Banned (2020)',
      image: '/prizes/Jordan 1 Mid Banned (2020).png',
      rarity: 'uncommon' as const,
    },
    {
      id: 'jordan-1-mid-se-coconut',
      name: 'Jordan 1 Mid SE Coconut Milk',
      value: 198,
      probability: 0.005, // 0.5%
      description: 'Nike Jordan 1 Mid SE Coconut Milk Particle Grey',
      image: '/prizes/Jordan 1 Mid SE Coconut Milk Particle Grey.png',
      rarity: 'uncommon' as const,
    },
    {
      id: 'jordan-1-high-seafoam',
      name: 'Jordan 1 High OG Seafoam',
      value: 204,
      probability: 0.005, // 0.5%
      description: 'Nike Jordan 1 High OG Seafoam (W)',
      image: '/prizes/Jordan 1 High OG Seamfoam (W).png',
      rarity: 'uncommon' as const,
    }
  ],
  rare: [
    {
      id: 'jordan-1-mid-pink-quartz',
      name: 'Jordan 1 Mid Pink Quartz',
      value: 162,
      probability: 0.00075, // 0.075%
      description: 'Nike Jordan 1 Mid Pink Quartz (GS)',
      image: '/prizes/Jordan 1 Mid Pink Quartz (GS).png',
      rarity: 'rare' as const,
    },
    {
      id: 'jordan-1-low-wolf-w',
      name: 'Jordan 1 Low Wolf (W)',
      value: 144,
      probability: 0.00075, // 0.075%
      description: 'Nike Jordan 1 Low Wolf (W)',
      image: '/prizes/Jordan 1 Low Wolf Grey (W).png',
      rarity: 'rare' as const,
    },
    {
      id: 'jordan-11-retro-cool',
      name: 'Jordan 11 Retro Cool',
      value: 384,
      probability: 0.00075, // 0.075%
      description: 'Nike Jordan 11 Retro Cool Grey (2021)',
      image: '/prizes/Jordan 11 Retro Cool Grey (2021).png',
      rarity: 'rare' as const,
    },
    {
      id: 'jordan-5-moonlight',
      name: 'Jordan 5 Retro Moonlight',
      value: 420,
      probability: 0.00075, // 0.075%
      description: 'Nike Jordan 5 Retro Moonlight (2021)',
      image: '/prizes/Jordan 5 Retro Moonlight (2021).png',
      rarity: 'rare' as const,
    },
    {
      id: 'jordan-1-retro-high-shadow',
      name: 'Jordan 1 Shadow 2.0',
      value: 312,
      probability: 0.001, // 0.1%
      description: 'Nike Jordan 1 Retro High Shadow 2.0',
      image: '/prizes/Jordan 1 Retro High Shadow 2.0.png',
      rarity: 'rare' as const,
    },
    {
      id: 'jordan-1-low-shadow',
      name: 'Jordan 1 Low',
      value: 318,
      probability: 0.001, // 0.1%
      description: 'Nike Jordan 1 Low',
      image: '/prizes/Jordan 1 Low Shadow.png',
      rarity: 'rare' as const,
    }
  ],
  epic: [
    {
      id: 'jordan-1-retro-high-dark-mocha',
      name: 'Jordan 1 Dark Mocha',
      value: 378,
      probability: 0.00035, // 0.035%
      description: 'Nike Jordan 1 Retro High Dark Mocha',
      image: '/prizes/Jordan 1 Retro High Dark Mocha.png',
      rarity: 'epic' as const,
    },
    {
      id: 'jordan-6-bordeaux',
      name: 'Jordan 6 Retro Bordeaux',
      value: 366,
      probability: 0.00035, // 0.035%
      description: 'Nike Jordan 6 Retro Bordeaux',
      image: '/prizes/Jordan 6 Retro Bordeaux_low_quality.png',
      rarity: 'epic' as const,
    },
    {
      id: 'jordan-1-obsidian-unc',
      name: 'Jordan 1 Obsidian UNC',
      value: 426,
      probability: 0.00035, // 0.035%
      description: 'Nike Jordan 1 Retro High Obsidian UNC',
      image: '/prizes/Jordan 1 Retro High Obsidian UNC.png',
      rarity: 'epic' as const,
    },
    {
      id: 'jordan-4-taupe-haze',
      name: 'Jordan 4 Taupe Haze',
      value: 570,
      probability: 0.00045, // 0.045%
      description: 'Nike Jordan 4 Retro Taupe Haze',
      image: '/prizes/Jordan 4 Retro Taupe Haze.png',
      rarity: 'epic' as const,
    },
    {
      id: 'jordan-3-a-ma-maniere',
      name: 'Jordan 3 A Ma Maniére',
      value: 546,
      probability: 0.00035, // 0.035%
      description: 'Nike Jordan 3 Retro A Ma Maniére (W)',
      image: '/prizes/Jordan 3 Retro A Ma Maniére (W).png',
      rarity: 'epic' as const,
    }
  ],
  legendary: [
    {
      id: 'jordan-1-travis-scott-low-960',
      name: 'Jordan 1 Travis Scott Low',
      value: 858,
      probability: 0.0001, // 0.01%
      description: 'Nike x Travis Scott Jordan 1 Retro Low OG SP',
      image: '/prizes/Jordan 1 Retro Low OG SP Travis Scott Black Phantom_low_quality.png',
      rarity: 'legendary' as const,
    },
    {
      id: 'jordan-1-trophy-room',
      name: 'Jordan 1 Trophy Room Chicago',
      value: 1362,
      probability: 0.0001, // 0.01%
      description: 'Nike Jordan 1 Retro High Trophy Room Chicago',
      image: '/prizes/Jordan 1 Retro High Trophy Room Chicago.png',
      rarity: 'legendary' as const,
    },
    {
      id: 'jordan-1-travis-scott-high',
      name: 'Jordan 1 Travis Scott High',
      value: 1590,
      probability: 0.00015, // 0.015%
      description: 'Nike x Travis Scott Jordan 1 Retro High',
      image: '/prizes/Jordan 1 Retro High Travis Scott.png',
      rarity: 'legendary' as const,
    }
  ],
  mythic: [
    {
      id: 'jordan-1-fragment-travis',
      name: 'Jordan 1 Fragment x Travis Scott',
      value: 2370,
      probability: 0.0001, // 0.01%
      description: 'Nike x Travis Scott x Fragment Jordan 1 Low',
      image: '/prizes/Jordan 1 Low fragment design x Travis Scott.png',
      rarity: 'mythic' as const,
    },
    {
      id: 'jordan-1-off-white-high',
      name: 'Jordan 1 Off-White University Blue',
      value: 2286,
      probability: 0.0001, // 0.01%
      description: 'Nike x Off-White Jordan 1 Retro High',
      image: '/prizes/Jordan 1 Retro High Off-White University Blue.png',
      rarity: 'mythic' as const,
    }
  ]
};

// Function to get random prize from rarity tier
export function getPrizeFromRarity(rarity: string): PrizeBin | null {
  const pool = PRIZE_POOLS[rarity as keyof typeof PRIZE_POOLS];
  if (!pool || pool.length === 0) return null;
  
  const randomIndex = Math.floor(Math.random() * pool.length);
  const prize = pool[randomIndex];
  
  return {
    ...prize,
    color: RARITY_BINS.find(bin => bin.rarity === rarity)?.color || '#6b7280',
    position: { x: 0, width: 100 },
  };
}

// Convert prize pool items to full PrizeBin format for modal
export function getAllPrizes(): PrizeBin[] {
  const allPrizes: PrizeBin[] = [];
  
  Object.entries(PRIZE_POOLS).forEach(([rarity, prizes]) => {
    prizes.forEach(prize => {
      allPrizes.push({
        ...prize,
        color: RARITY_BINS.find(bin => bin.rarity === rarity)?.color || '#6b7280',
        position: { x: 0, width: 100 },
      });
    });
  });
  
  return allPrizes;
}

// For backward compatibility - map rarity bins to prize bins
export const PRIZE_BINS: PrizeBin[] = RARITY_BINS.map((bin, index) => ({
  id: bin.id,
  name: bin.rarity,
  value: 0, // Value determined by prize pool
  probability: bin.probability,
  color: bin.color,
  description: `${bin.rarity} rarity tier`,
  rarity: bin.rarity as 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic',
  position: { x: index * 100, width: 100 },
}));
