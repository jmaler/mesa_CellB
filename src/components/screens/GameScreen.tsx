import { useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Stage, Layer } from 'react-konva';
import { useGameStore } from '../../stores/gameStore';
import { useStageSize } from '../../hooks/useStageSize';
import { useSimulationLoop } from '../../hooks/useSimulationLoop';
import { useGameInput } from '../../hooks/useGameInput';
import { LEVELS, WORLD_1_LEVELS } from '../../data/levels';
import { GridLayer } from '../canvas/GridLayer';
import { BuildingLayer } from '../canvas/BuildingLayer';
import { PortLayer } from '../canvas/PortLayer';
import { ParticleLayer } from '../canvas/ParticleLayer';
import { HoverPreview } from '../canvas/HoverPreview';
import { InfoPanel } from '../ui/InfoPanel';
import { BuildPalette } from '../ui/BuildPalette';
import { VictoryDialog } from '../ui/VictoryDialog';

export function GameScreen() {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<any>(null);

  const {
    loadLevel,
    goalMet,
    elapsedTime,
    calculateStars,
    saveLevelResult,
    reset,
  } = useGameStore();

  const { width, height } = useStageSize(containerRef);

  // Load level on mount
  useEffect(() => {
    if (levelId && LEVELS[levelId]) {
      loadLevel(levelId, width, height);
    }
  }, [levelId, loadLevel, width, height]);

  // Simulation loop
  useSimulationLoop();

  // Keyboard and mouse input
  const { hoverPos, handleMouseMove, handleClick } = useGameInput(stageRef);

  // Handle victory
  const handleVictoryLevels = useCallback(() => {
    if (levelId) {
      saveLevelResult(levelId, elapsedTime, calculateStars());
    }
    reset();
    navigate('/levels');
  }, [levelId, elapsedTime, calculateStars, saveLevelResult, reset, navigate]);

  const handleVictoryNext = useCallback(() => {
    if (levelId) {
      saveLevelResult(levelId, elapsedTime, calculateStars());
      const currentIndex = WORLD_1_LEVELS.indexOf(levelId);
      const nextLevelId = WORLD_1_LEVELS[currentIndex + 1];
      reset();
      if (nextLevelId) {
        navigate(`/game/${nextLevelId}`);
      } else {
        navigate('/levels');
      }
    }
  }, [levelId, elapsedTime, calculateStars, saveLevelResult, reset, navigate]);

  const hasNextLevel = levelId ? WORLD_1_LEVELS.indexOf(levelId) < WORLD_1_LEVELS.length - 1 : false;
  const level = levelId ? LEVELS[levelId] : null;

  if (!level) {
    return (
      <div className="w-full h-full flex items-center justify-center text-error">
        Level not found
      </div>
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center bg-bg-deep">
      <div
        ref={containerRef}
        className="relative w-full max-w-[900px]"
        style={{ aspectRatio: '4/3' }}
      >
        {/* Canvas Layer */}
        <Stage
          ref={stageRef}
          width={width}
          height={height}
          onMouseMove={handleMouseMove}
          onClick={handleClick}
          className="absolute inset-0"
        >
          <Layer>
            <GridLayer />
            <BuildingLayer />
            <PortLayer />
            <ParticleLayer />
            <HoverPreview hoverPos={hoverPos} />
          </Layer>
        </Stage>

        {/* UI Layer */}
        <div className="absolute inset-0 pointer-events-none">
          <button
            className="absolute top-5 left-5 btn btn-secondary text-sm px-4 py-2 pointer-events-auto"
            onClick={() => {
              reset();
              navigate('/levels');
            }}
          >
            &lt; BACK
          </button>

          <InfoPanel level={level} />
          <BuildPalette availableBuildings={level.availableBuildings} />
        </div>

        {/* Victory Modal */}
        {goalMet && (
          <VictoryDialog
            time={elapsedTime}
            optimalTime={level.optimalTime}
            stars={calculateStars()}
            hasNextLevel={hasNextLevel}
            onLevels={handleVictoryLevels}
            onNext={handleVictoryNext}
          />
        )}
      </div>
    </div>
  );
}
