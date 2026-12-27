import Phaser from 'phaser';
import { TILE_SIZE } from '../constants.ts';
import type { GravityZoneDef } from '../types/level.ts';
import { checkGravityZoneEntry } from './gravityMath.ts';
import type { Player } from './Player.ts';

/**
 * Renders non-coral directional anti-gravity field volumes for World 3 (`GRAVITY_FLIP`).
 * - Inverted (-1): Amethyst / Sky-Cyan with upward scrolling ▲ chevrons.
 * - Normal (+1): Teal / Gold with downward scrolling ▼ chevrons.
 * Strictly zero hot-coral pixels so lethal hazards remain unmistakable.
 */
export class GravityZoneManager {
  private readonly zones: readonly GravityZoneDef[];
  private readonly staticGfx: Phaser.GameObjects.Graphics;
  private readonly animGfx: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, zones: readonly GravityZoneDef[]) {
    this.zones = zones;
    this.staticGfx = scene.add.graphics().setDepth(4);
    this.animGfx = scene.add.graphics().setDepth(5);
    this.drawStaticFrames();
    this.updateAtTick(0);
  }

  private drawStaticFrames(): void {
    this.staticGfx.clear();
    for (const z of this.zones) {
      const x = z.tx * TILE_SIZE;
      const y = z.ty * TILE_SIZE;
      const w = z.tw * TILE_SIZE;
      const h = z.th * TILE_SIZE;
      const isUp = z.targetGravity === -1;

      const fill = isUp ? 0x9d4edd : 0x2ec4b6;
      const border = isUp ? 0x56cfe1 : 0xffd166;

      this.staticGfx.fillStyle(fill, 0.14);
      this.staticGfx.fillRect(x, y, w, h);

      // Subtle inner horizontal band for crisp edge readability
      this.staticGfx.lineStyle(2, border, 0.55);
      this.staticGfx.strokeRect(x + 1, y + 1, w - 2, h - 2);

      // Emitter corner caps
      this.staticGfx.fillStyle(border, 0.85);
      this.staticGfx.fillRect(x, y, 8, 3);
      this.staticGfx.fillRect(x + w - 8, y, 8, 3);
      this.staticGfx.fillRect(x, y + h - 3, 8, 3);
      this.staticGfx.fillRect(x + w - 8, y + h - 3, 8, 3);
    }
  }

  updateAtTick(attemptTick: number): void {
    this.animGfx.clear();
    if (this.zones.length === 0) return;

    const spacingY = 28;
    const spacingX = 48;
    const offset = (attemptTick * 0.9) % spacingY;

    for (const z of this.zones) {
      const x = z.tx * TILE_SIZE;
      const y = z.ty * TILE_SIZE;
      const w = z.tw * TILE_SIZE;
      const h = z.th * TILE_SIZE;
      const isUp = z.targetGravity === -1;
      const color = isUp ? 0x56cfe1 : 0xffd166;
      const accent = isUp ? 0xc77dff : 0x2ec4b6;

      // Subtle scrolling chevrons inside the field bounds
      const cols = Math.max(1, Math.floor((w - 16) / spacingX));
      const colStep = w / cols;

      for (let c = 0; c < cols; c++) {
        const cx = x + colStep * (c + 0.5);
        for (let rowY = -spacingY; rowY <= h + spacingY; rowY += spacingY) {
          const cy = isUp ? y + h - (rowY + offset) : y + (rowY + offset);
          if (cy < y + 8 || cy > y + h - 8) continue;

          const edgeFade = Math.min(1, (cy - y) / 20, (y + h - cy) / 20);
          const alpha = (0.35 + ((c % 2) * 0.15)) * edgeFade;
          this.animGfx.lineStyle(2, c % 2 === 0 ? color : accent, alpha);
          const tipOffset = isUp ? -5 : 5;
          const tailOffset = isUp ? 4 : -4;
          this.animGfx.beginPath();
          this.animGfx.moveTo(cx - 7, cy + tailOffset);
          this.animGfx.lineTo(cx, cy + tipOffset);
          this.animGfx.lineTo(cx + 7, cy + tailOffset);
          this.animGfx.strokePath();
        }
      }
    }
  }

  checkPlayer(player: Player): 1 | -1 | null {
    if (!player.alive || this.zones.length === 0) return null;
    const nextDir = checkGravityZoneEntry(
      player.getBoundsAabb(),
      player.move.gravityDir,
      this.zones
    );
    if (nextDir !== null) {
      player.applyGravityFlip(nextDir);
      return nextDir;
    }
    return null;
  }

  destroy(): void {
    this.staticGfx.destroy();
    this.animGfx.destroy();
  }
}
