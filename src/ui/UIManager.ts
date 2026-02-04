import { LEVELS, WORLD_1_LEVELS } from '../data/levels';
import { BUILDING_DEFS } from '../constants';
import { StorageService } from '../services/StorageService';
import type { LevelConfig, BuildingType, ToolType, SimState } from '../types';

type ScreenName = 'menu' | 'levelSelect' | 'game' | 'victory';

export interface UICallbacks {
  onPlayClick?: () => void;
  onHowToPlayClick?: () => void;
  onBackToMenu?: () => void;
  onBackToLevels?: () => void;
  onLevelSelect?: (levelId: string) => void;
  onToolSelect?: (tool: ToolType) => void;
  onVictoryLevels?: () => void;
  onVictoryNext?: () => void;
}

export class UIManager {
  private storage = StorageService.getInstance();
  private callbacks: UICallbacks = {};
  private selectedTool: ToolType = null;
  private currentLevel: LevelConfig | null = null;
  private availableTools: (BuildingType | 'delete')[] = [];

  constructor() {
    this.setupEventListeners();
    this.syncScale();
    window.addEventListener('resize', () => this.syncScale());
  }

  setCallbacks(callbacks: UICallbacks): void {
    this.callbacks = callbacks;
  }

  // Screen management
  showScreen(screen: ScreenName): void {

    const menuScreen = document.getElementById('menu-screen')!;
    const levelSelectScreen = document.getElementById('level-select-screen')!;
    const gameUI = document.getElementById('game-ui')!;
    const victoryOverlay = document.getElementById('victory-overlay')!;

    // Hide all
    menuScreen.classList.add('hidden');
    levelSelectScreen.classList.add('hidden');
    gameUI.classList.add('hidden');
    victoryOverlay.classList.add('hidden');

    // Show target
    switch (screen) {
      case 'menu':
        menuScreen.classList.remove('hidden');
        break;
      case 'levelSelect':
        levelSelectScreen.classList.remove('hidden');
        this.populateLevelCards();
        break;
      case 'game':
        gameUI.classList.remove('hidden');
        break;
      case 'victory':
        victoryOverlay.classList.remove('hidden');
        break;
    }
  }

  // Level select
  private populateLevelCards(): void {
    const grid = document.getElementById('level-grid')!;
    grid.innerHTML = '';

    WORLD_1_LEVELS.forEach((levelId, index) => {
      const level = LEVELS[levelId];
      const progress = this.storage.getProgress();
      const stars = progress.levelStars[levelId] || 0;
      const isUnlocked = index === 0 || this.isPreviousCompleted(index);

      const card = document.createElement('div');
      card.className = `level-card${isUnlocked ? '' : ' locked'}`;
      card.innerHTML = `
        <div class="level-number">Level ${levelId}</div>
        <div class="level-name">${level.name}</div>
        <div class="level-stars${stars > 0 ? ' has-stars' : ''}">${this.getStarDisplay(stars)}</div>
      `;

      if (isUnlocked) {
        card.addEventListener('click', () => {
          this.callbacks.onLevelSelect?.(levelId);
        });
      }

      grid.appendChild(card);
    });
  }

  private isPreviousCompleted(_levelIndex: number): boolean {
    // All levels unlocked for testing
    return true;
  }

  private getStarDisplay(stars: number): string {
    const filled = '\u2605';
    const empty = '\u2606';
    return filled.repeat(stars) + empty.repeat(3 - stars);
  }

  // Game UI setup
  setupGameUI(level: LevelConfig): void {
    this.currentLevel = level;
    this.selectedTool = null;
    this.availableTools = [...level.availableBuildings, 'delete'];

    // Set level name
    document.getElementById('ui-level-name')!.textContent = level.name;

    // Setup events section visibility
    const eventsSection = document.getElementById('events-section')!;
    if (level.events.length > 0) {
      eventsSection.classList.remove('hidden');
    } else {
      eventsSection.classList.add('hidden');
    }

    // Populate build palette
    this.populateBuildPalette();
  }

  private populateBuildPalette(): void {
    const palette = document.getElementById('build-palette')!;
    palette.innerHTML = '';

    for (const tool of this.availableTools) {
      const btn = this.createToolButton(tool);
      palette.appendChild(btn);
    }
  }

  private createToolButton(tool: BuildingType | 'delete'): HTMLElement {
    const isDelete = tool === 'delete';
    const def = isDelete ? null : BUILDING_DEFS[tool];
    const label = isDelete ? 'DELETE' : def!.name.toUpperCase();
    const cost = isDelete ? '' : (def!.cost.atp === 0 ? 'Free' : `${def!.cost.atp} ATP`);
    const color = isDelete ? '#ff4444' : this.hexToString(def!.color);

    const btn = document.createElement('div');
    btn.className = 'tool-btn';
    btn.dataset.tool = tool;

    btn.innerHTML = `
      <div class="tool-icon">${this.getToolIcon(tool, color)}</div>
      <div class="tool-label">${label}</div>
      ${cost ? `<div class="tool-cost">${cost}</div>` : ''}
    `;

    btn.addEventListener('click', () => {
      this.selectTool(tool);
    });

    return btn;
  }

  private getToolIcon(tool: BuildingType | 'delete', color: string): string {
    if (tool === 'delete') {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="3">
        <line x1="4" y1="4" x2="20" y2="20"/>
        <line x1="20" y1="4" x2="4" y2="20"/>
      </svg>`;
    }
    if (tool === 'mitochondria') {
      return `<svg viewBox="0 0 28 18">
        <ellipse cx="14" cy="9" rx="13" ry="8" fill="${color}" opacity="0.8"/>
      </svg>`;
    }
    // Default square for conveyor, splitter, merger
    return `<svg viewBox="0 0 24 24">
      <rect x="2" y="2" width="20" height="20" rx="4" fill="${color}" opacity="0.8"/>
    </svg>`;
  }

  private selectTool(tool: BuildingType | 'delete'): void {
    const prevTool = this.selectedTool;

    if (this.selectedTool === tool) {
      this.selectedTool = null;
    } else {
      this.selectedTool = tool;
    }

    this.updateToolButtonVisual(prevTool);
    this.updateToolButtonVisual(this.selectedTool);

    this.callbacks.onToolSelect?.(this.selectedTool);
  }

  setSelectedTool(tool: ToolType): void {
    const prevTool = this.selectedTool;
    this.selectedTool = tool;
    this.updateToolButtonVisual(prevTool);
    this.updateToolButtonVisual(tool);
  }

  private updateToolButtonVisual(tool: ToolType): void {
    if (!tool) return;

    const btn = document.querySelector(`.tool-btn[data-tool="${tool}"]`);
    if (!btn) return;

    if (this.selectedTool === tool) {
      btn.classList.add('selected');
    } else {
      btn.classList.remove('selected');
    }
  }

  // Update game state display
  updateGameState(state: SimState): void {
    if (!this.currentLevel) return;

    // Goal progress
    const progress = state.goalProgress / this.currentLevel.goal.amount;
    document.getElementById('ui-goal-text')!.textContent =
      `${Math.floor(state.goalProgress)} / ${this.currentLevel.goal.amount} ATP`;
    (document.getElementById('ui-goal-progress') as HTMLElement).style.width =
      `${Math.min(100, progress * 100)}%`;

    // Resources
    document.getElementById('ui-atp')!.textContent = `ATP: ${Math.floor(state.resources.atp)}`;
    document.getElementById('ui-proteins')!.textContent = `Proteins: ${Math.floor(state.resources.proteins)}`;

    const wasteEl = document.getElementById('ui-waste')!;
    wasteEl.textContent = `Waste: ${Math.floor(state.resources.waste)} / 100`;
    wasteEl.classList.remove('warning', 'danger');
    if (state.resources.waste >= 100) {
      wasteEl.classList.add('danger');
    } else if (state.resources.waste >= 67) {
      wasteEl.classList.add('warning');
    }

    // Time
    const mins = Math.floor(state.elapsedTime / 60);
    const secs = Math.floor(state.elapsedTime % 60);
    document.getElementById('ui-time')!.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;

    // Events
    if (this.currentLevel.events.length > 0) {
      const eventsEl = document.getElementById('ui-events')!;
      const eventLines = this.currentLevel.events.map(e => {
        const isActive = state.activeEvents.includes(e.type);
        const name = e.type.charAt(0).toUpperCase() + e.type.slice(1);
        const startStr = this.formatTime(e.startTime);
        const endStr = this.formatTime(e.startTime + e.duration);

        if (isActive) {
          return `> ${name} (until ${endStr})`;
        } else if (state.elapsedTime < e.startTime) {
          return `  ${name} at ${startStr}`;
        } else {
          return `  ${name} (ended)`;
        }
      });
      eventsEl.textContent = eventLines.join('\n');
    }
  }

  updateToolAffordability(canAffordFn: (tool: BuildingType) => boolean): void {
    for (const tool of this.availableTools) {
      if (tool === 'delete') continue;

      const btn = document.querySelector(`.tool-btn[data-tool="${tool}"]`);
      if (!btn) continue;

      if (canAffordFn(tool)) {
        btn.classList.remove('disabled');
      } else {
        btn.classList.add('disabled');
      }
    }
  }

  // Victory
  showVictory(time: number, stars: number, hasNextLevel: boolean): void {
    this.showScreen('victory');

    document.getElementById('victory-time')!.textContent = `Time: ${this.formatTime(time)}`;
    document.getElementById('victory-optimal')!.textContent =
      `Optimal: ${this.formatTime(this.currentLevel?.optimalTime || 0)}`;

    // Animate stars
    const starsContainer = document.getElementById('victory-stars')!;
    const starEls = starsContainer.querySelectorAll('.star');
    starEls.forEach((star, i) => {
      star.classList.remove('filled');
      star.textContent = '\u2606';

      if (i < stars) {
        setTimeout(() => {
          star.textContent = '\u2605';
          star.classList.add('filled');
        }, i * 150);
      }
    });

    // Show/hide next button
    const nextBtn = document.getElementById('btn-next') as HTMLButtonElement;
    if (hasNextLevel) {
      nextBtn.classList.remove('hidden');
    } else {
      nextBtn.classList.add('hidden');
    }
  }

  hideVictory(): void {
    document.getElementById('victory-overlay')!.classList.add('hidden');
  }

  // Scale synchronization
  private syncScale(): void {
    const container = document.getElementById('game-container');
    const overlay = document.getElementById('ui-overlay');
    if (!container || !overlay) return;

    const rect = container.getBoundingClientRect();
    const scale = rect.width / 900;
    overlay.style.setProperty('--ui-scale', scale.toString());
  }

  // Event listeners
  private setupEventListeners(): void {
    // Menu buttons
    document.getElementById('btn-play')?.addEventListener('click', () => {
      this.callbacks.onPlayClick?.();
    });

    document.getElementById('btn-how-to-play')?.addEventListener('click', () => {
      this.callbacks.onHowToPlayClick?.();
    });

    // Back buttons
    document.getElementById('btn-back-to-menu')?.addEventListener('click', () => {
      this.callbacks.onBackToMenu?.();
    });

    document.getElementById('btn-back-to-levels')?.addEventListener('click', () => {
      this.callbacks.onBackToLevels?.();
    });

    // Victory buttons
    document.getElementById('btn-levels')?.addEventListener('click', () => {
      this.callbacks.onVictoryLevels?.();
    });

    document.getElementById('btn-next')?.addEventListener('click', () => {
      this.callbacks.onVictoryNext?.();
    });
  }

  // Helpers
  private formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  private hexToString(hex: number): string {
    return '#' + hex.toString(16).padStart(6, '0');
  }
}

// Singleton instance
let uiManagerInstance: UIManager | null = null;

export function getUIManager(): UIManager {
  if (!uiManagerInstance) {
    uiManagerInstance = new UIManager();
  }
  return uiManagerInstance;
}
