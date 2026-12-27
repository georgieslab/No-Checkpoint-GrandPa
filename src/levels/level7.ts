import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 07: CHRONO VESTIBULE (World 2 Opener — ECHO_CLONE)
 * Theme: First Paradox Chase & Switchback Portal Crossover!
 */
export const LEVEL_7: LevelData = {
  id: 'dim-07-chrono-vestibule',
  dimensionName: 'DIM-07: CHRONO VESTIBULE',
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

    // Safety troughs
    { tx: 10, ty: 29, tw: 60, th: 7 },
    { tx: 70, ty: 28, tw: 160, th: 8 },
    { tx: 230, ty: 28, tw: 137, th: 8 },

    // ================= SECTION 1: First Paradox Chase Runway =================
    { tx: 1, ty: 26, tw: 10, th: 10 },
    { tx: 14, ty: 25, tw: 7, th: 11 }, // Gap 3
    { tx: 24, ty: 23, tw: 7, th: 13 }, // Gap 3, 2 up
    // Tight 4-tile jump
    { tx: 35, ty: 23, tw: 15, th: 13 }, // Horizontal saw sprint
    { tx: 53, ty: 22, tw: 6, th: 14 }, // Gap 3
    { tx: 62, ty: 22, tw: 10, th: 14 }, // Approach

    // ================= SECTION 2: Switchback Portal Crossover & Overhead Launch #1 =================
    { tx: 72, ty: 23, tw: 17, th: 13 }, // Lower deck: p7_cross_in at tx 83..85, ty 23
    // Unjumpable 8-tile chasm (tx 89..96)
    { tx: 97, ty: 15, tw: 1, th: 1 }, // Cap above LEFT arch p7_cross_out (tx 97, ty 16..18)
    { tx: 94, ty: 22, tw: 20, th: 14 }, // Upper landing deck past crossover
    { tx: 102, ty: 16, tw: 2, th: 2 },
    // Diving tower tx 114..120, ty 17
    { tx: 108, ty: 20, tw: 3, th: 16 },
    { tx: 111, ty: 18, tw: 3, th: 18 },
    { tx: 114, ty: 17, tw: 7, th: 19 },
    { tx: 117, ty: 9, tw: 1, th: 1 }, // Cap above p7_launch1_out (tx 117, ty 10..12)
    { tx: 121, ty: 26, tw: 3, th: 10 }, // Under p7_launch1_in (tx 121..123, ty 25)
    // Spike sea tx 124..130 -> landing deck tx 131..152, ty 24
    { tx: 131, ty: 24, tw: 22, th: 12 },

    // ================= SECTION 3: Downward Dash-Out-Of-Portal #1 =================
    { tx: 153, ty: 22, tw: 11, th: 14 },
    { tx: 164, ty: 27, tw: 3, th: 9 }, // Under p7_dash1_in (tx 164..166, ty 26)
    { tx: 167, ty: 21, tw: 1, th: 7 }, // Short sightline divider
    { tx: 168, ty: 13, tw: 3, th: 2 },
    { tx: 174, ty: 13, tw: 3, th: 2 },
    { tx: 168, ty: 26, tw: 10, th: 10 },
    { tx: 176, ty: 21, tw: 11, th: 15 }, // Elevated RIGHT landing ledge
    { tx: 193, ty: 22, tw: 22, th: 14 }, // 6-tile air-dash chasm (tx 187..192)
    { tx: 202, ty: 16, tw: 2, th: 2 },

    // ================= SECTION 4: Crawler Chase, Mid-Air Launch & Crystal =================
    { tx: 215, ty: 22, tw: 18, th: 14 }, // Crawler #1
    { tx: 233, ty: 20, tw: 2, th: 16 },
    { tx: 235, ty: 20, tw: 10, th: 16 },
    { tx: 245, ty: 22, tw: 10, th: 14 }, // Saw perch
    { tx: 252, ty: 9, tw: 1, th: 1 }, // Cap above p7_mid_out (tx 252, ty 10..12)
    { tx: 255, ty: 27, tw: 3, th: 9 }, // Under p7_mid_in (tx 255..257, ty 26)
    // Spike canyon tx 258..265 -> junction bridge tx 266..294, ty 23!
    { tx: 266, ty: 23, tw: 29, th: 13 },

    // ---- OPTIONAL CRYSTAL DETOUR ----
    { tx: 274, ty: 9, tw: 2, th: 10 },
    { tx: 276, ty: 9, tw: 1, th: 2 },
    { tx: 276, ty: 14, tw: 1, th: 1 },
    { tx: 279, ty: 14, tw: 4, th: 1 },
    { tx: 287, ty: 13, tw: 5, th: 1 },
    { tx: 286, ty: 6, tw: 8, th: 1 },
    { tx: 292, ty: 7, tw: 1, th: 7 },

    // ================= SECTION 5: Chrono Finale =================
    { tx: 295, ty: 21, tw: 10, th: 15 },
    { tx: 301, ty: 9, tw: 1, th: 1 }, // Cap above p7_launch2_out (tx 301, ty 10..12)
    { tx: 305, ty: 28, tw: 3, th: 8 }, // Under p7_launch2_in (tx 305..307, ty 27)
    // Tight 3-tile pad (tx 315..317, ty 25)
    { tx: 315, ty: 25, tw: 3, th: 11 },
    { tx: 322, ty: 23, tw: 10, th: 13 }, // Crawler #2 strip
    { tx: 332, ty: 27, tw: 3, th: 9 }, // Under p7_final_in (tx 332..334, ty 26)
    { tx: 335, ty: 21, tw: 1, th: 7 },
    { tx: 336, ty: 13, tw: 4, th: 2 },
    { tx: 343, ty: 13, tw: 4, th: 2 },
    { tx: 336, ty: 26, tw: 11, th: 10 },
    { tx: 345, ty: 21, tw: 3, th: 15 }, // Tight 3-tile landing ledge
    // Final 4-tile jump -> Exit Chamber!
    { tx: 352, ty: 21, tw: 15, th: 15 },
  ],

  portalPanels: [
    // Section 2: Crossover gap + Overhead Launch #1
    { id: 'p7_cross_in', tx: 83, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p7_cross_out', tx: 97, ty: 16, lengthTiles: 3, orientation: 'LEFT' },
    { id: 'p7_launch1_in', tx: 121, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p7_launch1_out', tx: 117, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 3: Downward Dash-Out-Of-Portal #1
    { id: 'p7_dash1_in', tx: 164, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p7_dash1_out', tx: 171, ty: 14, lengthTiles: 3, orientation: 'DOWN' },

    // Section 4: Mid-air overhead launch & Crystal Detour
    { id: 'p7_mid_in', tx: 255, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p7_mid_out', tx: 252, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p7_crys_in', tx: 280, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p7_crys_out', tx: 276, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 5: Finale Launch & Final Dash-Out-Of-Portal
    { id: 'p7_launch2_in', tx: 305, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p7_launch2_out', tx: 301, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p7_final_in', tx: 332, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p7_final_out', tx: 340, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    // Section 1
    { type: 'spikes', tx: 11, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 21, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 31, ty: 28, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(37), y1: 23 * T - 15, x2: tc(47), y2: 23 * T - 15, periodTicks: 135, phaseTicks: 0 },
    { type: 'spikes', tx: 50, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 59, ty: 28, count: 3, orientation: 'UP' },

    // Section 2
    { type: 'spikes', tx: 89, ty: 27, count: 5, orientation: 'UP' },
    { type: 'laser', x1: tc(102), y1: 18 * T, x2: tc(102), y2: 22 * T, periodTicks: 130, onTicks: 40, warnTicks: 30, phaseTicks: 0 },
    { type: 'spikes', tx: 124, ty: 27, count: 7, orientation: 'UP' },

    // Section 3
    { type: 'spikes', tx: 168, ty: 25, count: 8, orientation: 'UP' },
    { type: 'spikes', tx: 187, ty: 27, count: 6, orientation: 'UP' },
    { type: 'laser', x1: tc(202), y1: 18 * T, x2: tc(202), y2: 22 * T, periodTicks: 135, onTicks: 42, warnTicks: 30, phaseTicks: 20 },

    // Section 4
    { type: 'saw', x1: tc(250), y1: 17 * T + 16, x2: tc(250), y2: 22 * T - 14, periodTicks: 110, phaseTicks: 10 },
    { type: 'spikes', tx: 258, ty: 27, count: 8, orientation: 'UP' },
    // Crystal detour
    { type: 'laser', x1: tc(285), y1: 7 * T, x2: tc(285), y2: 14 * T, periodTicks: 120, onTicks: 42, warnTicks: 30, phaseTicks: 0 },
    { type: 'saw', x1: tc(288), y1: 8 * T, x2: tc(288), y2: 12 * T + 16, periodTicks: 100, phaseTicks: 20 },
    { type: 'spikes', tx: 279, ty: 13, count: 1, orientation: 'UP' },

    // Section 5
    { type: 'laser', x1: tc(305), y1: 19 * T, x2: tc(308), y2: 19 * T, periodTicks: 135, onTicks: 42, warnTicks: 30, phaseTicks: 15 },
    { type: 'spikes', tx: 308, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 318, ty: 27, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 336, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(344), y1: 15 * T, x2: tc(344), y2: 21 * T, periodTicks: 130, onTicks: 40, warnTicks: 30, phaseTicks: 0 },
    { type: 'spikes', tx: 348, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    { id: 'd7_crawler_1', x: tc(224), y: 22 * T - 12, minX: tc(218), maxX: tc(231), startDir: -1 },
    { id: 'd7_crawler_2', x: tc(327), y: 23 * T - 12, minX: tc(323), maxX: tc(330), startDir: 1 },
  ],

  signs: [
    { x: tc(7.5), y: 26 * T - 26, text: 'WORLD 2: TIME!\nECHO WAITS TILL YOU MOVE,\nTHEN SPAWNS IN 3.6s!' },
    { x: tc(76), y: 23 * T - 14, text: 'DON’T TOUCH THE\nCORAL GRANDPA!' },
    { x: tc(159), y: 22 * T - 14, text: 'KEEP MOVING!\nDASH RIGHT!' },
    { x: tc(283), y: 23 * T - 14, text: 'CRYSTAL ↑\nECHO WILL FOLLOW!' },
    { x: tc(299), y: 21 * T - 14, text: 'OUTRUN YOURSELF\nTO THE GATE!' },
  ],
};
