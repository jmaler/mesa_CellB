import { useEffect, useRef, useCallback, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Stage, Layer } from 'react-konva';
import { useGameStore } from '../../stores/gameStore';
import { useStageSize } from '../../hooks/useStageSize';
import { useSimulationLoop } from '../../hooks/useSimulationLoop';
import { useGameInput } from '../../hooks/useGameInput';
import { LEVELS, ALL_LEVELS } from '../../data/levels';
import { GridLayer } from '../canvas/GridLayer';
import { BuildingLayer } from '../canvas/BuildingLayer';
import { PortLayer } from '../canvas/PortLayer';
import { ParticleLayer } from '../canvas/ParticleLayer';
import { HoverPreview } from '../canvas/HoverPreview';
import { InfoPanel } from '../ui/InfoPanel';
import { BuildPalette } from '../ui/BuildPalette';
import { VictoryDialog } from '../ui/VictoryDialog';
import { LevelInfoModal } from '../ui/LevelInfoModal';

// Track which levels have shown the intro modal this session (not persisted)
const seenLevels = new Set<string>();

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function GameScreen() {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<any>(null);
  const isFirstVisit = levelId ? !seenLevels.has(levelId) : false;
  const [showInfo, setShowInfo] = useState(isFirstVisit);

  // Mark level as seen when modal is dismissed
  const handleCloseInfo = useCallback(() => {
    if (levelId) seenLevels.add(levelId);
    setShowInfo(false);
  }, [levelId]);

  const {
    loadLevel,
    goalMet,
    elapsedTime,
    goalProgress,
    calculateStars,
    saveLevelResult,
    reset,
    grid,
  } = useGameStore();

  // Container measures full available space; subtract sidebar + palette on desktop
  const { width, height } = useStageSize(containerRef);
  const SIDEBAR_WIDTH = 192; // w-48 = 12rem
  const SIDEBAR_GAP = 8; // gap-2
  const PALETTE_HEIGHT = 100;
  const isDesktop = width >= 768;
  const canvasAvailWidth = isDesktop ? width - SIDEBAR_WIDTH - SIDEBAR_GAP : width;
  const canvasAvailHeight = height - PALETTE_HEIGHT;
  const stageWidth = grid?.stageWidth || canvasAvailWidth;
  const stageHeight = grid?.stageHeight || canvasAvailHeight;

  // Load level on mount - pass canvas-only dimensions
  useEffect(() => {
    if (levelId && LEVELS[levelId]) {
      loadLevel(levelId, canvasAvailWidth, canvasAvailHeight);
    }
  }, [levelId, loadLevel, canvasAvailWidth, canvasAvailHeight]);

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
      const currentIndex = ALL_LEVELS.indexOf(levelId);
      const nextLevelId = ALL_LEVELS[currentIndex + 1];
      reset();
      if (nextLevelId) {
        navigate(`/game/${nextLevelId}`);
      } else {
        navigate('/levels');
      }
    }
  }, [levelId, elapsedTime, calculateStars, saveLevelResult, reset, navigate]);

  const hasNextLevel = levelId ? ALL_LEVELS.indexOf(levelId) < ALL_LEVELS.length - 1 : false;
  const level = levelId ? LEVELS[levelId] : null;

  if (!level) {
    return (
      <div className="w-full h-full flex items-center justify-center text-error">
        Level not found
      </div>
    );
  }

  const goalLabel = level.goal.resource === 'rawProtein' ? 'Prot' : 'ATP';

  // Offset palette so it centers over the grid (not the stage which includes port margins)
  const paletteOffsetX = grid
    ? (grid.offsetX - (grid.stageWidth - grid.offsetX - grid.width * grid.cellSize)) / 2
    : 0;

  return (
    <div className="w-full h-full flex flex-col bg-bg-deep overflow-hidden">
      {/* Mobile-only: compact header bar */}
      <div className="flex items-center gap-2 px-3 py-1.5 flex-shrink-0 md:hidden">
        <button
          className="btn btn-secondary text-sm px-3 py-1"
          onClick={() => {
            reset();
            navigate('/levels');
          }}
        >
          &lt; BACK
        </button>
        <div className="flex-1 flex items-center justify-end gap-3">
          <span className="text-xs text-white font-mono">{formatTime(elapsedTime)}</span>
          <span className="text-xs text-primary">
            {Math.floor(goalProgress)}/{level.goal.amount} {goalLabel}
          </span>
          <button
            className="w-6 h-6 rounded-full border border-primary text-primary text-[10px] flex items-center justify-center flex-shrink-0"
            onClick={() => setShowInfo(true)}
          >
            i
          </button>
        </div>
      </div>

      {/* Main area - measures available space, centers everything as one unit */}
      <div ref={containerRef} className="flex-1 min-h-0 flex items-center justify-center">
        <div className="flex gap-2">
          {/* Canvas column: stage + palette stacked */}
          <div className="flex flex-col items-center">
            <Stage
              ref={stageRef}
              width={stageWidth}
              height={stageHeight}
              onMouseMove={handleMouseMove}
              onClick={handleClick}
            >
              <Layer>
                <GridLayer />
                <BuildingLayer />
                <PortLayer />
                <ParticleLayer />
                <HoverPreview hoverPos={hoverPos} />
              </Layer>
            </Stage>
            <div style={{ transform: `translateX(${paletteOffsetX}px)` }}>
              <BuildPalette availableBuildings={level.availableBuildings} />
            </div>
          </div>

          {/* Desktop sidebar - spans full height of the group */}
          <div className="hidden md:flex flex-shrink-0">
            <InfoPanel level={level} onInfoClick={() => setShowInfo(true)} onBack={() => { reset(); navigate('/levels'); }} />
          </div>
        </div>
      </div>

      {/* Level Info Modal */}
      {showInfo && (
        <LevelInfoModal level={level} onClose={handleCloseInfo} />
      )}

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
  );
}
