import Phaser from 'phaser';
import { FIXED_FPS, GAME_HEIGHT, GAME_WIDTH, PALETTE } from './constants.ts';
import { BootScene } from './scenes/BootScene.ts';
import { GameScene } from './scenes/GameScene.ts';
import { LevelSelectScene } from './scenes/LevelSelectScene.ts';
import { ProfileSelectScene } from './scenes/ProfileSelectScene.ts';
import { RecordsScene } from './scenes/RecordsScene.ts';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'app',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: PALETTE.BG_CSS,
  pixelArt: true,
  roundPixels: true,
  antialias: false,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      fps: FIXED_FPS,
      fixedStep: true,
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scene: [BootScene, ProfileSelectScene, LevelSelectScene, GameScene, RecordsScene],
};

// Prevent default right-click menu globally on canvas wrapper
window.addEventListener('contextmenu', (e) => e.preventDefault());

new Phaser.Game(config);
