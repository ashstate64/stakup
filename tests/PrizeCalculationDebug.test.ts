import { getAllPrizes, RARITY_BINS } from '../src/lib/game/config';

describe('Prize Calculation Step-by-Step Debug', () => {
  test('should trace exact prize calculation to find the mismatch', () => {
    console.log('\n🔍 STEP-BY-STEP PRIZE CALCULATION DEBUG:');
    console.log('=======================================');
    
    const allPrizes = getAllPrizes();
    const span = 116;
    const binWidth = 1000 / RARITY_BINS.length; // 125
    
    console.log(`Board width: ${1000}px`);
    console.log(`Number of bins: ${RARITY_BINS.length}`);
    console.log(`Bin width: ${binWidth}px`);
    console.log(`Prize span: ${span}px`);
    console.log(`Total prizes in reel: ${allPrizes.length}`);
    
    // Simulate the exact scenario: ball falls straight down to center
    const straightDropX = 500; // Center of board
    console.log(`\n🎯 SCENARIO: Ball falls straight to x=${straightDropX}`);
    
    // Step 1: Bin calculation
    const rawBinIndex = straightDropX / binWidth;
    const nearestBinIndex = Math.round(rawBinIndex);
    const landingBinIndex = Math.max(0, Math.min(RARITY_BINS.length - 1, nearestBinIndex));
    const snappedBallX = landingBinIndex * binWidth + binWidth / 2;
    
    console.log(`\n📍 STEP 1 - BIN CALCULATION:`);
    console.log(`Raw bin index: ${rawBinIndex.toFixed(3)}`);
    console.log(`Nearest bin: ${nearestBinIndex}`);
    console.log(`Landing bin: ${landingBinIndex}`);
    console.log(`Snapped to: x=${snappedBallX}`);
    console.log(`Bin rarity: ${RARITY_BINS[landingBinIndex].rarity}`);
    
    // Step 2: Test different reel offsets to see the pattern
    console.log(`\n🎰 STEP 2 - REEL OFFSET TESTING:`);
    console.log(`Testing different reel offsets to see what prizes appear...`);
    console.log('Reel Offset | Frozen Offset | Adjusted X | Prize Index | Prize Name | Position Check');
    console.log('------------|---------------|------------|-------------|------------|---------------');
    
    for (let testOffset = 0; testOffset < 1000; testOffset += 100) {
      // Simulate the exact calculation from the engine
      const total = allPrizes.length * span; // 29 * 116 = 3364
      const offset = testOffset % total;
      const adjustedX = snappedBallX + offset;
      const prizeIndex = Math.floor(adjustedX / span) % allPrizes.length;
      const prize = allPrizes[prizeIndex];
      
      // Check what would be visually displayed
      const visualCheckX = snappedBallX - offset; // Where the prize card would be drawn
      const positionCheck = Math.abs(visualCheckX - snappedBallX) < span / 2 ? '✅ Visible' : '❌ Not visible';
      
      console.log(`${testOffset.toString().padStart(11)} | ${offset.toString().padStart(13)} | ${Math.round(adjustedX).toString().padStart(10)} | ${prizeIndex.toString().padStart(11)} | ${prize.name.padEnd(10)} | ${positionCheck}`);
    }
    
    // Step 3: Test the exact visual rendering calculation
    console.log(`\n🖼️ STEP 3 - VISUAL RENDERING TEST:`);
    console.log(`Testing what prize is actually visible at ball position...`);
    
    const testOffset = 2000; // Example offset
    const total = allPrizes.length * span;
    const offset = testOffset % total;
    
    console.log(`Test reel offset: ${testOffset}`);
    console.log(`Total reel length: ${total}px`);
    console.log(`Modulo offset: ${offset}px`);
    console.log(`Ball snapped position: x=${snappedBallX}`);
    
    // Calculate visible cards around the ball position
    console.log(`\nVisible cards around ball position:`);
    console.log('Card X | Prize Index | Prize Name | Distance from Ball | Visible?');
    console.log('-------|-------------|------------|-------------------|----------');
    
    const visible = Math.ceil(1000 / span) + 2;
    const start = Math.floor(offset / span);
    
    for (let i = 0; i < visible; i++) {
      const idx = (start + i) % allPrizes.length;
      const cardX = (start + i) * span - offset;
      
      if (cardX > -200 && cardX < 1200) { // Only show cards near the board
        const distanceFromBall = Math.abs(cardX - snappedBallX);
        const isVisible = distanceFromBall < span / 2;
        const prize = allPrizes[idx];
        
        console.log(`${Math.round(cardX).toString().padStart(6)} | ${idx.toString().padStart(11)} | ${prize.name.padEnd(10)} | ${Math.round(distanceFromBall).toString().padStart(17)} | ${isVisible ? '✅ YES' : '❌ NO'}`);
      }
    }
    
    // Step 4: Compare engine calculation vs visual calculation
    console.log(`\n⚖️ STEP 4 - CALCULATION COMPARISON:`);
    
    // Engine calculation (what we get)
    const engineAdjustedX = snappedBallX + offset;
    const enginePrizeIndex = Math.floor(engineAdjustedX / span) % allPrizes.length;
    const enginePrize = allPrizes[enginePrizeIndex];
    
    // Visual calculation (what should be visible)
    const visualCards = [];
    for (let i = 0; i < visible; i++) {
      const idx = (start + i) % allPrizes.length;
      const cardX = (start + i) * span - offset;
      const distanceFromBall = Math.abs(cardX - snappedBallX);
      
      if (distanceFromBall < span / 2) {
        visualCards.push({ index: idx, prize: allPrizes[idx], cardX, distance: distanceFromBall });
      }
    }
    
    console.log(`Engine calculation:`);
    console.log(`  Adjusted X: ${Math.round(engineAdjustedX)}`);
    console.log(`  Prize index: ${enginePrizeIndex}`);
    console.log(`  Prize: "${enginePrize.name}"`);
    
    console.log(`Visual calculation:`);
    console.log(`  Visible cards: ${visualCards.length}`);
    for (const card of visualCards) {
      console.log(`    Index ${card.index}: "${card.prize.name}" at x=${Math.round(card.cardX)} (distance: ${Math.round(card.distance)})`);
    }
    
    // Check if they match
    const closestVisualCard = visualCards.reduce((closest, card) => 
      card.distance < closest.distance ? card : closest, 
      visualCards[0] || { distance: Infinity, index: -1, prize: { name: 'NONE' } }
    );
    
    const calculationsMatch = enginePrizeIndex === closestVisualCard.index;
    
    console.log(`\n🎯 MATCH CHECK:`);
    console.log(`Engine prize: "${enginePrize.name}" (index ${enginePrizeIndex})`);
    console.log(`Closest visual: "${closestVisualCard.prize.name}" (index ${closestVisualCard.index})`);
    console.log(`Match: ${calculationsMatch ? '✅ YES' : '❌ NO'}`);
    
    if (!calculationsMatch) {
      console.log(`\n🚨 MISMATCH FOUND!`);
      console.log(`The engine calculation and visual rendering use different math!`);
      console.log(`Index difference: ${Math.abs(enginePrizeIndex - closestVisualCard.index)} positions`);
    }
    
    expect(calculationsMatch).toBe(true);
  });

  test('should test the exact drawScrollingReel vs getPrizeAtPosition math', () => {
    console.log('\n🔬 DRAW VS GET MATH COMPARISON:');
    console.log('===============================');
    
    const allPrizes = getAllPrizes();
    const span = 116;
    const boardWidth = 1000;
    
    // Test scenario
    const testBallX = 400;
    const testReelOffset = 2500;
    
    console.log(`Test ball position: x=${testBallX}`);
    console.log(`Test reel offset: ${testReelOffset}`);
    
    // Method 1: getPrizeAtPosition calculation (what engine uses)
    const total = allPrizes.length * span;
    const offset = testReelOffset % total;
    const adjustedX = testBallX + offset;
    const getPrizeIndex = Math.floor(adjustedX / span) % allPrizes.length;
    const getPrize = allPrizes[getPrizeIndex];
    
    console.log(`\n🎯 getPrizeAtPosition calculation:`);
    console.log(`Total reel length: ${total}px`);
    console.log(`Offset: ${offset}px`);
    console.log(`Adjusted X: ${adjustedX}px`);
    console.log(`Prize index: ${getPrizeIndex}`);
    console.log(`Prize: "${getPrize.name}"`);
    
    // Method 2: drawScrollingReel calculation (what visual uses)
    const visible = Math.ceil(boardWidth / span) + 2;
    const start = Math.floor(offset / span);
    
    console.log(`\n🖼️ drawScrollingReel calculation:`);
    console.log(`Visible cards: ${visible}`);
    console.log(`Start index: ${start}`);
    
    let drawPrize = null;
    let drawIndex = -1;
    
    for (let i = 0; i < visible; i++) {
      const idx = (start + i) % allPrizes.length;
      const cardX = (start + i) * span - offset;
      
      // Check if this card is at the ball position
      if (Math.abs(cardX - testBallX) < span / 2) {
        drawPrize = allPrizes[idx];
        drawIndex = idx;
        console.log(`Found visual card at x=${Math.round(cardX)}: Index ${idx} - "${allPrizes[idx].name}"`);
        break;
      }
    }
    
    console.log(`\n⚖️ COMPARISON:`);
    console.log(`getPrizeAtPosition: Index ${getPrizeIndex} - "${getPrize.name}"`);
    console.log(`drawScrollingReel: Index ${drawIndex} - "${drawPrize?.name || 'NOT FOUND'}"`);
    
    const mathMatches = getPrizeIndex === drawIndex && getPrize.name === drawPrize?.name;
    console.log(`Math matches: ${mathMatches ? '✅ YES' : '❌ NO'}`);
    
    if (!mathMatches) {
      console.log(`\n🚨 MATH MISMATCH IDENTIFIED!`);
      console.log(`This explains why visual ≠ awarded prize!`);
      console.log(`The two calculation methods use different formulas!`);
    }
    
    expect(mathMatches).toBe(true);
  });
});
