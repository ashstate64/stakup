// StakUp Brand Colors - Based on Brand Guidelines
export const BRAND_COLORS = {
  // Primary Brand Colors
  primary: {
    green: '#22c55e',      // StakUp primary green
    yellow: '#fbbf24',     // StakUp secondary yellow
    emerald: '#10b981',    // Accent emerald
    cyan: '#06b6d4',       // Accent cyan
  },
  
  // Rarity System Colors (Gaming)
  rarity: {
    mythic: '#fb923c',     // Orange for ultra-rare
    legendary: '#fbbf24',  // Gold for legendary
    epic: '#a855f7',       // Purple for epic
    rare: '#3b82f6',       // Blue for rare
    uncommon: '#10b981',   // Green for uncommon
    common: '#6b7280',     // Gray for common
  },
  
  // UI Colors
  background: {
    primary: '#0f172a',    // Deep slate
    secondary: '#1e293b',  // Slate 800
    tertiary: '#334155',   // Slate 600
  },
  
  text: {
    primary: '#ffffff',    // White
    secondary: '#e2e8f0',  // Slate 200
    muted: '#94a3b8',      // Slate 400
    accent: '#22c55e',     // Brand green
  },
  
  // Semantic Colors
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
} as const;

// Brand Gradients
export const BRAND_GRADIENTS = {
  primary: 'from-emerald-500 to-cyan-500',
  secondary: 'from-yellow-400 to-orange-500',
  accent: 'from-green-400 via-emerald-500 to-cyan-500',
  gaming: 'from-purple-500 via-pink-500 to-red-500',
} as const;
