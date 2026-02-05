import { useRef, useEffect } from 'react';
import { Circle, Text, Group } from 'react-konva';
import Konva from 'konva';
import { useGameStore } from '../../stores/gameStore';

const PORT_COLORS: Record<string, string> = {
  glucose: '#ffcc00',
  oxygen: '#00ccff',
  aminoAcid: '#66cc66',
};

function AnimatedPort({
  x,
  y,
  type,
  size,
}: {
  x: number;
  y: number;
  type: string;
  size: number;
}) {
  const circleRef = useRef<Konva.Circle>(null);
  const glowRef = useRef<Konva.Circle>(null);

  useEffect(() => {
    const circle = circleRef.current;
    const glow = glowRef.current;
    if (!circle || !glow) return;

    // Pulse animation for the glow
    const anim = new Konva.Animation((frame) => {
      if (!frame) return;
      const scale = 0.9 + 0.2 * Math.sin(frame.time * 0.005);
      const opacity = 0.4 + 0.3 * Math.sin(frame.time * 0.005);
      glow.scale({ x: scale, y: scale });
      glow.opacity(opacity);
    }, circle.getLayer());

    anim.start();

    return () => {
      anim.stop();
    };
  }, []);

  const color = PORT_COLORS[type] || '#ffffff';
  const radius = size * 0.4;
  const PORT_LABELS: Record<string, string> = {
    glucose: 'Glucose',
    oxygen: 'Oxygen',
    aminoAcid: 'Amino Acid',
  };
  const label = PORT_LABELS[type] || type;

  return (
    <Group>
      {/* Glow effect */}
      <Circle
        ref={glowRef}
        x={x}
        y={y}
        radius={radius * 1.5}
        fill={color}
        opacity={0.4}
      />
      {/* Main circle */}
      <Circle
        ref={circleRef}
        x={x}
        y={y}
        radius={radius}
        fill={color}
        opacity={0.9}
      />
      {/* Label */}
      <Text
        x={x - 30}
        y={y - radius - 16}
        width={60}
        text={label}
        fontSize={10}
        fill="#88aacc"
        align="center"
        shadowColor="#0a1015"
        shadowBlur={2}
      />
    </Group>
  );
}

export function PortLayer() {
  const grid = useGameStore((state) => state.grid);
  const ports = useGameStore((state) => state.ports);

  if (!grid || ports.length === 0) return null;

  return (
    <>
      {ports.map((port, index) => (
        <AnimatedPort
          key={index}
          x={port.pixelX}
          y={port.pixelY}
          type={port.type}
          size={grid.cellSize}
        />
      ))}
    </>
  );
}
