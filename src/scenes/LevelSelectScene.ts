import Phaser from 'phaser';
import { getUIManager } from '../ui/UIManager';

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelSelectScene' });
  }

  create(): void {
    const ui = getUIManager();

    ui.setCallbacks({
      onBackToMenu: () => {
        this.scene.start('MenuScene');
      },
      onLevelSelect: (levelId: string) => {
        this.scene.start('GameScene', { levelId });
      }
    });

    ui.showScreen('levelSelect');
  }
}
