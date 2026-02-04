# Cell Conveyor - Phaser 3 + CSS Overlay UI

## Quick Start
```bash
npm install
npm run dev
```
Open http://localhost:5173

## Project Structure
```
src/
├── main.ts              # Entry point, Phaser config
├── constants.ts         # Colors, tick rate, building definitions
├── types.ts             # TypeScript interfaces
├── data/levels.ts       # World 1 level configurations
├── scenes/              # Phaser scenes (Boot, Menu, LevelSelect, Game)
├── game/                # Core game classes (Grid, Building, Port, ConnectionGraph)
├── simulation/          # Game logic (SimulationManager)
├── ui/                  # CSS Overlay UI
│   ├── UIManager.ts     # ** MAIN UI CONTROLLER **
│   └── styles.css       # All CSS styling
└── services/            # Storage (localStorage)
```

## Architecture

The UI is a CSS overlay that sits on top of the Phaser canvas:

```
┌─────────────────────────────────────────────────────────┐
│  #game-container (position: relative)                   │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Phaser Canvas (game graphics only)             │   │
│  │  - Grid cells                                   │   │
│  │  - Buildings                                    │   │
│  │  - Particles                                    │   │
│  │  - Port glows                                   │   │
│  └─────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────┐   │
│  │  #ui-overlay (position: absolute, z-index: 10)  │   │
│  │  - Menu screen                                  │   │
│  │  - Level select screen                          │   │
│  │  - Game UI (info panel, build palette)          │   │
│  │  - Victory overlay                              │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

## UI Manager Usage

```typescript
import { getUIManager } from '../ui/UIManager';

// In scene.create():
const ui = getUIManager();

// Set callbacks for user actions
ui.setCallbacks({
  onPlayClick: () => { ... },
  onBackToMenu: () => { ... },
  onLevelSelect: (levelId) => { ... },
  onToolSelect: (tool) => { ... },
  onVictoryLevels: () => { ... },
  onVictoryNext: () => { ... }
});

// Show a screen
ui.showScreen('menu');        // Menu screen
ui.showScreen('levelSelect'); // Level select
ui.showScreen('game');        // Game UI
ui.showScreen('victory');     // Victory overlay

// Setup game UI for a level
ui.setupGameUI(levelConfig);

// Update game state display (call in update loop)
ui.updateGameState(simulationState);
ui.updateToolAffordability((tool) => canAfford(tool));

// Tool selection sync
ui.setSelectedTool(tool);

// Victory
ui.showVictory(time, stars, hasNextLevel);
```

## CSS Design Tokens

All CSS variables are defined in `src/ui/styles.css`:

```css
:root {
  /* Colors */
  --bg-deep: #0a1015;
  --bg-surface: #1a2a35;
  --bg-elevated: #253545;
  --primary: #00ff88;
  --text: #ffffff;
  --text-dim: #88aacc;
  --grid-border: #2a3a45;
  --error: #ff4444;
  --warning: #ffaa00;

  /* Spacing */
  --space-xs: 5px;
  --space-sm: 10px;
  --space-md: 15px;
  --space-lg: 20px;
  --space-xl: 30px;

  /* Radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;

  /* UI Scale (auto-updated on resize) */
  --ui-scale: 1;
}
```

## Responsive Scaling

The UI automatically scales with the Phaser canvas using `--ui-scale`:

```css
.title {
  font-size: calc(48px * var(--ui-scale));
}
```

The scale is synced in `UIManager.syncScale()` which runs on window resize.

## Key Commands
- `npm run dev` - Start dev server
- `npm run build` - Production build
- `npx tsc --noEmit` - Type check

## Game Mechanics
- 2 ticks/second for business logic
- Mitochondria requires BOTH glucose AND oxygen connected to produce ATP
- Waste cap at 100 stops all production
- Star rating based on completion time vs optimal time

## CSS Graphics Asset List (for future image replacement)

| Asset | Color | Notes |
|-------|-------|-------|
| conveyor | #556677 | 1x1, directional arrow |
| splitter | #00cccc | 1x1, T-junction |
| merger | #cc00cc | 1x1, inverse T |
| mitochondria | #ff8800 | 2x2, orange oval |
| port_glucose | #ffcc00 | Edge glow |
| port_oxygen | #00ccff | Edge glow |
| particle_* | varies | 8px dots |

To switch to images: Create sprites in `public/assets/`, load in BootScene, update rendering in `Building.ts`.

## Dependencies
- **phaser**: Game engine (canvas rendering)
- UI is pure CSS/HTML (no external UI libraries)
