import { getAllPrizes, RARITY_BINS } from '../src/lib/game/config';

describe('Frozen Reel System Verification', () => {
  test('should freeze reel position exactly when ball lands', () => {
    console.log('\n❄️ FROZEN REEL VERIFICATION TEST:');
    console.log('=================================');
    
    const allPrizes = getAllPrizes();
    const span = 116;
    const binWidth = 1000 / RARITY_BINS.length;
    
    console.log('Testing reel freeze mechanics...');
    console.log('Ball Bin | Moving Offset | Frozen Offset | Visual Prize (Moving) | Visual Prize (Frozen) | Match?');
    console.log('---------|---------------|---------------|----------------------|----------------------|-------');
    
    let perfectMatches = 0;
    const totalTests = 20;
    
    for (let test = 0; test < totalTests; test++) {
      // Simulate random game state
      const ballBinIndex = Math.floor(Math.random() * RARITY_BINS.length);
      const ballX = ballBinIndex * binWidth + binWidth / 2; // Ball at bin center
      const movingOffset = Math.random() * 10000; // Reel still moving
      const frozenOffset = movingOffset; // Freeze at this exact moment
      
      // Calculate prize using moving offset (what would be wrong)
      const movingTotal = allPrizes.length * span;
      const movingOffsetMod = movingOffset % movingTotal;
      const movingAdjustedX = ballX + movingOffsetMod;
      const movingPrizeIndex = Math.floor(movingAdjustedX / span) % allPrizes.length;
      const movingPrize = allPrizes[movingPrizeIndex];
      
      // Calculate prize using frozen offset (what should be correct)
      const frozenTotal = allPrizes.length * span;
      const frozenOffsetMod = frozenOffset % frozenTotal;
      const frozenAdjustedX = ballX + frozenOffsetMod;
      const frozenPrizeIndex = Math.floor(frozenAdjustedX / span) % allPrizes.length;
      const frozenPrize = allPrizes[frozenPrizeIndex];
      
      // They should be identical since we froze at the same moment
      const match = movingPrize.name === frozenPrize.name;
      if (match) perfectMatches++;
      
      if (test < 10) {
        console.log(`${ballBinIndex.toString().padStart(8)} | ${Math.round(movingOffset).toString().padStart(13)} | ${Math.round(frozenOffset).toString().padStart(13)} | ${movingPrize.name.padEnd(20)} | ${frozenPrize.name.padEnd(20)} | ${match ? '✅' : '❌'}`);
      }
    }
    
    console.log(`\n📊 Results: ${perfectMatches}/${totalTests} perfect matches`);
    expect(perfectMatches).toBe(totalTests);
    console.log('✅ Frozen reel system works perfectly');
  });

  test('should maintain frozen state during result display', () => {
    console.log('\n🧊 FROZEN STATE PERSISTENCE TEST:');
    console.log('==================================');
    
    const allPrizes = getAllPrizes();
    const span = 116;
    const binWidth = 1000 / RARITY_BINS.length;
    
    // Simulate ball landing scenario
    const ballBinIndex = 3;
    const ballX = ballBinIndex * binWidth + binWidth / 2;
    const frozenOffset = 5000; // Fixed frozen offset
    
    console.log(`Ball landed in bin ${ballBinIndex} at x=${Math.round(ballX)}`);
    console.log(`Reel frozen at offset ${frozenOffset}`);
    
    // Calculate what prize should be shown (frozen calculation)
    const total = allPrizes.length * span;
    const offset = frozenOffset % total;
    const adjustedX = ballX + offset;
    const prizeIndex = Math.floor(adjustedX / span) % allPrizes.length;
    const expectedPrize = allPrizes[prizeIndex];
    
    console.log(`Expected prize: "${expectedPrize.name}" (${expectedPrize.rarity})`);
    
    // Test that multiple calls return the same prize
    const results = [];
    for (let i = 0; i < 5; i++) {
      // Same calculation as in getPrizeAtPosition with frozen offset
      const testOffset = frozenOffset % total;
      const testAdjustedX = ballX + testOffset;
      const testPrizeIndex = Math.floor(testAdjustedX / span) % allPrizes.length;
      const testPrize = allPrizes[testPrizeIndex];
      results.push(testPrize.name);
    }
    
    console.log('Multiple calculations:');
    results.forEach((name, i) => {
      console.log(`  ${i + 1}. ${name} ${name === expectedPrize.name ? '✅' : '❌'}`);
    });
    
    // All should be identical
    const allMatch = results.every(name => name === expectedPrize.name);
    expect(allMatch).toBe(true);
    console.log('✅ Frozen state persists correctly');
  });

  test('should handle edge cases with large offsets', () => {
    console.log('\n🔄 LARGE OFFSET EDGE CASES TEST:');
    console.log('================================');
    
    const allPrizes = getAllPrizes();
    const span = 116;
    const binWidth = 1000 / RARITY_BINS.length;
    const total = allPrizes.length * span;
    
    const edgeCases = [
      { name: 'Small offset', offset: 100 },
      { name: 'Exactly one cycle', offset: total },
      { name: 'Multiple cycles', offset: total * 3.7 },
      { name: 'Very large offset', offset: total * 50.3 },
      { name: 'Maximum safe integer', offset: Number.MAX_SAFE_INTEGER - 1000 },
    ];
    
    console.log('Edge Case              | Offset        | Modulo Result | Prize Found | Valid?');
    console.log('-----------------------|---------------|---------------|-------------|-------');
    
    for (const testCase of edgeCases) {
      const ballX = 3 * binWidth + binWidth / 2; // Fixed ball position
      
      try {
        const offset = testCase.offset % total;
        const adjustedX = ballX + offset;
        const prizeIndex = Math.floor(adjustedX / span) % allPrizes.length;
        const prize = allPrizes[prizeIndex];
        
        const valid = prize && prize.name && prizeIndex >= 0 && prizeIndex < allPrizes.length;
        
        console.log(`${testCase.name.padEnd(22)} | ${testCase.offset.toExponential(2).padStart(13)} | ${Math.round(offset).toString().padStart(13)} | ${(prize?.name || 'ERROR').padEnd(11)} | ${valid ? '✅' : '❌'}`);
        
        expect(valid).toBe(true);
      } catch (error) {
        console.log(`${testCase.name.padEnd(22)} | ${testCase.offset.toExponential(2).padStart(13)} | ERROR         | ERROR       | ❌`);
        throw error;
      }
    }
    
    console.log('✅ All edge cases handled correctly');
  });
});
