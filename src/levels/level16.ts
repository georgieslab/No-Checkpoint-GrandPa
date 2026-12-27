import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 16: POLARITY TURBINE (World 3 — GRAVITY_FLIP)
 * Theme: 4 Rift Crawlers (2 floor, 2 inverted ceiling), dual-track saws, upside-down launch!
 */
export const LEVEL_16: LevelData = {
  id: 'dim-16-polarity-turbine',
  dimensionName: 'DIM-16: POLARITY TURBINE',
  ruleTwist: 'GRAVITY_FLIP',
  widthTiles: 368,
  heightTiles: 36,

  playerSpawn: { x: tc(4), y: 26 * T - 16 },
  exit: { x: tc(358), y: 21 * T - 32 },
  crystal: { x: tc(285), y: 11 * T + 16 },

  platforms: [
    { tx: 0, ty: 0, tw: 368, th: 2 },
    { tx: 0, ty: 0, tw: 1, th: 36 },
    { tx: 367, ty: 0, tw: 1, th: 36 },

    { tx: 10, ty: 29, tw: 60, th: 7 },
    { tx: 70, ty: 28, tw: 160, th: 8 },
    { tx: 230, ty: 28, tw: 137, th: 8 },

    // ================= SECTION 1: Dual-Track Turbine Saws =================
    { tx: 1, ty: 26, tw: 12, th: 10 },
    { tx: 16, ty: 24, tw: 24, th: 12 }, // Dual-track saw lane
    { tx: 44, ty: 22, tw: 26, th: 14 },

    // ================= SECTION 2: Upside-Down Ceiling Launch #1 =================
    { tx: 70, ty: 22, tw: 36, th: 14 },
    { tx: 106, ty: 22, tw: 11, th: 14 }, // Approach to -1 lift
    { tx: 114, ty: 18, tw: 1, th: 1 }, // Cap above p16_inv_out (tx 114, ty 19..21, RIGHT)
    { tx: 116, ty: 6, tw: 3, th: 1 }, // Cap above p16_inv_in (tx 116..118, ty 7, DOWN)
    { tx: 128, ty: 0, tw: 26, th: 6 }, // Inverted ceiling landing runway!
    { tx: 148, ty: 22, tw: 16, th: 14 },

    // ================= SECTION 3: Downward Dash-Out-Of-Portal #1 =================
    { tx: 164, ty: 27, tw: 3, th: 9 },
    { tx: 167, ty: 21, tw: 1, th: 7 },
    { tx: 168, ty: 13, tw: 3, th: 2 },
    { tx: 174, ty: 13, tw: 3, th: 2 },
    { tx: 168, ty: 26, tw: 10, th: 10 },
    { tx: 176, ty: 21, tw: 11, th: 15 },
    { tx: 193, ty: 22, tw: 22, th: 14 },

    // ================= SECTION 4: Twin Inverted Ceiling Crawlers + Crystal =================
    { tx: 215, ty: 22, tw: 14, th: 14 },
    { tx: 222, ty: 0, tw: 30, th: 6 }, // Long ceiling crawler gauntlet!
    { tx: 248, ty: 22, tw: 10, th: 14 },
    { tx: 255, ty: 9, tw: 1, th: 1 },
    { tx: 258, ty: 27, tw: 3, th: 9 },
    { tx: 268, ty: 23, tw: 27, th: 13 },

    // ---- OPTIONAL CRYSTAL DETOUR ----
    { tx: 270, ty: 9, tw: 2, th: 10 },
    { tx: 272, ty: 9, tw: 1, th: 2 },
    { tx: 272, ty: 14, tw: 1, th: 1 },
    { tx: 275, ty: 14, tw: 4, th: 1 },
    { tx: 283, ty: 13, tw: 5, th: 1 },
    { tx: 282, ty: 6, tw: 8, th: 1 },
    { tx: 288, ty: 7, tw: 1, th: 7 },

    // ================= SECTION 5: Turbine Finale =================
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
    // Ceiling launch bay
    { id: 'gz16_l_up', tx: 114, ty: 8, tw: 6, th: 14, targetGravity: -1 },
    { id: 'gz16_l_dn', tx: 147, ty: 6, tw: 7, th: 16, targetGravity: 1 },
    // Twin inverted crawler gauntlet
    { id: 'gz16_c_up', tx: 222, ty: 6, tw: 6, th: 16, targetGravity: -1 },
    { id: 'gz16_c_dn', tx: 247, ty: 6, tw: 6, th: 16, targetGravity: 1 },
  ],

  portalPanels: [
    // Inverted ceiling launch #1
    { id: 'p16_inv_in', tx: 116, ty: 7, lengthTiles: 3, orientation: 'DOWN' },
    { id: 'p16_inv_out', tx: 114, ty: 19, lengthTiles: 3, orientation: 'RIGHT' },

    // Downward dash-out-of-portal #1
    { id: 'p16_dash1_in', tx: 164, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p16_dash1_out', tx: 171, ty: 14, lengthTiles: 3, orientation: 'DOWN' },

    // Mid-air launch & crystal
    { id: 'p16_mid_in', tx: 258, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p16_mid_out', tx: 255, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p16_crys_in', tx: 276, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p16_crys_out', tx: 272, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    // Finale
    { id: 'p16_launch2_in', tx: 305, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p16_launch2_out', tx: 301, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p16_final_in', tx: 332, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p16_final_out', tx: 340, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    // Dual-track turbine saws
    { type: 'spikes', tx: 13, ty: 28, count: 3, orientation: 'UP' },
    { type: 'saw', x1: tc(20), y1: 24 * T - 15, x2: tc(34), y2: 24 * T - 15, periodTicks: 108, phaseTicks: 0 },
    { type: 'saw', x1: tc(20), y1: 19 * T + 16, x2: tc(34), y2: 19 * T + 16, periodTicks: 108, phaseTicks: 54 },
    { type: 'spikes', tx: 40, ty: 28, count: 4, orientation: 'UP' },

    // Inverted landing hazard
    { type: 'spikes', tx: 136, ty: 6, count: 3, orientation: 'DOWN' },

    // Section 3
    { type: 'spikes', tx: 168, ty: 25, count: 8, orientation: 'UP' },
    { type: 'spikes', tx: 187, ty: 27, count: 6, orientation: 'UP' },

    // Section 4
    { type: 'spikes', tx: 261, ty: 27, count: 7, orientation: 'UP' },
    { type: 'laser', x1: tc(281), y1: 7 * T, x2: tc(281), y2: 14 * T, periodTicks: 118, onTicks: 40, warnTicks: 30, phaseTicks: 0 },
    { type: 'saw', x1: tc(284), y1: 8 * T, x2: tc(284), y2: 12 * T + 16, periodTicks: 96, phaseTicks: 20 },
    { type: 'spikes', tx: 275, ty: 13, count: 1, orientation: 'UP' },

    // Section 5
    { type: 'laser', x1: tc(305), y1: 19 * T, x2: tc(308), y2: 19 * T, periodTicks: 130, onTicks: 40, warnTicks: 30, phaseTicks: 15 },
    { type: 'spikes', tx: 308, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 318, ty: 27, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 336, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(344), y1: 15 * T, x2: tc(344), y2: 21 * T, periodTicks: 128, onTicks: 40, warnTicks: 30, phaseTicks: 0 },
    { type: 'spikes', tx: 348, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    // 2 Floor crawlers
    { id: 'd16_crawler_1', x: tc(82), y: 22 * T - 12, minX: tc(74), maxX: tc(96), startDir: 1 },
    { id: 'd16_crawler_2', x: tc(327), y: 23 * T - 12, minX: tc(323), maxX: tc(330), startDir: -1 },
    // 2 Inverted ceiling crawlers!
    { id: 'd16_crawler_inv1', x: tc(232), y: 6 * T + 12, minX: tc(228), maxX: tc(236), startDir: 1, inverted: true },
    { id: 'd16_crawler_inv2', x: tc(242), y: 6 * T + 12, minX: tc(238), maxX: tc(246), startDir: -1, inverted: true },
  ],

  signs: [
    { x: tc(10), y: 26 * T - 26, text: 'TURBINE BAY!\nTWO FLOORS, TWO\nCEILING CRAWLERS!' },
    { x: tc(110), y: 22 * T - 14, text: 'FALL UP → LAUNCH RIGHT!' },
    { x: tc(224), y: 6 * T + 44, text: 'BOUNCE DOWN OFF\nTHEIR SHELLS!' },
    { x: tc(279), y: 23 * T - 14, text: 'OPTIONAL CRYSTAL ↑' },
  ],
};
