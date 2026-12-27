import { PHYSICS, TILE_SIZE } from '../constants.ts';
import { HARD_TUNING, type DifficultyTuning } from '../state/difficulty.ts';
import { isPanelHorizontal, type Orientation, type PortalPanelDef } from '../types/level.ts';

export interface ActivePortal {
  type: 'A' | 'B';
  panelId: string;
  orientation: Orientation;
  x: number;
  y: number;
}

export interface PortalRayResult {
  valid: boolean;
  hitX: number;
  hitY: number;
  hitNx: number;
  hitNy: number;
  panelId?: string;
  orientation?: Orientation;
  portalX?: number;
  portalY?: number;
}

export interface RectBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface TeleportResult {
  teleported: true;
  entered: 'A' | 'B';
  exited: 'A' | 'B';
  centerX: number;
  centerY: number;
  outVx: number;
  outVy: number;
  speedInto: number;
  exitSpeed: number;
}

export function orientationToNormal(o: Orientation): { nx: number; ny: number } {
  switch (o) {
    case 'UP':
      return { nx: 0, ny: -1 };
    case 'DOWN':
      return { nx: 0, ny: 1 };
    case 'LEFT':
      return { nx: -1, ny: 0 };
    case 'RIGHT':
      return { nx: 1, ny: 0 };
  }
}

export function getPanelSurfaceCoords(panel: PortalPanelDef): {
  planeCoord: number;
  start: number;
  end: number;
} {
  const px = panel.tx * TILE_SIZE;
  const py = panel.ty * TILE_SIZE;
  const len = panel.lengthTiles * TILE_SIZE;

  switch (panel.orientation) {
    case 'UP':
      return { planeCoord: py, start: px, end: px + len };
    case 'DOWN':
      return { planeCoord: py + TILE_SIZE, start: px, end: px + len };
    case 'LEFT':
      return { planeCoord: px, start: py, end: py + len };
    case 'RIGHT':
      return { planeCoord: px + TILE_SIZE, start: py, end: py + len };
  }
}

function matchPanelAtHit(
  hitX: number,
  hitY: number,
  hitNx: number,
  hitNy: number,
  panels: readonly PortalPanelDef[],
  otherPortal: ActivePortal | null,
  tuning: DifficultyTuning
): { valid: boolean; panelId?: string; orientation?: Orientation; portalX?: number; portalY?: number } {
  const halfSpan = PHYSICS.PORTAL_SPAN / 2;
  const edgeEps = tuning.portalEdgeEps;

  for (const panel of panels) {
    const n = orientationToNormal(panel.orientation);
    if (n.nx !== hitNx || n.ny !== hitNy) continue;

    const { planeCoord, start, end } = getPanelSurfaceCoords(panel);
    const horizontal = isPanelHorizontal(panel.orientation);

    const onPlane = horizontal
      ? Math.abs(hitY - planeCoord) <= 2.5
      : Math.abs(hitX - planeCoord) <= 2.5;
    if (!onPlane) continue;

    const along = horizontal ? hitX : hitY;
    if (along < start - edgeEps || along > end + edgeEps) continue;

    const minC = start + halfSpan;
    const maxC = end - halfSpan;
    if (minC > maxC) return { valid: false };

    let clamped = Math.max(minC, Math.min(maxC, along));

    // Avoid overlapping the other portal if placed on the same panel.
    if (otherPortal && otherPortal.panelId === panel.id) {
      const otherAlong = horizontal ? otherPortal.x : otherPortal.y;
      if (Math.abs(clamped - otherAlong) < PHYSICS.PORTAL_SPAN) {
        const tryRight = otherAlong + PHYSICS.PORTAL_SPAN + 2;
        const tryLeft = otherAlong - PHYSICS.PORTAL_SPAN - 2;
        const rightValid = tryRight <= maxC;
        const leftValid = tryLeft >= minC;
        if (rightValid && (!leftValid || along >= otherAlong)) {
          clamped = tryRight;
        } else if (leftValid) {
          clamped = tryLeft;
        } else {
          return { valid: false };
        }
      }
    }

    return {
      valid: true,
      panelId: panel.id,
      orientation: panel.orientation,
      portalX: horizontal ? clamped : planeCoord,
      portalY: horizontal ? planeCoord : clamped,
    };
  }

  return { valid: false };
}

/**
 * DDA grid raycast from gun origin toward aim target.
 * Accepts placement strictly on the active exposed front face of a riveted PortalPanelDef.
 */
export function castPortalRay(
  originX: number,
  originY: number,
  aimX: number,
  aimY: number,
  solidGrid: Uint8Array,
  gridW: number,
  gridH: number,
  panels: readonly PortalPanelDef[],
  otherPortal: ActivePortal | null,
  tuning: DifficultyTuning = HARD_TUNING
): PortalRayResult {
  let dx = aimX - originX;
  let dy = aimY - originY;
  const dist = Math.hypot(dx, dy);
  if (dist < 1e-4) {
    return { valid: false, hitX: originX, hitY: originY, hitNx: 0, hitNy: 0 };
  }
  dx /= dist;
  dy /= dist;

  let mapX = Math.floor(originX / TILE_SIZE);
  let mapY = Math.floor(originY / TILE_SIZE);

  const deltaDistX = Math.abs(dx) < 1e-8 ? 1e30 : TILE_SIZE / Math.abs(dx);
  const deltaDistY = Math.abs(dy) < 1e-8 ? 1e30 : TILE_SIZE / Math.abs(dy);

  let stepX = 1;
  let sideDistX: number;
  if (dx < 0) {
    stepX = -1;
    sideDistX = ((originX - mapX * TILE_SIZE) / TILE_SIZE) * deltaDistX;
  } else {
    sideDistX = (((mapX + 1) * TILE_SIZE - originX) / TILE_SIZE) * deltaDistX;
  }

  let stepY = 1;
  let sideDistY: number;
  if (dy < 0) {
    stepY = -1;
    sideDistY = ((originY - mapY * TILE_SIZE) / TILE_SIZE) * deltaDistY;
  } else {
    sideDistY = (((mapY + 1) * TILE_SIZE - originY) / TILE_SIZE) * deltaDistY;
  }

  let traveled = 0;
  let hitNx = 0;
  let hitNy = 0;
  let hit = false;

  const isSolid = (tx: number, ty: number): boolean => {
    if (tx < 0 || tx >= gridW || ty < 0 || ty >= gridH) return true;
    return solidGrid[ty * gridW + tx] !== 0;
  };

  for (let i = 0; i < 160; i++) {
    if (sideDistX < sideDistY) {
      traveled = sideDistX;
      sideDistX += deltaDistX;
      mapX += stepX;
      hitNx = -stepX;
      hitNy = 0;
    } else {
      traveled = sideDistY;
      sideDistY += deltaDistY;
      mapY += stepY;
      hitNx = 0;
      hitNy = -stepY;
    }

    if (traveled > tuning.maxPortalRange) {
      break;
    }

    if (isSolid(mapX, mapY)) {
      hit = true;
      break;
    }
  }

  if (!hit) {
    const endDist = Math.min(traveled || tuning.maxPortalRange, tuning.maxPortalRange);
    return {
      valid: false,
      hitX: originX + dx * endDist,
      hitY: originY + dy * endDist,
      hitNx: 0,
      hitNy: 0,
    };
  }

  const hitX = originX + dx * traveled;
  const hitY = originY + dy * traveled;

  const match = matchPanelAtHit(hitX, hitY, hitNx, hitNy, panels, otherPortal, tuning);
  if (match.valid) {
    return {
      valid: true,
      hitX,
      hitY,
      hitNx,
      hitNy,
      panelId: match.panelId,
      orientation: match.orientation,
      portalX: match.portalX,
      portalY: match.portalY,
    };
  }

  return {
    valid: false,
    hitX,
    hitY,
    hitNx,
    hitNy,
  };
}

function testEntry(
  prevBounds: RectBounds,
  currBounds: RectBounds,
  preStepVx: number,
  preStepVy: number,
  inPortal: ActivePortal,
  outPortal: ActivePortal,
  gravityDir: 1 | -1,
  tuning: DifficultyTuning
): TeleportResult | null {
  const nIn = orientationToNormal(inPortal.orientation);
  const nOut = orientationToNormal(outPortal.orientation);

  const speedInto = -(preStepVx * nIn.nx + preStepVy * nIn.ny);
  if (speedInto <= 8) return null;

  const inHorizontal = isPanelHorizontal(inPortal.orientation);
  const currCenterX = (currBounds.left + currBounds.right) * 0.5;
  const currCenterY = (currBounds.top + currBounds.bottom) * 0.5;

  const tangentDelta = inHorizontal
    ? Math.abs(currCenterX - inPortal.x)
    : Math.abs(currCenterY - inPortal.y);
  if (tangentDelta > tuning.portalEntryHalfSpan) return null;

  let prevEdgeDist: number;
  let currEdgeDist: number;

  if (inPortal.orientation === 'UP') {
    prevEdgeDist = inPortal.y - prevBounds.bottom;
    currEdgeDist = inPortal.y - currBounds.bottom;
  } else if (inPortal.orientation === 'DOWN') {
    prevEdgeDist = prevBounds.top - inPortal.y;
    currEdgeDist = currBounds.top - inPortal.y;
  } else if (inPortal.orientation === 'RIGHT') {
    prevEdgeDist = prevBounds.left - inPortal.x;
    currEdgeDist = currBounds.left - inPortal.x;
  } else {
    // LEFT
    prevEdgeDist = inPortal.x - prevBounds.right;
    currEdgeDist = inPortal.x - currBounds.right;
  }

  // Entered the aperture plane cleanly (allows slight overlap from pre-step integration)
  if (!(prevEdgeDist >= -12 && currEdgeDist <= 4)) return null;

  const halfW = (currBounds.right - currBounds.left) * 0.5;
  const halfH = (currBounds.bottom - currBounds.top) * 0.5;
  const clear = 2;

  let centerX = outPortal.x;
  let centerY = outPortal.y;
  if (outPortal.orientation === 'UP') {
    centerY = outPortal.y - halfH - clear;
  } else if (outPortal.orientation === 'DOWN') {
    centerY = outPortal.y + halfH + clear;
  } else if (outPortal.orientation === 'RIGHT') {
    centerX = outPortal.x + halfW + clear;
  } else {
    centerX = outPortal.x - halfW - clear;
  }

  const exitSpeed = Math.min(
    Math.max(speedInto, PHYSICS.MIN_PORTAL_EXIT_SPEED),
    PHYSICS.MAX_TOTAL_SPEED
  );

  const outHorizontal = isPanelHorizontal(outPortal.orientation);
  let outVx = 0;
  let outVy = 0;

  let reportedExitSpeed = exitSpeed;

  if (!inHorizontal && !outHorizontal) {
    // wall -> wall
    outVx = nOut.nx * exitSpeed;
    outVy = preStepVy;
  } else if (inHorizontal && outHorizontal) {
    // floor/ceiling -> floor/ceiling
    outVx = preStepVx;
    if (nOut.ny === -gravityDir && speedInto >= 280) {
      // Vertical catapult against active gravity: compensate for high fall gravity so
      // UP->UP / DOWN->DOWN launches clear their target decks cleanly by holding direction.
      reportedExitSpeed = Math.min(Math.max(speedInto * 1.25, 860), PHYSICS.MAX_TOTAL_SPEED);
      outVy = nOut.ny * reportedExitSpeed;
    } else {
      outVy = nOut.ny * exitSpeed;
    }
  } else if (inHorizontal && !outHorizontal) {
    // floor/ceiling drop -> wall launch! Consistent lift relative to active gravity prevents drooping into gap.
    outVx = nOut.nx * exitSpeed;
    outVy = PHYSICS.WALL_LAUNCH_LIFT_Y * gravityDir;
  } else {
    // wall run/dash -> floor/ceiling launch!
    outVx = 0;
    outVy = nOut.ny * exitSpeed;
  }

  // On Medium mode, cap frantic downward-portal exit speed so dash-out-of-portal feels fair & readable
  if (
    outPortal.orientation === 'DOWN' &&
    tuning.downPortalMaxExitVy !== null &&
    outVy > tuning.downPortalMaxExitVy
  ) {
    outVy = tuning.downPortalMaxExitVy;
  }

  return {
    teleported: true,
    entered: inPortal.type,
    exited: outPortal.type,
    centerX,
    centerY,
    outVx,
    outVy,
    speedInto,
    exitSpeed: reportedExitSpeed,
  };
}

export function tryComputePortalTeleport(
  prevBounds: RectBounds,
  currBounds: RectBounds,
  preStepVx: number,
  preStepVy: number,
  portalA: ActivePortal | null,
  portalB: ActivePortal | null,
  cooldownTicks: number,
  gravityDir: 1 | -1 = 1,
  tuning: DifficultyTuning = HARD_TUNING
): TeleportResult | null {
  if (!portalA || !portalB || cooldownTicks > 0) return null;

  return (
    testEntry(prevBounds, currBounds, preStepVx, preStepVy, portalA, portalB, gravityDir, tuning) ??
    testEntry(prevBounds, currBounds, preStepVx, preStepVy, portalB, portalA, gravityDir, tuning)
  );
}
