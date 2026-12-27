import { TILE_SIZE } from '../constants.ts';
import type { GravityZoneDef } from '../types/level.ts';
import type { RectBounds } from './portalMath.ts';

/**
 * Checks whether the player's body enters any directional anti-gravity field
 * whose targetGravity differs from currentGravity. Uses a forgiving 2px inset
 * so grazing the corner of a field doesn't cause accidental flips.
 */
export function checkGravityZoneEntry(
  playerBounds: RectBounds,
  currentGravity: 1 | -1,
  zones: readonly GravityZoneDef[]
): 1 | -1 | null {
  const inset = 2;
  const pL = playerBounds.left + inset;
  const pR = playerBounds.right - inset;
  const pT = playerBounds.top + inset;
  const pB = playerBounds.bottom - inset;

  if (pL >= pR || pT >= pB) return null;

  for (const zone of zones) {
    if (zone.targetGravity === currentGravity) continue;
    const zL = zone.tx * TILE_SIZE;
    const zT = zone.ty * TILE_SIZE;
    const zR = (zone.tx + zone.tw) * TILE_SIZE;
    const zB = (zone.ty + zone.th) * TILE_SIZE;

    if (pR > zL && pL < zR && pB > zT && pT < zB) {
      return zone.targetGravity;
    }
  }

  return null;
}
