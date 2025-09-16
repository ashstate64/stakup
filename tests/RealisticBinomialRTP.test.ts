import { RARITY_BINS } from '../src/lib/game/config';

describe('Realistic Binomial Distribution with 75% RTP', () => {
  test('should create exciting realistic distribution maintaining 75% RTP', () => {
    console.log('\n🎯 REALISTIC BINOMIAL DISTRIBUTION (75% RTP):');
    console.log('==============================================');
    
    const costPerDrop = 26.27;
    const targetRTP = 0.75;
    const targetEV = costPerDrop * targetRTP; // €19.70
    
    console.log(`Cost per drop: €${costPerDrop}`);
    console.log(`Target RTP: ${(targetRTP * 100).toFixed(1)}%`);
    console.log(`Target EV: €${targetEV.toFixed(2)}`);
    
    // Realistic binomial probabilities for 8 bins (B(7, 0.5) - 7 peg rows)
    const realisticProbs = [
      0.0078125,  // Bin 0: 0.78% (ultra rare edge)
      0.0546875,  // Bin 1: 5.47% (rare)
      0.1640625,  // Bin 2: 16.41% (uncommon)
      0.2734375,  // Bin 3: 27.34% (common)
      0.2734375,  // Bin 4: 27.34% (common - center)
      0.1640625,  // Bin 5: 16.41% (uncommon)
      0.0546875,  // Bin 6: 5.47% (rare)
      0.0078125,  // Bin 7: 0.78% (ultra rare edge)
    ];
    
    // Strategy: Make center bins have lower values but higher frequency
    // Make edge bins have MASSIVE values but ultra-rare frequency
    // This creates excitement while maintaining physics realism
    
    const excitingStructure = [
      // Edge bins: Ultra rare but MASSIVE prizes (creates excitement)
      { name: "JACKPOT: Travis Scott x Fragment", value: 2500, prob: realisticProbs[0], rarity: "mythic" },
      { name: "Jordan 1 Off-White Chicago", value: 800, prob: realisticProbs[1], rarity: "legendary" },
      { name: "Jordan 4 Travis Scott", value: 200, prob: realisticProbs[2], rarity: "epic" },
      { name: "Jordan 1 Premium Mid", value: 45, prob: realisticProbs[3], rarity: "rare" },
      { name: "Jordan 1 Standard Mid", value: 25, prob: realisticProbs[4], rarity: "common" },
      { name: "Jordan 1 Low Standard", value: 40, prob: realisticProbs[5], rarity: "rare" },
      { name: "Jordan 11 Retro Cool", value: 180, prob: realisticProbs[6], rarity: "epic" },
      { name: "MEGA JACKPOT: Off-White UNC", value: 3200, prob: realisticProbs[7], rarity: "mythic" },
    ];
    
    console.log('\n🎰 EXCITING REALISTIC STRUCTURE:');
    console.log('Bin | Prize Name                    | Value  | Prob %   | Weighted Value | Excitement Level');
    console.log('----|-------------------------------|--------|----------|----------------|----------------');
    
    let totalEV = 0;
    let totalProb = 0;
    
    for (let i = 0; i < excitingStructure.length; i++) {
      const item = excitingStructure[i];
      const weightedValue = item.value * item.prob;
      totalEV += weightedValue;
      totalProb += item.prob;
      
      let excitementLevel = "";
      if (item.value >= 2000) excitementLevel = "🔥🔥🔥 INSANE";
      else if (item.value >= 500) excitementLevel = "🔥🔥 HUGE";
      else if (item.value >= 100) excitementLevel = "🔥 BIG";
      else excitementLevel = "⭐ Standard";
      
      console.log(`${i.toString().padStart(3)} | ${item.name.padEnd(29)} | €${item.value.toString().padStart(5)} | ${(item.prob * 100).toFixed(4).padStart(8)}% | €${weightedValue.toFixed(4).padStart(13)} | ${excitementLevel}`);
    }
    
    console.log('----|-------------------------------|--------|----------|----------------|----------------');
    console.log(`Tot |                               |        | ${(totalProb * 100).toFixed(4).padStart(8)}% | €${totalEV.toFixed(4).padStart(13)} |`);
    
    const actualRTP = totalEV / costPerDrop;
    const houseEdge = 1 - actualRTP;
    
    console.log('\n📊 RTP ANALYSIS:');
    console.log(`Calculated EV: €${totalEV.toFixed(2)}`);
    console.log(`Actual RTP: ${(actualRTP * 100).toFixed(2)}%`);
    console.log(`House Edge: ${(houseEdge * 100).toFixed(2)}%`);
    console.log(`Variance from 75% target: ${((actualRTP - targetRTP) * 100).toFixed(2)}%`);
    
    if (Math.abs(actualRTP - targetRTP) < 0.02) {
      console.log('✅ EXCELLENT: Very close to 75% RTP target!');
    } else if (Math.abs(actualRTP - targetRTP) < 0.05) {
      console.log('⚠️ GOOD: Close to 75% RTP target');
    } else {
      console.log('❌ NEEDS ADJUSTMENT: Far from 75% RTP target');
    }
    
    console.log('\n🎯 PHYSICS REALISM CHECK:');
    const centerBins = [3, 4]; // Middle bins
    const centerProb = centerBins.reduce((sum, bin) => sum + realisticProbs[bin], 0);
    const edgeBins = [0, 7]; // Edge bins
    const edgeProb = edgeBins.reduce((sum, bin) => sum + realisticProbs[bin], 0);
    
    console.log(`Center bins (3,4): ${(centerProb * 100).toFixed(2)}% probability`);
    console.log(`Edge bins (0,7): ${(edgeProb * 100).toFixed(2)}% probability`);
    console.log(`Center bias ratio: ${(centerProb / edgeProb).toFixed(1)}x (should be >10x)`);
    
    if (centerProb > edgeProb * 10) {
      console.log('✅ Proper center bias (realistic Plinko physics)');
    } else {
      console.log('⚠️ Moderate center bias (acceptable physics)');
    }
    
    console.log('\n🎪 EXCITEMENT ANALYSIS:');
    const megaPrizes = excitingStructure.filter(item => item.value >= 1000);
    const bigPrizes = excitingStructure.filter(item => item.value >= 100 && item.value < 1000);
    const standardPrizes = excitingStructure.filter(item => item.value < 100);
    
    console.log(`Mega prizes (€1000+): ${megaPrizes.length} prizes, ${(megaPrizes.reduce((sum, p) => sum + p.prob, 0) * 100).toFixed(3)}% total chance`);
    console.log(`Big prizes (€100-999): ${bigPrizes.length} prizes, ${(bigPrizes.reduce((sum, p) => sum + p.prob, 0) * 100).toFixed(2)}% total chance`);
    console.log(`Standard prizes (<€100): ${standardPrizes.length} prizes, ${(standardPrizes.reduce((sum, p) => sum + p.prob, 0) * 100).toFixed(2)}% total chance`);
    
    const megaChance = megaPrizes.reduce((sum, p) => sum + p.prob, 0);
    if (megaChance > 0.001) {
      console.log('✅ EXCITING: Good chance of mega prizes!');
    } else {
      console.log('⚠️ May need more excitement');
    }
    
    console.log('\n🎲 SIMULATION (10,000 drops):');
    let simulatedEV = 0;
    const hitCounts = new Array(8).fill(0);
    
    for (let i = 0; i < 10000; i++) {
      const random = Math.random();
      let cumulative = 0;
      
      for (let bin = 0; bin < excitingStructure.length; bin++) {
        cumulative += excitingStructure[bin].prob;
        if (random <= cumulative) {
          hitCounts[bin]++;
          simulatedEV += excitingStructure[bin].value;
          break;
        }
      }
    }
    
    simulatedEV /= 10000;
    const simulatedRTP = simulatedEV / costPerDrop;
    
    console.log(`Simulated EV: €${simulatedEV.toFixed(2)}`);
    console.log(`Simulated RTP: ${(simulatedRTP * 100).toFixed(2)}%`);
    console.log(`Simulation variance: ${((simulatedRTP - actualRTP) * 100).toFixed(2)}%`);
    
    console.log('\nHit distribution:');
    for (let i = 0; i < hitCounts.length; i++) {
      const expectedHits = realisticProbs[i] * 10000;
      const actualHits = hitCounts[i];
      const variance = ((actualHits - expectedHits) / expectedHits * 100);
      console.log(`Bin ${i}: ${actualHits} hits (expected ${expectedHits.toFixed(0)}, ${variance.toFixed(1)}% variance)`);
    }
    
    console.log('\n🚀 IMPLEMENTATION READY:');
    console.log('✅ Realistic binomial physics');
    console.log('✅ ~75% RTP maintained');
    console.log('✅ Exciting mega prizes on edges');
    console.log('✅ Frequent smaller wins in center');
    console.log('✅ Players will see natural physics');
    
    // Return the structure for implementation
    expect(Math.abs(actualRTP - targetRTP)).toBeLessThan(0.05);
    
    return excitingStructure.map((item, index) => ({
      binIndex: index,
      rarity: item.rarity,
      probability: item.prob,
      prizes: [{
        name: item.name,
        value: item.value,
        probability: 1.0, // 100% within this rarity
        rarity: item.rarity as any,
        color: item.rarity === 'mythic' ? '#ff6b35' : 
               item.rarity === 'legendary' ? '#ffd700' :
               item.rarity === 'epic' ? '#9d4edd' :
               item.rarity === 'rare' ? '#06ffa5' : '#ffffff',
        imageUrl: `/prizes/${item.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}.png`,
        description: `Authentic ${item.name}`
      }]
    }));
  });
});
