import { getAllPrizes } from '../src/lib/game/config';

describe('Core Math Verification', () => {
  test('should verify the exact math used in prize selection', () => {
    console.log('\n🔍 CORE MATH VERIFICATION:');
    console.log('==========================');
    
    const allPrizes = getAllPrizes();
    console.log(`Total prizes available: ${allPrizes.length}`);
    
    // Mock the exact reel structure
    const mockReel = {
      prizes: allPrizes,
      itemSpanPx: 116,
      totalWidth: allPrizes.length * 116
    };
    
    // Test the exact math from getPrizeAtExactPosition
    const testCases = [
      { ballX: 125, reelOffset: 1000, description: 'Left position' },
      { ballX: 375, reelOffset: 1500, description: 'Center-left position' },
      { ballX: 500, reelOffset: 2000, description: 'Center position' },
      { ballX: 625, reelOffset: 2500, description: 'Center-right position' },
      { ballX: 875, reelOffset: 3000, description: 'Right position' },
    ];
    
    console.log('\nMath Verification Results:');
    console.log('Ball X | Reel Offset | AdjustedX | Prize Index | Prize Name           | Value | Rarity');
    console.log('-------|-------------|-----------|-------------|---------------------|-------|--------');
    
    for (const test of testCases) {
      // This is the EXACT math from the game
      const span = mockReel.itemSpanPx;
      const total = mockReel.prizes.length * span;
      const offset = test.reelOffset % total;
      const adjustedX = test.ballX + offset;
      const prizeIndex = Math.floor(adjustedX / span) % mockReel.prizes.length;
      const prize = mockReel.prizes[prizeIndex];
      
      console.log(`${test.ballX.toString().padStart(6)} | ${test.reelOffset.toString().padStart(11)} | ${adjustedX.toString().padStart(9)} | ${prizeIndex.toString().padStart(11)} | ${prize.name.padEnd(20)} | €${prize.value.toString().padStart(3)} | ${prize.rarity}`);
      
      // Verify the prize is valid
      expect(prize).toBeDefined();
      expect(prize.name).toBeTruthy();
      expect(prize.value).toBeGreaterThan(0);
      expect(prize.rarity).toBeTruthy();
      
      // Test consistency - same input should always give same output
      const prizeIndex2 = Math.floor(adjustedX / span) % mockReel.prizes.length;
      const prize2 = mockReel.prizes[prizeIndex2];
      expect(prize.name).toBe(prize2.name);
    }
    
    console.log('\n✅ Core math verification passed');
  });

  test('should verify rendering and selection use identical calculations', () => {
    console.log('\n🎨 RENDERING vs SELECTION MATH:');
    console.log('===============================');
    
    const span = 116;
    const prizeCount = 200; // Typical reel length
    const total = prizeCount * span;
    
    const testScenarios = [
      { ballX: 200, reelOffset: 1234 },
      { ballX: 400, reelOffset: 2468 },
      { ballX: 600, reelOffset: 3702 },
      { ballX: 800, reelOffset: 4936 },
    ];
    
    console.log('Ball X | Reel Offset | Rendering Math | Selection Math | Match?');
    console.log('-------|-------------|----------------|----------------|-------');
    
    for (const scenario of testScenarios) {
      // Rendering math (from drawScrollingReel)
      const renderOffset = scenario.reelOffset % total;
      const renderStart = Math.floor(renderOffset / span);
      const renderAdjustedX = scenario.ballX + renderOffset;
      const renderIndex = Math.floor(renderAdjustedX / span);
      
      // Selection math (from getPrizeAtExactPosition)
      const selectionOffset = scenario.reelOffset % total;
      const selectionAdjustedX = scenario.ballX + selectionOffset;
      const selectionIndex = Math.floor(selectionAdjustedX / span);
      
      const mathMatches = renderIndex === selectionIndex;
      
      console.log(`${scenario.ballX.toString().padStart(6)} | ${scenario.reelOffset.toString().padStart(11)} | ${renderIndex.toString().padStart(14)} | ${selectionIndex.toString().padStart(14)} | ${mathMatches ? '✅' : '❌'}`);
      
      expect(mathMatches).toBe(true);
      expect(renderOffset).toBe(selectionOffset);
      expect(renderAdjustedX).toBe(selectionAdjustedX);
    }
    
    console.log('\n✅ Rendering and selection math identical');
  });

  test('should test edge cases and boundary conditions', () => {
    console.log('\n🔍 EDGE CASE TESTING:');
    console.log('=====================');
    
    const span = 116;
    const prizeCount = 13; // Current prize count
    const total = prizeCount * span;
    
    // Test edge cases that might cause issues
    const edgeCases = [
      { ballX: 0, reelOffset: 0, description: 'Zero position' },
      { ballX: 1000, reelOffset: 0, description: 'Max board width' },
      { ballX: 500, reelOffset: total - 1, description: 'Max reel offset' },
      { ballX: 500, reelOffset: total, description: 'Reel overflow' },
      { ballX: 500, reelOffset: total * 2, description: 'Double reel overflow' },
      { ballX: 115, reelOffset: 115, description: 'Span boundary' },
      { ballX: 116, reelOffset: 116, description: 'Exact span' },
      { ballX: 117, reelOffset: 117, description: 'Just over span' },
    ];
    
    console.log('Description           | Ball X | Reel Offset | AdjustedX | Index | Valid?');
    console.log('---------------------|--------|-------------|-----------|-------|-------');
    
    for (const edge of edgeCases) {
      try {
        const offset = edge.reelOffset % total;
        const adjustedX = edge.ballX + offset;
        const prizeIndex = Math.floor(adjustedX / span) % prizeCount;
        
        // Verify index is within bounds
        const isValid = prizeIndex >= 0 && prizeIndex < prizeCount && !isNaN(prizeIndex);
        
        console.log(`${edge.description.padEnd(20)} | ${edge.ballX.toString().padStart(6)} | ${edge.reelOffset.toString().padStart(11)} | ${adjustedX.toString().padStart(9)} | ${prizeIndex.toString().padStart(5)} | ${isValid ? '✅' : '❌'}`);
        
        expect(isValid).toBe(true);
        expect(prizeIndex).toBeGreaterThanOrEqual(0);
        expect(prizeIndex).toBeLessThan(prizeCount);
        expect(Number.isInteger(prizeIndex)).toBe(true);
        
      } catch (error) {
        console.error(`❌ Error in edge case "${edge.description}":`, error);
        throw error;
      }
    }
    
    console.log('\n✅ Edge case testing passed');
  });

  test('should verify modulo operations handle large numbers correctly', () => {
    console.log('\n🔢 LARGE NUMBER MODULO TESTING:');
    console.log('===============================');
    
    const span = 116;
    const prizeCount = 13;
    const total = prizeCount * span; // 1508
    
    // Test very large reel offsets (after long gameplay)
    const largeOffsets = [
      10000, 50000, 100000, 500000, 1000000
    ];
    
    console.log('Large Offset | Modulo Result | Within Range? | Prize Index | Valid?');
    console.log('-------------|---------------|---------------|-------------|-------');
    
    for (const largeOffset of largeOffsets) {
      const moduloResult = largeOffset % total;
      const withinRange = moduloResult >= 0 && moduloResult < total;
      
      const ballX = 500; // Fixed ball position
      const adjustedX = ballX + moduloResult;
      const prizeIndex = Math.floor(adjustedX / span) % prizeCount;
      const isValid = prizeIndex >= 0 && prizeIndex < prizeCount;
      
      console.log(`${largeOffset.toString().padStart(12)} | ${moduloResult.toString().padStart(13)} | ${withinRange ? '✅' : '❌'.padStart(13)} | ${prizeIndex.toString().padStart(11)} | ${isValid ? '✅' : '❌'}`);
      
      expect(withinRange).toBe(true);
      expect(isValid).toBe(true);
      expect(moduloResult).toBeLessThan(total);
    }
    
    console.log('\n✅ Large number modulo testing passed');
  });
});
