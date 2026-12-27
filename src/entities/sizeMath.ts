import { PHYSICS, TILE_SIZE } from '../constants.ts';
import type { SizeMode, SizeZoneDef } from '../types/level.ts';
import type { RectBounds } from './portalMath.ts';

/** Returns the new size if the player's (2px-inset) body enters a zone of a different size. */
export function checkSizeZoneEntry(
  playerBounds: RectBounds,
  currentSize: SizeMode,
  zones: readonly SizeZoneDef[]
): SizeMode | null {
  const inset = 2;
  const pL = playerBounds.left + inset;
  const pR = playerBounds.right - inset;
  const pT = playerBounds.top + inset;
  const pB = playerBounds.bottom - inset;
  if (pL >= pR || pT >= pB) return null;

  for (const z of zones) {
    if (z.targetSize === currentSize) continue;
    const zL = z.tx * TILE_SIZE;
    const zT = z.ty * TILE_SIZE;
    const zR = (z.tx + z.tw) * TILE_SIZE;
    const zB = (z.ty + z.th) * TILE_SIZE;
    if (pR > zL && pL < zR && pB > zT && pT < zB) return z.targetSize;
  }
  return null;
}

export function getBodySizeFor(size: SizeMode): { width: number; height: number } {
  return size === 'MINI'
    ? { width: PHYSICS.MINI_PLAYER_W, height: PHYSICS.MINI_PLAYER_H }
    : { width: PHYSICS.PLAYER_W, height: PHYSICS.PLAYER_H };
}

/**
 * Computes a feet-anchored, wall-safe body center for a resize so expanding
 * from Mini (10x14) back to Normal (16x26) never embeds Grandpa in tiles.
 */
export function computeSafeResizedCenter(
  oldBounds: RectBounds,
  newSize: SizeMode,
  gravityDir: 1 | -1,
  solidGrid?: Uint8Array,
  gridW = 0,
  gridH = 0
): { centerX: number; centerY: number; width: number; height: number } {
  const { width, height } = getBodySizeFor(newSize);
  const oldW = oldBounds.right - oldBounds.left;
  const expanding = newSize === 'NORMAL';

  const isSolidPx = (x: number, y: number): boolean => {
    if (!solidGrid || gridW <= 0) return false;
    const tx = Math.floor(x / TILE_SIZE);
    const ty = Math.floor(y / TILE_SIZE);
    if (tx < 0 || tx >= gridW || ty < 0 || ty >= gridH) return false;
    return solidGrid[ty * gridW + tx] !== 0;
  };

  let centerX = (oldBounds.left + oldBounds.right) * 0.5;
  let top: number;
  let bottom: number;

  if (gravityDir === 1) {
    bottom = oldBounds.bottom;
    top = bottom - height;
    if (expanding) {
      for (const sx of [centerX - 4, centerX, centerX + 4]) {
        if (isSolidPx(sx, top + 1)) {
          top = (Math.floor((top + 1) / TILE_SIZE) + 1) * TILE_SIZE;
          bottom = top + height;
          break;
        }
      }
    }
  } else {
    top = oldBounds.top;
    bottom = top + height;
    if (expanding) {
      for (const sx of [centerX - 4, centerX, centerX + 4]) {
        if (isSolidPx(sx, bottom - 1)) {
          bottom = Math.floor((bottom - 1) / TILE_SIZE) * TILE_SIZE;
          top = bottom - height;
          break;
        }
      }
    }
  }

  if (expanding && width > oldW && solidGrid) {
    const rows = [top + 2, (top + bottom) * 0.5, bottom - 2];
    const leftX = centerX - width * 0.5;
    const rightX = centerX + width * 0.5;
    const leftHit = rows.some((ry) => isSolidPx(leftX, ry));
    const rightHit = rows.some((ry) => isSolidPx(rightX, ry));
    if (leftHit) {
      const txL = Math.floor(leftX / TILE_SIZE);
      centerX = (txL + 1) * TILE_SIZE + width * 0.5 + 0.5;
    } else if (rightHit) {
      const txR = Math.floor(rightX / TILE_SIZE);
      centerX = txR * TILE_SIZE - width * 0.5 - 0.5;
    }
  }

  return { centerX, centerY: (top + bottom) * 0.5, width, height };
}
