import { TILE_SIZE } from '../constants.ts';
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
export function getSpikeStripHitbox(spike: SpikeStripDef): Aabb {
  const x = spike.tx * TILE_SIZE;
  const y = spike.ty * TILE_SIZE;
  const span = spike.count * TILE_SIZE;

  switch (spike.orientation) {
    case 'UP':
      return {
        left: x + 5,
        right: x + span - 5,
        top: y + 22,
        bottom: y + TILE_SIZE,
      };
    case 'DOWN':
      return {
        left: x + 5,
        right: x + span - 5,
        top: y,
        bottom: y + 10,
      };
    case 'LEFT':
      return {
        left: x + 22,
        right: x + TILE_SIZE,
        top: y + 5,
        bottom: y + span - 5,
      };
    case 'RIGHT':
      return {
        left: x,
        right: x + 10,
        top: y + 5,
        bottom: y + span - 5,
      };
  }
}

export function getSawPositionAtTick(saw: MovingSawDef, tick: number): { x: number; y: number } {
  const phase = saw.phaseTicks ?? 0;
  const t = (((tick + phase) % saw.periodTicks) + saw.periodTicks) % saw.periodTicks / saw.periodTicks;
  const u = 0.5 - 0.5 * Math.cos(2 * Math.PI * t);
  return {
    x: saw.x1 + (saw.x2 - saw.x1) * u,
    y: saw.y1 + (saw.y2 - saw.y1) * u,
  };
}

/**
 * Visual saw is 30px diameter; forgiving lethal core is 18x18 centered.
 */
export function getSawHitboxAtTick(saw: MovingSawDef, tick: number): Aabb {
  const pos = getSawPositionAtTick(saw, tick);
  return {
    left: pos.x - 9,
    right: pos.x + 9,
    top: pos.y - 9,
    bottom: pos.y + 9,
  };
}

export function getLaserPhaseAtTick(laser: TimedLaserDef, tick: number): LaserPhase {
  const phase = laser.phaseTicks ?? 0;
  const c = (((tick + phase) % laser.periodTicks) + laser.periodTicks) % laser.periodTicks;
  const offTicks = Math.max(0, laser.periodTicks - laser.onTicks - laser.warnTicks);
  if (c < offTicks) return 'OFF';
  if (c < offTicks + laser.warnTicks) return 'WARN';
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
