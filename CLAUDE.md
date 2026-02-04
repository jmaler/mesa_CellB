# Cell Conveyor - React + Tailwind + react-konva

## Quick Start
```bash
npm install
npm run dev
```
Open http://localhost:5173

## Project Structure
```
src/
├── main.tsx                 # Entry point
├── App.tsx                  # Router setup
├── index.css                # Tailwind CSS entry
├── constants.ts             # Colors, tick rate, building definitions
├── types.ts                 # TypeScript interfaces
├── data/levels.ts           # World 1 level configurations
├── stores/
│   └── gameStore.ts         # ** Zustand store (all game state & logic) **
├── hooks/
│   ├── useSimulationLoop.ts # Game loop (2 Hz ticks + animations)
│   ├── useGameInput.ts      # Mouse/keyboard input handling
│   └── useStageSize.ts      # Responsive canvas sizing
├── components/
│   ├── canvas/              # react-konva components
│   │   ├── GridLayer.tsx    # Grid cells
│   │   ├── BuildingLayer.tsx # Buildings with rotation
│   │   ├── PortLayer.tsx    # Animated port glows
│   │   ├── ParticleLayer.tsx # Resource particles
│   │   └── HoverPreview.tsx # Placement preview
│   ├── ui/                  # Tailwind components
│   │   ├── InfoPanel.tsx    # Goal, resources, time, events
│   │   ├── BuildPalette.tsx # Tool selection
│   │   └── VictoryDialog.tsx # Victory modal
│   └── screens/
│       ├── MenuScreen.tsx
│       ├── LevelSelectScreen.tsx
│       └── GameScreen.tsx   # Main game container
└── services/
    └── StorageService.ts    # localStorage (legacy, now in Zustand)
```

## Architecture

React + react-konva layered architecture:

```
┌─────────────────────────────────────────────────────────┐
│  <GameScreen>                                           │
│  ┌─────────────────────────────────────────────────┐   │
│  │  <Stage> (react-konva canvas)                    │   │
│  │  - GridLayer (cells)                             │   │
│  │  - BuildingLayer (conveyors, mito, etc)          │   │
│  │  - PortLayer (animated glows)                    │   │
│  │  - ParticleLayer (resource dots)                 │   │
│  │  - HoverPreview (placement ghost)                │   │
│  └─────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────┐   │
│  │  <UILayer> (React/Tailwind, pointer-events-none) │   │
│  │  - BackButton                                    │   │
│  │  - InfoPanel                                     │   │
│  │  - BuildPalette                                  │   │
│  └─────────────────────────────────────────────────┘   │
│  <VictoryDialog /> (conditional modal)                  │
└─────────────────────────────────────────────────────────┘
```

## State Management (Zustand)

All game state is in `stores/gameStore.ts`:

```typescript
import { useGameStore } from './stores/gameStore';

// Read state
const resources = useGameStore((state) => state.resources);
const buildings = useGameStore((state) => state.buildings);
const selectedTool = useGameStore((state) => state.selectedTool);

// Actions
const { loadLevel, placeBuilding, removeBuilding, setSelectedTool } = useGameStore();
```

Key state:
- `grid` - Grid dimensions and cell occupancy
- `buildings` - Map of building states
- `ports` - Resource input ports
- `particles` - Visual particles for animation
- `resources` - ATP, proteins, waste
- `selectedTool` - Current building tool
- `levelStars` / `levelTimes` - Persisted progress

## Tailwind Design Tokens

Colors defined in `tailwind.config.js`:

```javascript
colors: {
  'bg-deep': '#0a1015',
  'bg-surface': '#1a2a35',
  'bg-elevated': '#253545',
  'primary': '#00ff88',
  'text-dim': '#88aacc',
  'grid-border': '#2a3a45',
  'error': '#ff4444',
  'warning': '#ffaa00',
  // Resource colors
  'atp': '#ffff00',
  'glucose': '#ffcc00',
  'oxygen': '#00ccff',
  // etc.
}
```

## Key Commands
- `npm run dev` - Start dev server
- `npm run build` - Production build
- `npx tsc --noEmit` - Type check

## Game Mechanics
- 2 ticks/second for business logic (TICK_RATE in constants.ts)
- Mitochondria requires BOTH glucose AND oxygen connected to produce ATP
- Waste cap at 100 stops all production (WASTE_CAP in constants.ts)
- Star rating: 3 stars ≤1.2x optimal, 2 stars ≤1.8x optimal

## Keyboard Shortcuts
- `1-4` - Select building tool
- `5` or `D` - Select delete tool
- `Escape` - Deselect tool

## Canvas Components (react-konva)

Buildings are rendered as Konva shapes:
- `ConveyorShape` - Rectangle with directional arrow
- `SplitterShape` - Rectangle with T-junction arrows
- `MergerShape` - Rectangle with single output arrow
- `MitochondriaShape` - Ellipse with cristae pattern

Ports use animated Konva circles with glow effect (via Konva.Animation).

## Dependencies
- **react** / **react-dom**: UI framework
- **react-router-dom**: Client-side routing
- **react-konva** / **konva**: 2D canvas rendering
- **zustand**: State management with persistence
- **tailwindcss**: Utility-first CSS
