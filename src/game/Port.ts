import Phaser from 'phaser';
import type { GridPos, ResourceType, PortConfig } from '../types';
import type { Grid } from './Grid';

export class Port {
  readonly type: ResourceType;
  readonly edge: 'left' | 'right' | 'top' | 'bottom';
  readonly gridPos: GridPos; // The grid cell adjacent to this port
  readonly rate: number; // Units per second
  accumulated: number = 0;

  private sprite: Phaser.GameObjects.Sprite;
  private label: Phaser.GameObjects.Text;
  private glowTween: Phaser.Tweens.Tween | null = null;

  constructor(scene: Phaser.Scene, grid: Grid, config: PortConfig) {
    this.type = config.type;
    this.edge = config.edge;
    this.rate = config.rate;

    // Calculate grid cell position based on edge
    this.gridPos = this.calcGridPos(config, grid);

    // Calculate pixel position (on the edge, outside grid)
    const pixel = this.calcPixelPos(config, grid);

    // Create sprite
    const textureKey = `port-${this.type}`;
    this.sprite = scene.add.sprite(pixel.x, pixel.y, textureKey);
    this.sprite.setDepth(100);

    // Add label
    const labelText = this.type.charAt(0).toUpperCase() + this.type.slice(1);
    const size = grid.cellSize * 0.4;
    const offset = size + 6;

    this.label = scene.add.text(pixel.x, pixel.y - offset, labelText, {
      fontSize: '10px',
      fontFamily: 'Arial, sans-serif',
      color: '#88aacc',
      stroke: '#0a1015',
      strokeThickness: 2
    }).setOrigin(0.5, 1).setDepth(101);

    // Start glow animation (scale pulsing)
    this.startGlowAnimation(scene);
  }

  private calcGridPos(config: PortConfig, grid: Grid): GridPos {
    switch (config.edge) {
      case 'left': return { x: 0, y: config.position };
      case 'right': return { x: grid.width - 1, y: config.position };
      case 'top': return { x: config.position, y: 0 };
      case 'bottom': return { x: config.position, y: grid.height - 1 };
    }
  }

  private calcPixelPos(config: PortConfig, grid: Grid): { x: number; y: number } {
    const cellSize = grid.cellSize;
    const halfCell = cellSize / 2;

    switch (config.edge) {
      case 'left':
        return {
          x: grid.offsetX - halfCell / 2,
          y: grid.offsetY + config.position * cellSize + halfCell
        };
      case 'right':
        return {
          x: grid.offsetX + grid.width * cellSize + halfCell / 2,
          y: grid.offsetY + config.position * cellSize + halfCell
        };
      case 'top':
        return {
          x: grid.offsetX + config.position * cellSize + halfCell,
          y: grid.offsetY - halfCell / 2
        };
      case 'bottom':
        return {
          x: grid.offsetX + config.position * cellSize + halfCell,
          y: grid.offsetY + grid.height * cellSize + halfCell / 2
        };
    }
  }

  private startGlowAnimation(scene: Phaser.Scene): void {
    this.glowTween = scene.tweens.add({
      targets: this.sprite,
      scale: { from: 0.9, to: 1.1 },
      alpha: { from: 0.8, to: 1 },
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  // Accumulate resource over time, returns amount that overflowed (to spawn particles)
  tick(deltaSeconds: number): number {
    this.accumulated += this.rate * deltaSeconds;
    const spawned = Math.floor(this.accumulated);
    this.accumulated -= spawned;
    return spawned;
  }

  getPixelPos(): { x: number; y: number } {
    return { x: this.sprite.x, y: this.sprite.y };
  }

  destroy(): void {
    if (this.glowTween) {
      this.glowTween.destroy();
    }
    this.sprite.destroy();
    this.label.destroy();
  }
}
