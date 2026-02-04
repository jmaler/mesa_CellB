import Phaser from 'phaser';
import type { GridPos, Direction, BuildingType } from '../types';
import type { Grid } from './Grid';
import { BUILDING_DEFS } from '../constants';

export class Building {
  readonly id: string;
  readonly type: BuildingType;
  readonly pos: GridPos;
  readonly isPreplaced: boolean;
  direction: Direction;
  isActive: boolean = false;

  private sprite: Phaser.GameObjects.Sprite;
  private label: Phaser.GameObjects.Text | null = null;

  constructor(
    scene: Phaser.Scene,
    grid: Grid,
    id: string,
    type: BuildingType,
    pos: GridPos,
    direction: Direction = 'right',
    isPreplaced: boolean = false
  ) {
    this.id = id;
    this.type = type;
    this.pos = pos;
    this.direction = direction;
    this.isPreplaced = isPreplaced;

    const pixel = grid.gridToPixel(pos);
    const def = BUILDING_DEFS[type];
    const [w, h] = def.size;

    // For multi-cell buildings, adjust position to center
    const offsetX = (w - 1) * grid.cellSize / 2;
    const offsetY = (h - 1) * grid.cellSize / 2;

    // Create sprite with appropriate texture
    const textureKey = this.getTextureKey();
    this.sprite = scene.add.sprite(pixel.x + offsetX, pixel.y + offsetY, textureKey);
    this.sprite.setDepth(50);

    // Add label for mitochondria
    if (type === 'mitochondria') {
      this.label = scene.add.text(pixel.x + offsetX, pixel.y + offsetY, 'Mitochondria', {
        fontSize: '11px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
        stroke: '#0a1015',
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(51);
    }
  }

  private getTextureKey(): string {
    if (this.type === 'mitochondria') {
      return this.isActive ? 'mitochondria-active' : 'mitochondria';
    }
    return `${this.type}-${this.direction}`;
  }

  draw(_grid: Grid): void {
    // Update sprite texture based on current state
    const textureKey = this.getTextureKey();
    this.sprite.setTexture(textureKey);
  }

  // Get output directions for splitter (perpendicular to input)
  private getSplitterOutputDirs(): Direction[] {
    switch (this.direction) {
      case 'right':
      case 'left':
        return ['up', 'down'];
      case 'up':
      case 'down':
        return ['left', 'right'];
    }
  }

  // Get cells this building outputs to
  getOutputCells(): GridPos[] {
    const outputs: GridPos[] = [];

    switch (this.type) {
      case 'conveyor':
        outputs.push(this.getAdjacentPos(this.direction));
        break;
      case 'splitter':
        for (const dir of this.getSplitterOutputDirs()) {
          outputs.push(this.getAdjacentPos(dir));
        }
        break;
      case 'merger':
        outputs.push(this.getAdjacentPos(this.direction));
        break;
      // Mitochondria doesn't output to grid
    }

    return outputs;
  }

  // Get cells this building can receive input from
  getInputCells(): GridPos[] {
    const inputs: GridPos[] = [];

    switch (this.type) {
      case 'conveyor':
        // Accept input from any direction except output (allows L-shapes)
        const allDirs: Direction[] = ['up', 'down', 'left', 'right'];
        for (const dir of allDirs) {
          if (dir !== this.direction) {
            inputs.push(this.getAdjacentPos(dir));
          }
        }
        break;
      case 'splitter':
        // Input from the direction it's facing (where flow comes from)
        inputs.push(this.getAdjacentPos(this.oppositeDir(this.direction)));
        break;
      case 'merger':
        // Inputs from perpendicular directions
        const perp = this.getSplitterOutputDirs(); // reuse logic
        for (const dir of perp) {
          inputs.push(this.getAdjacentPos(dir));
        }
        break;
      case 'mitochondria':
        // Can receive from any adjacent cell (all edges)
        const def = BUILDING_DEFS.mitochondria;
        const [w, h] = def.size;
        // Top and bottom edges
        for (let dx = 0; dx < w; dx++) {
          inputs.push({ x: this.pos.x + dx, y: this.pos.y - 1 }); // top
          inputs.push({ x: this.pos.x + dx, y: this.pos.y + h }); // bottom
        }
        // Left and right edges
        for (let dy = 0; dy < h; dy++) {
          inputs.push({ x: this.pos.x - 1, y: this.pos.y + dy }); // left
          inputs.push({ x: this.pos.x + w, y: this.pos.y + dy }); // right
        }
        break;
    }

    return inputs;
  }

  private getAdjacentPos(dir: Direction): GridPos {
    switch (dir) {
      case 'up': return { x: this.pos.x, y: this.pos.y - 1 };
      case 'down': return { x: this.pos.x, y: this.pos.y + 1 };
      case 'left': return { x: this.pos.x - 1, y: this.pos.y };
      case 'right': return { x: this.pos.x + 1, y: this.pos.y };
    }
  }

  private oppositeDir(dir: Direction): Direction {
    switch (dir) {
      case 'up': return 'down';
      case 'down': return 'up';
      case 'left': return 'right';
      case 'right': return 'left';
    }
  }

  rotate(): void {
    if (this.type === 'mitochondria') return; // Can't rotate organelles

    const dirs: Direction[] = ['right', 'down', 'left', 'up'];
    const idx = dirs.indexOf(this.direction);
    this.direction = dirs[(idx + 1) % 4];
  }

  setActive(active: boolean, grid: Grid): void {
    if (this.isActive !== active) {
      this.isActive = active;
      this.draw(grid);
    }
  }

  destroy(): void {
    this.sprite.destroy();
    if (this.label) {
      this.label.destroy();
    }
  }
}
