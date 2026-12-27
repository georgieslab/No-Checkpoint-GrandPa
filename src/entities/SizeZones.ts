import Phaser from 'phaser';
import { TILE_SIZE } from '../constants.ts';
import type { SizeMode, SizeZoneDef } from '../types/level.ts';
import { checkSizeZoneEntry } from './sizeMath.ts';
import type { Player } from './Player.ts';

/**
 * Atomic size-shift gates for World 4 (`MINI_SIZE`). Strictly zero hot coral:
 * - MINI (Shrinker): solar-amber fill, gold frame, chevrons pinching inward.
 * - NORMAL (Expander): ice-cyan fill, sky-ice frame, chevrons spreading outward.
 */
export class SizeZoneManager {
  private readonly zones: readonly SizeZoneDef[];
  private readonly staticGfx: Phaser.GameObjects.Graphics;
  private readonly animGfx: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, zones: readonly SizeZoneDef[]) {
    this.zones = zones;
    this.staticGfx = scene.add.graphics().setDepth(4);
    this.animGfx = scene.add.graphics().setDepth(5);
    for (const z of zones) {
      const x = z.tx * TILE_SIZE;
      const y = z.ty * TILE_SIZE;
      const w = z.tw * TILE_SIZE;
      const h = z.th * TILE_SIZE;
      const mini = z.targetSize === 'MINI';
      const fill = mini ? 0xf4a261 : 0x00b4d8;
      const border = mini ? 0xffe66d : 0x90e0ef;
      this.staticGfx.fillStyle(fill, 0.14);
      this.staticGfx.fillRect(x, y, w, h);
      this.staticGfx.lineStyle(2, border, 0.6);
      this.staticGfx.strokeRect(x + 1, y + 1, w - 2, h - 2);
      this.staticGfx.fillStyle(border, 0.9);
      this.staticGfx.fillRect(x, y, 3, 8);
      this.staticGfx.fillRect(x + w - 3, y, 3, 8);
      this.staticGfx.fillRect(x, y + h - 8, 3, 8);
      this.staticGfx.fillRect(x + w - 3, y + h - 8, 3, 8);
    }
    this.updateAtTick(0);
  }

  updateAtTick(attemptTick: number): void {
    this.animGfx.clear();
    const travel = 12;
    const phase = (attemptTick * 0.5) % travel;
    for (const z of this.zones) {
      const x = z.tx * TILE_SIZE;
      const y = z.ty * TILE_SIZE;
      const w = z.tw * TILE_SIZE;
      const h = z.th * TILE_SIZE;
      const cx = x + w / 2;
      const mini = z.targetSize === 'MINI';
      const color = mini ? 0xffe66d : 0x90e0ef;
      for (let ry = y + 16; ry < y + h - 8; ry += 24) {
        for (const side of [-1, 1] as const) {
          // MINI: chevrons move inward and point inward. NORMAL: move outward, point outward.
          const offset = mini ? w / 2 - 6 - phase : 6 + phase;
          const px = cx + side * Math.min(offset, w / 2 - 4);
          const pointDir = mini ? -side : side;
          this.animGfx.lineStyle(2, color, 0.55);
          this.animGfx.beginPath();
          this.animGfx.moveTo(px - pointDir * 4, ry - 5);
          this.animGfx.lineTo(px + pointDir * 3, ry);
          this.animGfx.lineTo(px - pointDir * 4, ry + 5);
          this.animGfx.strokePath();
        }
      }
    }
  }

  checkPlayer(player: Player): SizeMode | null {
    if (!player.alive || this.zones.length === 0) return null;
    const next = checkSizeZoneEntry(player.getBoundsAabb(), player.move.sizeMode, this.zones);
    if (next !== null) player.applySizeChange(next);
    return next;
  }

  destroy(): void {
    this.staticGfx.destroy();
    this.animGfx.destroy();
  }
}
