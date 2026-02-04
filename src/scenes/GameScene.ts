import Phaser from 'phaser';
import { LEVELS } from '../data/levels';
import type { LevelConfig, GridPos, ToolType, BuildingType } from '../types';
import { SimulationManager } from '../simulation/SimulationManager';
import { COLORS, BUILDING_DEFS, CELL_PADDING } from '../constants';
import { StorageService } from '../services/StorageService';
import { getUIManager, UIManager } from '../ui/UIManager';

export class GameScene extends Phaser.Scene {
  private levelConfig!: LevelConfig;
  private simulation!: SimulationManager;
  private storage = StorageService.getInstance();
  private ui!: UIManager;

  // Rendering
  private gridSprites: Phaser.GameObjects.Sprite[] = [];
  private hoverGraphics!: Phaser.GameObjects.Graphics;
  private particleSprites: Map<number, Phaser.GameObjects.Sprite> = new Map();

  // State
  private selectedTool: ToolType = null;
  private hoverCell: GridPos | null = null;
  private victoryShown: boolean = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: { levelId: string }): void {
    this.levelConfig = LEVELS[data.levelId];
    this.selectedTool = null;
    this.hoverCell = null;
    this.victoryShown = false;
    this.gridSprites = [];
    this.particleSprites.clear();
  }

  create(): void {
    this.ui = getUIManager();

    // Setup UI callbacks
    this.ui.setCallbacks({
      onBackToLevels: () => {
        this.cleanup();
        this.scene.start('LevelSelectScene');
      },
      onToolSelect: (tool: ToolType) => {
        this.selectedTool = tool;
      },
      onVictoryLevels: () => {
        this.cleanup();
        this.scene.start('LevelSelectScene');
      },
      onVictoryNext: () => {
        const levelParts = this.levelConfig.id.split('-');
        const levelNum = parseInt(levelParts[1]);
        const nextId = `${levelParts[0]}-${levelNum + 1}`;
        this.cleanup();
        this.scene.start('GameScene', { levelId: nextId });
      }
    });

    // Create simulation
    this.simulation = new SimulationManager(this, this.levelConfig);

    // Create grid sprites
    this.createGrid();

    // Create hover graphics (still using graphics for dynamic overlay)
    this.hoverGraphics = this.add.graphics().setDepth(10);

    // Setup game UI
    this.ui.setupGameUI(this.levelConfig);
    this.ui.showScreen('game');

    // Setup input
    this.setupInput();

    // Start simulation
    this.simulation.start();
  }

  update(time: number, delta: number): void {
    if (this.victoryShown) return;

    this.simulation.update(time, delta);

    const state = this.simulation.getState();
    if (state.goalMet) {
      this.handleVictory();
      return;
    }

    this.ui.updateGameState(state);
    this.ui.updateToolAffordability((tool: BuildingType) => this.simulation.canAfford(tool));

    this.updateParticles();
    this.drawHoverPreview();
  }

  private createGrid(): void {
    const grid = this.simulation.grid;

    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        const pixel = grid.gridToPixel({ x, y });
        const sprite = this.add.sprite(pixel.x, pixel.y, 'grid-cell');
        sprite.setDepth(0);
        this.gridSprites.push(sprite);
      }
    }
  }

  private drawHoverPreview(): void {
    this.hoverGraphics.clear();

    if (!this.hoverCell || !this.selectedTool || this.selectedTool === 'delete') {
      return;
    }

    const grid = this.simulation.grid;
    const canPlace = this.simulation.canPlace(this.selectedTool, this.hoverCell);
    const color = canPlace ? COLORS.PRIMARY : COLORS.ERROR;

    const def = BUILDING_DEFS[this.selectedTool];
    const [w, h] = def.size;

    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        const cellPos = { x: this.hoverCell.x + dx, y: this.hoverCell.y + dy };
        if (!grid.isValidPos(cellPos)) continue;

        const rect = grid.getCellRect(cellPos);
        this.hoverGraphics.fillStyle(color, 0.3);
        this.hoverGraphics.fillRoundedRect(
          rect.x + CELL_PADDING,
          rect.y + CELL_PADDING,
          rect.w - CELL_PADDING * 2,
          rect.h - CELL_PADDING * 2,
          4
        );
      }
    }
  }

  private updateParticles(): void {
    const currentIds = new Set<number>();

    // Update or create particle sprites
    for (const particle of this.simulation.particles) {
      currentIds.add(particle.id);

      let sprite = this.particleSprites.get(particle.id);
      if (!sprite) {
        // Create new particle sprite
        const textureKey = `particle-${particle.type}`;
        sprite = this.add.sprite(particle.x, particle.y, textureKey);
        sprite.setDepth(150);
        this.particleSprites.set(particle.id, sprite);
      }

      // Update position
      sprite.setPosition(particle.x, particle.y);
    }

    // Remove sprites for particles that no longer exist
    for (const [id, sprite] of this.particleSprites) {
      if (!currentIds.has(id)) {
        sprite.destroy();
        this.particleSprites.delete(id);
      }
    }
  }

  private setupInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const gridPos = this.simulation.grid.pixelToGrid(pointer.x, pointer.y);
      if (gridPos) {
        this.handleGridClick(gridPos);
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.hoverCell = this.simulation.grid.pixelToGrid(pointer.x, pointer.y);
    });

    this.input.keyboard?.on('keydown-ESC', () => {
      this.selectedTool = null;
      this.ui.setSelectedTool(null);
    });

    const buildingKeys = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'];
    const tools = [...this.levelConfig.availableBuildings, 'delete'] as (BuildingType | 'delete')[];
    buildingKeys.forEach((key, index) => {
      if (index < tools.length) {
        this.input.keyboard?.on(`keydown-${key}`, () => {
          this.selectedTool = tools[index];
          this.ui.setSelectedTool(tools[index]);
        });
      }
    });
  }

  private handleGridClick(pos: GridPos): void {
    if (!this.selectedTool) return;

    if (this.selectedTool === 'delete') {
      this.simulation.removeBuilding(pos);
      return;
    }

    const existing = this.simulation.grid.getAt(pos);
    if (existing && existing.type === this.selectedTool && existing.type !== 'mitochondria') {
      this.simulation.rotateBuilding(pos);
      return;
    }

    this.simulation.placeBuilding(this.selectedTool, pos);
  }

  private handleVictory(): void {
    this.victoryShown = true;
    const state = this.simulation.getState();
    const stars = this.simulation.calculateStars();
    this.storage.saveLevelResult(this.levelConfig.id, state.elapsedTime, stars);

    // Check if there's a next level
    const levelParts = this.levelConfig.id.split('-');
    const levelNum = parseInt(levelParts[1]);
    const nextId = `${levelParts[0]}-${levelNum + 1}`;
    const hasNextLevel = !!LEVELS[nextId];

    this.ui.showVictory(state.elapsedTime, stars, hasNextLevel);
  }

  private cleanup(): void {
    // Clean up particle sprites
    for (const sprite of this.particleSprites.values()) {
      sprite.destroy();
    }
    this.particleSprites.clear();

    // Clean up simulation
    this.simulation.destroy();
  }
}
