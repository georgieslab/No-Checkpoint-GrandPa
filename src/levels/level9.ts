import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 09: DÉJÀ VU DUCT (World 2 — ECHO_CLONE)
 * Theme: Anti-Camp Saw Ducts, Short-Cycle Lasers & Rapid Portal Leapfrog!
 */
export const LEVEL_9: LevelData = {
  id: 'dim-09-deja-vu-duct',
  dimensionName: 'DIM-09: DÉJÀ VU DUCT',
  ruleTwist: 'ECHO_CLONE',
  widthTiles: 366,
  heightTiles: 36,

  playerSpawn: { x: tc(4), y: 26 * T - 16 },
  exit: { x: tc(356), y: 21 * T - 32 },
  crystal: { x: tc(285), y: 11 * T + 16 },

  platforms: [
    { tx: 0, ty: 0, tw: 366, th: 2 },
    { tx: 0, ty: 0, tw: 1, th: 36 },
    { tx: 365, ty: 0, tw: 1, th: 36 },

    // Safety troughs
    { tx: 10, ty: 29, tw: 60, th: 7 },
    { tx: 70, ty: 28, tw: 155, th: 8 },
    { tx: 225, ty: 28, tw: 140, th: 8 },

    // ================= SECTION 1: Saw Duct Sprint =================
    { tx: 1, ty: 26, tw: 9, th: 10 },
    { tx: 14, ty: 25, tw: 14, th: 11 }, // Saw duct 1
    { tx: 32, ty: 24, tw: 14, th: 12 }, // Saw duct 2
    { tx: 46, ty: 19, tw: 7, th: 2 }, // Short-hop overhang
    { tx: 50, ty: 23, tw: 18, th: 13 }, // Laser cadence pad
    { tx: 58, ty: 17, tw: 2, th: 2 },

    // ================= SECTION 2: Rapid Portal Leapfrog & Launch #1 =================
    { tx: 68, ty: 22, tw: 12, th: 14 }, // p9_gap_in on tx 76..78, ty 22
    { tx: 90, ty: 15, tw: 1, th: 1 }, // Cap above LEFT arch p9_gap_out (tx 90, ty 16..18)
    { tx: 87, ty: 22, tw: 18, th: 14 },
    { tx: 99, ty: 20, tw: 3, th: 16 },
    { tx: 102, ty: 18, tw: 3, th: 18 },
    { tx: 105, ty: 17, tw: 9, th: 19 }, // Diving tower tx 105..113
    { tx: 110, ty: 9, tw: 1, th: 1 }, // Cap above p9_launch1_out (tx 110, ty 10..12)
    { tx: 114, ty: 26, tw: 3, th: 10 }, // Under p9_launch1_in (tx 114..116, ty 25)
    { tx: 124, ty: 24, tw: 22, th: 12 }, // Landing deck

    // ================= SECTION 3: Downward Dash-Out-Of-Portal #1 =================
    { tx: 146, ty: 22, tw: 16, th: 14 },
    { tx: 162, ty: 27, tw: 3, th: 9 }, // Under p9_dash1_in (tx 162..164, ty 26)
    { tx: 165, ty: 21, tw: 1, th: 7 }, // Short sightline divider
    { tx: 166, ty: 13, tw: 3, th: 2 },
    { tx: 172, ty: 13, tw: 3, th: 2 },
    { tx: 166, ty: 26, tw: 10, th: 10 },
    { tx: 174, ty: 21, tw: 12, th: 15 },
    { tx: 192, ty: 22, tw: 20, th: 14 }, // 6-tile dash gap (tx 186..191)
    { tx: 200, ty: 16, tw: 2, th: 2 },

    // ================= SECTION 4: Crawlers, Mid-Air Launch & Crystal =================
    { tx: 212, ty: 22, tw: 18, th: 14 }, // Crawler #1
    { tx: 230, ty: 20, tw: 2, th: 16 },
    { tx: 232, ty: 22, tw: 20, th: 14 }, // Crawler #2 + saw perch
    { tx: 249, ty: 9, tw: 1, th: 1 }, // Cap above p9_mid_out (tx 249, ty 10..12)
    { tx: 252, ty: 27, tw: 3, th: 9 }, // Under p9_mid_in (tx 252..254, ty 26)
    { tx: 263, ty: 23, tw: 30, th: 13 }, // Junction bridge

    // ---- OPTIONAL CRYSTAL DETOUR ----
    { tx: 270, ty: 9, tw: 2, th: 10 },
    { tx: 272, ty: 9, tw: 1, th: 2 },
    { tx: 272, ty: 14, tw: 1, th: 1 },
    { tx: 275, ty: 14, tw: 4, th: 1 },
    { tx: 283, ty: 13, tw: 5, th: 1 },
    { tx: 282, ty: 6, tw: 8, th: 1 },
    { tx: 288, ty: 7, tw: 1, th: 7 },

    // ================= SECTION 5: Duct Finale =================
    { tx: 293, ty: 21, tw: 10, th: 15 },
    { tx: 299, ty: 9, tw: 1, th: 1 },
    { tx: 303, ty: 28, tw: 3, th: 8 },
    { tx: 313, ty: 25, tw: 3, th: 11 }, // Tight 3-tile pad
    { tx: 320, ty: 23, tw: 12, th: 13 }, // Crawler #3
    { tx: 332, ty: 27, tw: 3, th: 9 },
    { tx: 335, ty: 21, tw: 1, th: 7 },
    { tx: 336, ty: 13, tw: 4, th: 2 },
    { tx: 343, ty: 13, tw: 4, th: 2 },
    { tx: 336, ty: 26, tw: 11, th: 10 },
    { tx: 345, ty: 21, tw: 3, th: 15 },
    { tx: 352, ty: 21, tw: 13, th: 15 },
  ],

  portalPanels: [
    { id: 'p9_gap_in', tx: 76, ty: 22, lengthTiles: 3, orientation: 'UP' },
    { id: 'p9_gap_out', tx: 90, ty: 16, lengthTiles: 3, orientation: 'LEFT' },
    { id: 'p9_launch1_in', tx: 114, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p9_launch1_out', tx: 110, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    { id: 'p9_dash1_in', tx: 162, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p9_dash1_out', tx: 169, ty: 14, lengthTiles: 3, orientation: 'DOWN' },

    { id: 'p9_mid_in', tx: 252, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p9_mid_out', tx: 249, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p9_crys_in', tx: 276, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p9_crys_out', tx: 272, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    { id: 'p9_launch2_in', tx: 303, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p9_launch2_out', tx: 299, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p9_final_in', tx: 332, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p9_final_out', tx: 340, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    { type: 'spikes', tx: 10, ty: 28, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(16), y1: 25 * T - 15, x2: tc(25), y2: 25 * T - 15, periodTicks: 120, phaseTicks: 0 },
    { type: 'spikes', tx: 28, ty: 28, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(34), y1: 24 * T - 15, x2: tc(43), y2: 24 * T - 15, periodTicks: 120, phaseTicks: 60 },
    { type: 'spikes', tx: 46, ty: 21, count: 7, orientation: 'DOWN' },
    { type: 'spikes', tx: 46, ty: 28, count: 4, orientation: 'UP' },
    { type: 'laser', x1: tc(58), y1: 19 * T, x2: tc(58), y2: 23 * T, periodTicks: 125, onTicks: 38, warnTicks: 28, phaseTicks: 0 },

    { type: 'spikes', tx: 80, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 117, ty: 27, count: 7, orientation: 'UP' },

    { type: 'spikes', tx: 166, ty: 25, count: 8, orientation: 'UP' },
    { type: 'spikes', tx: 186, ty: 27, count: 6, orientation: 'UP' },
    { type: 'laser', x1: tc(200), y1: 18 * T, x2: tc(200), y2: 22 * T, periodTicks: 125, onTicks: 40, warnTicks: 28, phaseTicks: 30 },

    { type: 'saw', x1: tc(216), y1: 17 * T, x2: tc(216), y2: 22 * T - 14, periodTicks: 105, phaseTicks: 0 },
    { type: 'saw', x1: tc(247), y1: 17 * T + 16, x2: tc(247), y2: 22 * T - 14, periodTicks: 102, phaseTicks: 20 },
    { type: 'spikes', tx: 255, ty: 27, count: 8, orientation: 'UP' },
    // Crystal detour
    { type: 'laser', x1: tc(281), y1: 7 * T, x2: tc(281), y2: 14 * T, periodTicks: 115, onTicks: 40, warnTicks: 28, phaseTicks: 0 },
    { type: 'saw', x1: tc(284), y1: 8 * T, x2: tc(284), y2: 12 * T + 16, periodTicks: 92, phaseTicks: 20 },
    { type: 'spikes', tx: 275, ty: 13, count: 1, orientation: 'UP' },

    { type: 'laser', x1: tc(303), y1: 19 * T, x2: tc(306), y2: 19 * T, periodTicks: 130, onTicks: 40, warnTicks: 30, phaseTicks: 15 },
    { type: 'spikes', tx: 306, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 316, ty: 27, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(328), y1: 18 * T, x2: tc(328), y2: 23 * T - 14, periodTicks: 104, phaseTicks: 0 },
    { type: 'spikes', tx: 336, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(344), y1: 15 * T, x2: tc(344), y2: 21 * T, periodTicks: 125, onTicks: 38, warnTicks: 28, phaseTicks: 0 },
    { type: 'spikes', tx: 348, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    { id: 'd9_crawler_1', x: tc(222), y: 22 * T - 12, minX: tc(218), maxX: tc(228), startDir: -1 },
    { id: 'd9_crawler_2', x: tc(240), y: 22 * T - 12, minX: tc(234), maxX: tc(245), startDir: 1 },
    { id: 'd9_crawler_3', x: tc(324), y: 23 * T - 12, minX: tc(321), maxX: tc(330), startDir: -1 },
  ],

  signs: [
    { x: tc(7.5), y: 26 * T - 26, text: 'DIM-09: DÉJÀ VU DUCT\nZERO TIME TO CAMP!' },
    { x: tc(71), y: 22 * T - 14, text: 'LEAPFROG THE VOID!' },
    { x: tc(279), y: 23 * T - 14, text: 'CRYSTAL ↑\nECHO HATES HESITATION!' },
  ],
};
