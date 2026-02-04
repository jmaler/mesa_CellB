import type { GridPos, BuildingType } from '../types';
import type { Building } from './Building';
import { BUILDING_DEFS } from '../constants';

export class Grid {
  readonly width: number;
  readonly height: number;
  readonly cellSize: number;
  readonly offsetX: number;
  readonly offsetY: number;

  // 2D array storing building reference at each cell
  private cells: (Building | null)[][];

  constructor(width: number, height: number, canvasWidth: number, canvasHeight: number) {
    this.width = width;
    this.height = height;

    // Padding for ports on edges
    const portPadding = 40;

    // Calculate cell size to fit grid in available space (left side of screen)
    const availableWidth = canvasWidth * 0.6 - portPadding * 2; // 60% for grid, minus port space
    const availableHeight = canvasHeight - 120 - portPadding; // Leave space for UI and ports
    this.cellSize = Math.floor(Math.min(availableWidth / width, availableHeight / height));

    // Center the grid in the left portion, with padding for ports
    const gridWidth = this.cellSize * width;
    const gridHeight = this.cellSize * height;
    this.offsetX = (availableWidth - gridWidth) / 2 + portPadding + 20;
    this.offsetY = (canvasHeight - gridHeight) / 2 + portPadding / 2;

    // Initialize empty grid
    this.cells = Array(height).fill(null).map(() => Array(width).fill(null));
  }

  // Convert grid position to pixel center
  gridToPixel(pos: GridPos): { x: number; y: number } {
    return {
      x: this.offsetX + pos.x * this.cellSize + this.cellSize / 2,
      y: this.offsetY + pos.y * this.cellSize + this.cellSize / 2
    };
  }

  // Convert pixel to grid position (or null if outside)
  pixelToGrid(pixelX: number, pixelY: number): GridPos | null {
    const x = Math.floor((pixelX - this.offsetX) / this.cellSize);
    const y = Math.floor((pixelY - this.offsetY) / this.cellSize);

    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      return { x, y };
    }
    return null;
  }

  // Check if position is valid
  isValidPos(pos: GridPos): boolean {
    return pos.x >= 0 && pos.x < this.width && pos.y >= 0 && pos.y < this.height;
  }

  // Get building at position
  getAt(pos: GridPos): Building | null {
    if (!this.isValidPos(pos)) return null;
    return this.cells[pos.y][pos.x];
  }

  // Check if area is free for building placement
  canPlace(type: BuildingType, pos: GridPos): boolean {
    const def = BUILDING_DEFS[type];
    const [w, h] = def.size;

    // Check bounds
    if (pos.x + w > this.width || pos.y + h > this.height) {
      return false;
    }

    // Check all cells are empty
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        if (this.cells[pos.y + dy][pos.x + dx] !== null) {
          return false;
        }
      }
    }
    return true;
  }

  // Place building (marks all cells it occupies)
  place(building: Building): void {
    const [w, h] = BUILDING_DEFS[building.type].size;
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        this.cells[building.pos.y + dy][building.pos.x + dx] = building;
      }
    }
  }

  // Remove building
  remove(building: Building): void {
    const [w, h] = BUILDING_DEFS[building.type].size;
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        this.cells[building.pos.y + dy][building.pos.x + dx] = null;
      }
    }
  }

  // Get all neighbors of a cell
  getNeighbors(pos: GridPos): GridPos[] {
    const neighbors: GridPos[] = [];
    const offsets = [
      { x: 0, y: -1 }, // up
      { x: 0, y: 1 },  // down
      { x: -1, y: 0 }, // left
      { x: 1, y: 0 }   // right
    ];
    for (const off of offsets) {
      const np = { x: pos.x + off.x, y: pos.y + off.y };
      if (this.isValidPos(np)) {
        neighbors.push(np);
      }
    }
    return neighbors;
  }

  // Get pixel rect for a cell (for rendering)
  getCellRect(pos: GridPos): { x: number; y: number; w: number; h: number } {
    return {
      x: this.offsetX + pos.x * this.cellSize,
      y: this.offsetY + pos.y * this.cellSize,
      w: this.cellSize,
      h: this.cellSize
    };
  }
}
