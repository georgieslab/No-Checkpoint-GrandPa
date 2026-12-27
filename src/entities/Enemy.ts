import Phaser from 'phaser';
import { PALETTE, PHYSICS } from '../constants.ts';
import { MEDIUM_TUNING, type DifficultyTuning } from '../state/difficulty.ts';
import type { EnemySpawnDef } from '../types/level.ts';
import { sfx } from '../audio/sfx.ts';
import { aabbOverlap, type Aabb } from './hazardMath.ts';
import type { Player } from './Player.ts';

interface EnemyInstance {
  def: EnemySpawnDef;
  sprite: Phaser.GameObjects.Sprite;
  alive: boolean;
  x: number;
  y: number;
  dir: 1 | -1;
}

export class EnemyManager {
  private readonly scene: Phaser.Scene;
  private readonly enemies: EnemyInstance[] = [];
  private readonly tuning: DifficultyTuning;

  constructor(
    scene: Phaser.Scene,
    defs: readonly EnemySpawnDef[],
    tuning: DifficultyTuning = MEDIUM_TUNING
  ) {
    this.scene = scene;
    this.tuning = tuning;
    for (const def of defs) {
      const sprite = scene.add.sprite(def.x, def.y, 'enemy', 0).setDepth(19);
      sprite.setFlipY(Boolean(def.inverted));
      sprite.play('enemy-crawl');
      this.enemies.push({
        def,
        sprite,
        alive: true,
        x: def.x,
        y: def.y,
        dir: def.startDir,
      });
    }
  }

  reset(): void {
    for (const e of this.enemies) {
      e.alive = true;
      e.x = e.def.x;
      e.y = e.def.y;
      e.dir = e.def.startDir;
      e.sprite.setVisible(true);
      e.sprite.setPosition(e.x, e.y);
      e.sprite.setFlipX(e.dir < 0);
      e.sprite.setFlipY(Boolean(e.def.inverted));
    }
  }

  step(dt: number): void {
    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.x += e.dir * this.tuning.enemySpeed * dt;
      if (e.x <= e.def.minX) {
        e.x = e.def.minX;
        e.dir = 1;
      } else if (e.x >= e.def.maxX) {
        e.x = e.def.maxX;
        e.dir = -1;
      }
      e.sprite.setPosition(e.x, e.y);
      e.sprite.setFlipX(e.dir < 0);
      e.sprite.setFlipY(Boolean(e.def.inverted));
    }
  }

  /**
   * Checks player collision against all live enemies.
   * Returns 'death' on side/bottom mandible contact, 'stomp' if stomped from above, else 'none'.
   */
  checkPlayer(player: Player, jumpHeld: boolean): 'none' | 'stomp' | 'death' {
    if (!player.alive) return 'none';
    const pb = player.getBoundsAabb();

    for (const e of this.enemies) {
      if (!e.alive) continue;
      const eb: Aabb = {
        left: e.x - PHYSICS.ENEMY_W * 0.5,
        right: e.x + PHYSICS.ENEMY_W * 0.5,
        top: e.y - PHYSICS.ENEMY_H * 0.5,
        bottom: e.y + PHYSICS.ENEMY_H * 0.5,
      };
      if (!aabbOverlap(pb, eb)) continue;

      const isInverted = Boolean(e.def.inverted);
      const stomped = isInverted
        ? player.prevTop >= eb.bottom - this.tuning.stompMarginPx &&
          player.move.vy <= this.tuning.stompVyGrace
        : player.prevBottom <= eb.top + this.tuning.stompMarginPx &&
          player.move.vy >= -this.tuning.stompVyGrace;

      if (stomped) {
        e.alive = false;
        e.sprite.setVisible(false);
        this.spawnPop(e.x, e.y);
        sfx.playStomp();
        const holdHigh = jumpHeld || player.move.jumpBufferTicks > 0;
        player.applyStompBounce(holdHigh, isInverted ? -1 : 1);
        return 'stomp';
      }
      return 'death';
    }
    return 'none';
  }

  private spawnPop(x: number, y: number): void {
    const emitter = this.scene.add.particles(x, y, 'pixel-dot', {
      lifespan: 260,
      speed: { min: 60, max: 190 },
      scale: { start: 1.8, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [PALETTE.SHELL_LIGHT, PALETTE.WHITE, PALETTE.HOT_CORAL],
      quantity: 12,
      emitting: false,
    });
    emitter.setDepth(28);
    emitter.explode(12);
    this.scene.time.delayedCall(300, () => emitter.destroy());
  }

  destroy(): void {
    for (const e of this.enemies) e.sprite.destroy();
  }
}
