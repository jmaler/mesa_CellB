import type { LevelConfig } from '../types';

export const LEVELS: Record<string, LevelConfig> = {
  '1-1': {
    id: '1-1',
    name: 'First Connection',
    gridWidth: 6,
    gridHeight: 6,
    availableBuildings: ['conveyor'],
    startingResources: { atp: 0, proteins: 0, waste: 0 },
    ports: [
      { type: 'glucose', edge: 'left', position: 2, rate: 1 },
      { type: 'oxygen', edge: 'top', position: 2, rate: 1 }
    ],
    preplacedBuildings: [
      { id: 'mito_1', type: 'mitochondria', x: 2, y: 2, isPreplaced: true }
    ],
    goal: { resource: 'atp', amount: 50 },
    events: [],
    optimalTime: 40
  },

  '1-2': {
    id: '1-2',
    name: 'Splitting the Flow',
    gridWidth: 6,
    gridHeight: 6,
    availableBuildings: ['conveyor', 'splitter'],
    startingResources: { atp: 10, proteins: 0, waste: 0 },
    ports: [
      { type: 'glucose', edge: 'left', position: 2, rate: 2 },
      { type: 'oxygen', edge: 'left', position: 3, rate: 2 }
    ],
    preplacedBuildings: [
      { id: 'mito_1', type: 'mitochondria', x: 1, y: 0, isPreplaced: true },
      { id: 'mito_2', type: 'mitochondria', x: 3, y: 4, isPreplaced: true }
    ],
    goal: { resource: 'atp', amount: 100 },
    events: [],
    optimalTime: 50
  },

  '1-3': {
    id: '1-3',
    name: 'Building Your Powerhouse',
    gridWidth: 8,
    gridHeight: 8,
    availableBuildings: ['conveyor', 'splitter', 'merger', 'mitochondria'],
    startingResources: { atp: 30, proteins: 10, waste: 0 },
    ports: [
      { type: 'glucose', edge: 'left', position: 2, rate: 1.5 },
      { type: 'glucose', edge: 'left', position: 5, rate: 1.5 },
      { type: 'oxygen', edge: 'top', position: 3, rate: 1.5 },
      { type: 'oxygen', edge: 'top', position: 6, rate: 1.5 }
    ],
    preplacedBuildings: [],
    goal: { resource: 'atp', amount: 200 },
    events: [],
    optimalTime: 90
  },

  '1-4': {
    id: '1-4',
    name: 'Adapting to Change',
    gridWidth: 8,
    gridHeight: 8,
    availableBuildings: ['conveyor', 'splitter', 'merger', 'mitochondria'],
    startingResources: { atp: 35, proteins: 10, waste: 0 },
    ports: [
      { type: 'glucose', edge: 'left', position: 2, rate: 1.5 },
      { type: 'glucose', edge: 'left', position: 5, rate: 1.5 },
      { type: 'oxygen', edge: 'top', position: 3, rate: 1.5 },
      { type: 'oxygen', edge: 'top', position: 6, rate: 1.5 }
    ],
    preplacedBuildings: [],
    goal: { resource: 'atp', amount: 300 },
    events: [
      { type: 'exercise', startTime: 60, duration: 45 },
      { type: 'meal', startTime: 120, duration: 45 }
    ],
    optimalTime: 120
  }
};

export const WORLD_1_LEVELS = ['1-1', '1-2', '1-3', '1-4'];
