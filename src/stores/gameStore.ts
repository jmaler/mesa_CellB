import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  LevelConfig,
  ResourceState,
  GridPos,
  BuildingType,
  Direction,
  Particle,
  ResourceType,
  PortConfig,
} from '../types';
import { LEVELS } from '../data/levels';
import { BUILDING_DEFS, TICK_RATE, WASTE_CAP } from '../constants';

// Grid data structure (pure logic, no rendering)
interface GridData {
  width: number;
  height: number;
  cellSize: number;
  offsetX: number;
  offsetY: number;
  stageWidth: number;
  stageHeight: number;
  cells: (string | null)[][]; // Building ID or null
}

// Building data structure
interface BuildingState {
  id: string;
  type: BuildingType;
  pos: GridPos;
  direction: Direction;
  isPreplaced: boolean;
  isActive: boolean;
}

// Port data structure
interface PortState {
  type: ResourceType;
  edge: 'left' | 'right' | 'top' | 'bottom';
  gridPos: GridPos;
  position: number;
  rate: number;
  accumulated: number;
  pixelX: number;
  pixelY: number;
}

// Path cache for particles
interface PathInfo {
  path: GridPos[];
  targetId: string | null;
}

interface GameState {
  // Level
  levelConfig: LevelConfig | null;
  levelId: string | null;

  // Grid
  grid: GridData | null;

  // Buildings
  buildings: Map<string, BuildingState>;
  nextBuildingId: number;

  // Ports
  ports: PortState[];

  // Connections
  connections: Map<string, Set<ResourceType>>;
  portPaths: Map<number, PathInfo[]>; // port index -> paths
  connectionsDirty: boolean;
  pathsDirty: boolean;

  // Resources
  resources: ResourceState;

  // Timing
  isRunning: boolean;
  isPaused: boolean;
  elapsedTime: number;
  lastTickTime: number;

  // Events
  activeEvents: Set<string>;

  // Particles
  particles: Particle[];
  nextParticleId: number;

  // Goal
  goalProgress: number;
  goalMet: boolean;

  // UI state
  selectedTool: BuildingType | 'delete' | null;
  hoverCell: GridPos | null;

  // Persistence
  levelStars: Record<string, number>;
  levelTimes: Record<string, number>;

  // Actions
  loadLevel: (levelId: string, canvasWidth: number, canvasHeight: number) => void;
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  tick: () => void;
  updateParticles: (deltaSeconds: number) => void;

  // Building actions
  canPlace: (type: BuildingType, pos: GridPos) => boolean;
  placeBuilding: (type: BuildingType, pos: GridPos, direction?: Direction) => boolean;
  removeBuilding: (pos: GridPos) => boolean;
  rotateBuilding: (pos: GridPos) => boolean;
  canAfford: (type: BuildingType) => boolean;

  // UI actions
  setSelectedTool: (tool: BuildingType | 'delete' | null) => void;
  setHoverCell: (pos: GridPos | null) => void;

  // Storage actions
  saveLevelResult: (levelId: string, time: number, stars: number) => void;
  isLevelUnlocked: (levelId: string) => boolean;
  calculateStars: () => number;

  // Getters
  getGridAt: (pos: GridPos) => BuildingState | null;
  gridToPixel: (pos: GridPos) => { x: number; y: number };
  pixelToGrid: (pixelX: number, pixelY: number) => GridPos | null;
}

// Helper to create grid
function createGrid(
  width: number,
  height: number,
  canvasWidth: number,
  canvasHeight: number,
  portConfigs: PortConfig[]
): GridData {
  // Determine which edges have ports (need 1 cell of margin)
  const hasLeft = portConfigs.some(p => p.edge === 'left');
  const hasRight = portConfigs.some(p => p.edge === 'right');
  const hasTop = portConfigs.some(p => p.edge === 'top');
  const hasBottom = portConfigs.some(p => p.edge === 'bottom');

  const totalCols = width + (hasLeft ? 1 : 0) + (hasRight ? 1 : 0);
  const totalRows = height + (hasTop ? 1 : 0) + (hasBottom ? 1 : 0);

  const cellSize = Math.floor(Math.min(canvasWidth / totalCols, canvasHeight / totalRows));

  // Stage sized to exactly fit grid + port margins
  const stageWidth = totalCols * cellSize;
  const stageHeight = totalRows * cellSize;

  // Grid offset within the stage (port margin on left/top edges)
  const offsetX = (hasLeft ? 1 : 0) * cellSize;
  const offsetY = (hasTop ? 1 : 0) * cellSize;

  const cells: (string | null)[][] = Array(height)
    .fill(null)
    .map(() => Array(width).fill(null));

  return { width, height, cellSize, offsetX, offsetY, stageWidth, stageHeight, cells };
}

// Helper to create port state
function createPort(config: PortConfig, grid: GridData): PortState {
  const { type, edge, position, rate } = config;

  // Calculate grid position
  let gridPos: GridPos;
  switch (edge) {
    case 'left':
      gridPos = { x: 0, y: position };
      break;
    case 'right':
      gridPos = { x: grid.width - 1, y: position };
      break;
    case 'top':
      gridPos = { x: position, y: 0 };
      break;
    case 'bottom':
      gridPos = { x: position, y: grid.height - 1 };
      break;
  }

  // Calculate pixel position
  const halfCell = grid.cellSize / 2;
  let pixelX: number, pixelY: number;
  switch (edge) {
    case 'left':
      pixelX = grid.offsetX - halfCell / 2;
      pixelY = grid.offsetY + position * grid.cellSize + halfCell;
      break;
    case 'right':
      pixelX = grid.offsetX + grid.width * grid.cellSize + halfCell / 2;
      pixelY = grid.offsetY + position * grid.cellSize + halfCell;
      break;
    case 'top':
      pixelX = grid.offsetX + position * grid.cellSize + halfCell;
      pixelY = grid.offsetY - halfCell / 2;
      break;
    case 'bottom':
      pixelX = grid.offsetX + position * grid.cellSize + halfCell;
      pixelY = grid.offsetY + grid.height * grid.cellSize + halfCell / 2;
      break;
  }

  return {
    type,
    edge,
    gridPos,
    position,
    rate,
    accumulated: 0,
    pixelX,
    pixelY,
  };
}

// Building output calculation helpers
function getAdjacentPos(pos: GridPos, dir: Direction): GridPos {
  switch (dir) {
    case 'up':
      return { x: pos.x, y: pos.y - 1 };
    case 'down':
      return { x: pos.x, y: pos.y + 1 };
    case 'left':
      return { x: pos.x - 1, y: pos.y };
    case 'right':
      return { x: pos.x + 1, y: pos.y };
  }
}

function oppositeDir(dir: Direction): Direction {
  switch (dir) {
    case 'up':
      return 'down';
    case 'down':
      return 'up';
    case 'left':
      return 'right';
    case 'right':
      return 'left';
  }
}

function getSplitterOutputDirs(dir: Direction): Direction[] {
  switch (dir) {
    case 'right':
    case 'left':
      return ['up', 'down'];
    case 'up':
    case 'down':
      return ['left', 'right'];
  }
}

function getOutputCells(building: BuildingState): GridPos[] {
  const outputs: GridPos[] = [];
  switch (building.type) {
    case 'conveyor':
      outputs.push(getAdjacentPos(building.pos, building.direction));
      break;
    case 'splitter':
      for (const dir of getSplitterOutputDirs(building.direction)) {
        outputs.push(getAdjacentPos(building.pos, dir));
      }
      break;
    case 'merger':
      outputs.push(getAdjacentPos(building.pos, building.direction));
      break;
  }
  return outputs;
}

function getInputCells(building: BuildingState): GridPos[] {
  const inputs: GridPos[] = [];
  switch (building.type) {
    case 'conveyor': {
      const allDirs: Direction[] = ['up', 'down', 'left', 'right'];
      for (const dir of allDirs) {
        if (dir !== building.direction) {
          inputs.push(getAdjacentPos(building.pos, dir));
        }
      }
      break;
    }
    case 'splitter':
      inputs.push(getAdjacentPos(building.pos, oppositeDir(building.direction)));
      break;
    case 'merger':
      for (const dir of getSplitterOutputDirs(building.direction)) {
        inputs.push(getAdjacentPos(building.pos, dir));
      }
      break;
    case 'mitochondria':
    case 'ribosome': {
      const [w, h] = BUILDING_DEFS[building.type].size;
      for (let dx = 0; dx < w; dx++) {
        inputs.push({ x: building.pos.x + dx, y: building.pos.y - 1 });
        inputs.push({ x: building.pos.x + dx, y: building.pos.y + h });
      }
      for (let dy = 0; dy < h; dy++) {
        inputs.push({ x: building.pos.x - 1, y: building.pos.y + dy });
        inputs.push({ x: building.pos.x + w, y: building.pos.y + dy });
      }
      break;
    }
  }
  return inputs;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      // Initial state
      levelConfig: null,
      levelId: null,
      grid: null,
      buildings: new Map(),
      nextBuildingId: 1,
      ports: [],
      connections: new Map(),
      portPaths: new Map(),
      connectionsDirty: true,
      pathsDirty: true,
      resources: { atp: 0, proteins: 0, waste: 0, rawProtein: 0 },
      isRunning: false,
      isPaused: false,
      elapsedTime: 0,
      lastTickTime: 0,
      activeEvents: new Set(),
      particles: [],
      nextParticleId: 1,
      goalProgress: 0,
      goalMet: false,
      selectedTool: null,
      hoverCell: null,
      levelStars: {},
      levelTimes: {},

      loadLevel: (levelId, canvasWidth, canvasHeight) => {
        const config = LEVELS[levelId];
        if (!config) return;

        const grid = createGrid(config.gridWidth, config.gridHeight, canvasWidth, canvasHeight, config.ports);
        const ports = config.ports.map((p) => createPort(p, grid));
        const buildings = new Map<string, BuildingState>();

        let nextId = 1;

        // Create preplaced buildings
        for (const data of config.preplacedBuildings) {
          const building: BuildingState = {
            id: data.id || `building_${nextId++}`,
            type: data.type,
            pos: { x: data.x, y: data.y },
            direction: data.direction || 'right',
            isPreplaced: true,
            isActive: false,
          };
          buildings.set(building.id, building);

          // Mark grid cells
          const [w, h] = BUILDING_DEFS[data.type].size;
          for (let dy = 0; dy < h; dy++) {
            for (let dx = 0; dx < w; dx++) {
              grid.cells[data.y + dy][data.x + dx] = building.id;
            }
          }
        }

        set({
          levelConfig: config,
          levelId,
          grid,
          buildings,
          nextBuildingId: nextId,
          ports,
          connections: new Map(),
          portPaths: new Map(),
          connectionsDirty: true,
          pathsDirty: true,
          resources: { ...config.startingResources },
          isRunning: false,
          isPaused: false,
          elapsedTime: 0,
          lastTickTime: 0,
          activeEvents: new Set(),
          particles: [],
          nextParticleId: 1,
          goalProgress: 0,
          goalMet: false,
          selectedTool: config.availableBuildings[0] || null,
          hoverCell: null,
        });
      },

      start: () => {
        set({ isRunning: true, isPaused: false, lastTickTime: Date.now() });
      },

      pause: () => {
        set({ isPaused: true });
      },

      resume: () => {
        set({ isPaused: false, lastTickTime: Date.now() });
      },

      reset: () => {
        set({
          levelConfig: null,
          levelId: null,
          grid: null,
          buildings: new Map(),
          ports: [],
          connections: new Map(),
          portPaths: new Map(),
          particles: [],
          isRunning: false,
          isPaused: false,
          elapsedTime: 0,
          goalProgress: 0,
          goalMet: false,
          selectedTool: null,
          hoverCell: null,
        });
      },

      tick: () => {
        const state = get();
        if (!state.isRunning || state.isPaused || !state.grid || !state.levelConfig) return;

        const { grid, buildings, ports, levelConfig, resources } = state;

        // Rebuild connections if dirty
        let connections = state.connections;
        let portPaths = state.portPaths;

        if (state.connectionsDirty) {
          connections = new Map();
          for (const [id, building] of buildings) {
            if (building.type === 'mitochondria' || building.type === 'ribosome') {
              connections.set(id, new Set());
            }
          }

          // BFS from each port
          for (const port of ports) {
            const reachable = traceFromPort(port, grid, buildings);
            for (const buildingId of reachable) {
              connections.get(buildingId)?.add(port.type);
            }
          }
        }

        // Rebuild paths if dirty
        if (state.pathsDirty) {
          portPaths = new Map();
          ports.forEach((port, index) => {
            const paths = tracePathsFromPort(port, grid, buildings);
            portPaths.set(index, paths);
          });
        }

        // Update events
        const activeEvents = new Set<string>();
        for (const event of levelConfig.events) {
          const endTime = event.startTime + event.duration;
          if (state.elapsedTime >= event.startTime && state.elapsedTime < endTime) {
            activeEvents.add(event.type);
          }
        }

        // Input multiplier (meal/fasting events)
        let inputMultiplier = 1;
        if (activeEvents.has('meal')) inputMultiplier = 2;
        if (activeEvents.has('fasting')) inputMultiplier = 0.5;

        // Maintenance drain (exercise event)
        const maintenanceDrain = activeEvents.has('exercise') ? 3 / TICK_RATE : 0;

        // Process ports - spawn particles
        let newParticles = [...state.particles];
        let nextParticleId = state.nextParticleId;
        const updatedPorts = ports.map((port, index) => {
          const accumulated = port.accumulated + port.rate * (1 / TICK_RATE) * inputMultiplier;
          const spawned = Math.floor(accumulated);
          const remaining = accumulated - spawned;

          // Spawn particles
          if (spawned > 0) {
            const paths = portPaths.get(index);
            if (paths && paths.length > 0) {
              for (let i = 0; i < spawned; i++) {
                const pathInfo = paths[Math.floor(Math.random() * paths.length)];
                const pixelPath = pathInfo.path.map((pos) => ({
                  x: grid.offsetX + pos.x * grid.cellSize + grid.cellSize / 2,
                  y: grid.offsetY + pos.y * grid.cellSize + grid.cellSize / 2,
                }));

                newParticles.push({
                  id: nextParticleId++,
                  type: port.type,
                  x: port.pixelX,
                  y: port.pixelY,
                  startX: port.pixelX,
                  startY: port.pixelY,
                  path: pixelPath,
                  pathIndex: 0,
                  segmentProgress: -i * 0.3,
                });
              }
            }
          }

          return { ...port, accumulated: remaining };
        });

        // Process organelles
        let newAtp = resources.atp;
        let newWaste = resources.waste;
        let newRawProtein = resources.rawProtein;
        const updatedBuildings = new Map(buildings);

        if (resources.waste < WASTE_CAP) {
          for (const [id, building] of buildings) {
            if (building.type === 'mitochondria') {
              const def = BUILDING_DEFS.mitochondria;
              const connectedResources = connections.get(id) || new Set();
              const hasGlucose = connectedResources.has('glucose');
              const hasOxygen = connectedResources.has('oxygen');
              const connected = hasGlucose && hasOxygen;

              if (building.isActive !== connected) {
                updatedBuildings.set(id, { ...building, isActive: connected });
              }

              if (connected) {
                newAtp += def.production.atp;
                newWaste += def.production.waste;
              }
            } else if (building.type === 'ribosome') {
              const def = BUILDING_DEFS.ribosome;
              const connectedResources = connections.get(id) || new Set();
              const hasAminoAcid = connectedResources.has('aminoAcid');
              const connected = hasAminoAcid;

              if (building.isActive !== connected) {
                updatedBuildings.set(id, { ...building, isActive: connected });
              }

              if (connected) {
                newRawProtein += def.production.rawProtein;
                newWaste += def.production.waste;
              }
            }
          }
        }

        // Apply maintenance drain
        newAtp = Math.max(0, newAtp - maintenanceDrain);

        // Determine goal progress based on goal resource type
        const goalResource = levelConfig.goal.resource;
        let currentGoalProgress: number;
        if (goalResource === 'atp') {
          currentGoalProgress = newAtp;
        } else if (goalResource === 'rawProtein') {
          currentGoalProgress = newRawProtein;
        } else {
          currentGoalProgress = newAtp;
        }

        const isGoalMet = currentGoalProgress >= levelConfig.goal.amount;

        set({
          connections,
          portPaths,
          connectionsDirty: false,
          pathsDirty: false,
          ports: updatedPorts,
          particles: newParticles,
          nextParticleId,
          buildings: updatedBuildings,
          resources: { ...resources, atp: newAtp, waste: newWaste, rawProtein: newRawProtein },
          activeEvents,
          goalProgress: currentGoalProgress,
          goalMet: isGoalMet,
          ...(isGoalMet ? { isRunning: false } : {}),
        });
      },

      updateParticles: (deltaSeconds) => {
        const state = get();
        const speed = 3;
        const particles = state.particles
          .map((p) => {
            const newP = { ...p };
            newP.segmentProgress += speed * deltaSeconds;

            if (newP.segmentProgress < 0) return newP;

            while (newP.segmentProgress >= 1 && newP.pathIndex < newP.path.length) {
              newP.segmentProgress -= 1;
              newP.pathIndex++;
            }

            if (newP.pathIndex >= newP.path.length) return null;

            let fromX: number, fromY: number;
            if (newP.pathIndex === 0) {
              fromX = newP.startX;
              fromY = newP.startY;
            } else {
              fromX = newP.path[newP.pathIndex - 1].x;
              fromY = newP.path[newP.pathIndex - 1].y;
            }

            const toX = newP.path[newP.pathIndex].x;
            const toY = newP.path[newP.pathIndex].y;
            const progress = Math.min(1, Math.max(0, newP.segmentProgress));
            newP.x = fromX + (toX - fromX) * progress;
            newP.y = fromY + (toY - fromY) * progress;

            return newP;
          })
          .filter((p): p is Particle => p !== null);

        set({ particles });
      },

      canPlace: (type, pos) => {
        const { grid, resources } = get();
        if (!grid) return false;

        const def = BUILDING_DEFS[type];
        const [w, h] = def.size;

        // Check bounds
        if (pos.x + w > grid.width || pos.y + h > grid.height) return false;
        if (pos.x < 0 || pos.y < 0) return false;

        // Check cells empty
        for (let dy = 0; dy < h; dy++) {
          for (let dx = 0; dx < w; dx++) {
            if (grid.cells[pos.y + dy][pos.x + dx] !== null) return false;
          }
        }

        // Check resources
        if (resources.atp < def.cost.atp || resources.proteins < def.cost.proteins) return false;

        return true;
      },

      placeBuilding: (type, pos, direction = 'right') => {
        const state = get();
        if (!state.canPlace(type, pos)) return false;

        const { grid, buildings, resources, nextBuildingId } = state;
        if (!grid) return false;

        const def = BUILDING_DEFS[type];
        const id = `building_${nextBuildingId}`;
        const building: BuildingState = {
          id,
          type,
          pos,
          direction,
          isPreplaced: false,
          isActive: false,
        };

        const newBuildings = new Map(buildings);
        newBuildings.set(id, building);

        const newCells = grid.cells.map((row) => [...row]);
        const [w, h] = def.size;
        for (let dy = 0; dy < h; dy++) {
          for (let dx = 0; dx < w; dx++) {
            newCells[pos.y + dy][pos.x + dx] = id;
          }
        }

        set({
          buildings: newBuildings,
          nextBuildingId: nextBuildingId + 1,
          grid: { ...grid, cells: newCells },
          resources: {
            ...resources,
            atp: resources.atp - def.cost.atp,
            proteins: resources.proteins - def.cost.proteins,
          },
          connectionsDirty: true,
          pathsDirty: true,
        });

        return true;
      },

      removeBuilding: (pos) => {
        const { grid, buildings } = get();
        if (!grid) return false;

        const buildingId = grid.cells[pos.y]?.[pos.x];
        if (!buildingId) return false;

        const building = buildings.get(buildingId);
        if (!building || building.isPreplaced) return false;

        const newBuildings = new Map(buildings);
        newBuildings.delete(buildingId);

        const newCells = grid.cells.map((row) => [...row]);
        const [w, h] = BUILDING_DEFS[building.type].size;
        for (let dy = 0; dy < h; dy++) {
          for (let dx = 0; dx < w; dx++) {
            newCells[building.pos.y + dy][building.pos.x + dx] = null;
          }
        }

        set({
          buildings: newBuildings,
          grid: { ...grid, cells: newCells },
          connectionsDirty: true,
          pathsDirty: true,
        });

        return true;
      },

      rotateBuilding: (pos) => {
        const { grid, buildings } = get();
        if (!grid) return false;

        const buildingId = grid.cells[pos.y]?.[pos.x];
        if (!buildingId) return false;

        const building = buildings.get(buildingId);
        if (!building || building.type === 'mitochondria' || building.type === 'ribosome') return false;

        const dirs: Direction[] = ['right', 'down', 'left', 'up'];
        const idx = dirs.indexOf(building.direction);
        const newDirection = dirs[(idx + 1) % 4];

        const newBuildings = new Map(buildings);
        newBuildings.set(buildingId, { ...building, direction: newDirection });

        set({
          buildings: newBuildings,
          connectionsDirty: true,
          pathsDirty: true,
        });

        return true;
      },

      canAfford: (type) => {
        const { resources } = get();
        const def = BUILDING_DEFS[type];
        return resources.atp >= def.cost.atp && resources.proteins >= def.cost.proteins;
      },

      setSelectedTool: (tool) => {
        set({ selectedTool: tool });
      },

      setHoverCell: (pos) => {
        set({ hoverCell: pos });
      },

      saveLevelResult: (levelId, time, stars) => {
        const { levelStars, levelTimes } = get();
        const existingStars = levelStars[levelId] || 0;
        const existingTime = levelTimes[levelId] || Infinity;

        set({
          levelStars: {
            ...levelStars,
            [levelId]: Math.max(existingStars, stars),
          },
          levelTimes: {
            ...levelTimes,
            [levelId]: Math.min(existingTime, time),
          },
        });
      },

      isLevelUnlocked: (_levelId) => {
        // All levels unlocked for testing
        return true;
      },

      calculateStars: () => {
        const { elapsedTime, levelConfig } = get();
        if (!levelConfig) return 0;
        const ratio = elapsedTime / levelConfig.optimalTime;
        if (ratio <= 1.2) return 3;
        if (ratio <= 1.8) return 2;
        return 1;
      },

      getGridAt: (pos) => {
        const { grid, buildings } = get();
        if (!grid) return null;
        const id = grid.cells[pos.y]?.[pos.x];
        if (!id) return null;
        return buildings.get(id) || null;
      },

      gridToPixel: (pos) => {
        const { grid } = get();
        if (!grid) return { x: 0, y: 0 };
        return {
          x: grid.offsetX + pos.x * grid.cellSize + grid.cellSize / 2,
          y: grid.offsetY + pos.y * grid.cellSize + grid.cellSize / 2,
        };
      },

      pixelToGrid: (pixelX, pixelY) => {
        const { grid } = get();
        if (!grid) return null;
        const x = Math.floor((pixelX - grid.offsetX) / grid.cellSize);
        const y = Math.floor((pixelY - grid.offsetY) / grid.cellSize);
        if (x >= 0 && x < grid.width && y >= 0 && y < grid.height) {
          return { x, y };
        }
        return null;
      },
    }),
    {
      name: 'cell-conveyor-storage',
      partialize: (state) => ({
        levelStars: state.levelStars,
        levelTimes: state.levelTimes,
      }),
    }
  )
);

// Helper function: BFS trace from port to find reachable mitochondria
function traceFromPort(
  port: PortState,
  grid: GridData,
  buildings: Map<string, BuildingState>
): string[] {
  const reachable: string[] = [];
  const visited = new Set<string>();
  const queue: GridPos[] = [port.gridPos];

  while (queue.length > 0) {
    const pos = queue.shift()!;
    const key = `${pos.x},${pos.y}`;

    if (visited.has(key)) continue;
    visited.add(key);

    if (pos.x < 0 || pos.x >= grid.width || pos.y < 0 || pos.y >= grid.height) continue;

    const buildingId = grid.cells[pos.y][pos.x];
    if (!buildingId) continue;

    const building = buildings.get(buildingId);
    if (!building) continue;

    if (building.type === 'mitochondria' || building.type === 'ribosome') {
      if (!reachable.includes(building.id)) {
        reachable.push(building.id);
      }
      continue;
    }

    const outputs = getOutputCells(building);
    for (const output of outputs) {
      if (output.x >= 0 && output.x < grid.width && output.y >= 0 && output.y < grid.height) {
        const targetId = grid.cells[output.y][output.x];
        if (targetId) {
          const targetBuilding = buildings.get(targetId);
          if (targetBuilding && canReceiveFrom(targetBuilding, pos)) {
            queue.push(output);
          }
        }
      }
    }
  }

  return reachable;
}

function canReceiveFrom(building: BuildingState, sourcePos: GridPos): boolean {
  if (building.type === 'mitochondria' || building.type === 'ribosome') return true;
  const inputs = getInputCells(building);
  return inputs.some((inp) => inp.x === sourcePos.x && inp.y === sourcePos.y);
}

// Helper function: BFS trace paths for particle animation
function tracePathsFromPort(
  port: PortState,
  grid: GridData,
  buildings: Map<string, BuildingState>
): PathInfo[] {
  const results: PathInfo[] = [];

  interface QueueItem {
    pos: GridPos;
    path: GridPos[];
  }

  const visited = new Set<string>();
  const queue: QueueItem[] = [{ pos: port.gridPos, path: [] }];

  while (queue.length > 0) {
    const { pos, path } = queue.shift()!;
    const key = `${pos.x},${pos.y}`;

    if (visited.has(key)) continue;
    visited.add(key);

    if (pos.x < 0 || pos.x >= grid.width || pos.y < 0 || pos.y >= grid.height) continue;

    const buildingId = grid.cells[pos.y][pos.x];
    if (!buildingId) continue;

    const building = buildings.get(buildingId);
    if (!building) continue;

    const newPath = [...path, pos];

    if (building.type === 'mitochondria' || building.type === 'ribosome') {
      results.push({ path: newPath, targetId: building.id });
      continue;
    }

    const outputs = getOutputCells(building);
    let hasValidOutput = false;

    for (const output of outputs) {
      if (output.x >= 0 && output.x < grid.width && output.y >= 0 && output.y < grid.height) {
        const targetId = grid.cells[output.y][output.x];
        if (targetId) {
          const targetBuilding = buildings.get(targetId);
          if (targetBuilding && canReceiveFrom(targetBuilding, pos)) {
            queue.push({ pos: output, path: newPath });
            hasValidOutput = true;
          }
        }
      }
    }

    if (!hasValidOutput && newPath.length > 0) {
      results.push({ path: newPath, targetId: null });
    }
  }

  return results;
}
