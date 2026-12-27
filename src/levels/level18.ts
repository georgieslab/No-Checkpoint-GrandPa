import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 18: EVENT HORIZON (World 3 Finale — GRAVITY_FLIP)
 * Theme: Full-Intensity Polarity Gauntlet teasing World 4: SIZE!
 */
export const LEVEL_18: LevelData = {
  id: 'dim-18-event-horizon',
  dimensionName: 'DIM-18: EVENT HORIZON',
  ruleTwist: 'GRAVITY_FLIP',
  widthTiles: 382,
  heightTiles: 36,

  playerSpawn: { x: tc(4), y: 26 * T - 16 },
  exit: { x: tc(370), y: 21 * T - 32 },
  crystal: { x: tc(295), y: 11 * T + 16 },

  platforms: [
    { tx: 0, ty: 0, tw: 382, th: 2 },
    { tx: 0, ty: 0, tw: 1, th: 36 },
    { tx: 381, ty: 0, tw: 1, th: 36 },

    { tx: 10, ty: 29, tw: 60, th: 7 },
    { tx: 70, ty: 28, tw: 160, th: 8 },
    { tx: 230, ty: 28, tw: 151, th: 8 },

    // ================= SECTION 1: Immediate Polarity Slalom =================
    { tx: 1, ty: 26, tw: 11, th: 10 },
    { tx: 12, ty: 0, tw: 16, th: 6 },
    { tx: 26, ty: 24, tw: 14, th: 12 },
    { tx: 40, ty: 0, tw: 18, th: 6 },
    { tx: 56, ty: 22, tw: 18, th: 14 },

    // ================= SECTION 2: Upside-Down Ceiling Launch #1 =================
    { tx: 74, ty: 22, tw: 34, th: 14 },
    { tx: 108, ty: 22, tw: 11, th: 14 },
    { tx: 116, ty: 18, tw: 1, th: 1 }, // Cap above p18_inv_out
    { tx: 118, ty: 6, tw: 3, th: 1 }, // Cap above p18_inv_in
    { tx: 130, ty: 0, tw: 24, th: 6 }, // Inverted ceiling runway
    { tx: 149, ty: 22, tw: 15, th: 14 },

    // ================= SECTION 3: Dash-Out-Of-Portal -> Vertical Catapult Chain =================
    { tx: 164, ty: 27, tw: 3, th: 9 },
    { tx: 167, ty: 21, tw: 1, th: 7 },
    { tx: 168, ty: 13, tw: 3, th: 2 },
    { tx: 174, ty: 13, tw: 3, th: 2 },
    { tx: 168, ty: 26, tw: 10, th: 10 },
    { tx: 176, ty: 21, tw: 12, th: 15 },
    { tx: 188, ty: 27, tw: 3, th: 9 },
    { tx: 194, ty: 23, tw: 3, th: 13 },
    { tx: 199, ty: 17, tw: 24, th: 19 },

    // ================= SECTION 4: Floor + Inverted Crawlers, Mid-Air Launch & Brutal Crystal =================
    { tx: 223, ty: 22, tw: 16, th: 14 },
    { tx: 233, ty: 0, tw: 24, th: 6 }, // Inverted ceiling crawler chamber
    { tx: 254, ty: 22, tw: 8, th: 14 },
    { tx: 259, ty: 9, tw: 1, th: 1 },
    { tx: 262, ty: 27, tw: 3, th: 9 },
    { tx: 273, ty: 23, tw: 32, th: 13 },

    // ---- BRUTAL OPTIONAL CRYSTAL DETOUR ----
    { tx: 280, ty: 9, tw: 2, th: 10 },
    { tx: 282, ty: 9, tw: 1, th: 2 },
    { tx: 282, ty: 14, tw: 1, th: 1 },
    { tx: 285, ty: 14, tw: 4, th: 1 },
    { tx: 293, ty: 13, tw: 5, th: 1 },
    { tx: 292, ty: 6, tw: 8, th: 1 },
    { tx: 298, ty: 7, tw: 1, th: 7 },

    // ================= SECTION 5: Event Horizon Finale =================
    { tx: 305, ty: 21, tw: 6, th: 15 },
    { tx: 307, ty: 9, tw: 1, th: 1 },
    { tx: 311, ty: 28, tw: 3, th: 8 },
    { tx: 321, ty: 25, tw: 3, th: 11 },
    { tx: 328, ty: 23, tw: 14, th: 13 },
    { tx: 342, ty: 27, tw: 3, th: 9 },
    { tx: 345, ty: 21, tw: 1, th: 7 },
    { tx: 346, ty: 13, tw: 4, th: 2 },
    { tx: 353, ty: 13, tw: 4, th: 2 },
    { tx: 346, ty: 26, tw: 11, th: 10 },
    { tx: 355, ty: 21, tw: 3, th: 15 },
    { tx: 362, ty: 21, tw: 19, th: 15 },
  ],

  gravityZones: [
    // Opening slalom
    { id: 'gz18_s1_up', tx: 10, ty: 6, tw: 5, th: 20, targetGravity: -1 },
    { id: 'gz18_s1_dn', tx: 25, ty: 6, tw: 5, th: 18, targetGravity: 1 },
    { id: 'gz18_s2_up', tx: 39, ty: 6, tw: 5, th: 18, targetGravity: -1 },
    { id: 'gz18_s2_dn', tx: 55, ty: 6, tw: 6, th: 16, targetGravity: 1 },
    // Upside-down launch bay
    { id: 'gz18_l_up', tx: 116, ty: 8, tw: 6, th: 14, targetGravity: -1 },
    { id: 'gz18_l_dn', tx: 148, ty: 6, tw: 7, th: 16, targetGravity: 1 },
    // Inverted crawler chamber
    { id: 'gz18_c_up', tx: 233, ty: 6, tw: 6, th: 16, targetGravity: -1 },
    { id: 'gz18_c_dn', tx: 252, ty: 6, tw: 6, th: 16, targetGravity: 1 },
  ],

  portalPanels: [
    { id: 'p18_inv_in', tx: 118, ty: 7, lengthTiles: 3, orientation: 'DOWN' },
    { id: 'p18_inv_out', tx: 116, ty: 19, lengthTiles: 3, orientation: 'RIGHT' },

    { id: 'p18_dash1_in', tx: 164, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p18_dash1_out', tx: 171, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
    { id: 'p18_cat_in', tx: 188, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p18_cat_out', tx: 194, ty: 22, lengthTiles: 3, orientation: 'UP' },

    { id: 'p18_mid_in', tx: 262, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p18_mid_out', tx: 259, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p18_crys_in', tx: 286, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p18_crys_out', tx: 282, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    { id: 'p18_launch2_in', tx: 311, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p18_launch2_out', tx: 307, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p18_final_in', tx: 342, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p18_final_out', tx: 350, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    // Opening slalom hazards
    { type: 'spikes', tx: 19, ty: 6, count: 3, orientation: 'DOWN' },
    { type: 'saw', x1: tc(30), y1: 24 * T - 15, x2: tc(36), y2: 24 * T - 15, periodTicks: 104, phaseTicks: 0 },
    { type: 'spikes', tx: 46, ty: 6, count: 3, orientation: 'DOWN' },

    // Ceiling landing saw
    { type: 'saw', x1: tc(137), y1: 6 * T + 15, x2: tc(143), y2: 6 * T + 15, periodTicks: 102, phaseTicks: 15 },

    // Section 3
    { type: 'spikes', tx: 168, ty: 25, count: 8, orientation: 'UP' },
    { type: 'spikes', tx: 191, ty: 27, count: 3, orientation: 'UP' },
    { type: 'saw', x1: tc(206), y1: 17 * T - 15, x2: tc(214), y2: 17 * T - 15, periodTicks: 108, phaseTicks: 0 },

    // Section 4
    { type: 'spikes', tx: 265, ty: 27, count: 8, orientation: 'UP' },
    { type: 'laser', x1: tc(289), y1: 7 * T, x2: tc(289), y2: 14 * T, periodTicks: 112, onTicks: 38, warnTicks: 28, phaseTicks: 0 },
    { type: 'saw', x1: tc(292), y1: 8 * T, x2: tc(292), y2: 12 * T + 16, periodTicks: 88, phaseTicks: 20 },
    { type: 'laser', x1: tc(296), y1: 7 * T, x2: tc(296), y2: 14 * T, periodTicks: 112, onTicks: 38, warnTicks: 28, phaseTicks: 52 },
    { type: 'spikes', tx: 285, ty: 13, count: 1, orientation: 'UP' },

    // Section 5
    { type: 'laser', x1: tc(311), y1: 19 * T, x2: tc(314), y2: 19 * T, periodTicks: 125, onTicks: 40, warnTicks: 28, phaseTicks: 15 },
    { type: 'spikes', tx: 314, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 324, ty: 27, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(338), y1: 18 * T, x2: tc(338), y2: 23 * T - 14, periodTicks: 98, phaseTicks: 0 },
    { type: 'spikes', tx: 346, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(354), y1: 15 * T, x2: tc(354), y2: 21 * T, periodTicks: 120, onTicks: 38, warnTicks: 28, phaseTicks: 0 },
    { type: 'spikes', tx: 358, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    { id: 'd18_crawler_1', x: tc(86), y: 22 * T - 12, minX: tc(78), maxX: tc(96), startDir: 1 },
    { id: 'd18_crawler_2', x: tc(229), y: 22 * T - 12, minX: tc(225), maxX: tc(232), startDir: -1 },
    { id: 'd18_crawler_inv', x: tc(245), y: 6 * T + 12, minX: tc(240), maxX: tc(250), startDir: 1, inverted: true },
    { id: 'd18_crawler_4', x: tc(332), y: 23 * T - 12, minX: tc(329), maxX: tc(336), startDir: -1 },
  ],

  signs: [
    { x: tc(7.5), y: 26 * T - 26, text: 'DIM-18: EVENT HORIZON\nWORLD 3 FINALE!' },
    { x: tc(158), y: 22 * T - 14, text: 'DASH RIGHT → CATAPULT!' },
    { x: tc(289), y: 23 * T - 14, text: 'FINAL GRAVITY CRYSTAL ↑' },
    { x: tc(366), y: 21 * T - 14, text: 'NEXT RIFT SHRINKS ATOMS...\nWATCH YOUR COAT, GRAMPS!' },
  ],
};
