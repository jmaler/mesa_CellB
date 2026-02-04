# Cell Conveyor - Asset Specifications

## Overview

- **Format:** PNG-24 with alpha transparency (or SVG for scalability)
- **Base cell size:** 64×64 pixels
- **Theme:** Dark biotech / cellular biology
- **Style:** Clean, readable, with glow effects for active states

## Current Implementation

The game currently uses **procedural Konva shapes** for all graphics (see `src/components/canvas/BuildingLayer.tsx`). This document specifies image assets that can optionally replace the procedural graphics for a more polished look.

### To Switch to Image Assets

1. Place PNG/SVG files in `public/assets/`
2. Use Konva's `Image` component in react-konva:

```tsx
import { Image } from 'react-konva';
import useImage from 'use-image';

function ConveyorSprite({ x, y, direction }: Props) {
  const [image] = useImage(`/assets/conveyor-${direction}.png`);
  return <Image image={image} x={x} y={y} />;
}
```

3. Install the helper: `npm install use-image`

---

## Color Palette

| Name | Hex | Tailwind Class | Usage |
|------|-----|----------------|-------|
| Background Deep | `#0a1015` | `bg-bg-deep` | Canvas background |
| Background Surface | `#1a2a35` | `bg-bg-surface` | Grid cells |
| Grid Border | `#2a3a45` | `border-grid-border` | Cell borders |
| Glucose | `#ffcc00` | `text-glucose` | Yellow - glucose resources |
| Oxygen | `#00ccff` | `text-oxygen` | Cyan - oxygen resources |
| ATP | `#ffff00` | `text-atp` | Bright yellow - ATP output |
| Mitochondria | `#ff8800` | `text-mitochondria` | Orange - organelle |
| Conveyor | `#556677` | `text-conveyor` | Blue-gray - belt |
| Splitter | `#00cccc` | `text-splitter` | Teal - splits flow |
| Merger | `#cc00cc` | `text-merger` | Magenta - merges flow |
| Primary UI | `#00ff88` | `text-primary` | Green - highlights |

---

## Asset List

### Grid

| Filename | Size | Description |
|----------|------|-------------|
| `grid-cell.png` | 64×64 | Empty grid cell tile. Dark surface with subtle border. |

---

### Conveyors

Single-cell belt that moves resources in one direction. Arrow indicates output direction.

| Filename | Size | Description |
|----------|------|-------------|
| `conveyor-right.png` | 64×64 | Arrow pointing right → |
| `conveyor-down.png` | 64×64 | Arrow pointing down ↓ |
| `conveyor-left.png` | 64×64 | Arrow pointing left ← |
| `conveyor-up.png` | 64×64 | Arrow pointing up ↑ |

---

### Splitters

Single-cell junction that takes input from one side and splits output to two perpendicular sides.

| Filename | Size | Description |
|----------|------|-------------|
| `splitter-right.png` | 64×64 | Input from left, outputs to top and bottom |
| `splitter-down.png` | 64×64 | Input from top, outputs to left and right |
| `splitter-left.png` | 64×64 | Input from right, outputs to top and bottom |
| `splitter-up.png` | 64×64 | Input from bottom, outputs to left and right |

---

### Mergers

Single-cell junction that takes input from two perpendicular sides and outputs to one side.

| Filename | Size | Description |
|----------|------|-------------|
| `merger-right.png` | 64×64 | Inputs from top and bottom, output to right |
| `merger-down.png` | 64×64 | Inputs from left and right, output to bottom |
| `merger-left.png` | 64×64 | Inputs from top and bottom, output to left |
| `merger-up.png` | 64×64 | Inputs from left and right, output to top |

---

### Mitochondria

2×2 cell organelle. The "powerhouse" that converts glucose + oxygen into ATP.

| Filename | Size | Description |
|----------|------|-------------|
| `mitochondria.png` | 128×128 | Inactive state. Orange oval with inner membrane folds (cristae). |
| `mitochondria-active.png` | 128×128 | Active/producing state. Same as above with outer glow effect. |

---

### Ports

Input sources positioned on grid edges. Resources spawn from these.

| Filename | Size | Color | Description |
|----------|------|-------|-------------|
| `port-glucose.png` | 64×64 | Yellow `#ffcc00` | Glowing portal/circle for glucose input |
| `port-oxygen.png` | 64×64 | Cyan `#00ccff` | Glowing portal/circle for oxygen input |

---

### Particles

Small resource dots that travel along conveyor paths.

| Filename | Size | Color | Description |
|----------|------|-------|-------------|
| `particle-glucose.png` | 20×20 | Yellow `#ffcc00` | Small glowing dot |
| `particle-oxygen.png` | 20×20 | Cyan `#00ccff` | Small glowing dot |
| `particle-atp.png` | 20×20 | Bright yellow `#ffff00` | Small glowing dot |

---

## File Structure

```
public/
└── assets/
    ├── grid-cell.png
    │
    ├── conveyor-right.png
    ├── conveyor-down.png
    ├── conveyor-left.png
    ├── conveyor-up.png
    │
    ├── splitter-right.png
    ├── splitter-down.png
    ├── splitter-left.png
    ├── splitter-up.png
    │
    ├── merger-right.png
    ├── merger-down.png
    ├── merger-left.png
    ├── merger-up.png
    │
    ├── mitochondria.png
    ├── mitochondria-active.png
    │
    ├── port-glucose.png
    ├── port-oxygen.png
    │
    ├── particle-glucose.png
    ├── particle-oxygen.png
    └── particle-atp.png
```

---

## Summary

| Category | Count | Size |
|----------|-------|------|
| Grid | 1 | 64×64 |
| Conveyors | 4 | 64×64 |
| Splitters | 4 | 64×64 |
| Mergers | 4 | 64×64 |
| Mitochondria | 2 | 128×128 |
| Ports | 2 | 64×64 |
| Particles | 3 | 20×20 |
| **Total** | **20** | |

---

## Notes

- All assets should have **transparent backgrounds**
- Use **soft glow/bloom effects** for ports and active states
- Directional buildings should have **clear visual indicators** (arrows, flow lines)
- Particles should be **centered** in their canvas with glow extending to edges
- Mitochondria should show **biological detail** (oval shape, internal folds)

## Current Procedural Shapes (for reference)

The current Konva shapes in `BuildingLayer.tsx`:

| Building | Konva Shape | Key Visual |
|----------|-------------|------------|
| Conveyor | `Rect` + `Arrow` | Directional arrow on blue-gray background |
| Splitter | `Rect` + `Circle` + 2× `Arrow` | Center dot with perpendicular output arrows |
| Merger | `Rect` + `Circle` + `Arrow` | Center dot with single output arrow |
| Mitochondria | `Ellipse` + inner `Ellipse` + `Rect` folds | Orange oval with cristae pattern |

Ports use animated `Circle` components with `Konva.Animation` for the glow pulse effect.
