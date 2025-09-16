import { RARITY_BINS, getAllPrizes } from '../src/lib/game/config';

describe('Odds Simulation - Large Scale Testing', () => {
  test('should simulate 10,000 drops and verify statistical accuracy', () => {
    const totalSimulations = 10000;
    const results: Record<string, number> = {};
    const rarityResults: Record<string, number> = {};
    
    // Initialize counters
    const allPrizes = getAllPrizes();
    for (const prize of allPrizes) {
      results[prize.name] = 0;
      if (!rarityResults[prize.rarity]) {
        rarityResults[prize.rarity] = 0;
      }
    }
    
    console.log(`🧪 Starting ${totalSimulations} drop simulation for odds verification...`);
    
    // Simulate drops using the same probability logic as the game
    for (let i = 0; i < totalSimulations; i++) {
      if (i % 1000 === 0) {
        console.log(`📊 Simulation progress: ${i}/${totalSimulations}`);
      }
      
      // Simulate bin selection (simplified)
      const random = Math.random();
      let cumulativeProb = 0;
      let selectedBin = RARITY_BINS[0];
      
      for (const bin of RARITY_BINS) {
        cumulativeProb += bin.probability;
        if (random <= cumulativeProb) {
          selectedBin = bin;
          break;
        }
      }
      
      // Get prizes for this rarity
      const rarityPrizes = allPrizes.filter(p => p.rarity === selectedBin.rarity);
      if (rarityPrizes.length > 0) {
        // Simple random selection within rarity
        const selectedPrize = rarityPrizes[Math.floor(Math.random() * rarityPrizes.length)];
        results[selectedPrize.name]++;
        rarityResults[selectedPrize.rarity]++;
      }
    }
    
    // Analyze results
    console.log('\n📊 RARITY DISTRIBUTION RESULTS:');
    console.log('Rarity    | Expected % | Actual % | Count  | Variance');
    console.log('----------|-----------|-----------|--------|----------');
    
    for (const [rarity, count] of Object.entries(rarityResults)) {
      const rarityBin = RARITY_BINS.find(b => b.rarity === rarity);
      if (rarityBin) {
        const expected = rarityBin.probability * 100;
        const actual = (count / totalSimulations) * 100;
        const variance = Math.abs(expected - actual);
        
        console.log(`${rarity.padEnd(9)} | ${expected.toFixed(3).padStart(9)}% | ${actual.toFixed(3).padStart(9)}% | ${count.toString().padStart(6)} | ${variance.toFixed(3)}%`);
        
        // Statistical tolerance - larger for rare events
        const tolerance = expected < 1 ? 1.0 : expected < 5 ? 2.0 : 3.0;
        expect(variance).toBeLessThan(tolerance);
      }
    }
    
    console.log('\n🏆 TOP PRIZE RESULTS:');
    console.log('Prize                              | Expected | Actual | Count');
    console.log('-----------------------------------|----------|--------|-------');
    
    // Show results for high-value prizes
    const topPrizes = allPrizes
      .filter(p => p.value > 500)
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
      
    for (const prize of topPrizes) {
      const count = results[prize.name] || 0;
      const expected = prize.probability * totalSimulations;
      const actual = count;
      
      console.log(`${prize.name.padEnd(35)} | ${expected.toFixed(1).padStart(8)} | ${actual.toString().padStart(6)} | ${count}`);
    }
    
    // Verify total counts
    const totalCounted = Object.values(results).reduce((sum, count) => sum + count, 0);
    expect(totalCounted).toBe(totalSimulations);
    
    console.log(`\n✅ ${totalSimulations} drop simulation completed successfully!`);
  }, 120000); // 2 minute timeout for large simulation

  test('should verify mathematical correctness of probability pools', () => {
    console.log('\n🔬 MATHEMATICAL VALIDATION:');
    
    // Check RARITY_BINS sum to 1.0
    const raritySum = RARITY_BINS.reduce((sum, bin) => sum + bin.probability, 0);
    console.log(`RARITY_BINS sum: ${raritySum.toFixed(10)}`);
    expect(Math.abs(raritySum - 1.0)).toBeLessThan(1e-6);
    
    // Check individual prize pools
    const allPrizes = getAllPrizes();
    const globalProbSum = allPrizes.reduce((sum, prize) => sum + prize.probability, 0);
    console.log(`Global prize probabilities sum: ${globalProbSum.toFixed(10)}`);
    expect(Math.abs(globalProbSum - 1.0)).toBeLessThan(1e-3); // More lenient for global sum
    
    // Verify each rarity has prizes
    for (const bin of RARITY_BINS) {
      const rarityPrizes = allPrizes.filter(p => p.rarity === bin.rarity);
      expect(rarityPrizes.length).toBeGreaterThan(0);
      console.log(`${bin.rarity}: ${rarityPrizes.length} prizes`);
    }
    
    console.log('✅ Mathematical validation passed!');
  });
});
