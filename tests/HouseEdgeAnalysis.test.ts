import { RARITY_BINS, getAllPrizes } from '../src/lib/game/config';

describe('House Edge Analysis', () => {
  test('should calculate expected value and house edge', () => {
    console.log('\n💰 HOUSE EDGE ANALYSIS:');
    console.log('========================');
    
    const allPrizes = getAllPrizes();
    let totalExpectedValue = 0;
    
    console.log('\nPrize Value Analysis:');
    console.log('Prize Name                              | Value | Probability | Weighted Value');
    console.log('----------------------------------------|-------|-------------|---------------');
    
    // Calculate weighted expected value for each prize
    for (const prize of allPrizes) {
      const weightedValue = prize.value * prize.probability;
      totalExpectedValue += weightedValue;
      
      console.log(`${prize.name.padEnd(40)} | €${prize.value.toString().padStart(4)} | ${(prize.probability * 100).toFixed(4).padStart(10)}% | €${weightedValue.toFixed(4).padStart(10)}`);
    }
    
    console.log('----------------------------------------|-------|-------------|---------------');
    console.log(`${'TOTAL EXPECTED VALUE'.padEnd(40)} |       |             | €${totalExpectedValue.toFixed(4).padStart(10)}`);
    
    // Use the new optimal pricing
    const costPerDrop = 26.27; // €26.27 per drop - optimal 75% RTP pricing
    
    const houseEdge = ((costPerDrop - totalExpectedValue) / costPerDrop) * 100;
    const playerRTP = (totalExpectedValue / costPerDrop) * 100; // Return to Player
    
    console.log('\n🏠 HOUSE EDGE CALCULATION:');
    console.log(`Cost per drop: €${costPerDrop}`);
    console.log(`Expected return: €${totalExpectedValue.toFixed(4)}`);
    console.log(`Player RTP: ${playerRTP.toFixed(2)}%`);
    console.log(`House Edge: ${houseEdge.toFixed(2)}%`);
    
    // Industry standards for comparison
    console.log('\n📊 INDUSTRY COMPARISON:');
    console.log('Slot machines: 2-15% house edge');
    console.log('Roulette: 2.7% (European) / 5.26% (American)');
    console.log('Blackjack: 0.5-2% (with basic strategy)');
    console.log('Lottery: 50%+ house edge');
    
    if (houseEdge < 0) {
      console.warn('🚨 NEGATIVE HOUSE EDGE - Players have mathematical advantage!');
      console.warn('🚨 This will lose money over time - adjust prize values!');
    } else if (houseEdge > 20) {
      console.warn('⚠️  HIGH HOUSE EDGE - May discourage players');
    } else {
      console.log('✅ House edge within reasonable range');
    }
    
    // Test mathematical correctness
    expect(totalExpectedValue).toBeGreaterThan(0);
    expect(houseEdge).toBeGreaterThan(-10); // Allow some leeway but catch major issues
    
    console.log('\n✅ 75% RTP structure analysis complete!');
  });

  test('should analyze rarity-specific expected values', () => {
    console.log('\n🎯 RARITY-SPECIFIC ANALYSIS:');
    console.log('============================');
    
    const allPrizes = getAllPrizes();
    const rarityAnalysis: Record<string, { count: number; totalValue: number; totalProb: number; avgValue: number }> = {};
    
    // Group by rarity
    for (const prize of allPrizes) {
      if (!rarityAnalysis[prize.rarity]) {
        rarityAnalysis[prize.rarity] = { count: 0, totalValue: 0, totalProb: 0, avgValue: 0 };
      }
      
      rarityAnalysis[prize.rarity].count++;
      rarityAnalysis[prize.rarity].totalValue += prize.value;
      rarityAnalysis[prize.rarity].totalProb += prize.probability;
    }
    
    // Calculate averages
    for (const rarity of Object.keys(rarityAnalysis)) {
      const data = rarityAnalysis[rarity];
      data.avgValue = data.totalValue / data.count;
    }
    
    console.log('\nRarity     | Count | Avg Value | Total Prob | Expected Return');
    console.log('-----------|-------|-----------|------------|----------------');
    
    for (const [rarity, data] of Object.entries(rarityAnalysis)) {
      const expectedReturn = (data.totalValue / data.count) * data.totalProb;
      
      console.log(`${rarity.padEnd(10)} | ${data.count.toString().padStart(5)} | €${data.avgValue.toFixed(1).padStart(8)} | ${(data.totalProb * 100).toFixed(3).padStart(9)}% | €${expectedReturn.toFixed(4).padStart(13)}`);
    }
    
    console.log('\n🎰 RARITY BALANCE ASSESSMENT:');
    
    // Check if rare items provide appropriate value
    const mythicData = rarityAnalysis['mythic'];
    const commonData = rarityAnalysis['common'];
    
    if (mythicData && commonData) {
      const mythicMultiplier = mythicData.avgValue / commonData.avgValue;
      const probMultiplier = commonData.totalProb / mythicData.totalProb;
      
      console.log(`Mythic avg value: €${mythicData.avgValue.toFixed(0)} (${mythicMultiplier.toFixed(1)}x common)`);
      console.log(`Mythic probability: ${(mythicData.totalProb * 100).toFixed(4)}% (${probMultiplier.toFixed(0)}x rarer than common)`);
      console.log(`Risk/Reward ratio: ${(mythicMultiplier / probMultiplier).toFixed(2)} (should be ~1.0 for balanced)`);
    }
    
    console.log('\n✅ Rarity analysis complete');
  });

  test('should simulate 5000 drops to verify actual house edge', () => {
    console.log('\n🎲 HOUSE EDGE SIMULATION (5000 drops):');
    console.log('======================================');
    
    const simulations = 5000;
    const costPerDrop = 26.27; // €26.27 per drop
    let totalPayout = 0;
    let totalCost = simulations * costPerDrop;
    
    const rarityHits: Record<string, number> = {};
    const allPrizes = getAllPrizes();
    
    // Initialize counters
    for (const rarity of ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic']) {
      rarityHits[rarity] = 0;
    }
    
    for (let i = 0; i < simulations; i++) {
      // Simulate bin selection
      const random = Math.random();
      let cumulative = 0;
      let selectedBin = RARITY_BINS[0];
      
      for (const bin of RARITY_BINS) {
        cumulative += bin.probability;
        if (random <= cumulative) {
          selectedBin = bin;
          break;
        }
      }
      
      // Get random prize from that rarity
      const rarityPrizes = allPrizes.filter(p => p.rarity === selectedBin.rarity);
      if (rarityPrizes.length > 0) {
        const prize = rarityPrizes[Math.floor(Math.random() * rarityPrizes.length)];
        totalPayout += prize.value;
        rarityHits[prize.rarity]++;
      }
    }
    
    const actualHouseEdge = ((totalCost - totalPayout) / totalCost) * 100;
    const actualRTP = (totalPayout / totalCost) * 100;
    const houseProfit = totalCost - totalPayout;
    
    console.log(`\nSIMULATION RESULTS:`);
    console.log(`Total cost: €${totalCost.toLocaleString()}`);
    console.log(`Total payout: €${totalPayout.toLocaleString()}`);
    console.log(`House profit: €${houseProfit.toLocaleString()}`);
    console.log(`Actual RTP: ${actualRTP.toFixed(2)}%`);
    console.log(`Actual House Edge: ${actualHouseEdge.toFixed(2)}%`);
    
    console.log(`\nRarity Hit Distribution:`);
    for (const [rarity, hits] of Object.entries(rarityHits)) {
      const percentage = (hits / simulations) * 100;
      console.log(`${rarity.padEnd(10)}: ${hits.toString().padStart(4)} hits (${percentage.toFixed(2)}%)`);
    }
    
    // Business viability checks
    if (actualHouseEdge < 1) {
      console.warn('🚨 LOW HOUSE EDGE - May not cover operational costs');
    } else if (actualHouseEdge > 15) {
      console.warn('⚠️  HIGH HOUSE EDGE - May discourage players');
    } else {
      console.log('✅ House edge within viable business range');
    }
    
    expect(actualHouseEdge).toBeGreaterThan(-5); // Catch major issues
    expect(actualHouseEdge).toBeLessThan(50); // Catch unreasonable edges
    
    console.log(`\n✅ ${simulations} drop simulation completed`);
  }, 30000);
});
