import { Group, Rect, Arrow, Circle, Ellipse, Text } from 'react-konva';
import { useGameStore } from '../../stores/gameStore';
import type { Direction } from '../../types';

const COLORS = {
  conveyor: '#556677',
  splitter: '#00cccc',
  merger: '#cc00cc',
  mitochondria: '#ff8800',
  mitochondriaActive: '#ffaa44',
  ribosome: '#6699ff',
  ribosomeActive: '#88bbff',
};

function ConveyorShape({
  x,
  y,
  size,
  direction,
}: {
  x: number;
  y: number;
  size: number;
  direction: Direction;
}) {
  const padding = size * 0.15;
  const arrowSize = size * 0.3;

  // Calculate arrow points based on direction
  let points: number[];

  switch (direction) {
    case 'right':
      points = [x + padding, y + size / 2, x + size - padding, y + size / 2];
      break;
    case 'down':
      points = [x + size / 2, y + padding, x + size / 2, y + size - padding];
      break;
    case 'left':
      points = [x + size - padding, y + size / 2, x + padding, y + size / 2];
      break;
    case 'up':
      points = [x + size / 2, y + size - padding, x + size / 2, y + padding];
      break;
  }

  return (
    <Group>
      <Rect
        x={x + 2}
        y={y + 2}
        width={size - 4}
        height={size - 4}
        fill={COLORS.conveyor}
        cornerRadius={4}
      />
      <Arrow
        points={points}
        pointerLength={arrowSize * 0.6}
        pointerWidth={arrowSize * 0.6}
        fill="#aabbcc"
        stroke="#aabbcc"
        strokeWidth={3}
      />
    </Group>
  );
}

function SplitterShape({
  x,
  y,
  size,
  direction,
}: {
  x: number;
  y: number;
  size: number;
  direction: Direction;
}) {
  const padding = size * 0.2;
  const center = { x: x + size / 2, y: y + size / 2 };

  // Splitter has input from one direction and outputs perpendicular
  const isHorizontal = direction === 'right' || direction === 'left';

  return (
    <Group>
      <Rect
        x={x + 2}
        y={y + 2}
        width={size - 4}
        height={size - 4}
        fill={COLORS.splitter}
        cornerRadius={4}
      />
      {/* Center dot */}
      <Circle x={center.x} y={center.y} radius={4} fill="#66ffff" />
      {/* Output arrows */}
      {isHorizontal ? (
        <>
          <Arrow
            points={[center.x, center.y, center.x, y + padding]}
            pointerLength={8}
            pointerWidth={8}
            fill="#66ffff"
            stroke="#66ffff"
            strokeWidth={2}
          />
          <Arrow
            points={[center.x, center.y, center.x, y + size - padding]}
            pointerLength={8}
            pointerWidth={8}
            fill="#66ffff"
            stroke="#66ffff"
            strokeWidth={2}
          />
        </>
      ) : (
        <>
          <Arrow
            points={[center.x, center.y, x + padding, center.y]}
            pointerLength={8}
            pointerWidth={8}
            fill="#66ffff"
            stroke="#66ffff"
            strokeWidth={2}
          />
          <Arrow
            points={[center.x, center.y, x + size - padding, center.y]}
            pointerLength={8}
            pointerWidth={8}
            fill="#66ffff"
            stroke="#66ffff"
            strokeWidth={2}
          />
        </>
      )}
    </Group>
  );
}

function MergerShape({
  x,
  y,
  size,
  direction,
}: {
  x: number;
  y: number;
  size: number;
  direction: Direction;
}) {
  const padding = size * 0.2;
  const center = { x: x + size / 2, y: y + size / 2 };

  // Calculate output direction
  let outputPoint: { x: number; y: number };
  switch (direction) {
    case 'right':
      outputPoint = { x: x + size - padding, y: center.y };
      break;
    case 'left':
      outputPoint = { x: x + padding, y: center.y };
      break;
    case 'down':
      outputPoint = { x: center.x, y: y + size - padding };
      break;
    case 'up':
      outputPoint = { x: center.x, y: y + padding };
      break;
  }

  return (
    <Group>
      <Rect
        x={x + 2}
        y={y + 2}
        width={size - 4}
        height={size - 4}
        fill={COLORS.merger}
        cornerRadius={4}
      />
      {/* Center dot */}
      <Circle x={center.x} y={center.y} radius={4} fill="#ff66ff" />
      {/* Output arrow */}
      <Arrow
        points={[center.x, center.y, outputPoint.x, outputPoint.y]}
        pointerLength={10}
        pointerWidth={10}
        fill="#ff66ff"
        stroke="#ff66ff"
        strokeWidth={3}
      />
    </Group>
  );
}

function MitochondriaShape({
  x,
  y,
  size,
  isActive,
}: {
  x: number;
  y: number;
  size: number;
  isActive: boolean;
}) {
  const width = size * 2 - 8;
  const height = size * 2 - 8;
  const centerX = x + size;
  const centerY = y + size;

  return (
    <Group>
      {/* Outer membrane */}
      <Ellipse
        x={centerX}
        y={centerY}
        radiusX={width / 2}
        radiusY={height / 2}
        fill={isActive ? COLORS.mitochondriaActive : COLORS.mitochondria}
        stroke={isActive ? '#ffcc88' : '#cc6600'}
        strokeWidth={3}
      />
      {/* Inner membrane (cristae) */}
      <Ellipse
        x={centerX}
        y={centerY}
        radiusX={width / 2 - 8}
        radiusY={height / 2 - 8}
        stroke={isActive ? '#ffcc88' : '#cc6600'}
        strokeWidth={2}
      />
      {/* Cristae folds */}
      {[0.3, 0.5, 0.7].map((_, i) => (
        <Rect
          key={i}
          x={x + 4 + width * 0.1}
          y={centerY - height * 0.3 + i * height * 0.2}
          width={width * 0.8}
          height={4}
          fill={isActive ? '#ffcc88' : '#cc6600'}
          cornerRadius={2}
        />
      ))}
      {/* Label */}
      <Text
        x={x}
        y={centerY + height / 2 - 16}
        width={size * 2}
        text="Mitochondria"
        fontSize={11}
        fill="#ffffff"
        align="center"
        shadowColor="#0a1015"
        shadowBlur={2}
        shadowOffsetX={1}
        shadowOffsetY={1}
      />
    </Group>
  );
}

function RibosomeShape({
  x,
  y,
  size,
  isActive,
}: {
  x: number;
  y: number;
  size: number;
  isActive: boolean;
}) {
  const width = size - 8;
  const height = size * 2 - 8;
  const centerX = x + size / 2;
  const centerY = y + size;

  return (
    <Group>
      {/* Large subunit */}
      <Ellipse
        x={centerX}
        y={centerY + height * 0.12}
        radiusX={width / 2}
        radiusY={height * 0.3}
        fill={isActive ? COLORS.ribosomeActive : COLORS.ribosome}
        stroke={isActive ? '#aaddff' : '#4477cc'}
        strokeWidth={2}
      />
      {/* Small subunit */}
      <Ellipse
        x={centerX}
        y={centerY - height * 0.18}
        radiusX={width * 0.38}
        radiusY={height * 0.22}
        fill={isActive ? COLORS.ribosomeActive : COLORS.ribosome}
        stroke={isActive ? '#aaddff' : '#4477cc'}
        strokeWidth={2}
      />
      {/* Label */}
      <Text
        x={x}
        y={centerY + height / 2 - 14}
        width={size}
        text="Ribosome"
        fontSize={10}
        fill="#ffffff"
        align="center"
        shadowColor="#0a1015"
        shadowBlur={2}
        shadowOffsetX={1}
        shadowOffsetY={1}
      />
    </Group>
  );
}

export function BuildingLayer() {
  const grid = useGameStore((state) => state.grid);
  const buildings = useGameStore((state) => state.buildings);

  if (!grid) return null;

  const buildingElements: JSX.Element[] = [];

  buildings.forEach((building) => {
    const pixelX = grid.offsetX + building.pos.x * grid.cellSize;
    const pixelY = grid.offsetY + building.pos.y * grid.cellSize;

    switch (building.type) {
      case 'conveyor':
        buildingElements.push(
          <ConveyorShape
            key={building.id}
            x={pixelX}
            y={pixelY}
            size={grid.cellSize}
            direction={building.direction}
          />
        );
        break;
      case 'splitter':
        buildingElements.push(
          <SplitterShape
            key={building.id}
            x={pixelX}
            y={pixelY}
            size={grid.cellSize}
            direction={building.direction}
          />
        );
        break;
      case 'merger':
        buildingElements.push(
          <MergerShape
            key={building.id}
            x={pixelX}
            y={pixelY}
            size={grid.cellSize}
            direction={building.direction}
          />
        );
        break;
      case 'mitochondria':
        buildingElements.push(
          <MitochondriaShape
            key={building.id}
            x={pixelX}
            y={pixelY}
            size={grid.cellSize}
            isActive={building.isActive}
          />
        );
        break;
      case 'ribosome':
        buildingElements.push(
          <RibosomeShape
            key={building.id}
            x={pixelX}
            y={pixelY}
            size={grid.cellSize}
            isActive={building.isActive}
          />
        );
        break;
    }
  });

  return <>{buildingElements}</>;
}
