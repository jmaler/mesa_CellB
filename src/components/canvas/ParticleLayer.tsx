import { Circle } from 'react-konva';
import { useGameStore } from '../../stores/gameStore';

const PARTICLE_COLORS: Record<string, string> = {
  glucose: '#ffcc00',
  oxygen: '#00ccff',
  atp: '#ffff00',
  waste: '#666655',
  aminoAcid: '#66cc66',
  rawProtein: '#9966ff',
};

export function ParticleLayer() {
  const particles = useGameStore((state) => state.particles);

  return (
    <>
      {particles.map((particle) => (
        <Circle
          key={particle.id}
          x={particle.x}
          y={particle.y}
          radius={6}
          fill={PARTICLE_COLORS[particle.type] || '#ffffff'}
          shadowColor={PARTICLE_COLORS[particle.type] || '#ffffff'}
          shadowBlur={8}
          shadowOpacity={0.6}
          listening={false}
        />
      ))}
    </>
  );
}
