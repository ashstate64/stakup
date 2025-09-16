describe('Profitable Structure Calculator', () => {
  test('should create ACTUALLY profitable odds for €26.27 drops', () => {
    console.log('\n💰 PROFITABLE STRUCTURE FOR €26.27 DROPS:');
    console.log('==========================================');
    
    const costPerDrop = 26.27;
    const targetHouseEdge = 15; // 15% house edge
    const maxExpectedValue = costPerDrop * (1 - targetHouseEdge / 100); // €22.33
    
    console.log(`Cost per drop: €${costPerDrop}`);
    console.log(`Target house edge: ${targetHouseEdge}%`);
    console.log(`Maximum expected value: €${maxExpectedValue.toFixed(2)}`);
    
    // ACTUALLY PROFITABLE structure
    const profitablePrizes = [
      // Ultra Rare Mythic (0.005% total) - Jackpots
      { name: 'Travis Scott x Fragment', value: 800, probability: 0.00002, rarity: 'mythic' },
      { name: 'Off-White University Blue', value: 600, probability: 0.00003, rarity: 'mythic' },
      
      // Legendary (0.02% total) - Big wins
      { name: 'Travis Scott High', value: 400, probability: 0.0001, rarity: 'legendary' },
      { name: 'Trophy Room Chicago', value: 300, probability: 0.0001, rarity: 'legendary' },
      
      // Epic (0.1% total) - Good wins
      { name: 'Jordan 4 Taupe Haze', value: 200, probability: 0.0003, rarity: 'epic' },
      { name: 'Jordan 3 A Ma Maniére', value: 150, probability: 0.0004, rarity: 'epic' },
      { name: 'Jordan 4 Fire Red', value: 120, probability: 0.0003, rarity: 'epic' },
      
      // Rare (0.5% total) - Decent wins
      { name: 'Jordan 1 Obsidian UNC', value: 100, probability: 0.002, rarity: 'rare' },
      { name: 'Jordan 5 Moonlight', value: 80, probability: 0.002, rarity: 'rare' },
      { name: 'Jordan 1 Hyper Royal', value: 60, probability: 0.001, rarity: 'rare' },
      
      // Uncommon (4% total) - Small wins
      { name: 'Jordan 1 Mid Premium', value: 50, probability: 0.01, rarity: 'uncommon' },
      { name: 'Jordan 1 Low Premium', value: 40, probability: 0.015, rarity: 'uncommon' },
      { name: 'Jordan 1 Mid Special', value: 35, probability: 0.015, rarity: 'uncommon' },
      
      // Common (95.375% total) - Mostly small prizes
      { name: 'Jordan 1 Mid Standard', value: 25, probability: 0.15, rarity: 'common' },
      { name: 'Jordan 1 Low Standard', value: 20, probability: 0.20, rarity: 'common' },
      { name: 'Jordan 1 GS Basic', value: 15, probability: 0.25, rarity: 'common' },
      { name: '€5 Voucher', value: 5, probability: 0.35375, rarity: 'common' }, // Fills remaining
    ];
    
    // Verify probabilities
    const totalProb = profitablePrizes.reduce((sum, p) => sum + p.probability, 0);
    console.log(`\nTotal probability: ${totalProb.toFixed(6)}`);
    
    // Calculate expected value
    let calculatedEV = 0;
    console.log('\nPROFITABLE Prize Structure:');
    console.log('Prize Name                | Value | Prob %   | Weighted Value | Rarity');
    console.log('--------------------------|-------|----------|----------------|--------');
    
    for (const prize of profitablePrizes) {
      const weightedValue = prize.value * prize.probability;
      calculatedEV += weightedValue;
      
      console.log(`${prize.name.padEnd(26)} | €${prize.value.toString().padStart(4)} | ${(prize.probability * 100).toFixed(4).padStart(8)}% | €${weightedValue.toFixed(4).padStart(13)} | ${prize.rarity}`);
    }
    
    console.log('--------------------------|-------|----------|----------------|--------');
    console.log(`${'TOTAL EXPECTED VALUE'.padEnd(26)} |       |          | €${calculatedEV.toFixed(4).padStart(13)} |`);
    
    const actualHouseEdge = ((costPerDrop - calculatedEV) / costPerDrop) * 100;
    const playerRTP = (calculatedEV / costPerDrop) * 100;
    
    console.log('\n🏠 PROFITABLE HOUSE EDGE:');
    console.log(`Expected return: €${calculatedEV.toFixed(4)}`);
    console.log(`Player RTP: ${playerRTP.toFixed(2)}%`);
    console.log(`House Edge: ${actualHouseEdge.toFixed(2)}%`);
    
    // Simulate profitability
    const simulations = 50000; // Larger simulation for accuracy
    let totalPayout = 0;
    const totalCost = simulations * costPerDrop;
    
    console.log(`\n🎲 LARGE SIMULATION (${simulations.toLocaleString()} drops):`);
    
    for (let i = 0; i < simulations; i++) {
      const random = Math.random();
      let cumulative = 0;
      
      for (const prize of profitablePrizes) {
        cumulative += prize.probability;
        if (random <= cumulative) {
          totalPayout += prize.value;
          break;
        }
      }
    }
    
    const simulatedHouseEdge = ((totalCost - totalPayout) / totalCost) * 100;
    const houseProfit = totalCost - totalPayout;
    const profitPerDrop = houseProfit / simulations;
    
    console.log(`Total revenue: €${totalCost.toLocaleString()}`);
    console.log(`Total payout: €${totalPayout.toLocaleString()}`);
    console.log(`House profit: €${houseProfit.toLocaleString()}`);
    console.log(`Simulated House Edge: ${simulatedHouseEdge.toFixed(2)}%`);
    console.log(`Profit per drop: €${profitPerDrop.toFixed(4)}`);
    
    // Business projections
    const dailyDrops = 1000; // Conservative estimate
    const dailyProfit = profitPerDrop * dailyDrops;
    const monthlyProfit = dailyProfit * 30;
    const yearlyProfit = dailyProfit * 365;
    
    console.log('\n📈 BUSINESS PROJECTIONS:');
    console.log(`Daily profit (1,000 drops): €${dailyProfit.toLocaleString()}`);
    console.log(`Monthly profit: €${monthlyProfit.toLocaleString()}`);
    console.log(`Yearly profit: €${yearlyProfit.toLocaleString()}`);
    
    if (simulatedHouseEdge >= 10 && simulatedHouseEdge <= 20) {
      console.log('\n✅ OPTIMAL: Sustainable and profitable');
    } else if (simulatedHouseEdge > 5) {
      console.log('\n⚠️  Profitable but low margin');
    } else {
      console.warn('\n🚨 Still not profitable enough');
    }
    
    expect(simulatedHouseEdge).toBeGreaterThan(10);
    expect(simulatedHouseEdge).toBeLessThan(25);
    expect(profitPerDrop).toBeGreaterThan(2); // At least €2 profit per drop
    
    console.log('\n🎯 FINAL RECOMMENDATION:');
    console.log('This structure provides sustainable 15%+ house edge');
    console.log('Players still get exciting wins but house remains profitable');
    
    return {
      houseEdge: simulatedHouseEdge,
      profitPerDrop,
      expectedValue: calculatedEV,
      structure: profitablePrizes
    };
  }, 60000);
});
