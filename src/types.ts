// Grid position
export interface GridPos {
  x: number;
  y: number;
}

// Direction for conveyors
export type Direction = 'up' | 'down' | 'left' | 'right';

// Resource types
export type ResourceType = 'glucose' | 'oxygen' | 'atp' | 'waste' | 'aminoAcid' | 'rawProtein';

// Building types
export type BuildingType = 'conveyor' | 'splitter' | 'merger' | 'mitochondria' | 'ribosome';

// Tool selection (buildings + delete)
export type ToolType = BuildingType | 'delete' | null;

// Building instance data (for serialization/level config)
export interface BuildingData {
  id: string;
  type: BuildingType;
  x: number;
  y: number;
  direction?: Direction;
  isPreplaced: boolean;
}

// Port configuration
export interface PortConfig {
  type: ResourceType;
  edge: 'left' | 'right' | 'top' | 'bottom';
  position: number; // Position along edge (grid coordinate)
  rate: number; // Units per second
}

// Event configuration
export interface EventConfig {
  type: 'exercise' | 'meal' | 'fasting';
  startTime: number; // seconds
  duration: number; // seconds
}

// Level configuration
export interface LevelConfig {
  id: string;
  name: string;
  description: string;
  gridWidth: number;
  gridHeight: number;
  availableBuildings: BuildingType[];
  startingResources: ResourceState;
  ports: PortConfig[];
  preplacedBuildings: BuildingData[];
  goal: {
    resource: ResourceType;
    amount: number;
  };
  events: EventConfig[];
  optimalTime: number;
}

// Runtime resource state
export interface ResourceState {
  atp: number;
  proteins: number;
  waste: number;
  rawProtein: number;
}

// Particle for visual feedback
export interface Particle {
  id: number;
  type: ResourceType;
  x: number;
  y: number;
  // Starting position (port location)
  startX: number;
  startY: number;
  // Path of pixel positions to follow
  path: { x: number; y: number }[];
  pathIndex: number; // Current segment (0 = start to path[0])
  segmentProgress: number; // 0-1 within current segment
}

// Simulation state snapshot (for UI updates)
export interface SimState {
  running: boolean;
  paused: boolean;
  elapsedTime: number;
  resources: ResourceState;
  goalProgress: number;
  goalMet: boolean;
  activeEvents: string[];
}
