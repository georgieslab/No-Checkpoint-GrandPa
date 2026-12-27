import Phaser from 'phaser';
import { generateAllSprites } from '../art/sprites.ts';
import { GAME_HEIGHT, GAME_WIDTH, PALETTE } from '../constants.ts';
import { ALL_LEVELS } from '../levels/index.ts';
import { validateLevel } from '../levels/validator.ts';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    // Load user-supplied logo file untouched if present in public/
    if (__BRAND_LOGO_URL__) {
      this.load.image('brand-logo', __BRAND_LOGO_URL__);
    }
  }

  create(): void {
    generateAllSprites(this);

    const allErrors: string[] = [];
    for (const level of ALL_LEVELS) {
      const validation = validateLevel(level);
      if (!validation.valid) {
        allErrors.push(`[${level.id}] ${validation.errors.join('; ')}`);
      }
    }

    if (allErrors.length > 0) {
      this.cameras.main.setBackgroundColor(PALETTE.BG_DEEP);
      this.add
        .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, `LEVEL VALIDATION FAILED:\n${allErrors.join('\n')}`, {
          fontFamily: 'monospace',
          fontSize: '13px',
          color: PALETTE.HOT_CORAL_CSS,
          align: 'center',
        })
        .setOrigin(0.5);
      console.error('Level validation errors:', allErrors);
      return;
    }

    this.scene.start('ProfileSelectScene');
  }
}
