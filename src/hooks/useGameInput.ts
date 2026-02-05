import { useState, useEffect, useCallback, RefObject } from 'react';
import { useGameStore } from '../stores/gameStore';
import type { GridPos } from '../types';

export function useGameInput(stageRef: RefObject<any>) {
  const [hoverPos, setHoverPos] = useState<GridPos | null>(null);

  const {
    selectedTool,
    setSelectedTool,
    pixelToGrid,
    getGridAt,
    canPlace,
    placeBuilding,
    removeBuilding,
    rotateBuilding,
    levelConfig,
  } = useGameStore();

  const handleMouseMove = useCallback(
    () => {
      const stage = stageRef.current;
      if (!stage) return;

      const pointerPos = stage.getPointerPosition();
      if (!pointerPos) return;

      const gridPos = pixelToGrid(pointerPos.x, pointerPos.y);
      setHoverPos(gridPos);
    },
    [pixelToGrid, stageRef]
  );

  const handleClick = useCallback(
    () => {
      const stage = stageRef.current;
      if (!stage) return;

      const pointerPos = stage.getPointerPosition();
      if (!pointerPos) return;

      const gridPos = pixelToGrid(pointerPos.x, pointerPos.y);
      if (!gridPos) return;

      if (selectedTool === 'delete') {
        removeBuilding(gridPos);
        return;
      }

      if (selectedTool) {
        // Check if there's already a building here
        const existing = getGridAt(gridPos);
        if (existing) {
          // If same building type and not preplaced, rotate it
          if (existing.type === selectedTool && !existing.isPreplaced) {
            rotateBuilding(gridPos);
          }
          // If it's a different type or preplaced, do nothing (can't place on top)
          return;
        }

        // Try to place new building
        if (canPlace(selectedTool, gridPos)) {
          placeBuilding(selectedTool, gridPos);
        }
      }
    },
    [pixelToGrid, selectedTool, getGridAt, canPlace, placeBuilding, removeBuilding, rotateBuilding, stageRef]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!levelConfig) return;

      const availableBuildings = levelConfig.availableBuildings;

      switch (e.key) {
        case 'Escape':
          setSelectedTool(null);
          break;
        case '1':
          if (availableBuildings[0]) setSelectedTool(availableBuildings[0]);
          break;
        case '2':
          if (availableBuildings[1]) setSelectedTool(availableBuildings[1]);
          break;
        case '3':
          if (availableBuildings[2]) setSelectedTool(availableBuildings[2]);
          break;
        case '4':
          if (availableBuildings[3]) setSelectedTool(availableBuildings[3]);
          break;
        case '5':
          if (availableBuildings[4]) {
            setSelectedTool(availableBuildings[4]);
          } else {
            setSelectedTool('delete');
          }
          break;
        case '6':
          setSelectedTool('delete');
          break;
        case 'd':
        case 'D':
          setSelectedTool('delete');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [levelConfig, setSelectedTool]);

  return { hoverPos, handleMouseMove, handleClick };
}
