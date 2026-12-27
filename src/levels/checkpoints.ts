import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';
import { buildSolidGrid } from './validator.ts';

export interface CheckpointDef {
  index: number;
  tx: number;
  ty: number;
  x: number;
  y: number;
}

/**
 * Deterministically places 2 safe mid-level Checkpoints per action dimension
 * (around 37% and 72% across the level) for MEDIUM difficulty mode.
 */
export function computeLevelCheckpoints(
  level: LevelData,
  providedGrid?: Uint8Array
): CheckpointDef[] {
  if (level.quietHome) return [];

  const grid = providedGrid ?? buildSolidGrid(level);
  const w = level.widthTiles;
  const h = level.heightTiles;
  const isSolid = (tx: number, ty: number): boolean =>
    tx < 0 || tx >= w || ty < 0 || ty >= h ? true : grid[ty * w + tx] !== 0;

  const isSafeSpot = (tx: number, floorTy: number): boolean => {
    if (floorTy < 14 || floorTy >= 27) return false;
    for (let dx = -1; dx <= 1; dx++) {
      if (!isSolid(tx + dx, floorTy)) return false;
      for (let dy = 1; dy <= 3; dy++) {
        if (isSolid(tx + dx, floorTy - dy)) return false;
      }
    }

    const px = tx * TILE_SIZE + 16;
    const py = floorTy * TILE_SIZE - 16;

    for (const p of level.portalPanels) {
      if (tx >= p.tx - 1 && tx <= p.tx + p.lengthTiles && Math.abs(floorTy - p.ty) <= 2) {
        return false;
      }
    }
    for (const hz of level.hazards) {
      if (hz.type === 'spikes') {
        const x1 = hz.tx * TILE_SIZE - 24;
        const x2 = (hz.tx + hz.count) * TILE_SIZE + 24;
        const y1 = hz.ty * TILE_SIZE - 24;
        const y2 = (hz.ty + 1) * TILE_SIZE + 24;
        if (px >= x1 && px <= x2 && py >= y1 && py <= y2) return false;
      } else {
        const x1 = Math.min(hz.x1, hz.x2) - 40;
        const x2 = Math.max(hz.x1, hz.x2) + 40;
        const y1 = Math.min(hz.y1, hz.y2) - 40;
        const y2 = Math.max(hz.y1, hz.y2) + 40;
        if (px >= x1 && px <= x2 && py >= y1 && py <= y2) return false;
      }
    }
    for (const e of level.enemies) {
      if (px >= e.minX - 48 && px <= e.maxX + 48 && Math.abs(py - e.y) < 64) {
        return false;
      }
    }
    for (const gz of level.gravityZones ?? []) {
      if (
        tx >= gz.tx - 1 &&
        tx <= gz.tx + gz.tw &&
        floorTy - 1 >= gz.ty &&
        floorTy - 1 <= gz.ty + gz.th
      ) {
        return false;
      }
    }
    return true;
  };

  const targets = [Math.round(w * 0.37), Math.round(w * 0.72)];
  const checkpoints: CheckpointDef[] = [];

  for (const targetTx of targets) {
    let best: { tx: number; ty: number } | null = null;
    let bestDist = Infinity;
    for (let tx = Math.max(30, targetTx - 50); tx <= Math.min(w - 30, targetTx + 50); tx++) {
      for (let ty = 15; ty <= 26; ty++) {
        if (isSafeSpot(tx, ty)) {
          const dist = Math.abs(tx - targetTx);
          if (dist < bestDist) {
            bestDist = dist;
            best = { tx, ty };
          }
          break;
        }
      }
    }
    if (best) {
      checkpoints.push({
        index: checkpoints.length + 1,
        tx: best.tx,
        ty: best.ty,
        x: best.tx * TILE_SIZE + 16,
        y: best.ty * TILE_SIZE - 16,
      });
    }
  }

  return checkpoints;
}
