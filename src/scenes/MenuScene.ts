import Phaser from 'phaser';
import { getUIManager } from '../ui/UIManager';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    const ui = getUIManager();

    ui.setCallbacks({
      onPlayClick: () => {
        this.scene.start('LevelSelectScene');
      },
      onHowToPlayClick: () => {
        console.log('Tutorial not implemented yet');
      }
    });

    ui.showScreen('menu');
  }
}
