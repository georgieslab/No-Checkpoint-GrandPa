import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 10: CLOCKWORK SHAFT (World 2 — ECHO_CLONE)
 * Theme: Twin UP->UP Vertical Catapults & Escapement Pendulum Saws!
 */
export const LEVEL_10: LevelData = {
  id: 'dim-10-clockwork-shaft',
  dimensionName: 'DIM-10: CLOCKWORK SHAFT',
  ruleTwist: 'ECHO_CLONE',
  widthTiles: 368,
  heightTiles: 36,

  playerSpawn: { x: tc(4), y: 26 * T - 16 },
  exit: { x: tc(358), y: 21 * T - 32 },
  crystal: { x: tc(289), y: 11 * T + 16 },

  platforms: [
    { tx: 0, ty: 0, tw: 368, th: 2 },
    { tx: 0, ty: 0, tw: 1, th: 36 },
    { tx: 367, ty: 0, tw: 1, th: 36 },

    { tx: 10, ty: 29, tw: 60, th: 7 },
    { tx: 70, ty: 28, tw: 160, th: 8 },
    { tx: 230, ty: 28, tw: 137, th: 8 },

    // ================= SECTION 1: Escapement Saws =================
    { tx: 1, ty: 26, tw: 9, th: 10 },
    { tx: 13, ty: 24, tw: 8, th: 12 },
    { tx: 25, ty: 22, tw: 16, th: 14 }, // Twin vertical escapement saws
    { tx: 45, ty: 22, tw: 8, th: 14 },
    { tx: 57, ty: 20, tw: 8, th: 16 },
    { tx: 68, ty: 17, tw: 12, th: 19 }, // Diving tower for Catapult #1

    // ================= SECTION 2: Twin Vertical Catapult #1 & Launch #1 =================
    { tx: 80, ty: 26, tw: 3, th: 10 }, // p10_cat1_in (tx 80..82, ty 25)
    { tx: 86, ty: 23, tw: 3, th: 13 }, // p10_cat1_out (tx 86..88, ty 22, UP)
    { tx: 91, ty: 17, tw: 23, th: 19 },
    { tx: 109, ty: 9, tw: 1, th: 1 }, // p10_launch1_out (tx 109, ty 10..12)
    { tx: 114, ty: 26, tw: 3, th: 10 }, // p10_launch1_in (tx 114..116, ty 25)
    { tx: 124, ty: 24, tw: 20, th: 12 },

    // ================= SECTION 3: Downward Dash-Out-Of-Portal #1 =================
    { tx: 144, ty: 22, tw: 14, th: 14 },
    { tx: 158, ty: 27, tw: 3, th: 9 }, // p10_dash1_in (tx 158..160, ty 26)
    { tx: 161, ty: 21, tw: 1, th: 7 },
    { tx: 162, ty: 13, tw: 3, th: 2 },
    { tx: 168, ty: 13, tw: 3, th: 2 },
    { tx: 162, ty: 26, tw: 10, th: 10 },
    { tx: 170, ty: 21, tw: 12, th: 15 },
    { tx: 188, ty: 22, tw: 24, th: 14 }, // 6-tile dash gap (tx 182..187)
    { tx: 198, ty: 16, tw: 2, th: 2 },

    // ================= SECTION 4: Crawler, Catapult #2 & Crystal =================
    { tx: 212, ty: 22, tw: 18, th: 14 },
    { tx: 230, ty: 20, tw: 2, th: 16 },
    { tx: 232, ty: 20, tw: 16, th: 16 },
    { tx: 248, ty: 27, tw: 3, th: 9 }, // p10_cat2_in (tx 248..250, ty 26)
    { tx: 254, ty: 23, tw: 3, th: 13 }, // p10_cat2_out (tx 254..256, ty 22, UP)
    { tx: 259, ty: 18, tw: 15, th: 18 },
    { tx: 274, ty: 23, tw: 21, th: 13 },

    // ---- OPTIONAL CRYSTAL DETOUR ----
    { tx: 274, ty: 9, tw: 2, th: 10 },
    { tx: 276, ty: 9, tw: 1, th: 2 },
    { tx: 276, ty: 14, tw: 1, th: 1 },
    { tx: 279, ty: 14, tw: 4, th: 1 },
    { tx: 287, ty: 13, tw: 5, th: 1 },
    { tx: 286, ty: 6, tw: 8, th: 1 },
    { tx: 292, ty: 7, tw: 1, th: 7 },

    // ================= SECTION 5: Clockwork Finale =================
    { tx: 295, ty: 21, tw: 10, th: 15 },
    { tx: 301, ty: 9, tw: 1, th: 1 },
    { tx: 305, ty: 28, tw: 3, th: 8 },
    { tx: 315, ty: 25, tw: 3, th: 11 }, // Tight 3-tile pad
    { tx: 322, ty: 23, tw: 10, th: 13 },
    { tx: 332, ty: 27, tw: 3, th: 9 },
    { tx: 335, ty: 21, tw: 1, th: 7 },
    { tx: 336, ty: 13, tw: 4, th: 2 },
    { tx: 343, ty: 13, tw: 4, th: 2 },
    { tx: 336, ty: 26, tw: 11, th: 10 },
    { tx: 345, ty: 21, tw: 3, th: 15 },
    { tx: 352, ty: 21, tw: 15, th: 15 },
  ],

  portalPanels: [
    { id: 'p10_cat1_in', tx: 80, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p10_cat1_out', tx: 86, ty: 22, lengthTiles: 3, orientation: 'UP' },
    { id: 'p10_launch1_in', tx: 114, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p10_launch1_out', tx: 109, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    { id: 'p10_dash1_in', tx: 158, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p10_dash1_out', tx: 165, ty: 14, lengthTiles: 3, orientation: 'DOWN' },

    { id: 'p10_cat2_in', tx: 248, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p10_cat2_out', tx: 254, ty: 22, lengthTiles: 3, orientation: 'UP' },

    { id: 'p10_crys_in', tx: 280, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p10_crys_out', tx: 276, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    { id: 'p10_launch2_in', tx: 305, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p10_launch2_out', tx: 301, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p10_final_in', tx: 332, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p10_final_out', tx: 340, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    { type: 'spikes', tx: 10, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 21, ty: 28, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(29), y1: 17 * T, x2: tc(29), y2: 22 * T - 14, periodTicks: 105, phaseTicks: 0 },
    { type: 'saw', x1: tc(36), y1: 17 * T, x2: tc(36), y2: 22 * T - 14, periodTicks: 105, phaseTicks: 52 },
    { type: 'spikes', tx: 41, ty: 28, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 53, ty: 28, count: 4, orientation: 'UP' },

    { type: 'spikes', tx: 83, ty: 27, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 89, ty: 27, count: 2, orientation: 'UP' },
    { type: 'spikes', tx: 117, ty: 27, count: 7, orientation: 'UP' },

    { type: 'spikes', tx: 162, ty: 25, count: 8, orientation: 'UP' },
    { type: 'spikes', tx: 182, ty: 27, count: 6, orientation: 'UP' },
    { type: 'laser', x1: tc(198), y1: 18 * T, x2: tc(198), y2: 22 * T, periodTicks: 125, onTicks: 40, warnTicks: 28, phaseTicks: 0 },
    { type: 'saw', x1: tc(206), y1: 22 * T - 15, x2: tc(210), y2: 22 * T - 15, periodTicks: 100, phaseTicks: 0 },

    { type: 'spikes', tx: 251, ty: 27, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 257, ty: 27, count: 2, orientation: 'UP' },
    { type: 'saw', x1: tc(265), y1: 18 * T - 15, x2: tc(271), y2: 18 * T - 15, periodTicks: 115, phaseTicks: 20 },
    { type: 'laser', x1: tc(285), y1: 7 * T, x2: tc(285), y2: 14 * T, periodTicks: 118, onTicks: 40, warnTicks: 28, phaseTicks: 0 },
    { type: 'saw', x1: tc(288), y1: 8 * T, x2: tc(288), y2: 12 * T + 16, periodTicks: 94, phaseTicks: 15 },
    { type: 'spikes', tx: 279, ty: 13, count: 1, orientation: 'UP' },

    { type: 'laser', x1: tc(305), y1: 19 * T, x2: tc(308), y2: 19 * T, periodTicks: 130, onTicks: 40, warnTicks: 30, phaseTicks: 20 },
    { type: 'spikes', tx: 308, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 318, ty: 27, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 336, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(344), y1: 15 * T, x2: tc(344), y2: 21 * T, periodTicks: 125, onTicks: 38, warnTicks: 28, phaseTicks: 0 },
    { type: 'spikes', tx: 348, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    { id: 'd10_crawler_1', x: tc(222), y: 22 * T - 12, minX: tc(216), maxX: tc(227), startDir: -1 },
    { id: 'd10_crawler_2', x: tc(327), y: 23 * T - 12, minX: tc(323), maxX: tc(330), startDir: 1 },
  ],

  signs: [
    { x: tc(7.5), y: 26 * T - 26, text: 'DIM-10: CLOCKWORK SHAFT\nDOUBLE CATAPULTS!' },
    { x: tc(74), y: 17 * T - 14, text: 'TIMED ESCAPEMENT.\nBEAT THE ECHO!' },
    { x: tc(283), y: 23 * T - 14, text: 'CRYSTAL ↑\nTICK TOCK, GRAMPS.' },
  ],
};
