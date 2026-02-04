import Phaser from 'phaser';
import { COLORS, CELL_SIZE } from '../constants';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // Generate placeholder textures
    // These can be replaced with real sprite assets later
    this.generateTextures();
  }

  create(): void {
    this.scene.start('MenuScene');
  }

  private generateTextures(): void {
    const size = CELL_SIZE;
    const padding = 2;

    // Grid cell background
    this.generateGridCell(size, padding);

    // Conveyor (4 directions)
    this.generateConveyor('conveyor-right', size, padding, 'right');
    this.generateConveyor('conveyor-down', size, padding, 'down');
    this.generateConveyor('conveyor-left', size, padding, 'left');
    this.generateConveyor('conveyor-up', size, padding, 'up');

    // Splitter (4 directions)
    this.generateSplitter('splitter-right', size, padding, 'right');
    this.generateSplitter('splitter-down', size, padding, 'down');
    this.generateSplitter('splitter-left', size, padding, 'left');
    this.generateSplitter('splitter-up', size, padding, 'up');

    // Merger (4 directions)
    this.generateMerger('merger-right', size, padding, 'right');
    this.generateMerger('merger-down', size, padding, 'down');
    this.generateMerger('merger-left', size, padding, 'left');
    this.generateMerger('merger-up', size, padding, 'up');

    // Mitochondria (2x2, active and inactive states)
    this.generateMitochondria('mitochondria', size * 2, padding, false);
    this.generateMitochondria('mitochondria-active', size * 2, padding, true);

    // Port glows
    this.generatePort('port-glucose', size, COLORS.GLUCOSE);
    this.generatePort('port-oxygen', size, COLORS.OXYGEN);

    // Particles
    this.generateParticle('particle-glucose', COLORS.GLUCOSE);
    this.generateParticle('particle-oxygen', COLORS.OXYGEN);
    this.generateParticle('particle-atp', COLORS.ATP);
  }

  private generateGridCell(size: number, padding: number): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const innerSize = size - padding * 2;

    graphics.fillStyle(COLORS.GRID_CELL, 1);
    graphics.fillRoundedRect(padding, padding, innerSize, innerSize, 4);
    graphics.lineStyle(1, COLORS.GRID_BORDER, 0.5);
    graphics.strokeRoundedRect(padding, padding, innerSize, innerSize, 4);

    graphics.generateTexture('grid-cell', size, size);
    graphics.destroy();
  }

  private generateConveyor(key: string, size: number, padding: number, direction: string): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const innerSize = size - padding * 2;
    const center = size / 2;

    // Background
    graphics.fillStyle(COLORS.CONVEYOR, 0.7);
    graphics.fillRoundedRect(padding, padding, innerSize, innerSize, 4);
    graphics.lineStyle(1, COLORS.GRID_BORDER, 0.8);
    graphics.strokeRoundedRect(padding, padding, innerSize, innerSize, 4);

    // Arrow
    graphics.fillStyle(COLORS.TEXT, 0.9);
    const arrowSize = innerSize * 0.35;
    this.drawArrow(graphics, center, center, direction, arrowSize);

    graphics.generateTexture(key, size, size);
    graphics.destroy();
  }

  private generateSplitter(key: string, size: number, padding: number, direction: string): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const innerSize = size - padding * 2;
    const center = size / 2;

    // Background
    graphics.fillStyle(COLORS.SPLITTER, 0.7);
    graphics.fillRoundedRect(padding, padding, innerSize, innerSize, 4);
    graphics.lineStyle(1, COLORS.GRID_BORDER, 0.8);
    graphics.strokeRoundedRect(padding, padding, innerSize, innerSize, 4);

    // T-junction arrows (perpendicular outputs)
    graphics.fillStyle(COLORS.TEXT, 0.9);
    const arrowSize = innerSize * 0.25;
    const perpDirs = this.getPerpendicularDirs(direction);
    for (const dir of perpDirs) {
      this.drawArrow(graphics, center, center, dir, arrowSize);
    }

    graphics.generateTexture(key, size, size);
    graphics.destroy();
  }

  private generateMerger(key: string, size: number, padding: number, direction: string): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const innerSize = size - padding * 2;
    const center = size / 2;

    // Background
    graphics.fillStyle(COLORS.MERGER, 0.7);
    graphics.fillRoundedRect(padding, padding, innerSize, innerSize, 4);
    graphics.lineStyle(1, COLORS.GRID_BORDER, 0.8);
    graphics.strokeRoundedRect(padding, padding, innerSize, innerSize, 4);

    // Single output arrow
    graphics.fillStyle(COLORS.TEXT, 0.9);
    const arrowSize = innerSize * 0.35;
    this.drawArrow(graphics, center, center, direction, arrowSize);

    graphics.generateTexture(key, size, size);
    graphics.destroy();
  }

  private generateMitochondria(key: string, size: number, padding: number, active: boolean): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const center = size / 2;
    const w = size - padding * 2 - 8;
    const h = size - padding * 2 - 8;

    // Glow if active
    if (active) {
      graphics.fillStyle(COLORS.MITOCHONDRIA, 0.25);
      graphics.fillEllipse(center, center, w + 12, h + 12);
    }

    // Outer membrane (ellipse)
    graphics.fillStyle(COLORS.MITOCHONDRIA, 1);
    graphics.fillEllipse(center, center, w, h);

    // Inner membrane (cristae)
    graphics.lineStyle(2, COLORS.BG_DEEP, 0.8);
    const waveCount = 3;
    for (let i = 0; i < waveCount; i++) {
      const y = center - h/2 + 15 + (h - 30) * (i + 0.5) / waveCount;
      graphics.beginPath();
      graphics.moveTo(center - w/2 + 12, y);
      graphics.lineTo(center, y + 6);
      graphics.lineTo(center + w/2 - 12, y);
      graphics.strokePath();
    }

    graphics.generateTexture(key, size, size);
    graphics.destroy();
  }

  private generatePort(key: string, size: number, color: number): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const center = size / 2;
    const radius = size * 0.35;

    // Glow
    graphics.fillStyle(color, 0.3);
    graphics.fillCircle(center, center, radius * 1.5);

    // Main circle
    graphics.fillStyle(color, 0.9);
    graphics.fillCircle(center, center, radius);

    // Highlight
    graphics.fillStyle(COLORS.TEXT, 0.3);
    graphics.fillCircle(center - radius * 0.2, center - radius * 0.2, radius * 0.3);

    graphics.generateTexture(key, size, size);
    graphics.destroy();
  }

  private generateParticle(key: string, color: number): void {
    const size = 20;
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const center = size / 2;

    // Outer glow
    graphics.fillStyle(color, 0.3);
    graphics.fillCircle(center, center, 10);

    // Inner solid
    graphics.fillStyle(color, 0.9);
    graphics.fillCircle(center, center, 6);

    graphics.generateTexture(key, size, size);
    graphics.destroy();
  }

  private drawArrow(graphics: Phaser.GameObjects.Graphics, cx: number, cy: number, direction: string, size: number): void {
    const half = size / 2;
    let points: { x: number; y: number }[] = [];

    switch (direction) {
      case 'up':
        points = [
          { x: cx, y: cy - half },
          { x: cx - half, y: cy + half },
          { x: cx + half, y: cy + half }
        ];
        break;
      case 'down':
        points = [
          { x: cx, y: cy + half },
          { x: cx - half, y: cy - half },
          { x: cx + half, y: cy - half }
        ];
        break;
      case 'left':
        points = [
          { x: cx - half, y: cy },
          { x: cx + half, y: cy - half },
          { x: cx + half, y: cy + half }
        ];
        break;
      case 'right':
        points = [
          { x: cx + half, y: cy },
          { x: cx - half, y: cy - half },
          { x: cx - half, y: cy + half }
        ];
        break;
    }

    graphics.fillTriangle(
      points[0].x, points[0].y,
      points[1].x, points[1].y,
      points[2].x, points[2].y
    );
  }

  private getPerpendicularDirs(direction: string): string[] {
    switch (direction) {
      case 'right':
      case 'left':
        return ['up', 'down'];
      case 'up':
      case 'down':
        return ['left', 'right'];
      default:
        return [];
    }
  }
}
