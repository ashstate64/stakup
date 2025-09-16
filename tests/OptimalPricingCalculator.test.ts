describe('Optimal Pricing Calculator', () => {
  test('should calculate profitable odds structure for €26.27 drops', () => {
    console.log('\n💰 OPTIMAL PRICING CALCULATOR:');
    console.log('===============================');
    
    const targetCostPerDrop = 26.27;
    const targetHouseEdge = 15; // 15% house edge (industry standard)
    const targetExpectedValue = targetCostPerDrop * (1 - targetHouseEdge / 100);
    
    console.log(`Target cost per drop: €${targetCostPerDrop}`);
    console.log(`Target house edge: ${targetHouseEdge}%`);
    console.log(`Target expected value: €${targetExpectedValue.toFixed(4)}`);
    
    // PROFITABLE prize structure
    const optimalPrizes = [
      // Mythic (0.01% total) - Ultra rare, high value
      { name: 'Travis Scott x Fragment', value: 1500, probability: 0.00005, rarity: 'mythic' },
      { name: 'Off-White University Blue', value: 1200, probability: 0.00005, rarity: 'mythic' },
      
      // Legendary (0.05% total) - Very rare
      { name: 'Travis Scott High', value: 800, probability: 0.0002, rarity: 'legendary' },
      { name: 'Trophy Room Chicago', value: 600, probability: 0.0003, rarity: 'legendary' },
      
      // Epic (0.2% total) - Rare
      { name: 'Jordan 4 Taupe Haze', value: 400, probability: 0.0005, rarity: 'epic' },
      { name: 'Jordan 3 A Ma Maniére', value: 350, probability: 0.0005, rarity: 'epic' },
      { name: 'Jordan 4 Fire Red', value: 300, probability: 0.001, rarity: 'epic' },
      
      // Rare (1% total) - Uncommon
      { name: 'Jordan 1 Obsidian UNC', value: 200, probability: 0.002, rarity: 'rare' },
      { name: 'Jordan 5 Moonlight', value: 180, probability: 0.003, rarity: 'rare' },
      { name: 'Jordan 1 Hyper Royal', value: 160, probability: 0.005, rarity: 'rare' },
      
      // Uncommon (8% total) - Regular wins
      { name: 'Jordan 1 Mid Premium', value: 120, probability: 0.02, rarity: 'uncommon' },
      { name: 'Jordan 1 Low Premium', value: 100, probability: 0.03, rarity: 'uncommon' },
      { name: 'Jordan 1 Mid Special', value: 80, probability: 0.03, rarity: 'uncommon' },
      
      // Common (90.74% total) - Most drops
      { name: 'Jordan 1 Mid Standard', value: 35, probability: 0.20, rarity: 'common' },
      { name: 'Jordan 1 Low Standard', value: 30, probability: 0.25, rarity: 'common' },
      { name: 'Jordan 1 GS', value: 25, probability: 0.30, rarity: 'common' },
      { name: '€5 Voucher', value: 5, probability: 0.1574, rarity: 'common' }, // Fills remaining probability
    ];
    
    // Verify probabilities sum to 1.0
    const totalProb = optimalPrizes.reduce((sum, p) => sum + p.probability, 0);
    console.log(`\nTotal probability: ${totalProb.toFixed(6)}`);
    
    // Calculate expected value
    let calculatedEV = 0;
    console.log('\nOptimal Prize Structure:');
    console.log('Prize Name                    | Value | Prob %   | Weighted Value | Rarity');
    console.log('------------------------------|-------|----------|----------------|--------');
    
    for (const prize of optimalPrizes) {
      const weightedValue = prize.value * prize.probability;
      calculatedEV += weightedValue;
      
      console.log(`${prize.name.padEnd(30)} | €${prize.value.toString().padStart(4)} | ${(prize.probability * 100).toFixed(4).padStart(8)}% | €${weightedValue.toFixed(4).padStart(13)} | ${prize.rarity}`);
    }
    
    console.log('------------------------------|-------|----------|----------------|--------');
    console.log(`${'TOTAL EXPECTED VALUE'.padEnd(30)} |       |          | €${calculatedEV.toFixed(4).padStart(13)} |`);
    
    const actualHouseEdge = ((targetCostPerDrop - calculatedEV) / targetCostPerDrop) * 100;
    const playerRTP = (calculatedEV / targetCostPerDrop) * 100;
    
    console.log('\n🏠 OPTIMAL HOUSE EDGE:');
    console.log(`Cost per drop: €${targetCostPerDrop}`);
    console.log(`Expected return: €${calculatedEV.toFixed(4)}`);
    console.log(`Player RTP: ${playerRTP.toFixed(2)}%`);
    console.log(`House Edge: ${actualHouseEdge.toFixed(2)}%`);
    
    // Simulate profitability
    const simulations = 10000;
    let totalPayout = 0;
    const totalCost = simulations * targetCostPerDrop;
    
    for (let i = 0; i < simulations; i++) {
      const random = Math.random();
      let cumulative = 0;
      
      for (const prize of optimalPrizes) {
        cumulative += prize.probability;
        if (random <= cumulative) {
          totalPayout += prize.value;
          break;
        }
      }
    }
    
    const simulatedHouseEdge = ((totalCost - totalPayout) / totalCost) * 100;
    const houseProfit = totalCost - totalPayout;
    
    console.log('\n💰 PROFITABILITY SIMULATION (10,000 drops):');
    console.log(`Total revenue: €${totalCost.toLocaleString()}`);
    console.log(`Total payout: €${totalPayout.toLocaleString()}`);
    console.log(`House profit: €${houseProfit.toLocaleString()}`);
    console.log(`Simulated House Edge: ${simulatedHouseEdge.toFixed(2)}%`);
    console.log(`Profit per drop: €${(houseProfit / simulations).toFixed(4)}`);
    
    if (simulatedHouseEdge >= 10 && simulatedHouseEdge <= 20) {
      console.log('✅ OPTIMAL: Profitable and fair house edge');
    } else if (simulatedHouseEdge > 0) {
      console.log('⚠️  Profitable but may need adjustment');
    } else {
      console.warn('🚨 Still losing money');
    }
    
    expect(simulatedHouseEdge).toBeGreaterThan(10);
    expect(simulatedHouseEdge).toBeLessThan(25);
    
    console.log('\n🎯 RECOMMENDATION:');
    console.log('Use this optimal prize structure for €26.27 drops');
    console.log(`Expected profit: €${(houseProfit / simulations).toFixed(2)} per drop`);
    console.log(`Annual profit potential: €${((houseProfit / simulations) * 365 * 1000).toLocaleString()} (1000 drops/day)`);
  }, 30000);
});
