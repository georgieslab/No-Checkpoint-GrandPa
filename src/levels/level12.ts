import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 12: CAUSALITY BREACH (World 2 Finale — ECHO_CLONE)
 * Theme: Full-Intensity Graduation Gauntlet Chasing Your Own Paradox!
 */
export const LEVEL_12: LevelData = {
  id: 'dim-12-causality-breach',
  dimensionName: 'DIM-12: CAUSALITY BREACH',
  ruleTwist: 'ECHO_CLONE',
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

    // ================= SECTION 1: Immediate Pressure Opener =================
    { tx: 1, ty: 26, tw: 9, th: 10 },
    { tx: 14, ty: 26, tw: 5, th: 10 }, // Tight 4-tile spike jump
    { tx: 23, ty: 23, tw: 6, th: 13 }, // Up-right diagonal dash climb
    { tx: 28, ty: 18, tw: 7, th: 2 },
    { tx: 32, ty: 23, tw: 6, th: 13 },
    { tx: 42, ty: 22, tw: 24, th: 14 },
    { tx: 48, ty: 16, tw: 2, th: 2 },
    { tx: 57, ty: 16, tw: 2, th: 2 },

    // ================= SECTION 2: Snipe & Overhead Launch #1 =================
    { tx: 66, ty: 22, tw: 15, th: 14 },
    { tx: 92, ty: 15, tw: 1, th: 1 },
    { tx: 89, ty: 22, tw: 21, th: 14 },
    { tx: 104, ty: 20, tw: 3, th: 16 },
    { tx: 107, ty: 18, tw: 3, th: 18 },
    { tx: 110, ty: 17, tw: 8, th: 19 },
    { tx: 114, ty: 9, tw: 1, th: 1 },
    { tx: 118, ty: 26, tw: 3, th: 10 },
    { tx: 128, ty: 24, tw: 21, th: 12 },

    // ================= SECTION 3: Dash-Out-Of-Portal -> Vertical Catapult Chain =================
    { tx: 149, ty: 22, tw: 15, th: 14 },
    { tx: 164, ty: 27, tw: 3, th: 9 },
    { tx: 167, ty: 21, tw: 1, th: 7 },
    { tx: 168, ty: 13, tw: 3, th: 2 },
    { tx: 174, ty: 13, tw: 3, th: 2 },
    { tx: 168, ty: 26, tw: 10, th: 10 },
    { tx: 176, ty: 21, tw: 12, th: 15 },
    { tx: 188, ty: 27, tw: 3, th: 9 },
    { tx: 194, ty: 23, tw: 3, th: 13 },
    { tx: 199, ty: 17, tw: 24, th: 19 },

    // ================= SECTION 4: Twin Crawlers, Mid-Air Launch & Brutal Crystal =================
    { tx: 223, ty: 22, tw: 17, th: 14 },
    { tx: 244, ty: 22, tw: 18, th: 14 },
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

    // ================= SECTION 5: World 2 Finale =================
    { tx: 305, ty: 21, tw: 6, th: 15 },
    { tx: 307, ty: 9, tw: 1, th: 1 },
    { tx: 311, ty: 28, tw: 3, th: 8 },
    { tx: 321, ty: 25, tw: 3, th: 11 }, // Tight 3-tile pad
    { tx: 328, ty: 23, tw: 14, th: 13 },
    { tx: 342, ty: 27, tw: 3, th: 9 },
    { tx: 345, ty: 21, tw: 1, th: 7 },
    { tx: 346, ty: 13, tw: 4, th: 2 },
    { tx: 353, ty: 13, tw: 4, th: 2 },
    { tx: 346, ty: 26, tw: 11, th: 10 },
    { tx: 355, ty: 21, tw: 3, th: 15 },
    { tx: 362, ty: 21, tw: 19, th: 15 },
  ],

  portalPanels: [
    { id: 'p12_gap_in', tx: 77, ty: 22, lengthTiles: 3, orientation: 'UP' },
    { id: 'p12_gap_out', tx: 92, ty: 16, lengthTiles: 3, orientation: 'LEFT' },
    { id: 'p12_launch1_in', tx: 118, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p12_launch1_out', tx: 114, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    { id: 'p12_dash1_in', tx: 164, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p12_dash1_out', tx: 171, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
    { id: 'p12_cat_in', tx: 188, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p12_cat_out', tx: 194, ty: 22, lengthTiles: 3, orientation: 'UP' },

    { id: 'p12_mid_in', tx: 262, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p12_mid_out', tx: 259, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p12_crys_in', tx: 286, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p12_crys_out', tx: 282, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    { id: 'p12_launch2_in', tx: 311, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p12_launch2_out', tx: 307, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p12_final_in', tx: 342, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p12_final_out', tx: 350, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    { type: 'spikes', tx: 10, ty: 28, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 19, ty: 28, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 28, ty: 20, count: 7, orientation: 'DOWN' },
    { type: 'spikes', tx: 29, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 38, ty: 28, count: 4, orientation: 'UP' },
    { type: 'laser', x1: tc(48), y1: 18 * T, x2: tc(48), y2: 22 * T, periodTicks: 120, onTicks: 38, warnTicks: 28, phaseTicks: 0 },
    { type: 'saw', x1: tc(52), y1: 22 * T - 15, x2: tc(55), y2: 22 * T - 15, periodTicks: 92, phaseTicks: 0 },
    { type: 'laser', x1: tc(57), y1: 18 * T, x2: tc(57), y2: 22 * T, periodTicks: 120, onTicks: 38, warnTicks: 28, phaseTicks: 55 },

    { type: 'spikes', tx: 81, ty: 27, count: 8, orientation: 'UP' },
    { type: 'spikes', tx: 121, ty: 27, count: 7, orientation: 'UP' },

    { type: 'spikes', tx: 168, ty: 25, count: 8, orientation: 'UP' },
    { type: 'spikes', tx: 191, ty: 27, count: 3, orientation: 'UP' },
    { type: 'saw', x1: tc(206), y1: 17 * T - 15, x2: tc(214), y2: 17 * T - 15, periodTicks: 108, phaseTicks: 0 },

    { type: 'spikes', tx: 240, ty: 27, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(257), y1: 17 * T + 16, x2: tc(257), y2: 22 * T - 14, periodTicks: 100, phaseTicks: 20 },
    { type: 'spikes', tx: 265, ty: 27, count: 8, orientation: 'UP' },
    // Crystal detour
    { type: 'laser', x1: tc(289), y1: 7 * T, x2: tc(289), y2: 14 * T, periodTicks: 112, onTicks: 38, warnTicks: 28, phaseTicks: 0 },
    { type: 'saw', x1: tc(292), y1: 8 * T, x2: tc(292), y2: 12 * T + 16, periodTicks: 88, phaseTicks: 20 },
    { type: 'laser', x1: tc(296), y1: 7 * T, x2: tc(296), y2: 14 * T, periodTicks: 112, onTicks: 38, warnTicks: 28, phaseTicks: 52 },
    { type: 'spikes', tx: 285, ty: 13, count: 1, orientation: 'UP' },

    { type: 'laser', x1: tc(311), y1: 19 * T, x2: tc(314), y2: 19 * T, periodTicks: 125, onTicks: 40, warnTicks: 28, phaseTicks: 15 },
    { type: 'spikes', tx: 314, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 324, ty: 27, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(338), y1: 18 * T, x2: tc(338), y2: 23 * T - 14, periodTicks: 98, phaseTicks: 0 },
    { type: 'spikes', tx: 346, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(354), y1: 15 * T, x2: tc(354), y2: 21 * T, periodTicks: 120, onTicks: 38, warnTicks: 28, phaseTicks: 0 },
    { type: 'spikes', tx: 358, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    { id: 'd12_crawler_1', x: tc(72), y: 22 * T - 12, minX: tc(68), maxX: tc(75), startDir: 1 },
    { id: 'd12_crawler_2', x: tc(231), y: 22 * T - 12, minX: tc(225), maxX: tc(237), startDir: -1 },
    { id: 'd12_crawler_3', x: tc(251), y: 22 * T - 12, minX: tc(246), maxX: tc(255), startDir: 1 },
    { id: 'd12_crawler_4', x: tc(332), y: 23 * T - 12, minX: tc(329), maxX: tc(336), startDir: -1 },
  ],

  signs: [
    { x: tc(7.5), y: 26 * T - 26, text: 'DIM-12: CAUSALITY BREACH\nWORLD 2 FINALE!' },
    { x: tc(158), y: 22 * T - 14, text: 'DASH RIGHT → CATAPULT!\nECHO IS 3.6s BEHIND!' },
    { x: tc(289), y: 23 * T - 14, text: 'FINAL TIME CRYSTAL ↑\nNO HESITATION!' },
    { x: tc(366), y: 21 * T - 14, text: 'NEXT RIFT HAS UPSIDE-DOWN\nCEILINGS... HOLD YOUR GLASSES!' },
  ],
};
