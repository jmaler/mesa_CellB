import { Rect } from 'react-konva';
import { useGameStore } from '../../stores/gameStore';
import { BUILDING_DEFS } from '../../constants';
import type { GridPos } from '../../types';

interface HoverPreviewProps {
  hoverPos: GridPos | null;
}

export function HoverPreview({ hoverPos }: HoverPreviewProps) {
  const grid = useGameStore((state) => state.grid);
  const selectedTool = useGameStore((state) => state.selectedTool);
  const canPlace = useGameStore((state) => state.canPlace);
  const getGridAt = useGameStore((state) => state.getGridAt);

  if (!grid || !hoverPos || !selectedTool) return null;

  // Delete tool shows red highlight on occupied cells
  if (selectedTool === 'delete') {
    const building = getGridAt(hoverPos);
    if (building && !building.isPreplaced) {
      const [w, h] = BUILDING_DEFS[building.type].size;
      return (
        <Rect
          x={grid.offsetX + building.pos.x * grid.cellSize}
          y={grid.offsetY + building.pos.y * grid.cellSize}
          width={grid.cellSize * w}
          height={grid.cellSize * h}
          fill="rgba(255, 68, 68, 0.3)"
          stroke="#ff4444"
          strokeWidth={2}
        />
      );
    }
    return null;
  }

  // Building placement preview
  const def = BUILDING_DEFS[selectedTool];
  if (!def) return null;

  const [w, h] = def.size;
  const canPlaceHere = canPlace(selectedTool, hoverPos);

  return (
    <Rect
      x={grid.offsetX + hoverPos.x * grid.cellSize}
      y={grid.offsetY + hoverPos.y * grid.cellSize}
      width={grid.cellSize * w}
      height={grid.cellSize * h}
      fill={canPlaceHere ? 'rgba(0, 255, 136, 0.2)' : 'rgba(255, 68, 68, 0.2)'}
      stroke={canPlaceHere ? '#00ff88' : '#ff4444'}
      strokeWidth={2}
    />
  );
}
