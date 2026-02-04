import { Rect, Line } from 'react-konva';
import { useGameStore } from '../../stores/gameStore';

const GRID_CELL_COLOR = '#1a2a35';
const GRID_BORDER_COLOR = '#2a3a45';

export function GridLayer() {
  const grid = useGameStore((state) => state.grid);

  if (!grid) return null;

  const cells = [];
  const lines = [];

  // Draw cells
  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) {
      cells.push(
        <Rect
          key={`cell-${x}-${y}`}
          x={grid.offsetX + x * grid.cellSize}
          y={grid.offsetY + y * grid.cellSize}
          width={grid.cellSize}
          height={grid.cellSize}
          fill={GRID_CELL_COLOR}
          stroke={GRID_BORDER_COLOR}
          strokeWidth={1}
        />
      );
    }
  }

  // Draw grid lines
  for (let x = 0; x <= grid.width; x++) {
    lines.push(
      <Line
        key={`vline-${x}`}
        points={[
          grid.offsetX + x * grid.cellSize,
          grid.offsetY,
          grid.offsetX + x * grid.cellSize,
          grid.offsetY + grid.height * grid.cellSize,
        ]}
        stroke={GRID_BORDER_COLOR}
        strokeWidth={1}
      />
    );
  }

  for (let y = 0; y <= grid.height; y++) {
    lines.push(
      <Line
        key={`hline-${y}`}
        points={[
          grid.offsetX,
          grid.offsetY + y * grid.cellSize,
          grid.offsetX + grid.width * grid.cellSize,
          grid.offsetY + y * grid.cellSize,
        ]}
        stroke={GRID_BORDER_COLOR}
        strokeWidth={1}
      />
    );
  }

  return (
    <>
      {cells}
      {lines}
    </>
  );
}
