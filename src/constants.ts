// Colors (matching original dark biotech theme)
export const COLORS = {
  // Background
  BG_DEEP: 0x0a1015,
  BG_SURFACE: 0x1a2a35,
  BG_ELEVATED: 0x253545,

  // Grid
  GRID_CELL: 0x1a2a35,
  GRID_BORDER: 0x2a3a45,
  GRID_HOVER: 0x2a4a55,

  // Resources
  GLUCOSE: 0xffcc00,
  OXYGEN: 0x00ccff,
  ATP: 0xffff00,
  WASTE: 0x666655,
  AMINO_ACID: 0x66cc66,
  RAW_PROTEIN: 0x9966ff,

  // Buildings
  MITOCHONDRIA: 0xff8800,
  CONVEYOR: 0x556677,
  SPLITTER: 0x00cccc,
  MERGER: 0xcc00cc,
  RIBOSOME: 0x6699ff,

  // UI
  PRIMARY: 0x00ff88,
  ACCENT: 0x00ffff,
  ERROR: 0xff4444,
  WARNING: 0xffaa00,
  TEXT: 0xffffff,
  TEXT_DIM: 0x88aacc
};

// Game settings
export const TICK_RATE = 2; // Ticks per second for business logic
export const WASTE_CAP = 100;

// Grid settings
export const CELL_SIZE = 64; // Base cell size in pixels
export const CELL_PADDING = 2;

// Building definitions
export const BUILDING_DEFS = {
  conveyor: {
    name: 'Conveyor',
    size: [1, 1] as [number, number],
    cost: { atp: 0, proteins: 0 },
    color: COLORS.CONVEYOR
  },
  splitter: {
    name: 'Splitter',
    size: [1, 1] as [number, number],
    cost: { atp: 3, proteins: 0 },
    color: COLORS.SPLITTER
  },
  merger: {
    name: 'Merger',
    size: [1, 1] as [number, number],
    cost: { atp: 3, proteins: 0 },
    color: COLORS.MERGER
  },
  mitochondria: {
    name: 'Mitochondria',
    size: [2, 2] as [number, number],
    cost: { atp: 15, proteins: 3 },
    color: COLORS.MITOCHONDRIA,
    inputs: ['glucose', 'oxygen'] as const,
    production: { atp: 5, waste: 0.5 } // per tick at 2 ticks/sec
  },
  ribosome: {
    name: 'Ribosome',
    size: [1, 2] as [number, number],
    cost: { atp: 20, proteins: 5 },
    color: COLORS.RIBOSOME,
    inputs: ['aminoAcid'] as const,
    production: { rawProtein: 1, waste: 0.25 } // per tick at 2 ticks/sec
  }
};

// Resource colors for particles
export const RESOURCE_COLORS: Record<string, number> = {
  glucose: COLORS.GLUCOSE,
  oxygen: COLORS.OXYGEN,
  atp: COLORS.ATP,
  waste: COLORS.WASTE,
  aminoAcid: COLORS.AMINO_ACID,
  rawProtein: COLORS.RAW_PROTEIN
};
