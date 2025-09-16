describe('HypeDrop Battle for Jordans Analysis', () => {
  test('should calculate proper house edge for €26.27 drops with HypeDrop odds', () => {
    console.log('\n💎 HYPEDROP "BATTLE FOR JORDANS" ANALYSIS:');
    console.log('==========================================');
    
    const costPerDrop = 26.27; // €26.27 per drop
    
    // HypeDrop actual odds and values (from your data)
    const hypeDropPrizes = [
      // Ultra Rare (0.01% each)
      { name: 'Nike x Off-White Jordan 1 Retro High', value: 2286, probability: 0.0001, rarity: 'mythic' },
      { name: 'Nike x Travis Scott x Fragment Jordan 1 Low', value: 2370, probability: 0.0001, rarity: 'mythic' },
      { name: 'Nike x Travis Scott Jordan 1 Retro High', value: 1590, probability: 0.0001, rarity: 'mythic' },
      { name: 'Nike Jordan 1 Retro High Trophy Room Chicago', value: 1362, probability: 0.0001, rarity: 'mythic' },
      { name: 'Nike x Travis Scott Jordan 1 Retro Low OG SP', value: 1026, probability: 0.0001, rarity: 'mythic' },
      
      // Very Rare (0.015% each)
      { name: 'Nike x Travis Scott Jordan 1 Retro Low OG SP', value: 858, probability: 0.00015, rarity: 'legendary' },
      { name: 'Nike x Off-White Jordan 2 Retro Low SP', value: 708, probability: 0.00015, rarity: 'legendary' },
      
      // Rare (0.035-0.1%)
      { name: 'Nike Jordan 4 Retro Taupe Haze', value: 570, probability: 0.00035, rarity: 'epic' },
      { name: 'Nike Jordan 3 Retro A Ma Maniére (W)', value: 546, probability: 0.00035, rarity: 'epic' },
      { name: 'Nike Jordan 4 Retro Fire Red (2020)', value: 486, probability: 0.0005, rarity: 'epic' },
      { name: 'Nike Jordan 1 Low PRM Elephant', value: 438, probability: 0.0005, rarity: 'epic' },
      { name: 'Nike Jordan 1 Low Shadow', value: 432, probability: 0.00015, rarity: 'epic' },
      
      // Uncommon (0.05-0.1%)
      { name: 'Nike Jordan 1 Retro High Obsidian UNC', value: 426, probability: 0.00075, rarity: 'rare' },
      { name: 'Nike Jordan 5 Retro Moonlight (2021)', value: 420, probability: 0.001, rarity: 'rare' },
      { name: 'Nike x Billie Eilish Jordan 1 Retro AJKO Ghost (W)', value: 420, probability: 0.0005, rarity: 'rare' },
      { name: 'Nike Jordan 1 Mid Peach Mocha (W)', value: 408, probability: 0.001, rarity: 'rare' },
      { name: 'Nike Jordan 1 Mid Dutch (W)', value: 414, probability: 0.0004, rarity: 'rare' },
      { name: 'Nike Jordan 1 Retro High OG Hyper Royal', value: 396, probability: 0.001, rarity: 'rare' },
      
      // Common-ish (0.25-2.09%)
      { name: 'Nike Jordan 1 Low', value: 318, probability: 0.005, rarity: 'uncommon' },
      { name: 'Nike x Billie Eilish Jordan 15 Retro (W)', value: 324, probability: 0.005, rarity: 'uncommon' },
      { name: 'Nike Jordan 1 Low Green Glow Violet Shock (GS)', value: 270, probability: 0.001, rarity: 'uncommon' },
      { name: 'Nike Jordan 1 Retro High', value: 222, probability: 0.0025, rarity: 'uncommon' },
      { name: 'Nike Jordan 1 Retro High Silver Toe (W)', value: 192, probability: 0.001, rarity: 'uncommon' },
      { name: 'Nike Jordan 1 Mid Wolf Aluminum (W)', value: 216, probability: 0.0025, rarity: 'uncommon' },
      { name: 'Nike Jordan 1 Mid Barely Rose (W)', value: 198, probability: 0.005, rarity: 'uncommon' },
      { name: 'Nike Jordan 1 Mid Oakland', value: 192, probability: 0.0025, rarity: 'uncommon' },
      
      // Most Common (87.5% + others)
      { name: 'Nike Jordan 1 Mid Reverse Bred (2021) (GS)', value: 84, probability: 0.875, rarity: 'common' },
      { name: 'Nike Jordan 1 Mid Pollen (GS)', value: 96, probability: 0.0209, rarity: 'common' },
      { name: 'Nike Jordan 1 Low (W)', value: 120, probability: 0.01, rarity: 'common' },
      { name: 'Nike Jordan 1 Mid Armory Navy (GS)', value: 120, probability: 0.01, rarity: 'common' },
      
      // Voucher
      { name: 'HypeDrop €1 Voucher', value: 1, probability: 0.05, rarity: 'common' }, // Estimated
    ];
    
    // Verify probabilities sum to ~1.0
    const totalProb = hypeDropPrizes.reduce((sum, p) => sum + p.probability, 0);
    console.log(`Total probability: ${totalProb.toFixed(6)} (should be ~1.0)`);
    
    // Calculate expected value
    let totalExpectedValue = 0;
    console.log('\nPrize Analysis:');
    console.log('Prize Name                              | Value | Prob %  | Weighted Value');
    console.log('----------------------------------------|-------|---------|---------------');
    
    for (const prize of hypeDropPrizes) {
      const weightedValue = prize.value * prize.probability;
      totalExpectedValue += weightedValue;
      
      console.log(`${prize.name.padEnd(40)} | €${prize.value.toString().padStart(4)} | ${(prize.probability * 100).toFixed(4).padStart(7)}% | €${weightedValue.toFixed(4).padStart(10)}`);
    }
    
    console.log('----------------------------------------|-------|---------|---------------');
    console.log(`${'TOTAL EXPECTED VALUE'.padEnd(40)} |       |         | €${totalExpectedValue.toFixed(4).padStart(10)}`);
    
    const houseEdge = ((costPerDrop - totalExpectedValue) / costPerDrop) * 100;
    const playerRTP = (totalExpectedValue / costPerDrop) * 100;
    
    console.log('\n🏠 HYPEDROP HOUSE EDGE:');
    console.log(`Cost per drop: €${costPerDrop}`);
    console.log(`Expected return: €${totalExpectedValue.toFixed(4)}`);
    console.log(`Player RTP: ${playerRTP.toFixed(2)}%`);
    console.log(`House Edge: ${houseEdge.toFixed(2)}%`);
    
    if (houseEdge > 0) {
      console.log('✅ Positive house edge - profitable for house');
    } else {
      console.warn('🚨 Negative house edge - losing money!');
    }
    
    // Simulate 10,000 drops
    console.log('\n🎲 SIMULATING 10,000 DROPS:');
    let totalPayout = 0;
    const simulations = 10000;
    const totalCost = simulations * costPerDrop;
    
    for (let i = 0; i < simulations; i++) {
      const random = Math.random();
      let cumulative = 0;
      
      for (const prize of hypeDropPrizes) {
        cumulative += prize.probability;
        if (random <= cumulative) {
          totalPayout += prize.value;
          break;
        }
      }
    }
    
    const actualHouseEdge = ((totalCost - totalPayout) / totalCost) * 100;
    const houseProfit = totalCost - totalPayout;
    
    console.log(`Total cost: €${totalCost.toLocaleString()}`);
    console.log(`Total payout: €${totalPayout.toLocaleString()}`);
    console.log(`House profit: €${houseProfit.toLocaleString()}`);
    console.log(`Simulated House Edge: ${actualHouseEdge.toFixed(2)}%`);
    
    // Business metrics
    const profitPerDrop = houseProfit / simulations;
    console.log(`Average profit per drop: €${profitPerDrop.toFixed(4)}`);
    
    if (actualHouseEdge > 5) {
      console.log('✅ Healthy house edge for sustainable business');
    } else if (actualHouseEdge > 0) {
      console.log('⚠️  Low but positive house edge');
    } else {
      console.warn('🚨 Losing money - adjust odds!');
    }
    
    expect(actualHouseEdge).toBeGreaterThan(0);
    console.log(`\n✅ HypeDrop analysis complete`);
  }, 60000);
});
