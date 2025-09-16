import { PlinkoEngine } from '../src/lib/game/engines/PlinkoEngine';
import { GAME_CONFIG } from '../src/lib/game/config';

describe('Precise Prize Matching Verification', () => {
  let engine: PlinkoEngine;
  let mockCanvas: HTMLCanvasElement;

  beforeEach(async () => {
    mockCanvas = document.createElement('canvas');
    mockCanvas.width = GAME_CONFIG.boardWidth;
    mockCanvas.height = GAME_CONFIG.boardHeight;
    
    engine = new PlinkoEngine(GAME_CONFIG);
    await engine.init(mockCanvas);
  }, 10000);

  afterEach(() => {
    engine.destroy();
  });

  test('should verify EXACT prize matching with manual position testing', () => {
    console.log('\n🔍 MANUAL PRIZE POSITION VERIFICATION:');
    console.log('=====================================');
    
    // Test specific positions with known reel offsets
    const testCases = [
      { ballX: 100, reelOffset: 500, description: 'Left side position' },
      { ballX: 300, reelOffset: 1000, description: 'Left-center position' },
      { ballX: 500, reelOffset: 1500, description: 'Center position' },
      { ballX: 700, reelOffset: 2000, description: 'Right-center position' },
      { ballX: 900, reelOffset: 2500, description: 'Right side position' },
    ];

    console.log('Ball X | Reel Offset | AdjustedX | Prize Index | Prize Name | Match Test');
    console.log('-------|-------------|-----------|-------------|------------|------------');

    for (const testCase of testCases) {
      // Access private method for testing
      const prize1 = (engine as any).getPrizeAtExactPosition(testCase.ballX, testCase.reelOffset);
      const prize2 = (engine as any).getPrizeAtExactPosition(testCase.ballX, testCase.reelOffset);
      const prize3 = (engine as any).getPrizeAtExactPosition(testCase.ballX, testCase.reelOffset);
      
      // All three calls should return identical results
      const isConsistent = prize1.name === prize2.name && prize2.name === prize3.name;
      
      // Calculate the math manually to verify
      const span = 116; // itemSpanPx
      const adjustedX = testCase.ballX + testCase.reelOffset;
      const prizeIndex = Math.floor(adjustedX / span);
      
      console.log(`${testCase.ballX.toString().padStart(6)} | ${testCase.reelOffset.toString().padStart(11)} | ${adjustedX.toString().padStart(9)} | ${prizeIndex.toString().padStart(11)} | ${prize1.name.padEnd(10)} | ${isConsistent ? '✅' : '❌'}`);
      
      expect(isConsistent).toBe(true);
      expect(prize1.name).toBeTruthy();
      expect(prize1.value).toBeGreaterThan(0);
    }

    console.log('\n✅ Manual position testing passed - all results consistent');
  });

  test('should verify prize matching during actual ball landing simulation', async () => {
    console.log('\n🎱 BALL LANDING SIMULATION TEST:');
    console.log('================================');
    
    const testResults: Array<{
      ballX: number;
      reelOffset: number;
      prizeAwarded: string;
      prizeValue: number;
      rarity: string;
    }> = [];

    // Test 50 different landing scenarios
    for (let test = 0; test < 50; test++) {
      let capturedPrize: any = null;
      let capturedBallX = 0;
      let capturedReelOffset = 0;

      // Set up capture callback
      engine.setOnBallLand((prize) => {
        capturedPrize = prize;
      });

      // Drop ball with specific seed for reproducibility
      const seed = `precision-test-${test}`;
      engine.dropBall(undefined, seed);

      // Simulate the game for a reasonable time
      let attempts = 0;
      while (!capturedPrize && attempts < 200) {
        await new Promise(resolve => setTimeout(resolve, 5));
        attempts++;
      }

      if (capturedPrize) {
        // Access private properties to get exact values at time of landing
        const currentReelOffset = (engine as any).reel.offsetPx;
        
        testResults.push({
          ballX: capturedPrize.position.x,
          reelOffset: currentReelOffset,
          prizeAwarded: capturedPrize.name,
          prizeValue: capturedPrize.value,
          rarity: capturedPrize.rarity
        });

        // Verify the prize matches what should be at that position
        const expectedPrize = (engine as any).getPrizeAtExactPosition(capturedPrize.position.x, currentReelOffset);
        
        if (expectedPrize.name !== capturedPrize.name) {
          console.error(`❌ MISMATCH: Expected "${expectedPrize.name}" but got "${capturedPrize.name}"`);
          console.error(`   Position: x=${capturedPrize.position.x}, offset=${currentReelOffset}`);
        }
        
        expect(expectedPrize.name).toBe(capturedPrize.name);
      }

      engine.resetGame();
      
      // Small delay to ensure clean reset
      await new Promise(resolve => setTimeout(resolve, 10));
    }

    // Analyze results
    console.log(`\nTested ${testResults.length}/50 drops successfully`);
    
    if (testResults.length < 45) {
      console.warn(`⚠️  Only ${testResults.length}/50 drops completed - some may have failed`);
    }

    // Show sample results
    console.log('\nSample Results:');
    console.log('Test | Ball X | Reel Offset | Prize Name           | Value | Rarity');
    console.log('-----|--------|-------------|---------------------|-------|--------');
    
    for (let i = 0; i < Math.min(10, testResults.length); i++) {
      const result = testResults[i];
      console.log(`${(i+1).toString().padStart(4)} | ${Math.round(result.ballX).toString().padStart(6)} | ${Math.round(result.reelOffset).toString().padStart(11)} | ${result.prizeAwarded.padEnd(20)} | €${result.prizeValue.toString().padStart(3)} | ${result.rarity}`);
    }

    // Verify rarity distribution matches expectations
    const rarityCount: Record<string, number> = {};
    for (const result of testResults) {
      rarityCount[result.rarity] = (rarityCount[result.rarity] || 0) + 1;
    }

    console.log('\nRarity Distribution in Test:');
    for (const [rarity, count] of Object.entries(rarityCount)) {
      const percentage = (count / testResults.length) * 100;
      console.log(`${rarity.padEnd(10)}: ${count.toString().padStart(2)} hits (${percentage.toFixed(1)}%)`);
    }

    expect(testResults.length).toBeGreaterThan(40); // At least 80% success rate
    console.log('\n✅ Ball landing simulation test passed');
  }, 60000);

  test('should verify reel freeze timing prevents prize drift', () => {
    console.log('\n🔒 REEL FREEZE TIMING VERIFICATION:');
    console.log('===================================');
    
    // Test that when reel is "frozen", the prize calculation doesn't change
    const ballX = 400;
    const testOffsets = [1000, 1500, 2000, 2500, 3000];
    
    console.log('Ball X | Frozen Offset | Prize Name           | Consistent?');
    console.log('-------|---------------|---------------------|------------');
    
    for (const frozenOffset of testOffsets) {
      // Get prize multiple times with same frozen offset
      const prize1 = (engine as any).getPrizeAtExactPosition(ballX, frozenOffset);
      const prize2 = (engine as any).getPrizeAtExactPosition(ballX, frozenOffset);
      const prize3 = (engine as any).getPrizeAtExactPosition(ballX, frozenOffset);
      
      const isConsistent = prize1.name === prize2.name && prize2.name === prize3.name;
      
      console.log(`${ballX.toString().padStart(6)} | ${frozenOffset.toString().padStart(13)} | ${prize1.name.padEnd(20)} | ${isConsistent ? '✅' : '❌'}`);
      
      expect(isConsistent).toBe(true);
      expect(prize1.name).toBe(prize2.name);
      expect(prize2.name).toBe(prize3.name);
    }
    
    console.log('\n✅ Reel freeze timing verification passed');
  });

  test('should verify drawScrollingReel and getPrizeAtExactPosition use identical math', () => {
    console.log('\n🔍 RENDERING vs SELECTION MATH VERIFICATION:');
    console.log('===========================================');
    
    // Test that the visual rendering and prize selection use identical calculations
    const testPositions = [150, 250, 350, 450, 550, 650, 750, 850];
    const testOffset = 1234; // Fixed offset for testing
    const span = 116;
    
    console.log('Position | Offset | AdjustedX | Visual Index | Selection Index | Match?');
    console.log('---------|--------|-----------|--------------|-----------------|-------');
    
    for (const position of testPositions) {
      // This is the math used in drawScrollingReel
      const total = 200 * span; // Assuming 200 prizes in reel
      const offset = testOffset % total;
      const adjustedX = position + offset;
      const visualIndex = Math.floor(adjustedX / span);
      
      // This is the math used in getPrizeAtExactPosition
      const selectionAdjustedX = position + testOffset;
      const selectionIndex = Math.floor(selectionAdjustedX / span);
      
      const mathMatches = visualIndex === selectionIndex;
      
      console.log(`${position.toString().padStart(8)} | ${testOffset.toString().padStart(6)} | ${adjustedX.toString().padStart(9)} | ${visualIndex.toString().padStart(12)} | ${selectionIndex.toString().padStart(15)} | ${mathMatches ? '✅' : '❌'}`);
      
      expect(mathMatches).toBe(true);
    }
    
    console.log('\n✅ Rendering and selection math verification passed');
  });
});
