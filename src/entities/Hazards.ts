import Phaser from 'phaser';
import { PALETTE, TILE_SIZE } from '../constants.ts';
import { MEDIUM_TUNING, type DifficultyTuning } from '../state/difficulty.ts';
import type { HazardDef, MovingSawDef, SpikeStripDef, TimedLaserDef } from '../types/level.ts';
import {
  aabbOverlap,
  getLaserCycleParams,
  getLaserHitbox,
  getLaserPhaseAtTick,
  getSawHitboxAtTick,
  getSawPositionAtTick,
  getSpikeStripHitbox,
  type Aabb,
} from './hazardMath.ts';

interface SawRuntime {
  def: MovingSawDef;
  sprite: Phaser.GameObjects.Sprite;
  glow: Phaser.GameObjects.Image;
}

export class HazardManager {
  private readonly spikeBoxes: Aabb[] = [];
  private readonly saws: SawRuntime[] = [];
  private readonly lasers: TimedLaserDef[] = [];
  private readonly trackGraphics: Phaser.GameObjects.Graphics;
  private readonly laserGraphics: Phaser.GameObjects.Graphics;
  private readonly staticObjects: Phaser.GameObjects.GameObject[] = [];
  private readonly tuning: DifficultyTuning;

  constructor(
    scene: Phaser.Scene,
    hazards: readonly HazardDef[],
    tuning: DifficultyTuning = MEDIUM_TUNING
  ) {
    this.tuning = tuning;
    this.trackGraphics = scene.add.graphics().setDepth(4);
    this.laserGraphics = scene.add.graphics().setDepth(15);

    for (const h of hazards) {
      if (h.type === 'spikes') {
        this.addSpikes(scene, h);
      } else if (h.type === 'saw') {
        this.addSaw(scene, h);
      } else if (h.type === 'laser') {
        this.addLaser(scene, h);
      }
    }
  }

  private addSpikes(scene: Phaser.Scene, spike: SpikeStripDef): void {
    this.spikeBoxes.push(getSpikeStripHitbox(spike, this.tuning));
    const texKey =
      spike.orientation === 'UP'
        ? 'spikes-up'
        : spike.orientation === 'DOWN'
          ? 'spikes-down'
          : spike.orientation === 'LEFT'
            ? 'spikes-left'
            : 'spikes-right';

    for (let i = 0; i < spike.count; i++) {
      const tx = spike.orientation === 'UP' || spike.orientation === 'DOWN' ? spike.tx + i : spike.tx;
      const ty = spike.orientation === 'LEFT' || spike.orientation === 'RIGHT' ? spike.ty + i : spike.ty;
      const img = scene.add
        .image(tx * TILE_SIZE + TILE_SIZE * 0.5, ty * TILE_SIZE + TILE_SIZE * 0.5, texKey)
        .setDepth(12);
      this.staticObjects.push(img);
    }
  }

  private addSaw(scene: Phaser.Scene, saw: MovingSawDef): void {
    // Detailed recessed machined steel rail behind saw path
    this.trackGraphics.lineStyle(8, PALETTE.BG_DEEP, 0.95);
    this.trackGraphics.lineBetween(saw.x1, saw.y1, saw.x2, saw.y2);
    this.trackGraphics.lineStyle(4, PALETTE.TILE_FILL, 0.95);
    this.trackGraphics.lineBetween(saw.x1, saw.y1, saw.x2, saw.y2);
    this.trackGraphics.lineStyle(1, PALETTE.TILE_HIGHLIGHT, 0.85);
    this.trackGraphics.lineBetween(saw.x1, saw.y1, saw.x2, saw.y2);
    this.trackGraphics.fillStyle(PALETTE.TILE_HIGHLIGHT, 1);
    this.trackGraphics.fillCircle(saw.x1, saw.y1, 5);
    this.trackGraphics.fillCircle(saw.x2, saw.y2, 5);
    this.trackGraphics.fillStyle(PALETTE.BG_DEEP, 1);
    this.trackGraphics.fillCircle(saw.x1, saw.y1, 2);
    this.trackGraphics.fillCircle(saw.x2, saw.y2, 2);

    const start = getSawPositionAtTick(saw, 0, this.tuning);
    const glow = scene.add
      .image(start.x, start.y, 'glow-soft')
      .setScale(1.25)
      .setTint(PALETTE.HOT_CORAL)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.22)
      .setDepth(14);
    const sprite = scene.add.sprite(start.x, start.y, 'saw', 0).setDepth(15);
    sprite.play('saw-spin');
    this.saws.push({ def: saw, sprite, glow });
  }

  private addLaser(scene: Phaser.Scene, laser: TimedLaserDef): void {
    this.lasers.push(laser);
    const e1 = scene.add.image(laser.x1, laser.y1, 'laser-emitter').setDepth(16);
    const e2 = scene.add.image(laser.x2, laser.y2, 'laser-emitter').setDepth(16);
    this.staticObjects.push(e1, e2);
  }

  updateAtTick(attemptTick: number): void {
    for (const s of this.saws) {
      const pos = getSawPositionAtTick(s.def, attemptTick, this.tuning);
      s.sprite.setPosition(pos.x, pos.y);
      s.glow.setPosition(pos.x, pos.y);
    }

    this.laserGraphics.clear();
    for (const laser of this.lasers) {
      const phase = getLaserPhaseAtTick(laser, attemptTick, this.tuning);
      if (phase === 'OFF') {
        this.laserGraphics.lineStyle(1, PALETTE.PANEL_BORDER, 0.25);
        this.laserGraphics.lineBetween(laser.x1, laser.y1, laser.x2, laser.y2);
      } else if (phase === 'WARN') {
        const flicker = Math.floor(attemptTick / 3) % 2 === 0;
        this.laserGraphics.lineStyle(flicker ? 3 : 1.5, PALETTE.HOT_CORAL_LIGHT, flicker ? 0.9 : 0.35);
        this.laserGraphics.lineBetween(laser.x1, laser.y1, laser.x2, laser.y2);

        // Converging telegraph charge rings at both emitters
        const cycle = getLaserCycleParams(laser, this.tuning);
        const c = (((attemptTick + cycle.phaseTicks) % cycle.periodTicks) + cycle.periodTicks) % cycle.periodTicks;
        const progress = Math.min(1, Math.max(0, (c - cycle.offTicks) / Math.max(1, cycle.warnTicks)));
        const r = 16 - progress * 10;
        this.laserGraphics.lineStyle(1.5, PALETTE.HOT_CORAL_LIGHT, 0.8);
        this.laserGraphics.strokeCircle(laser.x1, laser.y1, r);
        this.laserGraphics.strokeCircle(laser.x2, laser.y2, r);
      } else {
        this.laserGraphics.lineStyle(13, PALETTE.HOT_CORAL, 0.24);
        this.laserGraphics.lineBetween(laser.x1, laser.y1, laser.x2, laser.y2);
        this.laserGraphics.lineStyle(7, PALETTE.HOT_CORAL, 0.92);
        this.laserGraphics.lineBetween(laser.x1, laser.y1, laser.x2, laser.y2);
        this.laserGraphics.lineStyle(2.5, PALETTE.HOT_CORAL_LIGHT, 1);
        this.laserGraphics.lineBetween(laser.x1, laser.y1, laser.x2, laser.y2);
        this.laserGraphics.lineStyle(1, PALETTE.WHITE, 0.85);
        this.laserGraphics.lineBetween(laser.x1, laser.y1, laser.x2, laser.y2);
      }
    }
  }

  isLethalAtTick(playerBounds: Aabb, attemptTick: number): boolean {
    for (const box of this.spikeBoxes) {
      if (aabbOverlap(playerBounds, box)) return true;
    }
    for (const s of this.saws) {
      if (aabbOverlap(playerBounds, getSawHitboxAtTick(s.def, attemptTick, this.tuning))) return true;
    }
    for (const laser of this.lasers) {
      if (getLaserPhaseAtTick(laser, attemptTick, this.tuning) === 'ON') {
        if (aabbOverlap(playerBounds, getLaserHitbox(laser))) return true;
      }
    }
    return false;
  }

  destroy(): void {
    this.trackGraphics.destroy();
    this.laserGraphics.destroy();
    for (const s of this.saws) {
      s.sprite.destroy();
      s.glow.destroy();
    }
    for (const o of this.staticObjects) o.destroy();
  }
}
