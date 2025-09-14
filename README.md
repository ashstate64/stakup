# 🎯 StakUp Plinko - Win Amazing Prizes!

A modern, engaging Plinko game built with Next.js 15, PixiJS, and Matter.js where players can win amazing prizes like Jordan sneakers, Rolex watches, and more! Powered by StakUp.

## 🎮 Features

- **Realistic Physics**: Powered by Matter.js for authentic ball movement and collisions
- **Stunning Graphics**: PixiJS v8 for smooth, high-performance 2D rendering
- **Prize System**: Win real prizes including sneakers, electronics, and luxury items
- **Mobile-First Design**: Responsive design that works perfectly on all devices
- **Particle Effects**: Engaging visual effects when winning prizes
- **Real-time Animations**: Smooth animations using Framer Motion

## 🏆 Prize Bins

- **$10 Credit** - Game credit to keep playing
- **Nike Air Max** - Nike Air Max 270 sneakers
- **AirPods Pro** - Apple AirPods Pro (2nd Gen)
- **Jordan 1 Retro** - Air Jordan 1 Retro High OG
- **iPhone 15 Pro** - iPhone 15 Pro 256GB
- **MacBook Pro** - MacBook Pro 14" M3
- **Rolex Submariner** - Luxury timepiece worth $15,000

## 🛠 Tech Stack

### Frontend & Game Engine
- **Next.js 15** - React framework with App Router
- **PixiJS v8** - WebGL/WebGPU 2D rendering engine
- **Matter.js** - 2D physics engine for realistic ball physics
- **Framer Motion** - Animation library for smooth transitions
- **Tailwind CSS** - Utility-first CSS framework
- **TypeScript** - Type-safe JavaScript

### Future Integrations
- **Supabase** - Database and real-time features
- **Stripe** - Payment processing
- **Upstash Redis** - Caching and rate limiting
- **Vercel** - Deployment and hosting

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd stakup
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎯 How to Play

1. **Drop the Ball**: Click anywhere on the game board to drop a ball
2. **Watch Physics**: The ball bounces off pegs with realistic physics
3. **Win Prizes**: Land in prize bins to win amazing rewards
4. **Collect Rewards**: Celebrate your wins with particle effects and animations

## 🏗 Project Structure

```
src/
├── components/
│   ├── game/
│   │   ├── PlinkoGame.tsx      # Main game component
│   │   ├── GameStats.tsx       # Game statistics display
│   │   ├── PrizeDisplay.tsx    # Prize information panel
│   │   ├── ParticleEffect.tsx  # Particle effects system
│   │   └── WinnerAnnouncement.tsx # Winner modal
│   └── ui/
│       └── Button.tsx          # Reusable button component
├── hooks/
│   └── useGame.ts              # Game state management hook
├── lib/
│   ├── game/
│   │   ├── engine.ts           # PixiJS + Matter.js game engine
│   │   └── config.ts           # Game configuration and prizes
│   └── utils.ts                # Utility functions
└── types/
    └── game.ts                 # TypeScript type definitions
```

## 🎨 Game Features

### Physics Engine
- Realistic ball physics with proper collision detection
- Configurable gravity, restitution, and friction
- Deterministic physics for fair gameplay

### Visual Effects
- Particle explosions when winning prizes
- Smooth animations and transitions
- Responsive design for all screen sizes

### Prize System
- 8 different prize bins with varying values
- Probability-based prize distribution
- Visual feedback for wins and losses

## 🔧 Configuration

Game settings can be modified in `src/lib/game/config.ts`:

- Board dimensions and layout
- Physics parameters
- Prize bins and probabilities
- Game constants

## 🚀 Deployment

The project is configured for deployment on Vercel:

```bash
npm run build
```

## 📱 Mobile Optimization

The game is fully responsive and optimized for mobile devices:
- Touch-friendly controls
- Optimized canvas sizing
- Mobile-first design approach

## 🎯 Future Enhancements

- [ ] Supabase integration for user accounts
- [ ] Real-time leaderboards
- [ ] Stripe payment integration
- [ ] Provably fair randomness
- [ ] Prize fulfillment system
- [ ] Social sharing features

## 📄 License

This project is licensed under the MIT License.

---

Built with ❤️ using the latest web technologies for an amazing gaming experience!