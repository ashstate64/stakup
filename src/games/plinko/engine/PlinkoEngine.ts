import { PrizeBin } from '../../../lib/games/shared/types/game';
import { RARITY_BINS, getAllPrizes } from '../data/PrizePools';

type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'exotic';
type Prize = { name: string; value: number; rarity: Rarity; color: string; imageUrl: string; probability: number; description?: string };

export class PlinkoEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;

  private ball: { x: number; y: number; vx: number; vy: number; radius: number; trail: { x: number; y: number }[] } | null = null;
  private animationId: number | null = null;
  private onBallLand: ((prize: PrizeBin | null) => void) | null = null;
  private lastBallLandTime = 0;                                 // Debounce double-calls
  private lastPrizeAwardTime = 0;                              // Prevent double prize awards

  private pegs: { x: number; y: number; radius: number }[] = [];
  private blackHoles: { x: number; y: number; radius: number }[] = [];

  private prizesSeq: Prize[] = [];                              // cached, interleaved reel (no per-frame rebuilds)
  private imageCache: Map<string, HTMLImageElement> = new Map();

  /** Reel is the single source of truth for the horizontal prize train */
  private reel = {
    pxPerSec: 800,                                              // BLAZING FAST for rapid gameplay
    offsetPx: 0,
    widthPx: 0,
    itemSpanPx: 116,                                            // will be set by getItemSpan()
  };
  
  private frozenReelOffset = 0;                                // Frozen offset when ball lands

  private trainMoving = false;
  private targetBinIndex = 0;                                   // only for visuals; landing bin is from physics
  private gamePhase: 'ready' | 'dropping' | 'locking' | 'locked' | 'showing_result' = 'ready';
  private winningBinIndex = -1;                               // Track which bin won for highlighting
  private winningPrize: Prize | null = null;                 // Track the exact winning prize for highlighting
  private exactWinningX = -1;                                // Track the exact X position where ball landed

  private lastTs = performance.now();
  private globalTimeScale = 1.0;
  private lockInStartTime = 0;
  private lockedStartTime = 0;                                    // emergency timeout for locked phase

  private rng: (() => number) | null = null;

  private poolsByRarity: Record<Rarity, Prize[]> = {
    common: [], uncommon: [], rare: [], epic: [], legendary: [], mythic: [], exotic: []
  };
  
  // Centralized layout to prevent bin calculation mismatches
  private layout = { binWidth: 0, binHeight: 90, binY: 0 };

  /** Configurable speed curve for A/B testing and tuning */
  private readonly SPEED_CURVE = {
    top: (v: number) => v * 1.5,                                    // Early: smooth acceleration
    mid: (v: number) => v * 2.0,                                    // Peak: maximum speed
    near: (v: number, p: number) => v * Math.max(0.8, 2.0 - (p - 0.75) * 4.8), // 75-90%: dramatic slowdown
    final: (v: number, p: number) => v * Math.max(0.32, 0.8 - (p - 0.9) * 4.8), // 90-100%: final crawl
  };

  constructor(private config: { boardWidth: number; boardHeight: number }) {}

  // --------- Image Preloading ---------

  /** Preload critical images to prevent placeholder flicker */
  private async preloadCriticalImages(): Promise<void> {
    const criticalImages = [
      '/images/voucher.png',
      '/prizes/Jordan 1 Low fragment design x Travis Scott.png',
      '/prizes/Jordan 1 Retro High Off-White University Blue.png',
      '/prizes/Jordan 1 Retro High Travis Scott.png',
      '/prizes/Jordan 1 Retro High Trophy Room Chicago.png',
      '/prizes/Jordan 4 Retro Taupe Haze.png',
    ];

    const loadPromises = criticalImages.map(src => {
      return new Promise<void>((resolve) => {
        if (this.imageCache.has(src)) {
          resolve();
          return;
        }

        const img = new Image();
        img.onload = () => {
          this.imageCache.set(src, img);
          resolve();
        };
        img.onerror = () => {
          console.warn(`Failed to preload: ${src}`);
          resolve(); // Don't block on failed images
        };
        img.src = src;
      });
    });

    await Promise.all(loadPromises);
    console.log(`🖼️ Preloaded ${criticalImages.length} critical images`);
  }

  // --------- Visual Effects ---------

  /** Create subtle ball explosion with prize-matching particles */
  private createBallExplosion(x: number, y: number, prizeColor: string, rarity: Rarity): void {
    if (!this.ctx) return;

    // Particle count based on rarity (subtle, not overwhelming)
    const particleCount = { 
      exotic: 15,     // Ultra-rare special tier
      mythic: 12,     // Boss-level
      legendary: 10,  // Highest regular tier
      epic: 8,        // Purple power
      rare: 6,        // Blue step up
      uncommon: 5,    // Green upgrade
      common: 4       // Grey basic
    }[rarity];

    // Create explosion particles
    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.5;
      const distance = 15 + Math.random() * 25; // Moderate spread
      const particleX = x + Math.cos(angle) * distance;
      const particleY = y + Math.sin(angle) * distance;
      
      // Particle size varies by rarity
      const size = rarity === 'mythic' ? 3 : rarity === 'legendary' ? 2.5 : 2;
      
      this.ctx.fillStyle = prizeColor;
      this.ctx.globalAlpha = 0.8;
      this.ctx.beginPath();
      this.ctx.arc(particleX, particleY, size + Math.random(), 0, Math.PI * 2);
      this.ctx.fill();
    }

    // Central flash effect matching prize color
    this.ctx.fillStyle = prizeColor;
    this.ctx.globalAlpha = 0.6;
    this.ctx.beginPath();
    this.ctx.arc(x, y, 8, 0, Math.PI * 2);
    this.ctx.fill();

    // Subtle glow ring
    this.ctx.strokeStyle = prizeColor;
    this.ctx.lineWidth = 2;
    this.ctx.globalAlpha = 0.4;
    this.ctx.beginPath();
    this.ctx.arc(x, y, 12, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.globalAlpha = 1;
  }

  // --------- Utilities ---------


  /** Debounced and error-safe callback for ball landing */
  private safeBallLandCallback(prizeBin: PrizeBin): void {
    const now = performance.now();
    
    // GLOBAL PRIZE AWARD DEBOUNCE: Prevent any double prizes
    if (now - this.lastPrizeAwardTime < 1000) {
      console.warn('🚨 DOUBLE PRIZE PREVENTED: Award blocked (too soon after last prize)');
      return;
    }
    
    // CALLBACK DEBOUNCE: Prevent rapid callback calls
    if (now - this.lastBallLandTime < 100) {
      console.warn('🔄 Ball land callback debounced (double-call prevented)');
      return;
    }
    
    this.lastBallLandTime = now;
    this.lastPrizeAwardTime = now;

    console.log(`🎁 PRIZE AWARDED: "${prizeBin.name}" - €${prizeBin.value}`);

    try {
      this.onBallLand?.(prizeBin);
    } catch (e) {
      console.error('🚨 onBallLand callback error:', e);
      // Don't crash the game - just log and continue
    }
  }

  private sparkBurst(x: number, y: number, color: string, rank: number) {
    const base = [6, 10, 16, 22, 30, 38][Math.min(5, rank)];
    for (let i = 0; i < base; i++) {
      const a = (Math.PI * 2 * i) / base, d = 14 + Math.random()*18;
      this.ctx!.globalAlpha = 0.9;
      this.ctx!.fillStyle = color;
      this.ctx!.beginPath();
      this.ctx!.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.5 + Math.random()*1.5, 0, Math.PI*2);
      this.ctx!.fill();
    }
    this.ctx!.globalAlpha = 1;
  }

  /** Currency formatting utility */
  static formatCurrency(value: number, currency = 'EUR'): string {
    return new Intl.NumberFormat(undefined, { 
      style: 'currency', 
      currency, 
      maximumFractionDigits: 0 
    }).format(value);
  }

  /** Mulberry32 – deterministic, fast, tiny */
  private mulberry32(seed: number): () => number {
    return function () {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  private clamp(n: number, a: number, b: number) { return Math.max(a, Math.min(b, n)); }

  /** Safe rounded-rect path (no dependency on Canvas2D roundRect) */
  private roundedRectPath(x: number, y: number, w: number, h: number, r: number) {
    const ctx = this.ctx!;
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.arcTo(x + w, y, x + w, y + rr, rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
    ctx.lineTo(x + rr, y + h);
    ctx.arcTo(x, y + h, x, y + h - rr, rr);
    ctx.lineTo(x, y + rr);
    ctx.arcTo(x, y, x + rr, y, rr);
    ctx.closePath();
  }

  // --------- Lifecycle ---------

  async init(canvas: HTMLCanvasElement): Promise<void> {
    console.log('🔧 WorkingPhysicsEngine.init() called');
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) throw new Error('Could not get canvas context');
    console.log('🔧 Canvas context acquired');

    // Hi-DPI crispness
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    canvas.width = Math.floor(this.config.boardWidth * dpr);
    canvas.height = Math.floor(this.config.boardHeight * dpr);
    canvas.style.width = `${this.config.boardWidth}px`;
    canvas.style.height = `${this.config.boardHeight}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    console.log('🔧 Hi-DPI setup complete');

    // Initialize centralized layout to prevent bin calculation mismatches
    this.layout.binWidth = this.config.boardWidth / RARITY_BINS.length;
    this.layout.binHeight = 90;
    this.layout.binY = this.config.boardHeight - this.layout.binHeight - 25;
    console.log(`🔧 Layout initialized: ${RARITY_BINS.length} bins, width=${this.layout.binWidth}px, y=${this.layout.binY}px`);

    // Build board + traps
    console.log('🔧 Setting up board...');
    this.setupBoard();
    console.log('🔧 Creating black holes...');
    this.createBlackHoleTraps();

    // Build reel once and cache it
    console.log('🔧 Building interleaved reel...');
    this.prizesSeq = this.buildInterleavedReel();
    console.log('🔧 Setting reel dimensions...');
    this.reel.itemSpanPx = this.getItemSpan(); // responsive spacing
    this.reel.widthPx = this.prizesSeq.length * this.reel.itemSpanPx;
    this.reel.offsetPx = 0;
    this.trainMoving = false;
    this.gamePhase = 'ready';
    console.log('🔧 Reel setup complete');

    // Build rarity pools for bin-based prize selection
    const all = this.getRawLineup();
    this.poolsByRarity = { common: [], uncommon: [], rare: [], epic: [], legendary: [], mythic: [], exotic: [] };
    for (const p of all) this.poolsByRarity[p.rarity].push(p);
    console.log('🔧 Rarity pools built for bin-based selection');

    console.log('🔧 Preloading critical images...');
    await this.preloadCriticalImages();

    console.log('🔧 Starting animation loop...');
    this.startAnimation();
    console.log('✅ PlinkoEngine initialization complete!');
  }

  destroy(): void {
    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.animationId = null;
    this.imageCache.clear();
  }

  // --------- Public knobs ---------

  setOnBallLand(cb: (prize: PrizeBin | null) => void) { this.onBallLand = cb; }
  setReelSpeed(pxPerSec: number) { this.reel.pxPerSec = Math.max(4, pxPerSec); }
  getPhase() { return this.gamePhase; }

  resetGame(): void {
    this.ball = null;
    this.trainMoving = false;
    this.gamePhase = 'ready';
    this.lockInStartTime = 0;
    this.lockedStartTime = 0;
    this.globalTimeScale = 1.0;
    this.reel.offsetPx = 0;
    this.frozenReelOffset = 0;  // Reset frozen offset
    this.targetBinIndex = 0;
    this.winningBinIndex = -1;  // Clear winning bin highlight
    this.winningPrize = null;   // Clear winning prize highlight
    this.exactWinningX = -1;    // Clear exact winning position
    this.rng = null;
    this.lastBallLandTime = 0;
    this.lastPrizeAwardTime = 0;
    console.log('🎮 Game reset - ready for new drop');
  }

  private resetForNextGame(): void {
    // keep cached reel for visual continuity
    this.resetGame();
  }

  // --------- Setup ---------

  /** Tighter board, bottom peg rows closer to bins */
  private setupBoard(): void {
    if (!this.ctx) return;

    this.pegs = [];
    const rows = 16;
    const pegSpacingX = 55;
    const startY = 78;
    const rowDY = 28;                        // tighter than 32
    const pegRadius = 4;
    const prizeGap = 140;                    // distance we keep clear for the bins

    const maxPegY = this.config.boardHeight - prizeGap;
    for (let row = 0; row < rows; row++) {
      const y = startY + row * rowDY;
      if (y >= maxPegY) break;

      const pegsInRow = row + 3;
      const rowWidth = (pegsInRow - 1) * pegSpacingX;
      const startX = (this.config.boardWidth - rowWidth) / 2;

      for (let col = 0; col < pegsInRow; col++) {
        const x = startX + col * pegSpacingX;
        this.pegs.push({ x, y, radius: pegRadius });
      }
    }
  }

  /** Fixed black hole positions for consistent gameplay (no refresh exploitation) */
  private createBlackHoleTraps(): void {
    if (this.pegs.length < 2) return;

    // FIXED POSITIONS: Strategically placed for good gameplay
    // Left side: Row 6, position that creates interesting bounces
    // Right side: Row 8, position that catches balls heading right
    const targetPositions = [
      { row: 6, col: 2 }, // Left-center area - catches left-bound balls
      { row: 8, col: 6 }, // Right-center area - catches right-bound balls  
    ];

    this.blackHoles = [];
    
    for (const target of targetPositions) {
      // Find peg at this specific row/col position
      const rowY = 78 + target.row * 28; // startY + row * rowDY
      const pegsInRow = target.row + 3;
      const rowWidth = (pegsInRow - 1) * 55; // pegSpacingX
      const startX = (this.config.boardWidth - rowWidth) / 2;
      const pegX = startX + target.col * 55;
      
      // Find and remove the peg at this position
      const pegIndex = this.pegs.findIndex(p => 
        Math.abs(p.x - pegX) < 5 && Math.abs(p.y - rowY) < 5
      );
      
      if (pegIndex !== -1) {
        const peg = this.pegs[pegIndex];
        this.blackHoles.push({ x: peg.x, y: peg.y, radius: 12 }); // Slightly larger for visibility
        this.pegs.splice(pegIndex, 1); // Remove the peg
        console.log(`🕳️ Fixed black hole at row ${target.row}, col ${target.col} (x=${Math.round(peg.x)}, y=${Math.round(peg.y)})`);
      }
    }
  }

  private drawBlackHoles(): void {
    if (!this.ctx) return;
    for (const hole of this.blackHoles) {
      this.ctx.fillStyle = 'rgba(0,0,0,0.9)';
      this.ctx.beginPath();
      this.ctx.arc(hole.x, hole.y, hole.radius, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.strokeStyle = '#8b5cf6';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      this.ctx.fillStyle = '#000';
      this.ctx.beginPath();
      this.ctx.arc(hole.x, hole.y, hole.radius - 3, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  // --------- Animation loop ---------

  private startAnimation(): void {
    const animate = (ts: number) => {
      if (!this.ctx || !this.canvas) return;

      // Pause when tab hidden to save battery and avoid teleporting
      if (document.hidden) {
        this.animationId = requestAnimationFrame(animate);
        return;
      }

      // Faster frame timing for quicker gameplay (higher effective FPS)
      const dt = Math.min(0.020, (ts - this.lastTs) / 1000); // Faster updates
      this.lastTs = ts;
      
      // Emergency timeout: if locked for more than 5 seconds, force reset
      if (this.gamePhase === 'locked') {
        if (this.lockedStartTime === 0) {
          this.lockedStartTime = ts;
        } else if (ts - this.lockedStartTime > 5000) {
          console.error('🚨 EMERGENCY RESET: Game stuck in locked phase for 5+ seconds');
          console.error('🔧 EMERGENCY ACTION: Forcing prize reveal and reset');
          
          // EMERGENCY: Force a prize reveal using center bin as fallback
          const emergencyBinIndex = Math.floor(RARITY_BINS.length / 2); // Use center bin as fallback
          
          try {
            this.triggerPrizeReveal(emergencyBinIndex);
          } catch (e) {
            console.error('Emergency reveal failed:', e);
            this.resetGame();
          }
          this.lockedStartTime = 0;
        }
      } else {
        this.lockedStartTime = 0;
      }

      this.updateCinematicEffects();

      // clear
      this.ctx.fillStyle = '#0f172a';
      this.ctx.fillRect(0, 0, this.config.boardWidth, this.config.boardHeight);

      // pegs
      for (const peg of this.pegs) {
        this.ctx.shadowColor = '#22d3ee';
        this.ctx.shadowBlur = 8;
        this.ctx.fillStyle = '#0891b2';
        this.ctx.beginPath();
        this.ctx.arc(peg.x, peg.y, peg.radius, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.shadowBlur = 0;

        this.ctx.fillStyle = '#22d3ee';
        this.ctx.beginPath();
        this.ctx.arc(peg.x - 1, peg.y - 1, peg.radius - 2, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = '#fff';
        this.ctx.beginPath();
        this.ctx.arc(peg.x - 2, peg.y - 2, peg.radius - 4, 0, Math.PI * 2);
        this.ctx.fill();
      }

      // traps
      this.drawBlackHoles();

      // reel
      this.updateTrainMovement(dt);
      this.drawPrizeBins(ts * 0.001);

      // ball
      this.updateBall();
      this.drawBall();

      this.animationId = requestAnimationFrame(animate);
    };

    this.animationId = requestAnimationFrame(animate);
  }

  private updateCinematicEffects(): void {
    if (this.gamePhase === 'locking') {
      const t = (performance.now() - this.lockInStartTime) / 1000;
      this.globalTimeScale = t < 0.2 ? 0.8 : 1.0;               // brief slow-mo
    } else {
      this.globalTimeScale = 1.0;
    }
  }

  /** Suspense curve: fast in the middle → crawl near landing → hard lock */
  private updateTrainMovement(dt: number): void {
    if (!this.trainMoving) return;

    let v = this.reel.pxPerSec;

    if (this.ball && (this.gamePhase === 'dropping' || this.gamePhase === 'locking')) {
      const p = Math.min(1, this.ball.y / this.config.boardHeight);
      
      // RAPID GAMEPLAY speed curve - fast spending, dramatic climax
      if (p < 0.3) {
        v *= 4.0; // BLAZING start - maximum speed for rapid gameplay
      } else if (p < 0.6) {
        v *= 5.0; // PEAK SPEED - insane slot machine blur
      } else if (p < 0.85) {
        v *= 3.0 - (p - 0.6) * 8.0; // Dramatic slowdown 3.0x → 1.0x
      } else {
        v *= 0.8 - (p - 0.85) * 4.0; // Final dramatic crawl 0.8x → 0.2x
      }
      
      // Edge path excitement boost for rare bins
      const centerX = this.config.boardWidth / 2;
      const distToCenter = Math.abs((this.ball?.x ?? centerX) - centerX);
      const edgeProximity = distToCenter / (centerX * 0.8);
      
      if (edgeProximity > 0.6) {
        v *= 1.5; // MASSIVE boost for edge trajectories - show those rare prizes!
      }
    }

    if (this.gamePhase === 'locking') {
      // FAST lock for rapid gameplay - quick reveals
      const t = (performance.now() - this.lockInStartTime) / 1000;
      const brake = Math.max(0, 1 - t / 0.25); // Only 250ms lock time - much faster!
      v *= brake;
      if (t >= 0.25) {
        this.gamePhase = 'locked';
        this.trainMoving = false;
        
        // FALLBACK: If ball exists and hasn't landed yet, predict where it will land
        if (this.ball && this.ball.y < this.config.boardHeight - 50) {
          console.log('🎯 FALLBACK: Lock finished, predicting ball landing from current position');
          const binWidth = this.config.boardWidth / RARITY_BINS.length;
          const predictedBinIndex = Math.max(0, Math.min(RARITY_BINS.length - 1, Math.floor(this.ball.x / binWidth)));
          const predictedBallX = predictedBinIndex * binWidth + binWidth / 2;
          
          console.log(`🔮 PREDICTION: Ball at x=${Math.round(this.ball.x)} → Predicted bin ${predictedBinIndex} center x=${Math.round(predictedBallX)}`);
          
          // Use predicted position for fallback reveal
          this.triggerPrizeReveal(predictedBinIndex);
        }
        
        v = 0;
      }
    }

    if (this.gamePhase === 'locked') v = 0;

    // Single source of truth for horizontal position
    this.reel.offsetPx = (this.reel.offsetPx + v * dt) % this.reel.widthPx;
  }

  // --------- Reel rendering ---------

  private drawPrizeBins(timeS: number): void {
    if (!this.ctx) return;

    const { binWidth, binHeight, binY } = this.layout;

    // subtle tracks
    this.ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath(); this.ctx.moveTo(0, binY - 2); this.ctx.lineTo(this.config.boardWidth, binY - 2); this.ctx.stroke();
    this.ctx.beginPath(); this.ctx.moveTo(0, binY + 58); this.ctx.lineTo(this.config.boardWidth, binY + 58); this.ctx.stroke();


    // render SINGLE unified reel (like a real slot machine)
    if (this.gamePhase === 'ready') this.drawStaticPrizePreview(binY, binHeight);
    else this.drawScrollingReel(binY, binHeight);


    // Clean landing bin highlight during drop
    if (this.ball && this.ball.y >= this.config.boardHeight - 80 && this.gamePhase !== 'showing_result') {
      const idx = this.clamp(Math.floor(this.ball.x / binWidth), 0, RARITY_BINS.length - 1);
      const proximity = Math.max(0, (this.ball.y - (this.config.boardHeight - 80)) / 80);
      const pulse = 0.3 + 0.2 * Math.sin(timeS * 12);
      
      this.ctx.strokeStyle = `rgba(255,255,255,${0.6 * proximity * pulse})`;
      this.ctx.lineWidth = 1 + proximity;
      this.ctx.shadowColor = RARITY_BINS[idx].color;
      this.ctx.shadowBlur = 2 + 4 * proximity * pulse;
      this.roundedRectPath(idx * binWidth + 2, binY - 2, binWidth - 4, binHeight + 4, 8);
      this.ctx.stroke();
      this.ctx.shadowBlur = 0;
    }
  }

  private drawStaticPrizePreview(binY: number, binHeight: number): void {
    const binWidth = this.config.boardWidth / RARITY_BINS.length;
    for (let i = 0; i < RARITY_BINS.length; i++) {
      const x = i * binWidth + 4;
      const w = binWidth - 8;
      const rarity = RARITY_BINS[i].rarity as Rarity;
      const p = this.prizesSeq.find(pr => pr.rarity === rarity) || this.prizesSeq[0];
      this.drawPrizeCard(p, x, binY, w, binHeight);
    }
  }

  private drawScrollingReel(binY: number, binHeight: number): void {
    const span = this.reel.itemSpanPx;
    const total = this.prizesSeq.length * span;
    
    // Use frozen offset when showing result, otherwise use current moving offset
    const offset = (this.gamePhase === 'showing_result' ? this.frozenReelOffset : this.reel.offsetPx) % total;

    // DEBUG: Log when showing result to verify frozen offset is used
    if (this.gamePhase === 'showing_result' && this.winningBinIndex >= 0) {
      console.log(`🖼️ VISUAL DEBUG: Rendering frozen reel with offset ${Math.round(this.frozenReelOffset)} → modulo ${Math.round(offset)}`);
    }

    const visible = Math.ceil(this.config.boardWidth / span) + 2;
    const start = Math.floor(offset / span);

    for (let i = 0; i < visible; i++) {
      const idx = (start + i) % this.prizesSeq.length;
      const prizeX = (start + i) * span - offset;
      if (prizeX > this.config.boardWidth + 6 || prizeX + 110 < -6) continue;
      
      // DEBUG: Log the card that's near the winning position
      if (this.gamePhase === 'showing_result' && this.exactWinningX >= 0) {
        const distanceFromWinner = Math.abs(prizeX - this.exactWinningX);
        if (distanceFromWinner < 100) {
          console.log(`🖼️ VISUAL CARD: "${this.prizesSeq[idx].name}" at x=${Math.round(prizeX)} (distance: ${Math.round(distanceFromWinner)}px from winner at x=${Math.round(this.exactWinningX)})`);
        }
      }
      
      this.drawPrizeCard(this.prizesSeq[idx], prizeX, binY, 110, binHeight);
    }
  }

  private drawStaticPrizeCardFallback(x: number, y: number, w: number, h: number, rarity: Rarity) {
    this.ctx!.fillStyle = this.getRarityBg(rarity);
    this.ctx!.beginPath(); this.ctx!.roundRect(x, y, w, h, 8); this.ctx!.fill();
    this.ctx!.fillStyle = 'rgba(255,255,255,0.7)';
    this.ctx!.font = 'bold 10px system-ui, -apple-system, Segoe UI, Roboto';
    this.ctx!.textAlign = 'center';
    this.ctx!.textBaseline = 'middle';
    this.ctx!.fillText(rarity.toUpperCase(), x + w / 2, y + h / 2);
  }

  private drawPrizeCard(prize: Prize, x: number, y: number, width: number, height: number) {
    if (!this.ctx) return;

    const r = 8, pad = 2;
    const cx = x + pad, cy = y + pad, cw = width - pad * 2, ch = height - pad * 2;

    // Enhanced rarity-tinted background with gradient
    const rarityIntensity = this.getRarityIntensity(prize.rarity);
    const gradient = this.ctx.createLinearGradient(cx, cy, cx, cy + ch);
    gradient.addColorStop(0, this.getRarityBg(prize.rarity));
    gradient.addColorStop(1, this.getRarityBgDark(prize.rarity));
    this.ctx.fillStyle = gradient;
    this.roundedRectPath(cx, cy, cw, ch, r);
    this.ctx.fill();

    // Simple highlighting: Only highlight the winning prize when it appears in the winning bin
    const binWidth = this.config.boardWidth / RARITY_BINS.length;
    const winningBinStart = this.winningBinIndex * binWidth;
    const winningBinEnd = winningBinStart + binWidth;
    
    const isWinningCard = this.gamePhase === 'showing_result' && 
                         this.winningPrize &&
                         this.winningBinIndex >= 0 &&
                         prize.name === this.winningPrize.name &&
                         x >= winningBinStart - 20 && // Card overlaps with winning bin
                         x <= winningBinEnd + 20;

    // Light up ONLY the existing border of the winning card
    this.ctx.strokeStyle = prize.color;
    this.ctx.lineWidth = isWinningCard ? 4 + rarityIntensity : 1 + rarityIntensity; // Much thicker border for winner
    this.ctx.shadowColor = prize.color;
    this.ctx.shadowBlur = isWinningCard ? 25 + rarityIntensity * 12 : 2 + rarityIntensity * 3; // Much brighter glow for winner
    this.roundedRectPath(cx, cy, cw, ch, r);
    this.ctx.stroke();
    this.ctx.shadowBlur = 0;

    // Add shimmer effect for rare+ prizes (like lineup cards)
    if ((prize.rarity === 'rare' || prize.rarity === 'epic' || prize.rarity === 'legendary' || prize.rarity === 'mythic' || prize.rarity === 'exotic') && this.gamePhase !== 'showing_result') {
      const shimmerX = ((performance.now() / 1500) % 2) - 1; // -1 to 1 over 1.5s
      const shimmerPos = cx + (shimmerX * cw);
      
      const shimmerGradient = this.ctx.createLinearGradient(shimmerPos - 30, cy, shimmerPos + 30, cy);
      shimmerGradient.addColorStop(0, 'rgba(255,255,255,0)');
      shimmerGradient.addColorStop(0.5, 'rgba(255,255,255,0.15)');
      shimmerGradient.addColorStop(1, 'rgba(255,255,255,0)');
      
      this.ctx.fillStyle = shimmerGradient;
      this.roundedRectPath(cx, cy, cw, ch, r);
      this.ctx.fill();
    }

    const key = prize.imageUrl;
    let img = this.imageCache.get(key);
    if (!img) {
      img = new Image();
      img.onload = () => {};
      img.onerror = () => this.imageCache.delete(key);
      img.src = key;
      this.imageCache.set(key, img);
    }

    if (img.complete && img.naturalWidth > 0) {
      const ar = img.naturalWidth / img.naturalHeight;
      const cr = cw / ch;
      let dw: number, dh: number, dx: number, dy: number;

      if (ar > cr) { dw = cw - 16; dh = dw / ar; dx = cx + 8; dy = cy + (ch - dh) / 2; }
      else { dh = ch - 20; dw = dh * ar; dx = cx + (cw - dw) / 2; dy = cy + 8; }

      this.ctx.save();
      this.ctx.imageSmoothingEnabled = true;
      this.ctx.imageSmoothingQuality = 'high';
      this.roundedRectPath(dx, dy, dw, dh, r - 2);
      this.ctx.clip();
      this.ctx.drawImage(img, dx, dy, dw, dh);
      this.ctx.restore();
    } else {
      // Clean loading indicator - just rarity color
      this.ctx.fillStyle = prize.color;
      this.ctx.globalAlpha = 0.8;
      this.roundedRectPath(cx + cw / 3, cy + ch / 3, cw / 3, ch / 3, 4);
      this.ctx.fill();
      this.ctx.globalAlpha = 1;
    }
  }

  private getRarityBg(r: Rarity) {
    switch (r) {
      case 'exotic': return 'rgba(34,211,238,0.25)';     // Cyan/Light Blue
      case 'mythic': return 'rgba(255,140,0,0.25)';      // Orange (Mythic)
      case 'legendary': return 'rgba(255,165,0,0.25)';   // Gold/Orange
      case 'epic': return 'rgba(147,51,234,0.25)';       // Purple
      case 'rare': return 'rgba(59,130,246,0.25)';       // Blue
      case 'uncommon': return 'rgba(34,197,94,0.25)';    // Green
      default: return 'rgba(156,163,175,0.25)';          // Grey (Common)
    }
  }

  private getRarityBgDark(r: Rarity) {
    switch (r) {
      case 'exotic': return 'rgba(8,145,178,0.15)';      // Dark Cyan
      case 'mythic': return 'rgba(194,65,12,0.15)';      // Dark Orange
      case 'legendary': return 'rgba(180,83,9,0.15)';    // Dark Gold
      case 'epic': return 'rgba(109,40,217,0.15)';       // Dark Purple
      case 'rare': return 'rgba(37,99,235,0.15)';        // Dark Blue
      case 'uncommon': return 'rgba(21,128,61,0.15)';    // Dark Green
      default: return 'rgba(75,85,99,0.15)';             // Dark Grey
    }
  }

  private getRarityIntensity(r: Rarity): number {
    switch (r) {
      case 'exotic': return 4;        // Ultra-rare special tier
      case 'mythic': return 3.5;      // Boss-level
      case 'legendary': return 3;     // Highest regular tier
      case 'epic': return 2;          // Purple power
      case 'rare': return 1.5;        // Blue step up
      case 'uncommon': return 1;      // Green upgrade
      default: return 0.5;            // Grey basic
    }
  }


  // --------- Ball physics ---------

  private updateBall(): void {
    if (!this.ball) return;

    // Normal physics - just faster frame timing, not crazy physics
    this.ball.x += this.ball.vx; // Normal horizontal movement
    this.ball.y += this.ball.vy; // Normal vertical movement  
    this.ball.vy += 0.8; // Normal gravity

    // Black hole collision: instant €1 voucher
    for (const hole of this.blackHoles) {
      const dx = this.ball.x - hole.x, dy = this.ball.y - hole.y;
      if (Math.hypot(dx, dy) < this.ball.radius + hole.radius) {
        const voucher: PrizeBin = {
          id: 'black-hole-voucher',
          name: '€1 Voucher',
          value: 1,
          color: '#8b5cf6',
          position: { x: hole.x, width: 50 },
          probability: 100,
          description: 'Consolation prize',
          image: '/images/voucher.png',
          rarity: 'common',
        };

        console.log('🕳️ BLACK HOLE HIT: Ball disappeared into wormhole!');
        this.ball = null;
        
        // FREEZE the reel at the exact moment ball hits black hole
        this.frozenReelOffset = this.reel.offsetPx;
        this.trainMoving = false;
        this.gamePhase = 'showing_result'; // Go directly to result phase
        
        // Set black hole as "winning" position for visual consistency
        const { binWidth } = this.layout;
        const holeBinIndex = Math.floor(hole.x / binWidth);
        this.winningBinIndex = holeBinIndex;
        this.winningPrize = null; // No specific prize since it's a black hole
        this.exactWinningX = hole.x;
        
        console.log(`🕳️ BLACK HOLE RESULT: €1 voucher consolation prize`);


        try { 
          this.onBallLand?.(voucher);
          // Don't auto-reset - wait for next drop button press
        } catch (e) { 
          console.error('Black hole error:', e); 
          this.resetGame(); 
        }
        return;
      }
    }

    // Realistic Plinko: Binary branching collisions that create bell curve distribution
    let flashes = 0;
    for (const peg of this.pegs) {
      const dx = this.ball.x - peg.x, dy = this.ball.y - peg.y;
      const dist = Math.hypot(dx, dy);
      if (dist < this.ball.radius + peg.radius) {
        // Position ball at collision point
        const ang = Math.atan2(dy, dx);
        const overlap = (this.ball.radius + peg.radius) - dist + 0.5;
        this.ball.x += Math.cos(ang) * overlap;
        this.ball.y += Math.sin(ang) * overlap;

        // EXCITING PHYSICS: Based on Python Plinko reference
        
        // Calculate reflection angle and displacement (like Python version)
        const angle = Math.atan2(dy, dx);
        const displacement = overlap + 0.5; // Extra pixels to ensure clean separation
        this.ball.x += Math.cos(angle) * displacement;
        this.ball.y += Math.sin(angle) * displacement;

        // Reflect velocity with proper physics (like Python version)
        const normalVector = [Math.cos(angle), Math.sin(angle)];
        const velocityVector = [this.ball.vx, this.ball.vy];
        const dotProduct = velocityVector[0] * normalVector[0] + velocityVector[1] * normalVector[1];
        
        // Calculate reflected velocity
        this.ball.vx = velocityVector[0] - 2 * dotProduct * normalVector[0];
        this.ball.vy = velocityVector[1] - 2 * dotProduct * normalVector[1];
        
        // Normal bounces - not crazy energetic
        const randomFactor = 0.5 + Math.random() * 0.3; // 0.5 to 0.8 - normal energy
        this.ball.vx *= randomFactor; // Normal horizontal energy
        this.ball.vy *= randomFactor * 0.5; // Normal downward momentum
        
        // Center bias system (like Python) - keeps balls from going too far out
        const centerX = this.config.boardWidth / 2;
        const biasStrength = 0.15; // Equivalent to bias/20 from Python
        
        if (this.ball.x > centerX + 100) {
          this.ball.vx -= biasStrength; // Push left if on right side
        } else if (this.ball.x < centerX - 100) {
          this.ball.vx += biasStrength; // Push right if on left side
        }
        
        // Add directional randomness (like Python)
        const directionChange = (Math.random() - 0.5) * 2; // -1 to +1
        this.ball.x += directionChange;

        // Small flash on collision
        if (++flashes <= 2) {
          this.ctx!.fillStyle = 'rgba(255,255,255,0.4)';
          this.ctx!.beginPath();
          this.ctx!.arc(peg.x, peg.y, peg.radius * 1.3, 0, Math.PI * 2);
          this.ctx!.fill();
        }

        // Only process one collision per frame to avoid chaos
        break;
      }
    }

    // walls
    if (this.ball.x <= this.ball.radius) { this.ball.x = this.ball.radius; this.ball.vx = Math.abs(this.ball.vx) * 0.9; this.ball.vy *= 0.95; }
    if (this.ball.x >= this.config.boardWidth - this.ball.radius) { this.ball.x = this.config.boardWidth - this.ball.radius; this.ball.vx = -Math.abs(this.ball.vx) * 0.9; this.ball.vy *= 0.95; }

    // BIN SEPARATION WALLS: Prevent ball from clipping between bins in the final zone
    if (this.ball.y >= this.config.boardHeight - 120) {
      const binWidth = this.config.boardWidth / RARITY_BINS.length;
      
      // Check if ball is hitting a bin separator
      for (let i = 1; i < RARITY_BINS.length; i++) {
        const separatorX = i * binWidth;
        const distToSeparator = Math.abs(this.ball.x - separatorX);
        
        // If ball is very close to a separator, bounce it away
        if (distToSeparator < this.ball.radius + 2) {
          if (this.ball.x < separatorX) {
            // Ball is on the left, push it left
            this.ball.x = separatorX - this.ball.radius - 2;
            this.ball.vx = -Math.abs(this.ball.vx) * 0.8;
          } else {
            // Ball is on the right, push it right
            this.ball.x = separatorX + this.ball.radius + 2;
            this.ball.vx = Math.abs(this.ball.vx) * 0.8;
          }
          console.log(`🚧 Ball bounced off bin separator ${i} at x=${Math.round(separatorX)}`);
        }
      }
    }

    // Lock-in as we enter the prize zone
    if (this.ball.y >= this.config.boardHeight - 130 && this.gamePhase === 'dropping') this.triggerTrainLockIn();

    // HARD BIN BOUNDARIES: Prevent ball from clipping between bins
    if (this.ball.y >= this.config.boardHeight - 50) {
      const binWidth = this.config.boardWidth / RARITY_BINS.length;
      
      // Force ball into the center of the bin it's closest to
      const rawBinIndex = this.ball.x / binWidth;
      const nearestBinIndex = Math.round(rawBinIndex); // Round to nearest bin
      const clampedBinIndex = this.clamp(nearestBinIndex, 0, RARITY_BINS.length - 1);
      const binCenterX = clampedBinIndex * binWidth + binWidth / 2;
      
      // SNAP ball to bin center - no clipping allowed
      this.ball.x = binCenterX;
      console.log(`🎯 Ball snapped to bin ${clampedBinIndex} center at x=${Math.round(binCenterX)}`);
    }

    // Landed (bins are now very close to bottom - compact design)
    if (this.ball.y >= this.config.boardHeight - 35) {
      // Capture exact ball landing position for pixel-perfect prize matching
      const exactBallX = this.ball.x;
      
      // PREVENT DOUBLE TRIGGERS: Check if we already processed a landing recently
      const now = performance.now();
      if (now - this.lastBallLandTime < 500) {
        console.log('⚠️ IGNORED: Ball landing triggered too recently, preventing double trigger');
        return;
      }
      this.lastBallLandTime = now;
      
      console.log(`🎯 BALL LANDED: x=${Math.round(exactBallX)}, y=${Math.round(this.ball.y)}`);
      this.ball = null;

      // Only process if not already showing result
      if (this.gamePhase !== 'showing_result') {
        // HARD FREEZE: Stop reel movement immediately and lock position
        const finalOffset = this.reel.offsetPx;
        this.trainMoving = false;
        this.gamePhase = 'locked';
        this.reel.offsetPx = finalOffset;
        
        console.log(`🔒 REEL FROZEN at offset: ${Math.round(finalOffset)}px`);

        try { 
          // Map ball position to binomial bin index using centralized layout
          const { binWidth } = this.layout;
          
          // HARD SNAP: Force ball to the center of the nearest bin to prevent skipping
          const rawBinIndex = exactBallX / binWidth;
          const landingBinIndex = this.clamp(Math.floor(rawBinIndex), 0, RARITY_BINS.length - 1);
          
          // Snap ball to the exact center of this bin
          const snappedBallX = landingBinIndex * binWidth + binWidth / 2;
          
          console.log(`🔒 BALL SNAP: Original x=${Math.round(exactBallX)} → Snapped to bin ${landingBinIndex} center x=${Math.round(snappedBallX)}`);
          
          // Calculate theoretical probability for this bin (for verification)
          const theoreticalProb = RARITY_BINS[landingBinIndex].probability;
          const rarityName = RARITY_BINS[landingBinIndex].rarity;
          
          console.log(`🎯 BINOMIAL: Ball at x=${Math.round(snappedBallX)} → Bin k=${landingBinIndex} (${rarityName}, ${(theoreticalProb*100).toFixed(3)}%)`);
          this.triggerPrizeReveal(landingBinIndex);
          // Don't auto-reset - wait for next drop button press
        } catch (e) { 
          console.error('Prize reveal error:', e); 
          this.resetGame(); 
        }
      } else {
        console.log('⚠️ IGNORED: Already showing result, ball landing ignored');
      }
    }
  }

  private drawBall(): void {
    if (!this.ctx || !this.ball) return;

    // trail
    this.ball.trail.push({ x: this.ball.x, y: this.ball.y });
    if (this.ball.trail.length > 8) this.ball.trail.shift();

    for (let i = 0; i < this.ball.trail.length; i++) {
      const p = this.ball.trail[i];
      const a = (i + 1) / this.ball.trail.length;
      const r = this.ball.radius * a * 0.6;
      this.ctx.globalAlpha = a * 0.3;
      this.ctx.fillStyle = '#ff6b35';
      this.ctx.beginPath(); this.ctx.arc(p.x, p.y, r, 0, Math.PI * 2); this.ctx.fill();
    }
    this.ctx.globalAlpha = 1;

    // ball
    this.ctx.shadowColor = '#ff6b35';
    this.ctx.shadowBlur = 15;
    this.ctx.fillStyle = '#ff6b35';
    this.ctx.beginPath(); this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2); this.ctx.fill();
    this.ctx.shadowBlur = 0;

    this.ctx.strokeStyle = '#ff8c42';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
  }

  // --------- Actions ---------

  dropBall(_startX?: number, seed?: string): void {
    // Reset from showing_result state when player presses drop again
    if (this.gamePhase === 'showing_result') {
      console.log('🎮 New drop requested - resetting from result display');
      this.resetGame();
    }
    
    // Force reset if game is stuck in any other non-ready state
    if (this.gamePhase !== 'ready') {
      console.log('🔧 Force reset - game was stuck in:', this.gamePhase);
      this.resetGame();
    }
    
    if (this.ball) {
      console.log('🔧 Force reset - ball still exists');
      this.resetGame();
    }
    
    // Double-check we're ready
    if (this.gamePhase !== 'ready') {
      console.error('🚨 CRITICAL: Game still not ready after reset!');
      return;
    }

    const seedNum = seed ? (parseInt(seed.replace(/[^0-9a-f]/gi, '').slice(-8), 16) || 0) : (Math.random() * 1e9) | 0;
    this.rng = this.mulberry32(seedNum);

    // Visual target pulse for excitement
    this.targetBinIndex = Math.floor((this.rng() || Math.random()) * RARITY_BINS.length);

    // start reel *now* with random position
    this.trainMoving = true;
    this.gamePhase = 'dropping';
    this.reel.offsetPx = (this.rng() || Math.random()) * this.reel.itemSpanPx;

    // Ball drop system based on Python Plinko (more controlled but exciting)
    const cx = this.config.boardWidth / 2;
    const pegSpacing = 55; // Match our peg spacing
    
    // Drop between top pins like Python version (more controlled)
    const minX = cx - pegSpacing + 8; // Pin radius buffer
    const maxX = cx + pegSpacing - 8;
    const startX = minX + (this.rng() || Math.random()) * (maxX - minX);
    
    // Variable drop height for excitement
    const dropHeight = -2 * 8 + (this.rng() || Math.random()) * 8; // Start slightly above screen like Python
    
    // Start with minimal velocity - let physics create the excitement
    const vx = 0; // No initial horizontal velocity
    const vy = 0; // No initial vertical velocity - gravity will handle it

    this.ball = { x: startX, y: dropHeight, vx, vy, radius: 8, trail: [] };
    
    console.log(`🎱 Controlled drop: x=${Math.round(this.ball.x)}, y=${Math.round(dropHeight)} (between pins like Python)`);
  }

  private triggerTrainLockIn(): void {
    if (this.gamePhase !== 'dropping') return;
    this.gamePhase = 'locking';
    this.lockInStartTime = performance.now();
    this.globalTimeScale = 0.8;
  }

  /** Find the exact prize that's visually displayed at the ball's landing position using FROZEN reel */
  private getPrizeAtPosition(x: number): Prize {
    const span = this.reel.itemSpanPx;
    const total = this.prizesSeq.length * span;
    const offset = this.frozenReelOffset % total;
    
    // Calculate which prize index is at position x using identical math to drawScrollingReel
    const adjustedX = x + offset;
    const prizeIndex = Math.floor(adjustedX / span) % this.prizesSeq.length;
    return this.prizesSeq[prizeIndex] || this.prizesSeq[0];
  }


  /** PERFECT: Award the exact prize that's visually displayed where ball lands */
  private triggerPrizeReveal(actualBinIndex: number): void {
    const { binWidth } = this.layout;
    const landingBinIndex = Math.max(0, Math.min(RARITY_BINS.length - 1, actualBinIndex));

    // 1) FREEZE reel first (already done by caller, but ensure it's set)
    const finalOffset = this.reel.offsetPx % this.reel.widthPx;
    this.frozenReelOffset = finalOffset;

    // 2) Find which prize is visually under the bin center
    const binCenterX = landingBinIndex * binWidth + binWidth / 2;
    const indexAtCenter = Math.floor((finalOffset + binCenterX) / this.reel.itemSpanPx) % this.prizesSeq.length;
    const actual = this.prizesSeq[indexAtCenter] || this.prizesSeq[0];

    console.log(`🎯 PERFECT CALCULATION:`);
    console.log(`   Landing bin: ${landingBinIndex}`);
    console.log(`   Bin center X: ${Math.round(binCenterX)}px`);
    console.log(`   Final offset: ${Math.round(finalOffset)}px`);
    console.log(`   Prize index at center: ${indexAtCenter}`);
    console.log(`   Prize: "${actual.name}" (${actual.rarity})`);

    // 3) Build PrizeBin
    const prizeBin: PrizeBin = {
      id: actual.name.toLowerCase().replace(/\s+/g, '-'),
      name: actual.name,
      value: actual.value,
      color: actual.color,
      position: { x: binCenterX, width: binWidth },
      probability: actual.probability,
      description: `Authentic ${actual.name} from the lineup`,
      image: actual.imageUrl,
      rarity: actual.rarity,
    };


    // Set winning state for visual highlighting
    this.winningBinIndex = landingBinIndex;
    this.winningPrize = actual;
    this.exactWinningX = binCenterX;
    this.gamePhase = 'showing_result';

    // Create particle explosion
    this.createBallExplosion(binCenterX, this.layout.binY - 20, actual.color, actual.rarity);

    // 5) Callback 
    try {
      this.onBallLand?.(prizeBin);
    } catch (e) {
      console.error('onBallLand error:', e);
    }
  }




  /** Adjust spacing (card width) responsively */
  private getItemSpan(): number {
    const n = RARITY_BINS.length;
    // visual window width of each reel card (card + internal gap)
    if (n <= 10)  return 124;  // luxe
    if (n <= 14)  return 112;  // standard
    if (n <= 18)  return 100;  // compact
    return 96;                 // carousel density
  }

  // --------- Data / Reel ---------

  /** EXCITING slot machine reel with guaranteed rare sightings */
  private buildInterleavedReel(): Prize[] {
      const all = this.getRawLineup();
    console.log(`🎰 Building EXCITING reel from ${all.length} prizes`);
      
      if (all.length === 0) {
      console.error('🚨 No prizes available!');
      return [];
    }

    // Separate by rarity for strategic placement
    const byRarity: Record<Rarity, Prize[]> = { 
      exotic: [], mythic: [], legendary: [], epic: [], rare: [], uncommon: [], common: [] 
    };
      for (const p of all) byRarity[p.rarity].push(p);

    // EXCITING PATTERN: Ensure players see rare+ prizes regularly (Fortnite-style)
    const pattern: Rarity[] = [
      'common', 'common', 'uncommon', 'common', 'rare',           // 5 cards
      'common', 'uncommon', 'epic', 'common', 'common',          // 5 cards  
      'uncommon', 'common', 'legendary', 'common', 'rare',       // 5 cards
      'common', 'common', 'mythic', 'uncommon', 'common',        // 5 cards
      'epic', 'common', 'uncommon', 'common', 'exotic',          // 5 cards = 25 total
    ];

      const out: Prize[] = [];
    
    // Build exciting reel - 8 cycles of the pattern = 200 cards
    for (let cycle = 0; cycle < 8; cycle++) {
      for (const rarity of pattern) {
        const pool = byRarity[rarity];
        if (pool.length > 0) {
          const prize = pool[Math.floor(Math.random() * pool.length)];
          out.push(prize);
        } else {
          // Fallback to common if rarity pool is empty
          const commonPool = byRarity.common;
          if (commonPool.length > 0) {
            out.push(commonPool[Math.floor(Math.random() * commonPool.length)]);
          }
        }
      }
    }

    console.log(`🎰 EXCITING reel built: ${out.length} cards with guaranteed rare sightings!`);
    return out;
  }

  /** Pull the same catalog the lineup uses so visuals and outcomes stay consistent */
  private getRawLineup(): Prize[] {
    const allPrizes = getAllPrizes();
    return allPrizes.map(p => ({
      name: p.name,
      value: p.value,
      rarity: p.rarity as Rarity,
      color: p.color,
      imageUrl: p.image || '/images/voucher.png',               // transparent PNG for the €1 voucher
      probability: p.probability,
    }));
  }
}
