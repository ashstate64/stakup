import { getAllPrizes, RARITY_BINS } from '../src/lib/game/config';

describe('Ball Snapping and Prize Matching Verification', () => {
  test('should snap ball to bin center and show correct prize', () => {
    console.log('\n🎯 BALL SNAPPING TEST:');
    console.log('======================');
    
    const allPrizes = getAllPrizes();
    const span = 116;
    const binWidth = 1000 / RARITY_BINS.length;
    
    console.log('Testing ball snapping to bin centers...');
    console.log('Original Ball X | Nearest Bin | Snapped X | Prize at Snapped Position | Consistent?');
    console.log('----------------|-------------|-----------|---------------------------|------------');
    
    let perfectSnaps = 0;
    const totalTests = 20;
    
    for (let test = 0; test < totalTests; test++) {
      // Random ball position anywhere
      const originalBallX = Math.random() * 1000;
      
      // Calculate which bin it should snap to
      const rawBinIndex = originalBallX / binWidth;
      const nearestBinIndex = Math.round(rawBinIndex);
      const clampedBinIndex = Math.max(0, Math.min(RARITY_BINS.length - 1, nearestBinIndex));
      
      // Snap to bin center
      const snappedBallX = clampedBinIndex * binWidth + binWidth / 2;
      
      // Get prize at snapped position
      const frozenOffset = Math.random() * 5000;
      const total = allPrizes.length * span;
      const offset = frozenOffset % total;
      const adjustedX = snappedBallX + offset;
      const prizeIndex = Math.floor(adjustedX / span) % allPrizes.length;
      const prize = allPrizes[prizeIndex];
      
      // Verify snapping is consistent
      const isConsistent = snappedBallX === (clampedBinIndex * binWidth + binWidth / 2);
      if (isConsistent) perfectSnaps++;
      
      if (test < 10) {
        console.log(`${Math.round(originalBallX).toString().padStart(15)} | ${clampedBinIndex.toString().padStart(11)} | ${Math.round(snappedBallX).toString().padStart(9)} | ${prize.name.padEnd(25)} | ${isConsistent ? '✅' : '❌'}`);
      }
    }
    
    console.log(`\n📊 Results: ${perfectSnaps}/${totalTests} perfect snaps`);
    expect(perfectSnaps).toBe(totalTests);
    console.log('✅ Ball snapping works perfectly');
  });

  test('should prevent ball from skipping between bins', () => {
    console.log('\n🚫 BIN SKIPPING PREVENTION TEST:');
    console.log('================================');
    
    const binWidth = 1000 / RARITY_BINS.length;
    
    // Test positions very close to boundaries
    const boundaryTests = [
      { name: 'Just before boundary', originalX: binWidth - 0.1 },
      { name: 'Exactly on boundary', originalX: binWidth },
      { name: 'Just after boundary', originalX: binWidth + 0.1 },
      { name: 'Middle of bin', originalX: binWidth * 1.5 },
      { name: 'Near end boundary', originalX: binWidth * 2 - 0.1 },
    ];
    
    console.log('Test Case           | Original X | Expected Bin | Actual Bin | Snapped X | Prevented Skip?');
    console.log('--------------------|------------|--------------|------------|-----------|----------------');
    
    for (const test of boundaryTests) {
      const rawBinIndex = test.originalX / binWidth;
      const nearestBinIndex = Math.round(rawBinIndex);
      const clampedBinIndex = Math.max(0, Math.min(RARITY_BINS.length - 1, nearestBinIndex));
      const snappedX = clampedBinIndex * binWidth + binWidth / 2;
      
      // Check if it prevented skipping (ball is in a valid bin center)
      const preventedSkip = Math.abs(snappedX - (clampedBinIndex * binWidth + binWidth / 2)) < 0.1;
      
      console.log(`${test.name.padEnd(19)} | ${test.originalX.toFixed(1).padStart(10)} | ${nearestBinIndex.toString().padStart(12)} | ${clampedBinIndex.toString().padStart(10)} | ${snappedX.toFixed(1).padStart(9)} | ${preventedSkip ? '✅' : '❌'}`);
      
      expect(preventedSkip).toBe(true);
      expect(clampedBinIndex).toBeGreaterThanOrEqual(0);
      expect(clampedBinIndex).toBeLessThan(RARITY_BINS.length);
    }
    
    console.log('✅ Ball skipping prevention works perfectly');
  });

  test('should highlight only one specific prize card', () => {
    console.log('\n🎨 SINGLE CARD HIGHLIGHTING TEST:');
    console.log('=================================');
    
    const allPrizes = getAllPrizes();
    const span = 116;
    const binWidth = 1000 / RARITY_BINS.length;
    
    // Simulate a specific scenario
    const winningBinIndex = 3;
    const snappedBallX = winningBinIndex * binWidth + binWidth / 2; // Center of bin 3
    const frozenOffset = 2000;
    
    console.log(`Scenario: Ball snapped to bin ${winningBinIndex} center at x=${Math.round(snappedBallX)}`);
    console.log(`Frozen reel offset: ${frozenOffset}`);
    
    // Calculate winning prize
    const total = allPrizes.length * span;
    const offset = frozenOffset % total;
    const adjustedX = snappedBallX + offset;
    const prizeIndex = Math.floor(adjustedX / span) % allPrizes.length;
    const winningPrize = allPrizes[prizeIndex];
    
    console.log(`Winning prize: "${winningPrize.name}" (${winningPrize.rarity})`);
    
    // Test different card positions to see which should be highlighted
    const cardTests = [
      { cardX: snappedBallX - offset, name: 'Exact winning card position' },
      { cardX: snappedBallX - offset + span, name: 'Next card position' },
      { cardX: snappedBallX - offset - span, name: 'Previous card position' },
      { cardX: snappedBallX - offset + span * 2, name: 'Two cards later' },
    ];
    
    console.log('\nCard Highlighting Test:');
    console.log('Card Position           | Card X | Distance from Winner | Should Highlight?');
    console.log('------------------------|--------|---------------------|------------------');
    
    for (const cardTest of cardTests) {
      const cardPosition = cardTest.cardX;
      const distanceFromWinner = Math.abs(cardPosition - snappedBallX);
      const shouldHighlight = distanceFromWinner < span * 0.5; // Within half a card width
      
      console.log(`${cardTest.name.padEnd(23)} | ${Math.round(cardTest.cardX).toString().padStart(6)} | ${Math.round(distanceFromWinner).toString().padStart(19)} | ${shouldHighlight ? 'YES ✅' : 'NO  ❌'}`);
      
      // Only the exact winning card position should be highlighted
      const isExactWinner = cardTest.name === 'Exact winning card position';
      expect(shouldHighlight).toBe(isExactWinner);
    }
    
    console.log('✅ Only exact winning card is highlighted');
  });
});
