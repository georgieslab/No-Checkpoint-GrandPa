/**
 * Deterministic 60Hz Multi-Level Physics, Sightline & Pacing Audit (Worlds 1-5 + Home: 30 Levels).
 * Run with: npm.cmd run verify
 */
import { FIXED_DT, PHYSICS, TILE_SIZE } from '../src/constants.ts';
import {
  getLaserPhaseAtTick,
  getSawPositionAtTick,
  type Aabb,
} from '../src/entities/hazardMath.ts';
import { createInitialPlayerMoveState, stepPlayerVelocity } from '../src/entities/playerMath.ts';
import {
  castPortalRay,
  tryComputePortalTeleport,
  type ActivePortal,
} from '../src/entities/portalMath.ts';
import { ALL_LEVELS } from '../src/levels/index.ts';
import { computeLevelCheckpoints } from '../src/levels/checkpoints.ts';
import { buildSolidGrid, validateLevel } from '../src/levels/validator.ts';
import { HARD_TUNING, MEDIUM_TUNING, type DifficultyTuning } from '../src/state/difficulty.ts';
import { aabbOverlap, getSpikeStripHitbox } from '../src/entities/hazardMath.ts';
import { computeSafeResizedCenter } from '../src/entities/sizeMath.ts';

// World 4 dimensions reuse proven later sections of earlier dimensions (see world4Builder.ts)
const DERIVED_LEVELS: Record<string, { templateId: string; tp: string; p: string }> = {
  'dim-19-atomic-shrinkway': { templateId: 'dim-07-chrono-vestibule', tp: 'p7_', p: 'p19_' },
  'dim-20-micro-vent-matrix': { templateId: 'dim-10-clockwork-shaft', tp: 'p10_', p: 'p20_' },
  'dim-21-needle-eye-gallery': { templateId: 'dim-08-paradox-loop', tp: 'p8_', p: 'p21_' },
  'dim-22-piston-crusher-duct': { templateId: 'dim-09-deja-vu-duct', tp: 'p9_', p: 'p22_' },
  'dim-23-quantum-pocket-foundry': { templateId: 'dim-11-split-second-foundry', tp: 'p11_', p: 'p23_' },
  'dim-24-sub-atomic-horizon': { templateId: 'dim-12-causality-breach', tp: 'p12_', p: 'p24_' },
  'dim-25-paradox-inversion': { templateId: 'dim-13-inversion-bay', tp: 'p13_', p: 'p25_' },
  'dim-26-micro-paradox': { templateId: 'dim-07-chrono-vestibule', tp: 'p7_', p: 'p26_' },
  'dim-27-weightless-micro-vent': { templateId: 'dim-16-polarity-turbine', tp: 'p16_', p: 'p27_' },
  'dim-28-quantum-convergence': { templateId: 'dim-15-zero-g-spillway', tp: 'p15_', p: 'p28_' },
  'dim-29-singularity-gauntlet': { templateId: 'dim-18-event-horizon', tp: 'p18_', p: 'p29_' },
};
import { createEmptyTickInput } from '../src/state/input.ts';
import type { LevelData, PortalPanelDef } from '../src/types/level.ts';

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    process.exit(1);
  }
}

function panelCenterOnFace(panel: PortalPanelDef): { x: number; y: number } {
  switch (panel.orientation) {
    case 'UP':
      return { x: (panel.tx + panel.lengthTiles * 0.5) * TILE_SIZE, y: panel.ty * TILE_SIZE };
    case 'DOWN':
      return { x: (panel.tx + panel.lengthTiles * 0.5) * TILE_SIZE, y: (panel.ty + 1) * TILE_SIZE };
    case 'LEFT':
      return { x: panel.tx * TILE_SIZE, y: (panel.ty + panel.lengthTiles * 0.5) * TILE_SIZE };
    case 'RIGHT':
      return { x: (panel.tx + 1) * TILE_SIZE, y: (panel.ty + panel.lengthTiles * 0.5) * TILE_SIZE };
  }
}

function verifyPanelSightline(
  lvl: LevelData,
  grid: Uint8Array,
  panelId: string,
  gunTx: number,
  gunTy: number
): void {
  const p = lvl.portalPanels.find((q) => q.id === panelId);
  assert(Boolean(p), `[${lvl.id}] Missing panel ${panelId}`);
  const face = panelCenterOnFace(p!);
  const eps = p!.orientation === 'UP' ? 1 : p!.orientation === 'DOWN' ? -1 : p!.orientation === 'LEFT' ? 1 : -1;
  const ax = face.x + (p!.orientation === 'LEFT' || p!.orientation === 'RIGHT' ? eps * 2 : 0);
  const ay = face.y + (p!.orientation === 'UP' || p!.orientation === 'DOWN' ? eps * 2 : 0);

  const res = castPortalRay(
    gunTx * TILE_SIZE,
    gunTy * TILE_SIZE,
    ax,
    ay,
    grid,
    lvl.widthTiles,
    lvl.heightTiles,
    lvl.portalPanels,
    null
  );
  assert(
    res.valid && res.panelId === panelId,
    `[${lvl.id}] Sightline failed for ${panelId}: from=(${gunTx},${gunTy}) valid=${res.valid} hit=${res.panelId ?? 'NONE'} at=(${(res.hitX / TILE_SIZE).toFixed(2)},${(res.hitY / TILE_SIZE).toFixed(2)}) n=(${res.hitNx},${res.hitNy})`
  );
}

function simulateHorizontalLaunch(
  lvl: LevelData,
  inId: string,
  outId: string,
  dropTiles: number,
  landingDropTiles: number,
  minClearedTiles: number
): void {
  const pIn = lvl.portalPanels.find((p) => p.id === inId)!;
  const pOut = lvl.portalPanels.find((p) => p.id === outId)!;
  const fcIn = panelCenterOnFace(pIn);
  const fcOut = panelCenterOnFace(pOut);
  const portalA: ActivePortal = { type: 'A', panelId: pIn.id, orientation: pIn.orientation, ...fcIn };
  const portalB: ActivePortal = { type: 'B', panelId: pOut.id, orientation: pOut.orientation, ...fcOut };

  const s = createInitialPlayerMoveState();
  let cx = portalA.x;
  let cy = portalA.y - dropTiles * TILE_SIZE;
  let teleported = false;
  let launchVx = 0;

  for (let t = 0; t < 200; t++) {
    const prev: Aabb = { left: cx - 8, right: cx + 8, top: cy - 13, bottom: cy + 13 };
    stepPlayerVelocity(s, createEmptyTickInput(), false, false, false, FIXED_DT);
    cx += s.vx * FIXED_DT;
    cy += s.vy * FIXED_DT;
    const curr: Aabb = { left: cx - 8, right: cx + 8, top: cy - 13, bottom: cy + 13 };

    if (!teleported) {
      const warp = tryComputePortalTeleport(prev, curr, s.vx, s.vy, portalA, portalB, s.portalCooldownTicks);
      if (warp) {
        teleported = true;
        cx = warp.centerX;
        cy = warp.centerY;
        s.vx = warp.outVx;
        s.vy = warp.outVy;
        s.portalCooldownTicks = PHYSICS.PORTAL_COOLDOWN_TICKS;
        launchVx = warp.outVx;
      }
    } else if (cy - portalB.y >= landingDropTiles * TILE_SIZE - 13) {
      const cleared = (cx - portalB.x) / TILE_SIZE;
      assert(launchVx >= 420, `[${lvl.id}] ${inId}->${outId} launchVx=${launchVx} < 420`);
      assert(
        cleared >= minClearedTiles,
        `[${lvl.id}] ${inId}->${outId} cleared ${cleared.toFixed(2)} < ${minClearedTiles} tiles`
      );
      return;
    }
  }
  throw new Error(`[${lvl.id}] Launch ${inId}->${outId} never completed!`);
}

function simulateVerticalCatapultOnce(
  lvl: LevelData,
  inId: string,
  outId: string,
  dropTiles: number,
  targetTopTy: number,
  targetTx: number,
  tuning: DifficultyTuning
): void {
  const pIn = lvl.portalPanels.find((p) => p.id === inId)!;
  const pOut = lvl.portalPanels.find((p) => p.id === outId)!;
  const portalA: ActivePortal = { type: 'A', panelId: pIn.id, orientation: pIn.orientation, ...panelCenterOnFace(pIn) };
  const portalB: ActivePortal = { type: 'B', panelId: pOut.id, orientation: pOut.orientation, ...panelCenterOnFace(pOut) };

  const s = createInitialPlayerMoveState();
  let cx = portalA.x;
  let cy = portalA.y - dropTiles * TILE_SIZE;
  let afterWarp = -1;
  let minY = 99999;

  for (let t = 0; t < 200; t++) {
    const prev: Aabb = { left: cx - 8, right: cx + 8, top: cy - 13, bottom: cy + 13 };
    const inp = createEmptyTickInput();
    if (afterWarp >= 0) {
      // Must clear cleanly just by holding RIGHT — NO air-dash required!
      inp.right = true;
    }
    stepPlayerVelocity(s, inp, false, false, false, FIXED_DT, tuning);
    cx += s.vx * FIXED_DT;
    cy += s.vy * FIXED_DT;
    const curr: Aabb = { left: cx - 8, right: cx + 8, top: cy - 13, bottom: cy + 13 };

    if (afterWarp < 0) {
      const warp = tryComputePortalTeleport(prev, curr, s.vx, s.vy, portalA, portalB, s.portalCooldownTicks, 1, tuning);
      if (warp) {
        cx = warp.centerX;
        cy = warp.centerY;
        s.vx = warp.outVx;
        s.vy = warp.outVy;
        s.portalCooldownTicks = PHYSICS.PORTAL_COOLDOWN_TICKS;
        afterWarp = 0;
        assert(warp.outVy <= -450, `[${lvl.id}] Catapult (${tuning.label}) ${inId}->${outId} vy=${warp.outVy} too weak!`);
      }
    } else {
      afterWarp++;
      if (cy + 13 < minY) minY = cy + 13;
      if (cx >= targetTx * TILE_SIZE && cy + 13 <= targetTopTy * TILE_SIZE + 8) {
        return;
      }
    }
  }
  throw new Error(
    `[${lvl.id}] Vertical catapult (${tuning.label}, no-dash) ${inId}->${outId} failed to reach (tx=${targetTx}, ty=${targetTopTy}); minFeetTy=${(minY / TILE_SIZE).toFixed(2)}, endTx=${(cx / TILE_SIZE).toFixed(2)}`
  );
}

function simulateVerticalCatapult(
  lvl: LevelData,
  inId: string,
  outId: string,
  dropTiles: number,
  targetTopTy: number,
  targetTx: number
): void {
  simulateVerticalCatapultOnce(lvl, inId, outId, dropTiles, targetTopTy, targetTx, MEDIUM_TUNING);
  simulateVerticalCatapultOnce(lvl, inId, outId, dropTiles, targetTopTy, targetTx, HARD_TUNING);
}

function simulateDashOutOfPortal(
  lvl: LevelData,
  inId: string,
  outId: string,
  dir: 'RIGHT' | 'LEFT',
  safeLedgeTx: number,
  safeLedgeTy: number,
  doDash: boolean,
  tuning: DifficultyTuning = HARD_TUNING
): boolean {
  const pIn = lvl.portalPanels.find((p) => p.id === inId)!;
  const pOut = lvl.portalPanels.find((p) => p.id === outId)!;
  const portalA: ActivePortal = { type: 'A', panelId: pIn.id, orientation: pIn.orientation, ...panelCenterOnFace(pIn) };
  const portalB: ActivePortal = { type: 'B', panelId: pOut.id, orientation: pOut.orientation, ...panelCenterOnFace(pOut) };

  const s = createInitialPlayerMoveState();
  let cx = portalA.x;
  let cy = portalA.y - 6 * TILE_SIZE;
  let afterWarp = -1;

  for (let t = 0; t < 180; t++) {
    const prev: Aabb = { left: cx - 8, right: cx + 8, top: cy - 13, bottom: cy + 13 };
    const inp = createEmptyTickInput();
    if (afterWarp >= 0) {
      if (dir === 'RIGHT') inp.right = true;
      else inp.left = true;
      if (doDash && afterWarp === 1) inp.dashJustPressed = true;
    }
    stepPlayerVelocity(s, inp, false, false, false, FIXED_DT, tuning);
    cx += s.vx * FIXED_DT;
    cy += s.vy * FIXED_DT;
    const curr: Aabb = { left: cx - 8, right: cx + 8, top: cy - 13, bottom: cy + 13 };

    if (afterWarp < 0) {
      const warp = tryComputePortalTeleport(prev, curr, s.vx, s.vy, portalA, portalB, s.portalCooldownTicks, 1, tuning);
      if (warp) {
        cx = warp.centerX;
        cy = warp.centerY;
        s.vx = warp.outVx;
        s.vy = warp.outVy;
        s.portalCooldownTicks = PHYSICS.PORTAL_COOLDOWN_TICKS;
        afterWarp = 0;
      }
    } else {
      afterWarp++;
      const reachedX =
        dir === 'RIGHT' ? cx >= safeLedgeTx * TILE_SIZE : cx <= safeLedgeTx * TILE_SIZE;
      if (reachedX && cy + 13 <= safeLedgeTy * TILE_SIZE + 8) return true;
      if (cy + 13 >= (safeLedgeTy + 4) * TILE_SIZE + 16) return false;
    }
  }
  return false;
}

function simulateVaultOverSpikeWall(
  lvl: LevelData,
  inId: string,
  outId: string,
  wallTx: number,
  balconyTy: number,
  doDash: boolean,
  tuning: DifficultyTuning = HARD_TUNING
): boolean {
  const pIn = lvl.portalPanels.find((p) => p.id === inId)!;
  const pOut = lvl.portalPanels.find((p) => p.id === outId)!;
  const portalA: ActivePortal = { type: 'A', panelId: pIn.id, orientation: pIn.orientation, ...panelCenterOnFace(pIn) };
  const portalB: ActivePortal = { type: 'B', panelId: pOut.id, orientation: pOut.orientation, ...panelCenterOnFace(pOut) };

  const s = createInitialPlayerMoveState();
  let cx = portalA.x;
  let cy = portalA.y - 8 * TILE_SIZE;
  let afterWarp = -1;

  for (let t = 0; t < 180; t++) {
    const prev: Aabb = { left: cx - 8, right: cx + 8, top: cy - 13, bottom: cy + 13 };
    const inp = createEmptyTickInput();
    if (afterWarp >= 0) {
      inp.right = true;
      if (doDash && afterWarp === 18) {
        inp.up = true;
        inp.dashJustPressed = true;
      }
    }
    stepPlayerVelocity(s, inp, false, false, false, FIXED_DT, tuning);
    cx += s.vx * FIXED_DT;
    cy += s.vy * FIXED_DT;
    const curr: Aabb = { left: cx - 8, right: cx + 8, top: cy - 13, bottom: cy + 13 };

    if (afterWarp < 0) {
      const warp = tryComputePortalTeleport(prev, curr, s.vx, s.vy, portalA, portalB, s.portalCooldownTicks, 1, tuning);
      if (warp) {
        cx = warp.centerX;
        cy = warp.centerY;
        s.vx = warp.outVx;
        s.vy = warp.outVy;
        s.portalCooldownTicks = PHYSICS.PORTAL_COOLDOWN_TICKS;
        afterWarp = 0;
      }
    } else {
      afterWarp++;
      if (cx + 8 >= wallTx * TILE_SIZE) {
        // Must clear ABOVE balconyTy (feet <= balconyTy*32 + 6)
        return cy + 13 <= balconyTy * TILE_SIZE + 6;
      }
    }
  }
  return false;
}

function simulateInvertedCeilingLaunch(
  lvl: LevelData,
  inId: string,
  outId: string,
  upDropTiles: number,
  landingUpTiles: number,
  minClearedTiles: number
): void {
  const pIn = lvl.portalPanels.find((p) => p.id === inId)!;
  const pOut = lvl.portalPanels.find((p) => p.id === outId)!;
  const portalA: ActivePortal = { type: 'A', panelId: pIn.id, orientation: pIn.orientation, ...panelCenterOnFace(pIn) };
  const portalB: ActivePortal = { type: 'B', panelId: pOut.id, orientation: pOut.orientation, ...panelCenterOnFace(pOut) };

  const s = createInitialPlayerMoveState();
  s.gravityDir = -1; // falling UPWARD into ceiling 'DOWN' panel!
  let cx = portalA.x;
  let cy = portalA.y + upDropTiles * TILE_SIZE;
  let teleported = false;
  let launchVx = 0;

  for (let t = 0; t < 200; t++) {
    const prev: Aabb = { left: cx - 8, right: cx + 8, top: cy - 13, bottom: cy + 13 };
    stepPlayerVelocity(s, createEmptyTickInput(), false, false, false, FIXED_DT);
    cx += s.vx * FIXED_DT;
    cy += s.vy * FIXED_DT;
    const curr: Aabb = { left: cx - 8, right: cx + 8, top: cy - 13, bottom: cy + 13 };

    if (!teleported) {
      const warp = tryComputePortalTeleport(prev, curr, s.vx, s.vy, portalA, portalB, s.portalCooldownTicks, -1);
      if (warp) {
        teleported = true;
        cx = warp.centerX;
        cy = warp.centerY;
        s.vx = warp.outVx;
        s.vy = warp.outVy;
        assert(warp.outVy > 0, `[${lvl.id}] Inverted launch ${inId}->${outId} should lift downward (+vy), got ${warp.outVy}`);
        s.portalCooldownTicks = PHYSICS.PORTAL_COOLDOWN_TICKS;
        launchVx = warp.outVx;
      }
    } else if (portalB.y - cy >= landingUpTiles * TILE_SIZE - 13) {
      const cleared = (cx - portalB.x) / TILE_SIZE;
      assert(launchVx >= 420, `[${lvl.id}] Inverted launch ${inId}->${outId} launchVx=${launchVx} < 420`);
      assert(
        cleared >= minClearedTiles,
        `[${lvl.id}] Inverted launch ${inId}->${outId} cleared ${cleared.toFixed(2)} < ${minClearedTiles} tiles`
      );
      return;
    }
  }
  throw new Error(`[${lvl.id}] Inverted ceiling launch ${inId}->${outId} never completed!`);
}

console.log('=== No Checkpoints, Grandpa — Worlds 1-5 + Home (30 Levels) Physics Audit ===');

const seenIds = new Set<string>();
const seenNames = new Set<string>();

// Sightlines for EVERY portal panel across all 12 levels (100% coverage)
const LEVEL_SIGHTLINES: Record<string, Array<[string, number, number]>> = {
  'dim-01-sub-basement-zeta': [
    ['p_gap1_in', 80.5, 21.5], ['p_gap1_out', 80.5, 21.5],
    ['p_launch1_in', 136.3, 16.5], ['p_launch1_out', 135.5, 16.5],
    ['p_dash1_in', 185.3, 21.5], ['p_dash1_out', 183.5, 21.5],
    ['p_midair_in', 265.3, 21.0], ['p_midair_out', 264.5, 21.0],
    ['p_crys_in', 285.5, 22.5], ['p_crys_out', 285.5, 22.5],
    ['p_launch2_in', 307.3, 20.5], ['p_launch2_out', 306.5, 20.5],
    ['p_final_in', 338.3, 22.5], ['p_final_out', 336.5, 22.5],
  ],
  'dim-02-coolant-spillway': [
    ['p2_cat1_in', 80.3, 16.5], ['p2_cat1_out', 79.5, 16.5],
    ['p2_launch1_in', 114.3, 16.5], ['p2_launch1_out', 113.5, 16.5],
    ['p2_dash1_in', 158.3, 21.5], ['p2_dash1_out', 157.5, 21.5],
    ['p2_cat2_in', 248.3, 19.5], ['p2_cat2_out', 247.5, 19.5],
    ['p2_crys_in', 279.5, 22.5], ['p2_crys_out', 279.5, 22.5],
    ['p2_launch2_in', 305.3, 20.5], ['p2_launch2_out', 304.5, 20.5],
    ['p2_final_in', 332.3, 22.5], ['p2_final_out', 331.5, 22.5],
  ],
  'dim-03-ricochet-gallery': [
    ['p3_snipe_in', 75.5, 21.5], ['p3_snipe_out', 75.5, 21.5],
    ['p3_launch1_in', 118.3, 16.5], ['p3_launch1_out', 117.5, 16.5],
    ['p3_rev_in', 177.3, 21.5], ['p3_rev_out', 176.5, 21.5],
    ['p3_bridge_in', 159.5, 20.5], ['p3_bridge_out', 164.0, 20.5],
    ['p3_mid_in', 260.3, 21.0], ['p3_mid_out', 259.5, 21.0],
    ['p3_crys_in', 281.5, 22.5], ['p3_crys_out', 281.5, 22.5],
    ['p3_launch2_in', 307.3, 20.5], ['p3_launch2_out', 306.5, 20.5],
    ['p3_final_in', 338.3, 22.5], ['p3_final_out', 336.5, 22.5],
  ],
  'dim-04-centrifuge-walk': [
    ['p4_launch1_in', 106.3, 17.5], ['p4_launch1_out', 105.5, 17.5],
    ['p4_dash1_in', 166.3, 21.5], ['p4_dash1_out', 165.5, 21.5],
    ['p4_mid_in', 252.3, 21.0], ['p4_mid_out', 251.5, 21.0],
    ['p4_crys_in', 275.5, 22.5], ['p4_crys_out', 275.5, 22.5],
    ['p4_launch2_in', 303.3, 20.5], ['p4_launch2_out', 302.5, 20.5],
    ['p4_final_in', 332.3, 22.5], ['p4_final_out', 331.5, 22.5],
  ],
  'dim-05-capacitor-foundry': [
    ['p5_gap_in', 75.5, 21.5], ['p5_gap_out', 75.5, 21.5],
    ['p5_launch1_in', 114.3, 16.5], ['p5_launch1_out', 113.5, 16.5],
    ['p5_vault_in', 164.3, 16.5], ['p5_vault_out', 163.5, 16.5],
    ['p5_mid_in', 256.3, 21.0], ['p5_mid_out', 255.5, 21.0],
    ['p5_crys_in', 279.5, 22.5], ['p5_crys_out', 279.5, 22.5],
    ['p5_launch2_in', 307.3, 20.5], ['p5_launch2_out', 306.5, 20.5],
    ['p5_final_in', 338.3, 22.5], ['p5_final_out', 336.5, 22.5],
  ],
  'dim-06-rift-terminus': [
    ['p6_gap_in', 76.5, 21.5], ['p6_gap_out', 76.5, 21.5],
    ['p6_launch1_in', 118.3, 16.5], ['p6_launch1_out', 117.5, 16.5],
    ['p6_dash1_in', 164.3, 21.5], ['p6_dash1_out', 163.5, 21.5],
    ['p6_cat_in', 188.3, 20.5], ['p6_cat_out', 187.5, 20.5],
    ['p6_mid_in', 262.3, 21.0], ['p6_mid_out', 261.5, 21.0],
    ['p6_crys_in', 285.5, 22.5], ['p6_crys_out', 285.5, 22.5],
    ['p6_launch2_in', 311.3, 20.5], ['p6_launch2_out', 310.5, 20.5],
    ['p6_final_in', 342.3, 22.5], ['p6_final_out', 340.5, 22.5],
  ],
  'dim-07-chrono-vestibule': [
    ['p7_cross_in', 82.5, 22.5], ['p7_cross_out', 82.5, 22.5],
    ['p7_launch1_in', 121.3, 16.5], ['p7_launch1_out', 120.5, 16.5],
    ['p7_dash1_in', 164.3, 21.5], ['p7_dash1_out', 163.5, 21.5],
    ['p7_mid_in', 255.3, 21.0], ['p7_mid_out', 254.5, 21.0],
    ['p7_crys_in', 279.5, 22.5], ['p7_crys_out', 279.5, 22.5],
    ['p7_launch2_in', 305.3, 20.5], ['p7_launch2_out', 304.5, 20.5],
    ['p7_final_in', 332.3, 22.5], ['p7_final_out', 331.5, 22.5],
  ],
  'dim-08-paradox-loop': [
    ['p8_cat1_in', 80.3, 16.5], ['p8_cat1_out', 79.5, 16.5],
    ['p8_launch1_in', 114.3, 16.5], ['p8_launch1_out', 113.5, 16.5],
    ['p8_rev_in', 177.3, 21.5], ['p8_rev_out', 176.5, 21.5],
    ['p8_bridge_in', 159.5, 20.5], ['p8_bridge_out', 164.0, 20.5],
    ['p8_mid_in', 260.3, 21.0], ['p8_mid_out', 259.5, 21.0],
    ['p8_crys_in', 281.5, 22.5], ['p8_crys_out', 281.5, 22.5],
    ['p8_launch2_in', 307.3, 20.5], ['p8_launch2_out', 306.5, 20.5],
    ['p8_final_in', 338.3, 22.5], ['p8_final_out', 336.5, 22.5],
  ],
  'dim-09-deja-vu-duct': [
    ['p9_gap_in', 75.5, 21.5], ['p9_gap_out', 75.5, 21.5],
    ['p9_launch1_in', 114.3, 16.5], ['p9_launch1_out', 113.5, 16.5],
    ['p9_dash1_in', 162.3, 21.5], ['p9_dash1_out', 161.5, 21.5],
    ['p9_mid_in', 252.3, 21.0], ['p9_mid_out', 251.5, 21.0],
    ['p9_crys_in', 275.5, 22.5], ['p9_crys_out', 275.5, 22.5],
    ['p9_launch2_in', 303.3, 20.5], ['p9_launch2_out', 302.5, 20.5],
    ['p9_final_in', 332.3, 22.5], ['p9_final_out', 331.5, 22.5],
  ],
  'dim-10-clockwork-shaft': [
    ['p10_cat1_in', 80.3, 16.5], ['p10_cat1_out', 79.5, 16.5],
    ['p10_launch1_in', 114.3, 16.5], ['p10_launch1_out', 113.5, 16.5],
    ['p10_dash1_in', 158.3, 21.5], ['p10_dash1_out', 157.5, 21.5],
    ['p10_cat2_in', 248.3, 19.5], ['p10_cat2_out', 247.5, 19.5],
    ['p10_crys_in', 279.5, 22.5], ['p10_crys_out', 279.5, 22.5],
    ['p10_launch2_in', 305.3, 20.5], ['p10_launch2_out', 304.5, 20.5],
    ['p10_final_in', 332.3, 22.5], ['p10_final_out', 331.5, 22.5],
  ],
  'dim-11-split-second-foundry': [
    ['p11_gap_in', 75.5, 21.5], ['p11_gap_out', 75.5, 21.5],
    ['p11_launch1_in', 114.3, 16.5], ['p11_launch1_out', 113.5, 16.5],
    ['p11_vault_in', 164.3, 16.5], ['p11_vault_out', 163.5, 16.5],
    ['p11_mid_in', 256.3, 21.0], ['p11_mid_out', 255.5, 21.0],
    ['p11_crys_in', 279.5, 22.5], ['p11_crys_out', 279.5, 22.5],
    ['p11_launch2_in', 307.3, 20.5], ['p11_launch2_out', 306.5, 20.5],
    ['p11_final_in', 338.3, 22.5], ['p11_final_out', 336.5, 22.5],
  ],
  'dim-12-causality-breach': [
    ['p12_gap_in', 76.5, 21.5], ['p12_gap_out', 76.5, 21.5],
    ['p12_launch1_in', 118.3, 16.5], ['p12_launch1_out', 117.5, 16.5],
    ['p12_dash1_in', 164.3, 21.5], ['p12_dash1_out', 163.5, 21.5],
    ['p12_cat_in', 188.3, 20.5], ['p12_cat_out', 187.5, 20.5],
    ['p12_mid_in', 262.3, 21.0], ['p12_mid_out', 261.5, 21.0],
    ['p12_crys_in', 285.5, 22.5], ['p12_crys_out', 285.5, 22.5],
    ['p12_launch2_in', 311.3, 20.5], ['p12_launch2_out', 310.5, 20.5],
    ['p12_final_in', 342.3, 22.5], ['p12_final_out', 340.5, 22.5],
  ],
  'dim-13-inversion-bay': [
    ['p13_gap_in', 80.5, 21.5], ['p13_gap_out', 80.5, 21.5],
    ['p13_inv_in', 119.5, 21.0], ['p13_inv_out', 119.5, 21.0],
    ['p13_dash1_in', 164.3, 22.8], ['p13_dash1_out', 163.5, 22.8],
    ['p13_mid_in', 255.3, 21.0], ['p13_mid_out', 254.5, 21.0],
    ['p13_crys_in', 279.5, 22.5], ['p13_crys_out', 279.5, 22.5],
    ['p13_launch2_in', 305.3, 20.5], ['p13_launch2_out', 304.5, 20.5],
    ['p13_final_in', 332.3, 22.5], ['p13_final_out', 331.5, 22.5],
  ],
  'dim-14-ceiling-catwalk': [
    ['p14_cat1_in', 80.3, 21.0], ['p14_cat1_out', 79.5, 21.0],
    ['p14_launch1_in', 117.3, 16.5], ['p14_launch1_out', 116.5, 16.5],
    ['p14_dash1_in', 158.3, 21.5], ['p14_dash1_out', 157.5, 21.5],
    ['p14_cat2_in', 248.3, 19.5], ['p14_cat2_out', 247.5, 19.5],
    ['p14_crys_in', 275.5, 17.5], ['p14_crys_out', 275.5, 17.5],
    ['p14_launch2_in', 305.3, 20.5], ['p14_launch2_out', 304.5, 20.5],
    ['p14_final_in', 332.3, 22.5], ['p14_final_out', 331.5, 22.5],
  ],
  'dim-15-zero-g-spillway': [
    ['p15_snipe_in', 77.5, 21.5], ['p15_snipe_out', 77.5, 21.5],
    ['p15_launch1_in', 119.3, 16.5], ['p15_launch1_out', 118.5, 16.5],
    ['p15_rev_in', 177.3, 20.5], ['p15_rev_out', 176.5, 20.5],
    ['p15_mid_in', 261.3, 21.0], ['p15_mid_out', 260.5, 21.0],
    ['p15_crys_in', 277.5, 22.5], ['p15_crys_out', 277.5, 22.5],
    ['p15_launch2_in', 305.3, 20.5], ['p15_launch2_out', 304.5, 20.5],
    ['p15_final_in', 332.3, 22.5], ['p15_final_out', 331.5, 22.5],
  ],
  'dim-16-polarity-turbine': [
    ['p16_inv_in', 116.5, 21.0], ['p16_inv_out', 116.5, 21.0],
    ['p16_dash1_in', 164.3, 21.5], ['p16_dash1_out', 163.5, 21.5],
    ['p16_mid_in', 258.3, 21.0], ['p16_mid_out', 257.5, 21.0],
    ['p16_crys_in', 275.5, 22.5], ['p16_crys_out', 275.5, 22.5],
    ['p16_launch2_in', 305.3, 20.5], ['p16_launch2_out', 304.5, 20.5],
    ['p16_final_in', 332.3, 22.5], ['p16_final_out', 331.5, 22.5],
  ],
  'dim-17-mag-boot-foundry': [
    ['p17_gap_in', 79.5, 21.5], ['p17_gap_out', 79.5, 21.5],
    ['p17_launch1_in', 121.3, 16.5], ['p17_launch1_out', 120.5, 16.5],
    ['p17_vault_in', 164.3, 16.5], ['p17_vault_out', 163.5, 16.5],
    ['p17_mid_in', 255.3, 21.0], ['p17_mid_out', 254.5, 21.0],
    ['p17_crys_in', 279.5, 22.5], ['p17_crys_out', 279.5, 22.5],
    ['p17_launch2_in', 305.3, 20.5], ['p17_launch2_out', 304.5, 20.5],
    ['p17_final_in', 332.3, 22.5], ['p17_final_out', 331.5, 22.5],
  ],
  'dim-18-event-horizon': [
    ['p18_inv_in', 118.5, 21.0], ['p18_inv_out', 118.5, 21.0],
    ['p18_dash1_in', 164.3, 21.5], ['p18_dash1_out', 163.5, 21.5],
    ['p18_cat_in', 188.3, 20.5], ['p18_cat_out', 187.5, 20.5],
    ['p18_mid_in', 262.3, 21.0], ['p18_mid_out', 261.5, 21.0],
    ['p18_crys_in', 285.5, 22.5], ['p18_crys_out', 285.5, 22.5],
    ['p18_launch2_in', 311.3, 20.5], ['p18_launch2_out', 310.5, 20.5],
    ['p18_final_in', 342.3, 22.5], ['p18_final_out', 341.5, 22.5],
  ],
  'dim-30-home': [
    ['p30_porch_in', 25.0, 25.0], ['p30_hearth_out', 25.0, 25.0],
  ],
};

// Check kinematics once
{
  const s = createInitialPlayerMoveState();
  let x = 0;
  let y = 0;
  let onGround = true;
  let wasOnGround = true;
  let minY = 0;
  let startX = 0;
  let maxGapX = 0;
  for (let t = 0; t < 180; t++) {
    const inp = createEmptyTickInput();
    inp.right = true;
    inp.jumpHeld = true;
    if (t === 20) {
      inp.jumpJustPressed = true;
      startX = x;
    }
    stepPlayerVelocity(s, inp, onGround, wasOnGround, false, FIXED_DT);
    wasOnGround = onGround;
    x += s.vx * FIXED_DT;
    y += s.vy * FIXED_DT;
    if (y >= 0) {
      if (t > 20 && maxGapX === 0 && x > startX) maxGapX = x - startX;
      y = 0;
      s.vy = 0;
      onGround = true;
    } else {
      onGround = false;
      if (y < minY) minY = y;
    }
  }
  console.log(
    `KINEMATICS: maxJumpH=${(-minY).toFixed(1)}px (${(-minY / TILE_SIZE).toFixed(2)} tiles), flatGapCarry=${maxGapX.toFixed(1)}px (${(maxGapX / TILE_SIZE).toFixed(2)} tiles)`
  );

  // Inverted gravity (-1) exact mirror check
  const si = createInitialPlayerMoveState();
  si.gravityDir = -1;
  let yi = 0;
  let onCeil = true;
  let wasOnCeil = true;
  let maxYInv = 0;
  for (let t = 0; t < 180; t++) {
    const inp = createEmptyTickInput();
    inp.jumpHeld = true;
    if (t === 20) inp.jumpJustPressed = true;
    stepPlayerVelocity(si, inp, onCeil, wasOnCeil, false, FIXED_DT);
    wasOnCeil = onCeil;
    yi += si.vy * FIXED_DT;
    if (yi <= 0) {
      yi = 0;
      si.vy = 0;
      onCeil = true;
    } else {
      onCeil = false;
      if (yi > maxYInv) maxYInv = yi;
    }
  }
  assert(
    Math.abs(maxYInv - -minY) < 0.001,
    `Inverted gravity jump height ${maxYInv} != normal ${-minY}`
  );
  console.log(`PASS: Inverted-gravity (-1) mirror jump height=${maxYInv.toFixed(1)}px (exact match).`);

  // Mini (World 4) kinematics: higher, longer jumps than Normal
  const sm = createInitialPlayerMoveState();
  sm.sizeMode = 'MINI';
  let mx = 0;
  let my = 0;
  let mGround = true;
  let mWas = true;
  let mMinY = 0;
  let mStart = 0;
  let mGap = 0;
  for (let t = 0; t < 180; t++) {
    const inp = createEmptyTickInput();
    inp.right = true;
    inp.jumpHeld = true;
    if (t === 20) {
      inp.jumpJustPressed = true;
      mStart = mx;
    }
    stepPlayerVelocity(sm, inp, mGround, mWas, false, FIXED_DT);
    mWas = mGround;
    mx += sm.vx * FIXED_DT;
    my += sm.vy * FIXED_DT;
    if (my >= 0) {
      if (t > 20 && mGap === 0 && mx > mStart) mGap = mx - mStart;
      my = 0;
      sm.vy = 0;
      mGround = true;
    } else {
      mGround = false;
      if (my < mMinY) mMinY = my;
    }
  }
  assert(-mMinY > 80, `Mini jump height ${(-mMinY).toFixed(1)} must exceed 80px`);
  assert(mGap > maxGapX, `Mini gap carry ${mGap.toFixed(1)} must exceed Normal ${maxGapX.toFixed(1)}`);
  console.log(
    `PASS: Mini kinematics maxJumpH=${(-mMinY).toFixed(1)}px, flatGapCarry=${mGap.toFixed(1)}px (${(mGap / TILE_SIZE).toFixed(2)} tiles).`
  );

  // Resize safety: expanding keeps feet planted and nudges out of walls
  const grid = new Uint8Array(10 * 10);
  grid[5 * 10 + 2] = 1; // wall tile at tx 2, ty 5
  const grown = computeSafeResizedCenter(
    { left: 96, right: 106, top: 178, bottom: 192 },
    'NORMAL',
    1,
    grid,
    10,
    10
  );
  assert(grown.centerY + 13 === 192, `Expand must keep feet at 192 (got ${grown.centerY + 13})`);
  assert(grown.centerX - 8 >= 96, `Expand must nudge out of wall (left=${grown.centerX - 8})`);
  console.log('PASS: Size resize keeps feet planted and clears adjacent walls.');

  // MEDIUM mode (new default) generous kinematics check
  const smed = createInitialPlayerMoveState();
  let medX = 0;
  let medY = 0;
  let medG = true;
  let medWas = true;
  let medMinY = 0;
  let medStart = 0;
  let medGap = 0;
  for (let t = 0; t < 180; t++) {
    const inp = createEmptyTickInput();
    inp.right = true;
    inp.jumpHeld = true;
    if (t === 20) {
      inp.jumpJustPressed = true;
      medStart = medX;
    }
    stepPlayerVelocity(smed, inp, medG, medWas, false, FIXED_DT, MEDIUM_TUNING);
    medWas = medG;
    medX += smed.vx * FIXED_DT;
    medY += smed.vy * FIXED_DT;
    if (medY >= 0) {
      if (t > 20 && medGap === 0 && medX > medStart) medGap = medX - medStart;
      medY = 0;
      smed.vy = 0;
      medG = true;
    } else {
      medG = false;
      if (medY < medMinY) medMinY = medY;
    }
  }
  assert(-medMinY > 80, `MEDIUM jump height ${(-medMinY).toFixed(1)} must exceed 80px`);
  assert(
    medGap / TILE_SIZE >= 4.85,
    `MEDIUM flat gap carry ${(medGap / TILE_SIZE).toFixed(2)} must be >= 4.85 tiles`
  );
  console.log(
    `PASS: MEDIUM default kinematics maxJumpH=${(-medMinY).toFixed(1)}px, flatGapCarry=${(medGap / TILE_SIZE).toFixed(2)} tiles.`
  );
}

for (const lvl of ALL_LEVELS) {
  assert(!seenIds.has(lvl.id), `Duplicate level id: ${lvl.id}`);
  assert(!seenNames.has(lvl.dimensionName), `Duplicate dimension name: ${lvl.dimensionName}`);
  seenIds.add(lvl.id);
  seenNames.add(lvl.dimensionName);

  const val = validateLevel(lvl);
  assert(val.valid, `[${lvl.id}] Validation errors: ${val.errors.join('; ')}`);

  const grid = buildSolidGrid(lvl);

  // Verify crystal is in open air
  const cTx = Math.floor(lvl.crystal.x / TILE_SIZE);
  const cTy = Math.floor(lvl.crystal.y / TILE_SIZE);
  assert(grid[cTy * lvl.widthTiles + cTx] === 0, `[${lvl.id}] Crystal inside solid tile.`);

  // Permanent sheer-wall reachability guard: every non-spike floor step-up must be <= 2 tiles (pure jumpable)
  {
    const spikeFloor = new Set<string>();
    for (const h of lvl.hazards) {
      if (h.type === 'spikes' && h.orientation === 'UP') {
        for (let sx = h.tx; sx < h.tx + h.count; sx++) {
          spikeFloor.add(`${sx},${h.ty + 1}`);
        }
      }
    }
    const floorTy = new Array<number>(lvl.widthTiles).fill(lvl.heightTiles);
    for (let x = 1; x < lvl.widthTiles - 1; x++) {
      let best = lvl.heightTiles;
      for (const p of lvl.platforms) {
        if (x >= p.tx && x < p.tx + p.tw && p.ty >= 12 && p.ty + p.th >= 30 && p.ty < best) {
          best = p.ty;
        }
      }
      floorTy[x] = best;
    }
    for (let x = 2; x < lvl.widthTiles - 2; x++) {
      const cur = floorTy[x];
      const nxt = floorTy[x + 1];
      if (cur < 28 && nxt < 28 && cur - nxt > 2 && !spikeFloor.has(`${x},${cur}`)) {
        assert(
          false,
          `[${lvl.id}] Unjumpable sheer wall at tx=${x + 1}: floor steps ${cur} -> ${nxt} (${cur - nxt} tiles > 2)!`
        );
      }
    }
  }

  // Verify 100% panel sightlines
  const derived = DERIVED_LEVELS[lvl.id];
  const sights = derived
    ? LEVEL_SIGHTLINES[derived.templateId]?.map(
        ([pid, gx, gy]) => [pid.replace(derived.tp, derived.p), gx, gy] as [string, number, number]
      )
    : LEVEL_SIGHTLINES[lvl.id];
  assert(sights && sights.length === lvl.portalPanels.length, `[${lvl.id}] Missing sightline entries.`);
  for (const [pid, gx, gy] of sights) {
    verifyPanelSightline(lvl, grid, pid, gx, gy);
  }

  // Verify ordinary bulkhead rejects portal placement
  const rej = castPortalRay(4 * TILE_SIZE, 25 * TILE_SIZE, 4 * TILE_SIZE, 27 * TILE_SIZE, grid, lvl.widthTiles, lvl.heightTiles, lvl.portalPanels, null);
  assert(!rej.valid, `[${lvl.id}] Ordinary bulkhead floor must refuse portal placement.`);

  // Verify readable laser & saw cycles (+ anti-trap Echo Laser Safety Law!)
  const hasEcho =
    lvl.ruleTwist === 'ECHO_CLONE' ||
    (lvl.ruleTwist === 'CHAOS' && lvl.enableEcho !== false);
  for (const h of lvl.hazards) {
    if (h.type === 'laser') {
      assert(h.warnTicks >= 28, `[${lvl.id}] Laser warning window too short (${h.warnTicks} ticks).`);
      if (hasEcho) {
        assert(h.onTicks <= 44, `[${lvl.id}] Echo laser onTicks=${h.onTicks} exceeds 44 (anti-trap law)!`);
      }
      const ph = getLaserPhaseAtTick(h, 0);
      assert(ph === 'OFF' || ph === 'WARN' || ph === 'ON', `[${lvl.id}] Invalid laser phase.`);
    } else if (h.type === 'saw') {
      const p0 = getSawPositionAtTick(h, 0);
      assert(Number.isFinite(p0.x) && Number.isFinite(p0.y), `[${lvl.id}] Invalid saw pos.`);
    }
  }

  // Level-specific physics assertions (World 4 runs its template's proven section checks)
  const physLvl: LevelData = derived
    ? {
        ...lvl,
        id: derived.templateId,
        portalPanels: lvl.portalPanels.map((p) => ({ ...p, id: p.id.replace(derived.p, derived.tp) })),
      }
    : lvl;
  if (lvl.ruleTwist === 'MINI_SIZE') {
    assert(Boolean(lvl.sizeZones?.some((z) => z.targetSize === 'MINI')), `[${lvl.id}] needs a MINI gate`);
    assert(Boolean(lvl.sizeZones?.some((z) => z.targetSize === 'NORMAL')), `[${lvl.id}] needs a NORMAL gate`);
    const vent = lvl.hazards.find((h) => h.type === 'spikes' && h.orientation === 'DOWN' && h.ty === 25);
    assert(Boolean(vent), `[${lvl.id}] missing spiked micro-vent`);
    const vb = getSpikeStripHitbox(vent as Parameters<typeof getSpikeStripHitbox>[0]);
    const cx = (vb.left + vb.right) / 2;
    const floorY = 26 * TILE_SIZE;
    const normalBox = { left: cx - 8, right: cx + 8, top: floorY - 26, bottom: floorY };
    const miniBox = { left: cx - 5, right: cx + 5, top: floorY - 14, bottom: floorY };
    assert(aabbOverlap(normalBox, vb), `[${lvl.id}] Normal Grandpa must be lethal in micro-vent`);
    assert(!aabbOverlap(miniBox, vb), `[${lvl.id}] Mini Grandpa must be safe in micro-vent`);
  }
  {
  const lvl = physLvl;
  if (lvl.id === 'dim-01-sub-basement-zeta') {
    simulateHorizontalLaunch(lvl, 'p_launch1_in', 'p_launch1_out', 8, 13.5, 14);
    simulateHorizontalLaunch(lvl, 'p_midair_in', 'p_midair_out', 7, 11.5, 13);
    simulateHorizontalLaunch(lvl, 'p_launch2_in', 'p_launch2_out', 7, 13.5, 13);
    assert(!simulateDashOutOfPortal(lvl, 'p_dash1_in', 'p_dash1_out', 'RIGHT', 197, 21, false), 'L1 dash1 must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p_dash1_in', 'p_dash1_out', 'RIGHT', 197, 21, true), 'L1 dash1 must clear w/ dash');
    assert(simulateDashOutOfPortal(lvl, 'p_dash1_in', 'p_dash1_out', 'RIGHT', 197, 21, true, MEDIUM_TUNING), 'L1 dash1 must clear in MEDIUM mode');
    assert(!simulateDashOutOfPortal(lvl, 'p_final_in', 'p_final_out', 'RIGHT', 351, 21, false), 'L1 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p_final_in', 'p_final_out', 'RIGHT', 351, 21, true), 'L1 final must clear w/ dash');
  } else if (lvl.id === 'dim-02-coolant-spillway') {
    simulateVerticalCatapult(lvl, 'p2_cat1_in', 'p2_cat1_out', 8, 17, 91);
    simulateVerticalCatapult(lvl, 'p2_cat2_in', 'p2_cat2_out', 6, 18, 259);
    simulateHorizontalLaunch(lvl, 'p2_launch1_in', 'p2_launch1_out', 8, 12.5, 14);
    simulateHorizontalLaunch(lvl, 'p2_launch2_in', 'p2_launch2_out', 7, 13.5, 13);
    assert(!simulateDashOutOfPortal(lvl, 'p2_dash1_in', 'p2_dash1_out', 'RIGHT', 170, 21, false), 'L2 dash1 must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p2_dash1_in', 'p2_dash1_out', 'RIGHT', 170, 21, true), 'L2 dash1 must clear w/ dash');
    assert(!simulateDashOutOfPortal(lvl, 'p2_final_in', 'p2_final_out', 'RIGHT', 345, 21, false), 'L2 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p2_final_in', 'p2_final_out', 'RIGHT', 345, 21, true), 'L2 final must clear w/ dash');
  } else if (lvl.id === 'dim-03-ricochet-gallery') {
    simulateHorizontalLaunch(lvl, 'p3_launch1_in', 'p3_launch1_out', 8, 13.5, 14);
    simulateHorizontalLaunch(lvl, 'p3_mid_in', 'p3_mid_out', 7, 11.5, 13);
    simulateHorizontalLaunch(lvl, 'p3_launch2_in', 'p3_launch2_out', 7, 13.5, 13);
    assert(!simulateDashOutOfPortal(lvl, 'p3_rev_in', 'p3_rev_out', 'LEFT', 164, 21, false), 'L3 reverse must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p3_rev_in', 'p3_rev_out', 'LEFT', 164, 21, true), 'L3 reverse must clear w/ LEFT dash');
    assert(!simulateDashOutOfPortal(lvl, 'p3_final_in', 'p3_final_out', 'RIGHT', 351, 21, false), 'L3 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p3_final_in', 'p3_final_out', 'RIGHT', 351, 21, true), 'L3 final must clear w/ dash');
  } else if (lvl.id === 'dim-04-centrifuge-walk') {
    simulateHorizontalLaunch(lvl, 'p4_launch1_in', 'p4_launch1_out', 7, 12.5, 13);
    simulateHorizontalLaunch(lvl, 'p4_mid_in', 'p4_mid_out', 7, 11.5, 13);
    simulateHorizontalLaunch(lvl, 'p4_launch2_in', 'p4_launch2_out', 7, 13.5, 13);
    assert(!simulateDashOutOfPortal(lvl, 'p4_dash1_in', 'p4_dash1_out', 'RIGHT', 178, 21, false), 'L4 dash1 must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p4_dash1_in', 'p4_dash1_out', 'RIGHT', 178, 21, true), 'L4 dash1 must clear w/ dash');
    assert(!simulateDashOutOfPortal(lvl, 'p4_final_in', 'p4_final_out', 'RIGHT', 345, 21, false), 'L4 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p4_final_in', 'p4_final_out', 'RIGHT', 345, 21, true), 'L4 final must clear w/ dash');
  } else if (lvl.id === 'dim-05-capacitor-foundry') {
    simulateHorizontalLaunch(lvl, 'p5_launch1_in', 'p5_launch1_out', 8, 12.5, 13);
    simulateHorizontalLaunch(lvl, 'p5_mid_in', 'p5_mid_out', 7, 11.5, 13);
    simulateHorizontalLaunch(lvl, 'p5_launch2_in', 'p5_launch2_out', 7, 13.5, 13);
    assert(!simulateVaultOverSpikeWall(lvl, 'p5_vault_in', 'p5_vault_out', 170, 15, false), 'L5 spike wall vault must fail w/o UP-RIGHT dash');
    assert(simulateVaultOverSpikeWall(lvl, 'p5_vault_in', 'p5_vault_out', 170, 15, true), 'L5 spike wall vault must clear w/ UP-RIGHT dash');
    assert(!simulateDashOutOfPortal(lvl, 'p5_final_in', 'p5_final_out', 'RIGHT', 351, 21, false), 'L5 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p5_final_in', 'p5_final_out', 'RIGHT', 351, 21, true), 'L5 final must clear w/ dash');
  } else if (lvl.id === 'dim-06-rift-terminus') {
    simulateHorizontalLaunch(lvl, 'p6_launch1_in', 'p6_launch1_out', 8, 12.5, 13);
    simulateVerticalCatapult(lvl, 'p6_cat_in', 'p6_cat_out', 5, 17, 199);
    simulateHorizontalLaunch(lvl, 'p6_mid_in', 'p6_mid_out', 7, 11.5, 13);
    simulateHorizontalLaunch(lvl, 'p6_launch2_in', 'p6_launch2_out', 7, 13.5, 13);
    assert(!simulateDashOutOfPortal(lvl, 'p6_dash1_in', 'p6_dash1_out', 'RIGHT', 176, 21, false), 'L6 dash1 must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p6_dash1_in', 'p6_dash1_out', 'RIGHT', 176, 21, true), 'L6 dash1 must clear w/ dash');
    assert(!simulateDashOutOfPortal(lvl, 'p6_final_in', 'p6_final_out', 'RIGHT', 355, 21, false), 'L6 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p6_final_in', 'p6_final_out', 'RIGHT', 355, 21, true), 'L6 final must clear w/ dash');
  } else if (lvl.id === 'dim-07-chrono-vestibule') {
    simulateHorizontalLaunch(lvl, 'p7_launch1_in', 'p7_launch1_out', 8, 12.5, 13);
    simulateHorizontalLaunch(lvl, 'p7_mid_in', 'p7_mid_out', 7, 11.5, 13);
    simulateHorizontalLaunch(lvl, 'p7_launch2_in', 'p7_launch2_out', 7, 13.5, 13);
    assert(!simulateDashOutOfPortal(lvl, 'p7_dash1_in', 'p7_dash1_out', 'RIGHT', 176, 21, false), 'L7 dash1 must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p7_dash1_in', 'p7_dash1_out', 'RIGHT', 176, 21, true), 'L7 dash1 must clear w/ dash');
    assert(!simulateDashOutOfPortal(lvl, 'p7_final_in', 'p7_final_out', 'RIGHT', 345, 21, false), 'L7 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p7_final_in', 'p7_final_out', 'RIGHT', 345, 21, true), 'L7 final must clear w/ dash');
  } else if (lvl.id === 'dim-08-paradox-loop') {
    simulateVerticalCatapult(lvl, 'p8_cat1_in', 'p8_cat1_out', 8, 17, 91);
    simulateHorizontalLaunch(lvl, 'p8_launch1_in', 'p8_launch1_out', 8, 12.5, 14);
    simulateHorizontalLaunch(lvl, 'p8_mid_in', 'p8_mid_out', 7, 11.5, 13);
    simulateHorizontalLaunch(lvl, 'p8_launch2_in', 'p8_launch2_out', 7, 13.5, 13);
    assert(!simulateDashOutOfPortal(lvl, 'p8_rev_in', 'p8_rev_out', 'LEFT', 164, 21, false), 'L8 reverse must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p8_rev_in', 'p8_rev_out', 'LEFT', 164, 21, true), 'L8 reverse must clear w/ LEFT dash');
    assert(!simulateDashOutOfPortal(lvl, 'p8_final_in', 'p8_final_out', 'RIGHT', 351, 21, false), 'L8 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p8_final_in', 'p8_final_out', 'RIGHT', 351, 21, true), 'L8 final must clear w/ dash');
  } else if (lvl.id === 'dim-09-deja-vu-duct') {
    simulateHorizontalLaunch(lvl, 'p9_launch1_in', 'p9_launch1_out', 8, 12.5, 13);
    simulateHorizontalLaunch(lvl, 'p9_mid_in', 'p9_mid_out', 7, 11.5, 13);
    simulateHorizontalLaunch(lvl, 'p9_launch2_in', 'p9_launch2_out', 7, 13.5, 13);
    assert(!simulateDashOutOfPortal(lvl, 'p9_dash1_in', 'p9_dash1_out', 'RIGHT', 174, 21, false), 'L9 dash1 must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p9_dash1_in', 'p9_dash1_out', 'RIGHT', 174, 21, true), 'L9 dash1 must clear w/ dash');
    assert(!simulateDashOutOfPortal(lvl, 'p9_final_in', 'p9_final_out', 'RIGHT', 345, 21, false), 'L9 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p9_final_in', 'p9_final_out', 'RIGHT', 345, 21, true), 'L9 final must clear w/ dash');
  } else if (lvl.id === 'dim-10-clockwork-shaft') {
    simulateVerticalCatapult(lvl, 'p10_cat1_in', 'p10_cat1_out', 8, 17, 91);
    simulateVerticalCatapult(lvl, 'p10_cat2_in', 'p10_cat2_out', 6, 18, 259);
    simulateHorizontalLaunch(lvl, 'p10_launch1_in', 'p10_launch1_out', 8, 12.5, 14);
    simulateHorizontalLaunch(lvl, 'p10_launch2_in', 'p10_launch2_out', 7, 13.5, 13);
    assert(!simulateDashOutOfPortal(lvl, 'p10_dash1_in', 'p10_dash1_out', 'RIGHT', 170, 21, false), 'L10 dash1 must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p10_dash1_in', 'p10_dash1_out', 'RIGHT', 170, 21, true), 'L10 dash1 must clear w/ dash');
    assert(!simulateDashOutOfPortal(lvl, 'p10_final_in', 'p10_final_out', 'RIGHT', 345, 21, false), 'L10 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p10_final_in', 'p10_final_out', 'RIGHT', 345, 21, true), 'L10 final must clear w/ dash');
  } else if (lvl.id === 'dim-11-split-second-foundry') {
    simulateHorizontalLaunch(lvl, 'p11_launch1_in', 'p11_launch1_out', 8, 12.5, 13);
    simulateHorizontalLaunch(lvl, 'p11_mid_in', 'p11_mid_out', 7, 11.5, 13);
    simulateHorizontalLaunch(lvl, 'p11_launch2_in', 'p11_launch2_out', 7, 13.5, 13);
    assert(!simulateVaultOverSpikeWall(lvl, 'p11_vault_in', 'p11_vault_out', 170, 15, false), 'L11 spike wall vault must fail w/o UP-RIGHT dash');
    assert(simulateVaultOverSpikeWall(lvl, 'p11_vault_in', 'p11_vault_out', 170, 15, true), 'L11 spike wall vault must clear w/ UP-RIGHT dash');
    assert(!simulateDashOutOfPortal(lvl, 'p11_final_in', 'p11_final_out', 'RIGHT', 351, 21, false), 'L11 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p11_final_in', 'p11_final_out', 'RIGHT', 351, 21, true), 'L11 final must clear w/ dash');
  } else if (lvl.id === 'dim-12-causality-breach') {
    simulateHorizontalLaunch(lvl, 'p12_launch1_in', 'p12_launch1_out', 8, 12.5, 13);
    simulateVerticalCatapult(lvl, 'p12_cat_in', 'p12_cat_out', 5, 17, 199);
    simulateHorizontalLaunch(lvl, 'p12_mid_in', 'p12_mid_out', 7, 11.5, 13);
    simulateHorizontalLaunch(lvl, 'p12_launch2_in', 'p12_launch2_out', 7, 13.5, 13);
    assert(!simulateDashOutOfPortal(lvl, 'p12_dash1_in', 'p12_dash1_out', 'RIGHT', 176, 21, false), 'L12 dash1 must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p12_dash1_in', 'p12_dash1_out', 'RIGHT', 176, 21, true), 'L12 dash1 must clear w/ dash');
    assert(!simulateDashOutOfPortal(lvl, 'p12_final_in', 'p12_final_out', 'RIGHT', 355, 21, false), 'L12 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p12_final_in', 'p12_final_out', 'RIGHT', 355, 21, true), 'L12 final must clear w/ dash');
  } else if (lvl.id === 'dim-13-inversion-bay') {
    assert(Boolean(lvl.gravityZones && lvl.gravityZones.length >= 4), 'L13 requires gravityZones');
    simulateInvertedCeilingLaunch(lvl, 'p13_inv_in', 'p13_inv_out', 8, 13.5, 13);
    simulateHorizontalLaunch(lvl, 'p13_mid_in', 'p13_mid_out', 7, 11.5, 13);
    simulateHorizontalLaunch(lvl, 'p13_launch2_in', 'p13_launch2_out', 7, 13.5, 13);
    assert(!simulateDashOutOfPortal(lvl, 'p13_dash1_in', 'p13_dash1_out', 'RIGHT', 176, 21, false), 'L13 dash1 must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p13_dash1_in', 'p13_dash1_out', 'RIGHT', 176, 21, true), 'L13 dash1 must clear w/ dash');
    assert(!simulateDashOutOfPortal(lvl, 'p13_final_in', 'p13_final_out', 'RIGHT', 345, 21, false), 'L13 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p13_final_in', 'p13_final_out', 'RIGHT', 345, 21, true), 'L13 final must clear w/ dash');
  } else if (lvl.id === 'dim-14-ceiling-catwalk') {
    assert(Boolean(lvl.gravityZones && lvl.gravityZones.length >= 4), 'L14 requires gravityZones');
    simulateVerticalCatapult(lvl, 'p14_cat1_in', 'p14_cat1_out', 3, 17, 90);
    simulateVerticalCatapult(lvl, 'p14_cat2_in', 'p14_cat2_out', 5, 18, 259);
    simulateHorizontalLaunch(lvl, 'p14_launch1_in', 'p14_launch1_out', 8, 12.5, 13);
    simulateHorizontalLaunch(lvl, 'p14_launch2_in', 'p14_launch2_out', 7, 13.5, 13);
    assert(!simulateDashOutOfPortal(lvl, 'p14_dash1_in', 'p14_dash1_out', 'RIGHT', 170, 21, false), 'L14 dash1 must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p14_dash1_in', 'p14_dash1_out', 'RIGHT', 170, 21, true), 'L14 dash1 must clear w/ dash');
    assert(!simulateDashOutOfPortal(lvl, 'p14_final_in', 'p14_final_out', 'RIGHT', 345, 21, false), 'L14 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p14_final_in', 'p14_final_out', 'RIGHT', 345, 21, true), 'L14 final must clear w/ dash');
  } else if (lvl.id === 'dim-15-zero-g-spillway') {
    assert(
      Boolean(lvl.gravityZones && lvl.gravityZones.length >= (derived ? 2 : 4)),
      'L15 requires gravityZones'
    );
    simulateHorizontalLaunch(lvl, 'p15_launch1_in', 'p15_launch1_out', 8, 12.5, 13);
    simulateHorizontalLaunch(lvl, 'p15_mid_in', 'p15_mid_out', 7, 11.5, 13);
    simulateHorizontalLaunch(lvl, 'p15_launch2_in', 'p15_launch2_out', 7, 13.5, 13);
    assert(!simulateDashOutOfPortal(lvl, 'p15_rev_in', 'p15_rev_out', 'LEFT', 164, 21, false), 'L15 reverse must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p15_rev_in', 'p15_rev_out', 'LEFT', 164, 21, true), 'L15 reverse must clear w/ LEFT dash');
    assert(!simulateDashOutOfPortal(lvl, 'p15_final_in', 'p15_final_out', 'RIGHT', 345, 21, false), 'L15 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p15_final_in', 'p15_final_out', 'RIGHT', 345, 21, true), 'L15 final must clear w/ dash');
  } else if (lvl.id === 'dim-16-polarity-turbine') {
    assert(Boolean(lvl.gravityZones && lvl.gravityZones.length >= 4), 'L16 requires gravityZones');
    simulateInvertedCeilingLaunch(lvl, 'p16_inv_in', 'p16_inv_out', 8, 13.5, 13);
    simulateHorizontalLaunch(lvl, 'p16_mid_in', 'p16_mid_out', 7, 11.5, 13);
    simulateHorizontalLaunch(lvl, 'p16_launch2_in', 'p16_launch2_out', 7, 13.5, 13);
    assert(!simulateDashOutOfPortal(lvl, 'p16_dash1_in', 'p16_dash1_out', 'RIGHT', 176, 21, false), 'L16 dash1 must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p16_dash1_in', 'p16_dash1_out', 'RIGHT', 176, 21, true), 'L16 dash1 must clear w/ dash');
    assert(!simulateDashOutOfPortal(lvl, 'p16_final_in', 'p16_final_out', 'RIGHT', 345, 21, false), 'L16 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p16_final_in', 'p16_final_out', 'RIGHT', 345, 21, true), 'L16 final must clear w/ dash');
  } else if (lvl.id === 'dim-17-mag-boot-foundry') {
    assert(Boolean(lvl.gravityZones && lvl.gravityZones.length >= 4), 'L17 requires gravityZones');
    simulateHorizontalLaunch(lvl, 'p17_launch1_in', 'p17_launch1_out', 8, 12.5, 13);
    simulateHorizontalLaunch(lvl, 'p17_mid_in', 'p17_mid_out', 7, 11.5, 13);
    simulateHorizontalLaunch(lvl, 'p17_launch2_in', 'p17_launch2_out', 7, 13.5, 13);
    assert(!simulateVaultOverSpikeWall(lvl, 'p17_vault_in', 'p17_vault_out', 170, 15, false), 'L17 spike wall vault must fail w/o UP-RIGHT dash');
    assert(simulateVaultOverSpikeWall(lvl, 'p17_vault_in', 'p17_vault_out', 170, 15, true), 'L17 spike wall vault must clear w/ UP-RIGHT dash');
    assert(!simulateDashOutOfPortal(lvl, 'p17_final_in', 'p17_final_out', 'RIGHT', 345, 21, false), 'L17 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p17_final_in', 'p17_final_out', 'RIGHT', 345, 21, true), 'L17 final must clear w/ dash');
  } else if (lvl.id === 'dim-18-event-horizon') {
    assert(
      Boolean(lvl.gravityZones && lvl.gravityZones.length >= (derived ? 4 : 6)),
      'L18 requires gravityZones'
    );
    simulateInvertedCeilingLaunch(lvl, 'p18_inv_in', 'p18_inv_out', 8, 13.5, 13);
    simulateVerticalCatapult(lvl, 'p18_cat_in', 'p18_cat_out', 5, 17, 199);
    simulateHorizontalLaunch(lvl, 'p18_mid_in', 'p18_mid_out', 7, 11.5, 13);
    simulateHorizontalLaunch(lvl, 'p18_launch2_in', 'p18_launch2_out', 7, 13.5, 13);
    assert(!simulateDashOutOfPortal(lvl, 'p18_dash1_in', 'p18_dash1_out', 'RIGHT', 176, 21, false), 'L18 dash1 must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p18_dash1_in', 'p18_dash1_out', 'RIGHT', 176, 21, true), 'L18 dash1 must clear w/ dash');
    assert(!simulateDashOutOfPortal(lvl, 'p18_final_in', 'p18_final_out', 'RIGHT', 355, 21, false), 'L18 final must kill w/o dash');
    assert(simulateDashOutOfPortal(lvl, 'p18_final_in', 'p18_final_out', 'RIGHT', 355, 21, true), 'L18 final must clear w/ dash');
  }
  }

  // Verify checkpoint placement for MEDIUM mode (2 safe checkpoints on all 29 action levels, 0 on Home)
  const cps = computeLevelCheckpoints(lvl, grid);
  if (lvl.quietHome) {
    assert(cps.length === 0, `[${lvl.id}] Quiet Home must have 0 checkpoints.`);
  } else {
    assert(cps.length === 2, `[${lvl.id}] Expected 2 safe checkpoints for MEDIUM mode, got ${cps.length}.`);
  }

  // Pacing check (75-100s clean-run estimate; quiet Home epilogue is exempt and verified hazard-free)
  const lasers = lvl.hazards.filter((h) => h.type === 'laser').length;
  const saws = lvl.hazards.filter((h) => h.type === 'saw').length;
  const enemies = lvl.enemies.length;
  if (lvl.quietHome) {
    assert(lvl.ruleTwist === 'NONE', `[${lvl.id}] Quiet Home must have ruleTwist NONE.`);
    assert(lvl.hazards.length === 0, `[${lvl.id}] Quiet Home must have zero hazards.`);
    assert(lvl.enemies.length === 0, `[${lvl.id}] Quiet Home must have zero enemies.`);
    console.log(`PASS: ${lvl.dimensionName} | QUIET HOME | hazards=0 enemies=0 panels=${lvl.portalPanels.length}`);
  } else {
    const distTiles = (lvl.exit.x - lvl.playerSpawn.x) / TILE_SIZE;
    const pureSprint = (distTiles * TILE_SIZE) / PHYSICS.MAX_RUN_SPEED;
    const pairs = lvl.portalPanels.length / 2;
    const est = pureSprint + lasers * 2.2 + saws * 1.9 + pairs * 2.1 + enemies * 1.8;
    assert(est >= 75 && est <= 100, `[${lvl.id}] Estimated clean run ${est.toFixed(1)}s outside 75-100s!`);

    console.log(
      `PASS: ${lvl.dimensionName} | panels=${lvl.portalPanels.length} | lasers=${lasers} saws=${saws} enemies=${enemies} | cleanRunEst=${est.toFixed(1)}s`
    );
  }
}

// Deterministic Echo Clone replay check: same inputs -> bit-identical state
{
  const runReplay = () => {
    const s = createInitialPlayerMoveState();
    let x = 100;
    let y = 100;
    for (let t = 0; t < 240; t++) {
      const inp = createEmptyTickInput();
      inp.right = t < 150;
      inp.left = t >= 150 && t < 200;
      inp.jumpHeld = (t >= 20 && t < 42) || (t >= 110 && t < 126);
      inp.jumpJustPressed = t === 20 || t === 110;
      inp.jumpJustReleased = t === 42 || t === 126;
      if (t === 65) {
        inp.up = true;
        inp.right = true;
        inp.dashJustPressed = true;
      }
      stepPlayerVelocity(s, inp, y >= 100, y >= 100, false, FIXED_DT);
      x += s.vx * FIXED_DT;
      y += s.vy * FIXED_DT;
      if (y > 100) {
        y = 100;
        s.vy = 0;
      }
    }
    return { x, y, vx: s.vx, vy: s.vy, hasDash: s.hasDash };
  };
  const a = runReplay();
  const b = runReplay();
  assert(
    a.x === b.x && a.y === b.y && a.vx === b.vx && a.vy === b.vy && a.hasDash === b.hasDash,
    'Deterministic Echo Clone replay mismatch!'
  );
  console.log('PASS: Deterministic 240-tick Echo Clone replay is bit-identical.');
}

console.log('=== ALL 30 LEVELS (WORLDS 1-5 + HOME) PASSED ===');
