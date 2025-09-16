import { RARITY_BINS, getAllPrizes } from '../src/lib/game/config';

describe('Quick Odds Verification', () => {
  test('should verify RARITY_BINS probability distribution matches reality', () => {
    console.log('\n🔬 QUICK ODDS VERIFICATION:');
    console.log('Expected vs Actual Distribution');
    console.log('===============================');
    
    // Check RARITY_BINS probabilities
    let totalRarityProb = 0;
    for (const bin of RARITY_BINS) {
      totalRarityProb += bin.probability;
      console.log(`${bin.rarity.padEnd(10)}: ${(bin.probability * 100).toFixed(3)}%`);
    }
    
    console.log(`\nTotal RARITY_BINS: ${totalRarityProb.toFixed(10)} (should be 1.0)`);
    expect(Math.abs(totalRarityProb - 1.0)).toBeLessThan(1e-6);
    
    // Check individual prize probabilities
    const allPrizes = getAllPrizes();
    let totalPrizeProb = 0;
    const rarityGroups: Record<string, { count: number; totalProb: number }> = {};
    
    for (const prize of allPrizes) {
      totalPrizeProb += prize.probability;
      
      if (!rarityGroups[prize.rarity]) {
        rarityGroups[prize.rarity] = { count: 0, totalProb: 0 };
      }
      rarityGroups[prize.rarity].count++;
      rarityGroups[prize.rarity].totalProb += prize.probability;
    }
    
    console.log(`\nTotal prize probabilities: ${totalPrizeProb.toFixed(10)} (should be 1.0)`);
    expect(Math.abs(totalPrizeProb - 1.0)).toBeLessThan(1e-3);
    
    console.log('\nRarity Group Analysis:');
    for (const [rarity, data] of Object.entries(rarityGroups)) {
      const rarityBin = RARITY_BINS.find(b => b.rarity === rarity);
      const expectedProb = rarityBin ? rarityBin.probability : 0;
      const actualProb = data.totalProb;
      const variance = Math.abs(expectedProb - actualProb);
      
      console.log(`${rarity.padEnd(10)}: ${data.count} prizes, Expected: ${(expectedProb*100).toFixed(3)}%, Actual: ${(actualProb*100).toFixed(3)}%, Variance: ${(variance*100).toFixed(3)}%`);
      
      // This might be where the issue is!
      if (variance > 0.01) {
        console.warn(`⚠️  HIGH VARIANCE in ${rarity}: ${(variance*100).toFixed(3)}%`);
      }
    }
    
    console.log('\n✅ Mathematical structure verified');
  });

  test('should simulate 1000 simple bin selections', () => {
    const binCounts: number[] = new Array(RARITY_BINS.length).fill(0);
    const simulations = 1000;
    
    console.log(`\n🎲 Simulating ${simulations} bin selections...`);
    
    for (let i = 0; i < simulations; i++) {
      const random = Math.random();
      let cumulative = 0;
      
      for (let binIndex = 0; binIndex < RARITY_BINS.length; binIndex++) {
        cumulative += RARITY_BINS[binIndex].probability;
        if (random <= cumulative) {
          binCounts[binIndex]++;
          break;
        }
      }
    }
    
    console.log('\nBin Selection Results:');
    console.log('Bin | Rarity    | Expected % | Actual % | Count | Variance');
    console.log('----|-----------|-----------|-----------|-------|----------');
    
    let maxVariance = 0;
    for (let i = 0; i < RARITY_BINS.length; i++) {
      const expected = RARITY_BINS[i].probability * 100;
      const actual = (binCounts[i] / simulations) * 100;
      const variance = Math.abs(expected - actual);
      maxVariance = Math.max(maxVariance, variance);
      
      console.log(`${i.toString().padStart(3)} | ${RARITY_BINS[i].rarity.padEnd(9)} | ${expected.toFixed(3).padStart(9)}% | ${actual.toFixed(3).padStart(9)}% | ${binCounts[i].toString().padStart(5)} | ${variance.toFixed(3)}%`);
    }
    
    console.log(`\nMax variance: ${maxVariance.toFixed(3)}%`);
    
    // Statistical tolerance for 1000 samples
    expect(maxVariance).toBeLessThan(5.0); // 5% tolerance for small sample
    
    const totalCounted = binCounts.reduce((sum, count) => sum + count, 0);
    expect(totalCounted).toBe(simulations);
    
    console.log('✅ Bin selection simulation passed');
  });
});
