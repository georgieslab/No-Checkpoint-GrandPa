import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 15: ZERO-G SPILLWAY (World 3 — GRAVITY_FLIP)
 * Theme: Ceiling saw sprint, sniper gap, reverse LEFT dash-out-of-portal into anti-grav lift!
 */
export const LEVEL_15: LevelData = {
  id: 'dim-15-zero-g-spillway',
  dimensionName: 'DIM-15: ZERO-G SPILLWAY',
  ruleTwist: 'GRAVITY_FLIP',
  widthTiles: 368,
  heightTiles: 36,

  playerSpawn: { x: tc(4), y: 26 * T - 16 },
  exit: { x: tc(358), y: 21 * T - 32 },
  crystal: { x: tc(287), y: 11 * T + 16 },

  platforms: [
    { tx: 0, ty: 0, tw: 368, th: 2 },
    { tx: 0, ty: 0, tw: 1, th: 36 },
    { tx: 367, ty: 0, tw: 1, th: 36 },

    { tx: 10, ty: 29, tw: 60, th: 7 },
    { tx: 70, ty: 28, tw: 160, th: 8 },
    { tx: 230, ty: 28, tw: 137, th: 8 },

    // ================= SECTION 1: Ceiling Saw Sprint =================
    { tx: 1, ty: 26, tw: 14, th: 10 },
    { tx: 12, ty: 0, tw: 46, th: 6 }, // Long ceiling saw sprint deck!
    { tx: 55, ty: 22, tw: 17, th: 14 },

    // ================= SECTION 2: Sniper Gap + Overhead Launch #1 =================
    { tx: 72, ty: 22, tw: 12, th: 14 },
    { tx: 93, ty: 15, tw: 1, th: 1 }, // Cap above LEFT arch p15_snipe_out (tx 93, ty 16..18)
    { tx: 90, ty: 22, tw: 22, th: 14 },
    { tx: 106, ty: 20, tw: 3, th: 16 },
    { tx: 109, ty: 18, tw: 3, th: 18 },
    { tx: 112, ty: 17, tw: 7, th: 19 },
    { tx: 116, ty: 9, tw: 1, th: 1 }, // Cap above p15_launch1_out (tx 116, ty 10..12)
    { tx: 119, ty: 26, tw: 3, th: 10 }, // Under p15_launch1_in (tx 119..121, ty 25)
    { tx: 129, ty: 24, tw: 26, th: 12 },

    // ================= SECTION 3: Reverse LEFT Dash-Out-Of-Portal -> Anti-Grav Lift =================
    { tx: 155, ty: 22, tw: 10, th: 14 },
    { tx: 159, ty: 21, tw: 11, th: 15 }, // Reverse safe landing shelf at tx 164
    { tx: 177, ty: 27, tw: 3, th: 9 }, // Under p15_rev_in (tx 177..179, ty 26)
    { tx: 180, ty: 21, tw: 1, th: 7 },
    { tx: 170, ty: 13, tw: 2, th: 2 },
    { tx: 165, ty: 13, tw: 2, th: 2 },
    // Bridge back right over saw pit via anti-grav ceiling bypass!
    { tx: 159, ty: 0, tw: 36, th: 6 },
    { tx: 194, ty: 22, tw: 22, th: 14 },

    // ================= SECTION 4: Mid-Air Launch & Crystal =================
    { tx: 216, ty: 22, tw: 36, th: 14 },
    { tx: 259, ty: 9, tw: 1, th: 1 }, // Cap above p15_mid_out (tx 259, ty 10..12)
    { tx: 261, ty: 27, tw: 3, th: 9 }, // Under p15_mid_in (tx 261..263, ty 26)
    { tx: 272, ty: 23, tw: 23, th: 13 },

    // ---- OPTIONAL CRYSTAL DETOUR ----
    { tx: 272, ty: 9, tw: 2, th: 10 },
    { tx: 274, ty: 9, tw: 1, th: 2 },
    { tx: 274, ty: 14, tw: 1, th: 1 },
    { tx: 277, ty: 14, tw: 4, th: 1 },
    { tx: 285, ty: 13, tw: 5, th: 1 },
    { tx: 284, ty: 6, tw: 8, th: 1 },
    { tx: 290, ty: 7, tw: 1, th: 7 },

    // ================= SECTION 5: Spillway Finale =================
    { tx: 295, ty: 21, tw: 10, th: 15 },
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
    { tx: 352, ty: 21, tw: 15, th: 15 },
  ],

  gravityZones: [
    // Opening ceiling saw sprint
    { id: 'gz15_s1_up', tx: 12, ty: 6, tw: 6, th: 20, targetGravity: -1 },
    { id: 'gz15_s1_dn', tx: 54, ty: 6, tw: 6, th: 16, targetGravity: 1 },
    // Anti-grav lift after reverse LEFT dash-out-of-portal
    { id: 'gz15_rev_up', tx: 160, ty: 6, tw: 5, th: 15, targetGravity: -1 },
    { id: 'gz15_rev_dn', tx: 193, ty: 6, tw: 6, th: 16, targetGravity: 1 },
  ],

  portalPanels: [
    { id: 'p15_snipe_in', tx: 78, ty: 22, lengthTiles: 3, orientation: 'UP' },
    { id: 'p15_snipe_out', tx: 93, ty: 16, lengthTiles: 3, orientation: 'LEFT' },
    { id: 'p15_launch1_in', tx: 119, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p15_launch1_out', tx: 116, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    // Reverse LEFT dash-out-of-portal!
    { id: 'p15_rev_in', tx: 177, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p15_rev_out', tx: 167, ty: 14, lengthTiles: 3, orientation: 'DOWN' },

    // Section 4: Mid-air launch & crystal
    { id: 'p15_mid_in', tx: 261, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p15_mid_out', tx: 259, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p15_crys_in', tx: 278, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p15_crys_out', tx: 274, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 5
    { id: 'p15_launch2_in', tx: 305, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p15_launch2_out', tx: 301, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p15_final_in', tx: 332, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p15_final_out', tx: 340, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    // Ceiling saw sprint
    { type: 'saw', x1: tc(22), y1: 6 * T + 15, x2: tc(31), y2: 6 * T + 15, periodTicks: 118, phaseTicks: 0 },
    { type: 'saw', x1: tc(36), y1: 6 * T + 15, x2: tc(46), y2: 6 * T + 15, periodTicks: 110, phaseTicks: 40 },
    { type: 'spikes', tx: 49, ty: 6, count: 3, orientation: 'DOWN' },

    // Section 2
    { type: 'spikes', tx: 84, ty: 27, count: 6, orientation: 'UP' },
    { type: 'spikes', tx: 122, ty: 27, count: 7, orientation: 'UP' },

    // Section 3
    { type: 'spikes', tx: 170, ty: 25, count: 7, orientation: 'UP' },
    { type: 'saw', x1: tc(176), y1: 6 * T + 15, x2: tc(186), y2: 6 * T + 15, periodTicks: 106, phaseTicks: 0 },

    // Section 4
    { type: 'laser', x1: tc(232), y1: 18 * T, x2: tc(232), y2: 22 * T, periodTicks: 126, onTicks: 40, warnTicks: 30, phaseTicks: 0 },
    { type: 'spikes', tx: 264, ty: 27, count: 8, orientation: 'UP' },
    // Crystal
    { type: 'laser', x1: tc(283), y1: 7 * T, x2: tc(283), y2: 14 * T, periodTicks: 120, onTicks: 40, warnTicks: 30, phaseTicks: 0 },
    { type: 'saw', x1: tc(286), y1: 8 * T, x2: tc(286), y2: 12 * T + 16, periodTicks: 96, phaseTicks: 20 },
    { type: 'spikes', tx: 277, ty: 13, count: 1, orientation: 'UP' },

    // Section 5
    { type: 'laser', x1: tc(305), y1: 19 * T, x2: tc(308), y2: 19 * T, periodTicks: 130, onTicks: 40, warnTicks: 30, phaseTicks: 15 },
    { type: 'spikes', tx: 308, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 318, ty: 27, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 336, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(344), y1: 15 * T, x2: tc(344), y2: 21 * T, periodTicks: 128, onTicks: 40, warnTicks: 30, phaseTicks: 0 },
    { type: 'spikes', tx: 348, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    { id: 'd15_crawler_1', x: tc(226), y: 22 * T - 12, minX: tc(218), maxX: tc(230), startDir: 1 },
    { id: 'd15_crawler_2', x: tc(327), y: 23 * T - 12, minX: tc(323), maxX: tc(330), startDir: -1 },
  ],

  signs: [
    { x: tc(8), y: 26 * T - 26, text: 'CEILING SAW SPRINT!\nKEEP YOUR HEAD DOWN!' },
    { x: tc(173), y: 21 * T - 14, text: '← DASH LEFT THEN\nRIDE THE CEILING!' },
    { x: tc(281), y: 23 * T - 14, text: 'OPTIONAL CRYSTAL ↑' },
  ],
};
