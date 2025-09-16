import { RARITY_BINS } from '../src/lib/game/config';

describe('Binomial Distribution Analysis', () => {
  test('should analyze if ball drops follow binomial distribution', () => {
    console.log('\n📊 BINOMIAL DISTRIBUTION ANALYSIS:');
    console.log('==================================');
    
    const numBins = RARITY_BINS.length;
    console.log(`Number of bins: ${numBins}`);
    
    // In true Plinko, if we have n rows of pegs, each ball has n binary choices (left/right)
    // This creates a binomial distribution B(n, 0.5) where center bins are most likely
    
    // Let's assume we have about 8 rows of pegs (typical for Plinko)
    const numRows = 8;
    const p = 0.5; // 50% chance of going left or right at each peg
    
    console.log(`Assuming ${numRows} rows of pegs with 50/50 left/right probability`);
    console.log('\nTheoretical Binomial Distribution B(8, 0.5):');
    console.log('Bin | Theoretical Prob | Your Current Prob | Ratio | Status');
    console.log('----|------------------|-------------------|-------|-------');
    
    // Calculate binomial probabilities for each bin
    const binomialCoeff = (n: number, k: number): number => {
      if (k > n) return 0;
      if (k === 0 || k === n) return 1;
      let result = 1;
      for (let i = 0; i < Math.min(k, n - k); i++) {
        result = result * (n - i) / (i + 1);
      }
      return result;
    };
    
    const binomialProb = (n: number, k: number, p: number): number => {
      return binomialCoeff(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
    };
    
    let totalTheoreticalProb = 0;
    let totalCurrentProb = 0;
    let chiSquared = 0;
    const results: Array<{
      bin: number;
      theoretical: number;
      current: number;
      ratio: number;
      status: string;
    }> = [];
    
    for (let i = 0; i < numBins; i++) {
      // Map bin index to binomial outcome (k successes in n trials)
      const k = i; // Bin 0 = 0 successes (all left), Bin 7 = 7 successes (all right)
      const theoreticalProb = binomialProb(numRows, k, p);
      const currentProb = RARITY_BINS[i].probability;
      
      const ratio = currentProb / theoreticalProb;
      let status = '✅ Good';
      
      if (ratio < 0.5 || ratio > 2.0) {
        status = '❌ Way off';
      } else if (ratio < 0.75 || ratio > 1.33) {
        status = '⚠️ Off';
      }
      
      // Chi-squared test component
      const expected = theoreticalProb * 1000; // Scale to 1000 drops
      const observed = currentProb * 1000;
      if (expected > 0) {
        chiSquared += Math.pow(observed - expected, 2) / expected;
      }
      
      console.log(`${i.toString().padStart(3)} | ${(theoreticalProb * 100).toFixed(4).padStart(16)}% | ${(currentProb * 100).toFixed(4).padStart(17)}% | ${ratio.toFixed(2).padStart(5)} | ${status}`);
      
      results.push({
        bin: i,
        theoretical: theoreticalProb,
        current: currentProb,
        ratio,
        status
      });
      
      totalTheoreticalProb += theoreticalProb;
      totalCurrentProb += currentProb;
    }
    
    console.log('----|------------------|-------------------|-------|-------');
    console.log(`Tot | ${(totalTheoreticalProb * 100).toFixed(4).padStart(16)}% | ${(totalCurrentProb * 100).toFixed(4).padStart(17)}% |       |`);
    
    // Analysis
    console.log('\n🎯 DISTRIBUTION ANALYSIS:');
    console.log('=========================');
    
    const goodBins = results.filter(r => r.status === '✅ Good').length;
    const offBins = results.filter(r => r.status === '⚠️ Off').length;
    const wayOffBins = results.filter(r => r.status === '❌ Way off').length;
    
    console.log(`Good bins (0.75-1.33x): ${goodBins}/${numBins} (${((goodBins/numBins)*100).toFixed(1)}%)`);
    console.log(`Off bins (0.5-2.0x): ${offBins}/${numBins} (${((offBins/numBins)*100).toFixed(1)}%)`);
    console.log(`Way off bins (<0.5x or >2.0x): ${wayOffBins}/${numBins} (${((wayOffBins/numBins)*100).toFixed(1)}%)`);
    
    // Chi-squared test (degrees of freedom = bins - 1)
    const degreesOfFreedom = numBins - 1;
    const criticalValue = 14.067; // Chi-squared critical value for df=7, p=0.05
    
    console.log(`\nChi-squared statistic: ${chiSquared.toFixed(4)}`);
    console.log(`Critical value (p=0.05): ${criticalValue}`);
    console.log(`Null hypothesis: Distribution follows binomial B(${numRows}, 0.5)`);
    
    if (chiSquared > criticalValue) {
      console.log('❌ REJECTED: Distribution significantly differs from binomial');
    } else {
      console.log('✅ ACCEPTED: Distribution reasonably follows binomial');
    }
    
    // Center bias analysis
    const centerBins = [3, 4]; // Middle bins for 8-bin system
    const centerProb = centerBins.reduce((sum, bin) => sum + RARITY_BINS[bin].probability, 0);
    const edgeBins = [0, 1, 6, 7]; // Edge bins
    const edgeProb = edgeBins.reduce((sum, bin) => sum + RARITY_BINS[bin].probability, 0);
    
    console.log(`\n🎯 CENTER vs EDGE ANALYSIS:`);
    console.log(`Center bins (3,4): ${(centerProb * 100).toFixed(2)}% probability`);
    console.log(`Edge bins (0,1,6,7): ${(edgeProb * 100).toFixed(2)}% probability`);
    console.log(`Center bias ratio: ${(centerProb / edgeProb).toFixed(2)}x`);
    
    if (centerProb > edgeProb) {
      console.log('✅ Proper center bias (realistic Plinko physics)');
    } else {
      console.log('❌ No center bias (unrealistic for Plinko)');
    }
    
    // Overall assessment
    console.log(`\n🏆 OVERALL ASSESSMENT:`);
    if (wayOffBins === 0 && offBins <= 2) {
      console.log('✅ EXCELLENT: Very close to binomial distribution');
    } else if (wayOffBins <= 1 && offBins <= 4) {
      console.log('⚠️ GOOD: Reasonably close to binomial distribution');
    } else {
      console.log('❌ POOR: Significantly deviates from binomial distribution');
    }
    
    // Recommendations
    console.log(`\n💡 RECOMMENDATIONS:`);
    if (wayOffBins > 0) {
      console.log('- Adjust probabilities for bins that are "way off"');
      console.log('- Consider using physics-based probabilities');
    }
    if (centerProb <= edgeProb) {
      console.log('- Increase center bin probabilities for realistic physics');
      console.log('- Decrease edge bin probabilities');
    }
    if (chiSquared > criticalValue) {
      console.log('- Overall distribution needs rebalancing');
      console.log('- Consider using calculated binomial probabilities');
    } else {
      console.log('- Distribution is statistically reasonable');
      console.log('- Minor adjustments may improve realism');
    }
    
    expect(numBins).toBeGreaterThan(0);
  });
  
  test('should calculate ideal binomial probabilities for comparison', () => {
    console.log('\n🎯 IDEAL BINOMIAL PROBABILITIES:');
    console.log('===============================');
    
    const numBins = RARITY_BINS.length;
    const numRows = 8; // Typical Plinko setup
    const p = 0.5;
    
    console.log('If your game used perfect binomial distribution:');
    console.log('Bin | Ideal Probability | Ideal Percentage');
    console.log('----|-------------------|------------------');
    
    const binomialCoeff = (n: number, k: number): number => {
      if (k > n) return 0;
      if (k === 0 || k === n) return 1;
      let result = 1;
      for (let i = 0; i < Math.min(k, n - k); i++) {
        result = result * (n - i) / (i + 1);
      }
      return result;
    };
    
    const binomialProb = (n: number, k: number, p: number): number => {
      return binomialCoeff(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
    };
    
    let totalProb = 0;
    for (let i = 0; i < numBins; i++) {
      const k = i;
      const prob = binomialProb(numRows, k, p);
      totalProb += prob;
      
      console.log(`${i.toString().padStart(3)} | ${prob.toFixed(8).padStart(17)} | ${(prob * 100).toFixed(4).padStart(16)}%`);
    }
    
    console.log('----|-------------------|------------------');
    console.log(`Tot | ${totalProb.toFixed(8).padStart(17)} | ${(totalProb * 100).toFixed(4).padStart(16)}%`);
    
    console.log('\n📈 BINOMIAL CHARACTERISTICS:');
    console.log('- Bell curve shape (normal approximation)');
    console.log('- Symmetric around center');
    console.log('- Center bins most likely');
    console.log('- Edge bins least likely');
    console.log('- Realistic physics simulation');
    
    expect(Math.abs(totalProb - 1.0)).toBeLessThan(0.0001);
  });
});
