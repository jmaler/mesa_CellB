import type { LevelConfig } from '../types';

export const LEVELS: Record<string, LevelConfig> = {
  '1-1': {
    id: '1-1',
    name: 'First Connection',
    description: 'Connect the glucose and oxygen ports to the mitochondria using conveyors. Both resources must reach it to produce ATP.',
    gridWidth: 6,
    gridHeight: 6,
    availableBuildings: ['conveyor'],
    startingResources: { atp: 0, proteins: 0, waste: 0, rawProtein: 0 },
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
    description: 'Use splitters to divide resource flow and feed both mitochondria from a single source. Each mitochondria needs both glucose and oxygen.',
    gridWidth: 6,
    gridHeight: 6,
    availableBuildings: ['conveyor', 'splitter'],
    startingResources: { atp: 10, proteins: 0, waste: 0, rawProtein: 0 },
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
    description: 'Place your own mitochondria near input ports to minimize conveyor costs. Use mergers to combine multiple resource flows into one path.',
    gridWidth: 8,
    gridHeight: 8,
    availableBuildings: ['conveyor', 'splitter', 'merger', 'mitochondria'],
    startingResources: { atp: 30, proteins: 10, waste: 0, rawProtein: 0 },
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
    description: 'Events change conditions mid-level. Build a strong ATP buffer before Exercise drains energy, then expand during the Meal boost when inputs double.',
    gridWidth: 8,
    gridHeight: 8,
    availableBuildings: ['conveyor', 'splitter', 'merger', 'mitochondria'],
    startingResources: { atp: 35, proteins: 10, waste: 0, rawProtein: 0 },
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
  },

  '2-1': {
    id: '2-1',
    name: 'The Protein Factory',
    description: 'Ribosomes convert amino acids into proteins, but they need a steady supply. Build your energy infrastructure first, then connect amino acids to ribosomes.',
    gridWidth: 10,
    gridHeight: 10,
    availableBuildings: ['conveyor', 'splitter', 'merger', 'mitochondria', 'ribosome'],
    startingResources: { atp: 50, proteins: 8, waste: 0, rawProtein: 0 },
    ports: [
      { type: 'glucose', edge: 'left', position: 2, rate: 1.5 },
      { type: 'oxygen', edge: 'top', position: 2, rate: 1.5 },
      { type: 'aminoAcid', edge: 'left', position: 6, rate: 1.5 }
    ],
    preplacedBuildings: [
      { id: 'mito_1', type: 'mitochondria', x: 2, y: 1, isPreplaced: true }
    ],
    goal: { resource: 'rawProtein', amount: 25 },
    events: [],
    optimalTime: 100
  },

  '2-2': {
    id: '2-2',
    name: 'Feast and Famine',
    description: 'A Meal event doubles all inputs early on \u2014 expand production to capitalize. Later, Fasting halves all inputs. Don\'t overbuild or maintenance will drain you dry.',
    gridWidth: 10,
    gridHeight: 10,
    availableBuildings: ['conveyor', 'splitter', 'merger', 'mitochondria', 'ribosome'],
    startingResources: { atp: 60, proteins: 10, waste: 0, rawProtein: 0 },
    ports: [
      { type: 'glucose', edge: 'left', position: 2, rate: 1.5 },
      { type: 'glucose', edge: 'left', position: 5, rate: 1 },
      { type: 'oxygen', edge: 'top', position: 3, rate: 1.5 },
      { type: 'oxygen', edge: 'top', position: 7, rate: 1 },
      { type: 'aminoAcid', edge: 'bottom', position: 4, rate: 1.5 },
      { type: 'aminoAcid', edge: 'bottom', position: 7, rate: 1 }
    ],
    preplacedBuildings: [],
    goal: { resource: 'rawProtein', amount: 50 },
    events: [
      { type: 'meal', startTime: 30, duration: 60 },
      { type: 'fasting', startTime: 120, duration: 60 }
    ],
    optimalTime: 160
  }
};

export const WORLD_1_LEVELS = ['1-1', '1-2', '1-3', '1-4'];
export const WORLD_2_LEVELS = ['2-1', '2-2'];
export const ALL_LEVELS = [...WORLD_1_LEVELS, ...WORLD_2_LEVELS];
