import { PrizeBin } from '@/types/game';
import { RARITY_BINS, getPrizeFromRarity } from './prize-pools';

export class WorkingPhysicsEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private ball: { x: number; y: number; vx: number; vy: number; radius: number; trail: {x: number; y: number}[] } | null = null;
  private animationId: number | null = null;
  private onBallLand: ((prize: PrizeBin | null) => void) | null = null;
  private pegs: { x: number; y: number; radius: number }[] = [];
  private isInitialized = false;

  constructor(private config: { boardWidth: number; boardHeight: number }) {}

  async init(canvas: HTMLCanvasElement): Promise<void> {
    console.log('Starting physics engine init...');
    
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    
    if (!this.ctx) {
      throw new Error('Could not get canvas context');
    }

    console.log('Canvas context obtained');
    
    // Ensure canvas has proper dimensions
    canvas.width = this.config.boardWidth;
    canvas.height = this.config.boardHeight;
    
    console.log('Canvas dimensions set:', canvas.width, canvas.height);
    
    // Setup the game board
    this.setupBoard();
    
    // Start the animation loop
    this.startAnimation();
    
    this.isInitialized = true;
    console.log('✅ Working physics engine initialized successfully!');
  }

  private setupBoard(): void {
    if (!this.ctx) return;

    // Create proper Plinko board with correct proportions
    this.pegs = [];
    const rows = 14;
    const pegSpacing = 55; // Wider spacing for proper ball flow
    const startY = 100;
    const pegRadius = 4; // Smaller pegs
    
    for (let row = 0; row < rows; row++) {
      const pegsInRow = row + 3; // Triangular layout
      const rowWidth = (pegsInRow - 1) * pegSpacing;
      const startX = (this.config.boardWidth - rowWidth) / 2;
      const y = startY + row * 35; // Tighter vertical spacing
      
      for (let col = 0; col < pegsInRow; col++) {
        const x = startX + col * pegSpacing;
        this.pegs.push({ x, y, radius: pegRadius });
      }
    }
    
    console.log(`Created ${this.pegs.length} pegs`);
  }

  private startAnimation(): void {
    const animate = () => {
      if (!this.ctx || !this.canvas) return;
      
      // Clear canvas with darker background for better contrast
      this.ctx.fillStyle = '#0f172a';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      // Draw stable, clean pegs
      this.pegs.forEach((peg) => {
        // Subtle glow effect (stable)
        this.ctx!.shadowColor = '#22d3ee';
        this.ctx!.shadowBlur = 8;
        this.ctx!.fillStyle = '#0891b2';
        this.ctx!.beginPath();
        this.ctx!.arc(peg.x, peg.y, peg.radius, 0, Math.PI * 2);
        this.ctx!.fill();
        
        // Reset shadow
        this.ctx!.shadowBlur = 0;
        
        // 3D highlight
        this.ctx!.fillStyle = '#22d3ee';
        this.ctx!.beginPath();
        this.ctx!.arc(peg.x - 1, peg.y - 1, peg.radius - 2, 0, Math.PI * 2);
        this.ctx!.fill();
        
        // Bright center
        this.ctx!.fillStyle = '#ffffff';
        this.ctx!.beginPath();
        this.ctx!.arc(peg.x - 2, peg.y - 2, peg.radius - 4, 0, Math.PI * 2);
        this.ctx!.fill();
      });
      
      // Draw prize bins
      this.drawPrizeBins();
      
      // Update and draw ball
      this.updateBall();
      this.drawBall();
      
      this.animationId = requestAnimationFrame(animate);
    };
    
    animate();
    console.log('Animation loop started');
  }

  private drawPrizeBins(): void {
    if (!this.ctx) return;
    
    const binWidth = this.config.boardWidth / RARITY_BINS.length;
    const binHeight = 70;
    const binY = this.config.boardHeight - binHeight;
    const time = Date.now() * 0.001;
    
    RARITY_BINS.forEach((bin, index) => {
      const x = index * binWidth;
      const centerX = x + binWidth / 2;
      
      // Rarity-based visual design (NO TEXT!)
      if (bin.rarity === 'mythic') {
        // Cosmic gradient with orbiting embers
        const cosmicGradient = this.ctx!.createRadialGradient(centerX, binY + binHeight/2, 0, centerX, binY + binHeight/2, binWidth/2);
        cosmicGradient.addColorStop(0, '#1e1b4b');
        cosmicGradient.addColorStop(0.5, '#7c3aed');
        cosmicGradient.addColorStop(1, '#fb7185');
        this.ctx!.fillStyle = cosmicGradient;
        this.ctx!.fillRect(x + 2, binY, binWidth - 4, binHeight);
        
        // Orbiting embers
        for (let i = 0; i < 4; i++) {
          const angle = time * 2 + i * Math.PI / 2;
          const emberX = centerX + Math.cos(angle) * 25;
          const emberY = binY + binHeight/2 + Math.sin(angle) * 15;
          this.ctx!.fillStyle = '#fbbf24';
          this.ctx!.shadowColor = '#fbbf24';
          this.ctx!.shadowBlur = 8;
          this.ctx!.beginPath();
          this.ctx!.arc(emberX, emberY, 2, 0, Math.PI * 2);
          this.ctx!.fill();
          this.ctx!.shadowBlur = 0;
        }
        
      } else if (bin.rarity === 'legendary') {
        // Gold halo with particle sparks
        this.ctx!.fillStyle = '#fbbf24';
        this.ctx!.shadowColor = '#fbbf24';
        this.ctx!.shadowBlur = 20;
        this.ctx!.fillRect(x + 2, binY, binWidth - 4, binHeight);
        this.ctx!.shadowBlur = 0;
        
        // Particle sparks
        for (let i = 0; i < 3; i++) {
          const sparkX = centerX + Math.sin(time * 3 + i * 2) * 20;
          const sparkY = binY + 10 + Math.cos(time * 2 + i * 1.5) * 10;
          this.ctx!.fillStyle = '#ffffff';
          this.ctx!.fillRect(sparkX - 1, sparkY - 1, 2, 2);
        }
        
      } else if (bin.rarity === 'epic') {
        // Purple with subtle pulse
        const pulse = Math.sin(time * 2) * 0.2 + 0.8;
        this.ctx!.fillStyle = '#a855f7';
        this.ctx!.shadowColor = '#a855f7';
        this.ctx!.shadowBlur = 15 * pulse;
        this.ctx!.fillRect(x + 2, binY, binWidth - 4, binHeight);
        this.ctx!.shadowBlur = 0;
        
      } else if (bin.rarity === 'rare') {
        // Pulsing blue glow
        const pulse = Math.sin(time * 3) * 0.3 + 0.7;
        this.ctx!.fillStyle = '#3b82f6';
        this.ctx!.shadowColor = '#3b82f6';
        this.ctx!.shadowBlur = 12 * pulse;
        this.ctx!.fillRect(x + 2, binY, binWidth - 4, binHeight);
        this.ctx!.shadowBlur = 0;
        
      } else if (bin.rarity === 'uncommon') {
        // Green with subtle glow
        this.ctx!.fillStyle = '#10b981';
        this.ctx!.shadowColor = '#10b981';
        this.ctx!.shadowBlur = 8;
        this.ctx!.fillRect(x + 2, binY, binWidth - 4, binHeight);
        this.ctx!.shadowBlur = 0;
        
      } else {
        // Common - flat grey
        this.ctx!.fillStyle = '#6b7280';
        this.ctx!.fillRect(x + 2, binY, binWidth - 4, binHeight);
      }
      
      // Clean borders based on rarity
      if (bin.rarity === 'mythic') {
        this.ctx!.strokeStyle = '#fbbf24';
        this.ctx!.lineWidth = 4;
      } else if (bin.rarity === 'legendary') {
        this.ctx!.strokeStyle = '#fbbf24';
        this.ctx!.lineWidth = 3;
      } else if (bin.rarity === 'epic') {
        this.ctx!.strokeStyle = '#a855f7';
        this.ctx!.lineWidth = 3;
      } else if (bin.rarity === 'rare') {
        this.ctx!.strokeStyle = '#3b82f6';
        this.ctx!.lineWidth = 2;
      } else if (bin.rarity === 'uncommon') {
        this.ctx!.strokeStyle = '#10b981';
        this.ctx!.lineWidth = 2;
      } else {
        this.ctx!.strokeStyle = '#9ca3af';
        this.ctx!.lineWidth = 1;
      }
      
      this.ctx!.strokeRect(x + 2, binY, binWidth - 4, binHeight);
    });
  }

  private updateBall(): void {
    if (!this.ball) return;

    // Apply gravity (realistic)
    this.ball.vy += 0.4;

    // Update position
    this.ball.x += this.ball.vx;
    this.ball.y += this.ball.vy;

    // Advanced Plinko physics inspired by professional implementation
    this.pegs.forEach(peg => {
      const dx = this.ball!.x - peg.x;
      const dy = this.ball!.y - peg.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < this.ball!.radius + peg.radius) {
        // Calculate collision angle and overlap
        const angle = Math.atan2(dy, dx);
        const overlap = (this.ball!.radius + peg.radius) - distance + 0.5;
        
        // Move ball away from peg to prevent sticking
        this.ball!.x += Math.cos(angle) * overlap;
        this.ball!.y += Math.sin(angle) * overlap;
        
        // Add visual collision effect (white flash on peg)
        this.drawCollisionEffect(peg.x, peg.y, peg.radius);
        
        // Calculate reflection vector (professional physics)
        const normalX = Math.cos(angle);
        const normalY = Math.sin(angle);
        const dotProduct = this.ball!.vx * normalX + this.ball!.vy * normalY;
        
        // Reflect velocity with dampening
        this.ball!.vx = (this.ball!.vx - 2 * dotProduct * normalX) * 0.5;
        this.ball!.vy = (this.ball!.vy - 2 * dotProduct * normalY) * 0.5;
        
        // Add randomness for excitement
        this.ball!.vx += (Math.random() - 0.5) * 2;
        this.ball!.vy = Math.abs(this.ball!.vy) * 0.7; // Dampen vertical bounce
        
        // Center bias - push toward center when ball goes too far
        const centerX = this.config.boardWidth / 2;
        const bias = 0.3;
        if (this.ball!.x > centerX + 100) {
          this.ball!.vx -= bias; // Push left
        } else if (this.ball!.x < centerX - 100) {
          this.ball!.vx += bias; // Push right
        }
      }
    });

    // Wall collision with bounce
    if (this.ball.x <= this.ball.radius) {
      this.ball.x = this.ball.radius;
      this.ball.vx = Math.abs(this.ball.vx) * 0.8;
    }
    if (this.ball.x >= this.config.boardWidth - this.ball.radius) {
      this.ball.x = this.config.boardWidth - this.ball.radius;
      this.ball.vx = -Math.abs(this.ball.vx) * 0.8;
    }

    // Check if ball reached bottom (adjusted for new bin height)
    if (this.ball.y >= this.config.boardHeight - 80) {
      const binIndex = Math.floor(this.ball.x / (this.config.boardWidth / RARITY_BINS.length));
      const rarityBin = RARITY_BINS[binIndex];
      
      if (rarityBin) {
        // Get random prize from this rarity tier
        const prize = getPrizeFromRarity(rarityBin.rarity);
        
        // Add explosion effect at landing point
        this.drawExplosion(this.ball.x, this.ball.y, rarityBin.color);
        
        this.ball = null;
        
        if (this.onBallLand) {
          setTimeout(() => this.onBallLand!(prize), 200);
        }
      }
    }
  }

  private drawBall(): void {
    if (!this.ctx || !this.ball) return;

    // Update trail
    this.ball.trail.push({ x: this.ball.x, y: this.ball.y });
    if (this.ball.trail.length > 8) {
      this.ball.trail.shift();
    }

    // Draw trail
    this.ball.trail.forEach((point, index) => {
      const alpha = (index + 1) / this.ball!.trail.length;
      const radius = this.ball!.radius * alpha * 0.6;
      
      this.ctx!.globalAlpha = alpha * 0.3;
      this.ctx!.fillStyle = '#ff6b35';
      this.ctx!.beginPath();
      this.ctx!.arc(point.x, point.y, radius, 0, Math.PI * 2);
      this.ctx!.fill();
    });

    // Reset alpha and draw main ball
    this.ctx.globalAlpha = 1;
    
    // Draw ball with glow effect
    this.ctx.shadowColor = '#ff6b35';
    this.ctx.shadowBlur = 15;
    this.ctx.fillStyle = '#ff6b35';
    this.ctx.beginPath();
    this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.shadowBlur = 0;
    this.ctx.strokeStyle = '#ff8c42';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
  }

  dropBall(startX?: number, seed?: string): void {
    if (this.ball) return;

    // Always drop from center with random variation - no user control over exact position
    const centerX = this.config.boardWidth / 2;
    
    // Use seed for deterministic randomness if provided
    let randomFactor = Math.random();
    if (seed) {
      const seedNum = parseInt(seed.slice(-6), 16) || 0;
      randomFactor = (seedNum % 1000) / 1000;
    }

    // Add exciting random variance to drop position
    const variance = (randomFactor - 0.5) * 80; // Wider variance for excitement
    const velocityX = (Math.random() - 0.5) * 2; // Random initial horizontal velocity

    console.log('Dropping ball from center with variance:', variance);

    this.ball = {
      x: centerX + variance,
      y: 60,
      vx: velocityX,
      vy: 1, // Initial drop velocity
      radius: 8, // Much smaller ball to fit through pegs properly
      trail: []
    };
  }

  private drawExplosion(x: number, y: number, color: string): void {
    if (!this.ctx) return;
    
    // Draw particle explosion effect
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12;
      const distance = 20 + Math.random() * 15;
      const particleX = x + Math.cos(angle) * distance;
      const particleY = y + Math.sin(angle) * distance;
      
      this.ctx.fillStyle = color;
      this.ctx.globalAlpha = 0.8;
      this.ctx.beginPath();
      this.ctx.arc(particleX, particleY, 3, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.globalAlpha = 1;
  }

  private drawCollisionEffect(x: number, y: number, radius: number): void {
    if (!this.ctx) return;
    
    // Draw white flash effect on peg collision (like professional implementation)
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius * 1.5, 0, Math.PI * 2);
    this.ctx.fill();
  }

  setOnBallLand(callback: (prize: PrizeBin | null) => void): void {
    this.onBallLand = callback;
  }

  destroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    console.log('Physics engine destroyed');
  }
}
