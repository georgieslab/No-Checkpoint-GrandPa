import { TILE_SIZE } from '../constants.ts';
import { HARD_TUNING, type DifficultyTuning } from '../state/difficulty.ts';
import type { MovingSawDef, SpikeStripDef, TimedLaserDef } from '../types/level.ts';

export interface Aabb {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export type LaserPhase = 'OFF' | 'WARN' | 'ON';

export function aabbOverlap(a: Aabb, b: Aabb): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

/**
 * Forgiving spike hitbox: visual spikes are 32x16 per tile; hitbox is inset 5px on strip ends
 * and trimmed 6px from sharp tips so near-misses feel fair, never cheap.
 */
export function getSpikeStripHitbox(
  spike: SpikeStripDef,
  tuning: DifficultyTuning = HARD_TUNING
): Aabb {
  const x = spike.tx * TILE_SIZE;
  const y = spike.ty * TILE_SIZE;
  const span = spike.count * TILE_SIZE;
  const endInset = tuning.spikeEndInset;
  const tipTrim = tuning.spikeTipTrim;

  switch (spike.orientation) {
    case 'UP':
      return {
        left: x + endInset,
        right: x + span - endInset,
        top: y + 16 + tipTrim,
        bottom: y + TILE_SIZE,
      };
    case 'DOWN':
      return {
        left: x + endInset,
        right: x + span - endInset,
        top: y,
        bottom: y + Math.max(4, 16 - tipTrim),
      };
    case 'LEFT':
      return {
        left: x + 16 + tipTrim,
        right: x + TILE_SIZE,
        top: y + endInset,
        bottom: y + span - endInset,
      };
    case 'RIGHT':
      return {
        left: x,
        right: x + Math.max(4, 16 - tipTrim),
        top: y + endInset,
        bottom: y + span - endInset,
      };
  }
}

export function getSawPositionAtTick(
  saw: MovingSawDef,
  tick: number,
  tuning: DifficultyTuning = HARD_TUNING
): { x: number; y: number } {
  const period = Math.max(20, Math.round(saw.periodTicks * tuning.sawPeriodMult));
  const phase = Math.round((saw.phaseTicks ?? 0) * tuning.sawPeriodMult);
  const t = (((tick + phase) % period) + period) % period / period;
  const u = 0.5 - 0.5 * Math.cos(2 * Math.PI * t);
  return {
    x: saw.x1 + (saw.x2 - saw.x1) * u,
    y: saw.y1 + (saw.y2 - saw.y1) * u,
  };
}

/**
 * Visual saw is 30px diameter; forgiving lethal core scales with active difficulty.
 */
export function getSawHitboxAtTick(
  saw: MovingSawDef,
  tick: number,
  tuning: DifficultyTuning = HARD_TUNING
): Aabb {
  const pos = getSawPositionAtTick(saw, tick, tuning);
  const half = tuning.sawHalfHitbox;
  return {
    left: pos.x - half,
    right: pos.x + half,
    top: pos.y - half,
    bottom: pos.y + half,
  };
}

export function getLaserCycleParams(
  laser: TimedLaserDef,
  tuning: DifficultyTuning = HARD_TUNING
): { periodTicks: number; onTicks: number; warnTicks: number; offTicks: number; phaseTicks: number } {
  const periodTicks = Math.max(40, Math.round(laser.periodTicks * tuning.laserPeriodMult));
  const onTicks = Math.max(12, Math.round(laser.onTicks * tuning.laserOnMult));
  const warnTicks = laser.warnTicks + tuning.laserWarnBonusTicks;
  const offTicks = Math.max(0, periodTicks - onTicks - warnTicks);
  const phaseTicks = Math.round((laser.phaseTicks ?? 0) * tuning.laserPeriodMult);
  return { periodTicks, onTicks, warnTicks, offTicks, phaseTicks };
}

export function getLaserPhaseAtTick(
  laser: TimedLaserDef,
  tick: number,
  tuning: DifficultyTuning = HARD_TUNING
): LaserPhase {
  const { periodTicks, warnTicks, offTicks, phaseTicks } = getLaserCycleParams(laser, tuning);
  const c = (((tick + phaseTicks) % periodTicks) + periodTicks) % periodTicks;
  if (c < offTicks) return 'OFF';
  if (c < offTicks + warnTicks) return 'WARN';
  return 'ON';
}

export function getLaserHitbox(laser: TimedLaserDef): Aabb {
  const minX = Math.min(laser.x1, laser.x2);
  const maxX = Math.max(laser.x1, laser.x2);
  const minY = Math.min(laser.y1, laser.y2);
  const maxY = Math.max(laser.y1, laser.y2);

  // Horizontal or vertical 6px beam hitbox
  if (Math.abs(laser.x2 - laser.x1) >= Math.abs(laser.y2 - laser.y1)) {
    return {
      left: minX,
      right: maxX,
      top: minY - 3,
      bottom: maxY + 3,
    };
  }
  return {
    left: minX - 3,
    right: maxX + 3,
    top: minY,
    bottom: maxY,
  };
}
