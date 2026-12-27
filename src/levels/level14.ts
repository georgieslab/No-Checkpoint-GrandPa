import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 14: CEILING CATWALK (World 3 — GRAVITY_FLIP)
 * Theme: Mid-chasm floor-to-ceiling gravity slaloms & twin vertical catapults!
 */
export const LEVEL_14: LevelData = {
  id: 'dim-14-ceiling-catwalk',
  dimensionName: 'DIM-14: CEILING CATWALK',
  ruleTwist: 'GRAVITY_FLIP',
  widthTiles: 364,
  heightTiles: 36,

  playerSpawn: { x: tc(4), y: 26 * T - 16 },
  exit: { x: tc(354), y: 21 * T - 32 },
  crystal: { x: tc(285), y: 11 * T + 16 },

  platforms: [
    { tx: 0, ty: 0, tw: 364, th: 2 },
    { tx: 0, ty: 0, tw: 1, th: 36 },
    { tx: 363, ty: 0, tw: 1, th: 36 },

    { tx: 10, ty: 29, tw: 60, th: 7 },
    { tx: 70, ty: 28, tw: 160, th: 8 },
    { tx: 230, ty: 28, tw: 133, th: 8 },

    // ================= SECTION 1: Gravity Slalom (Floor -> Ceiling -> Floor -> Ceiling -> Floor) =================
    { tx: 1, ty: 26, tw: 16, th: 10 },
    { tx: 16, ty: 0, tw: 16, th: 6 }, // Ceiling leg 1
    { tx: 31, ty: 25, tw: 15, th: 11 }, // Floor leg 2
    { tx: 46, ty: 0, tw: 14, th: 6 }, // Ceiling leg 3
    { tx: 58, ty: 23, tw: 15, th: 13 }, // Return to floor

    // ================= SECTION 2: Vertical Catapult #1 + Overhead Launch #1 =================
    { tx: 73, ty: 22, tw: 7, th: 14 },
    { tx: 80, ty: 26, tw: 3, th: 10 }, // Under p14_cat1_in
    { tx: 86, ty: 23, tw: 3, th: 13 }, // Under p14_cat1_out
    { tx: 90, ty: 17, tw: 24, th: 19 },
    { tx: 114, ty: 9, tw: 1, th: 1 },
    { tx: 117, ty: 25, tw: 3, th: 11 },
    { tx: 127, ty: 23, tw: 22, th: 13 },

    // ================= SECTION 3: Downward Dash-Out-Of-Portal #1 =================
    { tx: 149, ty: 22, tw: 9, th: 14 },
    { tx: 158, ty: 27, tw: 3, th: 9 },
    { tx: 161, ty: 21, tw: 1, th: 7 },
    { tx: 162, ty: 13, tw: 3, th: 2 },
    { tx: 168, ty: 13, tw: 3, th: 2 },
    { tx: 162, ty: 26, tw: 10, th: 10 },
    { tx: 170, ty: 21, tw: 18, th: 15 },
    { tx: 194, ty: 22, tw: 21, th: 14 },

    // ================= SECTION 4: Floor + Ceiling Dual Crawlers & Catapult #2 =================
    { tx: 215, ty: 22, tw: 26, th: 14 }, // Floor crawler #1 + gravity flip
    { tx: 224, ty: 0, tw: 18, th: 6 }, // Inverted crawler #2 ceiling!
    { tx: 241, ty: 20, tw: 7, th: 16 },
    { tx: 248, ty: 26, tw: 3, th: 10 }, // Under p14_cat2_in
    { tx: 254, ty: 23, tw: 3, th: 13 }, // Under p14_cat2_out
    { tx: 259, ty: 18, tw: 35, th: 18 },

    // ---- OPTIONAL CRYSTAL DETOUR ----
    { tx: 270, ty: 9, tw: 2, th: 10 },
    { tx: 272, ty: 9, tw: 1, th: 2 },
    { tx: 272, ty: 14, tw: 1, th: 1 },
    { tx: 275, ty: 14, tw: 4, th: 1 },
    { tx: 283, ty: 13, tw: 5, th: 1 },
    { tx: 282, ty: 6, tw: 8, th: 1 },
    { tx: 288, ty: 7, tw: 1, th: 7 },

    // ================= SECTION 5: Slalom Finale =================
    { tx: 294, ty: 21, tw: 11, th: 15 },
    { tx: 301, ty: 9, tw: 1, th: 1 },
    { tx: 305, ty: 28, tw: 3, th: 8 },
    { tx: 315, ty: 25, tw: 3, th: 11 },
    { tx: 322, ty: 23, tw: 10, th: 13 },
    { tx: 332, ty: 27, tw: 3, th: 9 },
    { tx: 335, ty: 21, tw: 1, th: 7 },
    { tx: 336, ty: 13, tw: 4, th: 2 },
    { tx: 343, ty: 13, tw: 4, th: 2 },
    { tx: 336, ty: 26, tw: 11, th: 10 },
    { tx: 345, ty: 21, tw: 3, th: 15 },
    { tx: 352, ty: 21, tw: 11, th: 15 },
  ],

  gravityZones: [
    // Opening slalom
    { id: 'gz14_s1_up', tx: 14, ty: 6, tw: 5, th: 20, targetGravity: -1 },
    { id: 'gz14_s1_dn', tx: 30, ty: 6, tw: 5, th: 19, targetGravity: 1 },
    { id: 'gz14_s2_up', tx: 44, ty: 6, tw: 5, th: 19, targetGravity: -1 },
    { id: 'gz14_s2_dn', tx: 58, ty: 6, tw: 5, th: 17, targetGravity: 1 },
    // Dual crawler bay
    { id: 'gz14_c_up', tx: 224, ty: 6, tw: 5, th: 16, targetGravity: -1 },
    { id: 'gz14_c_dn', tx: 239, ty: 6, tw: 5, th: 16, targetGravity: 1 },
  ],

  portalPanels: [
    { id: 'p14_cat1_in', tx: 80, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p14_cat1_out', tx: 86, ty: 22, lengthTiles: 3, orientation: 'UP' },
    { id: 'p14_launch1_in', tx: 117, ty: 24, lengthTiles: 3, orientation: 'UP' },
    { id: 'p14_launch1_out', tx: 114, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    { id: 'p14_dash1_in', tx: 158, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p14_dash1_out', tx: 165, ty: 14, lengthTiles: 3, orientation: 'DOWN' },

    { id: 'p14_cat2_in', tx: 248, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p14_cat2_out', tx: 254, ty: 22, lengthTiles: 3, orientation: 'UP' },
    { id: 'p14_crys_in', tx: 276, ty: 18, lengthTiles: 3, orientation: 'UP' },
    { id: 'p14_crys_out', tx: 272, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    { id: 'p14_launch2_in', tx: 305, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p14_launch2_out', tx: 301, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p14_final_in', tx: 332, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p14_final_out', tx: 340, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    // Slalom spikes
    { type: 'spikes', tx: 21, ty: 6, count: 3, orientation: 'DOWN' },
    { type: 'spikes', tx: 36, ty: 24, count: 3, orientation: 'UP' },
    { type: 'saw', x1: tc(51), y1: 6 * T + 15, x2: tc(55), y2: 6 * T + 15, periodTicks: 115, phaseTicks: 0 },

    // Section 2
    { type: 'spikes', tx: 83, ty: 27, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 89, ty: 27, count: 1, orientation: 'UP' },
    { type: 'saw', x1: tc(96), y1: 17 * T - 15, x2: tc(106), y2: 17 * T - 15, periodTicks: 120, phaseTicks: 15 },
    { type: 'spikes', tx: 120, ty: 27, count: 7, orientation: 'UP' },

    // Section 3
    { type: 'spikes', tx: 162, ty: 25, count: 8, orientation: 'UP' },
    { type: 'spikes', tx: 188, ty: 27, count: 6, orientation: 'UP' },
    { type: 'laser', x1: tc(203), y1: 18 * T, x2: tc(203), y2: 22 * T, periodTicks: 130, onTicks: 40, warnTicks: 30, phaseTicks: 0 },

    // Section 4
    { type: 'spikes', tx: 251, ty: 27, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 257, ty: 27, count: 2, orientation: 'UP' },
    { type: 'laser', x1: tc(281), y1: 7 * T, x2: tc(281), y2: 14 * T, periodTicks: 118, onTicks: 40, warnTicks: 30, phaseTicks: 0 },
    { type: 'saw', x1: tc(284), y1: 8 * T, x2: tc(284), y2: 12 * T + 16, periodTicks: 96, phaseTicks: 20 },
    { type: 'spikes', tx: 275, ty: 13, count: 1, orientation: 'UP' },

    // Section 5
    { type: 'laser', x1: tc(305), y1: 19 * T, x2: tc(308), y2: 19 * T, periodTicks: 132, onTicks: 42, warnTicks: 30, phaseTicks: 10 },
    { type: 'spikes', tx: 308, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 318, ty: 27, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 336, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(344), y1: 15 * T, x2: tc(344), y2: 21 * T, periodTicks: 128, onTicks: 40, warnTicks: 30, phaseTicks: 0 },
    { type: 'spikes', tx: 348, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    { id: 'd14_crawler_floor', x: tc(219), y: 22 * T - 12, minX: tc(216), maxX: tc(222), startDir: 1 },
    { id: 'd14_crawler_ceil', x: tc(233), y: 6 * T + 12, minX: tc(230), maxX: tc(237), startDir: -1, inverted: true },
    { id: 'd14_crawler_fin', x: tc(327), y: 23 * T - 12, minX: tc(323), maxX: tc(330), startDir: -1 },
  ],

  signs: [
    { x: tc(8), y: 26 * T - 26, text: 'GRAVITY SLALOM!\nUP, DOWN, UP, DOWN!' },
    { x: tc(78), y: 22 * T - 14, text: 'CATAPULT ↑\nUSE GRAV TIMING!' },
    { x: tc(221), y: 22 * T - 14, text: 'FLOOR THEN CEILING\nCRAWLER!' },
    { x: tc(279), y: 18 * T - 14, text: 'OPTIONAL CRYSTAL ↑' },
  ],
};
