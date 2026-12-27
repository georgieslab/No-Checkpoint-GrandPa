import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 08: PARADOX LOOP (World 2 — ECHO_CLONE)
 * Theme: Figure-8 Vertical Catapult & Reverse-Direction (LEFT) Dash-Out-Of-Portal Switchback!
 */
export const LEVEL_8: LevelData = {
  id: 'dim-08-paradox-loop',
  dimensionName: 'DIM-08: PARADOX LOOP',
  ruleTwist: 'ECHO_CLONE',
  widthTiles: 372,
  heightTiles: 36,

  playerSpawn: { x: tc(4), y: 26 * T - 16 },
  exit: { x: tc(362), y: 21 * T - 32 },
  crystal: { x: tc(291), y: 11 * T + 16 },

  platforms: [
    { tx: 0, ty: 0, tw: 372, th: 2 },
    { tx: 0, ty: 0, tw: 1, th: 36 },
    { tx: 371, ty: 0, tw: 1, th: 36 },

    // Safety troughs
    { tx: 10, ty: 29, tw: 60, th: 7 },
    { tx: 70, ty: 28, tw: 160, th: 8 },
    { tx: 230, ty: 28, tw: 141, th: 8 },

    // ================= SECTION 1: Brisk Opener =================
    { tx: 1, ty: 26, tw: 9, th: 10 },
    { tx: 13, ty: 25, tw: 5, th: 11 },
    { tx: 21, ty: 23, tw: 5, th: 13 },
    { tx: 30, ty: 23, tw: 16, th: 13 }, // Twin alternating saws
    { tx: 50, ty: 21, tw: 10, th: 15 },
    { tx: 64, ty: 19, tw: 8, th: 17 },
    { tx: 72, ty: 17, tw: 8, th: 19 }, // Diving tower for Catapult #1

    // ================= SECTION 2: Vertical Catapult #1 & Overhead Launch #1 =================
    { tx: 80, ty: 26, tw: 3, th: 10 }, // Under p8_cat1_in (tx 80..82, ty 25)
    { tx: 86, ty: 23, tw: 3, th: 13 }, // Under p8_cat1_out (tx 86..88, ty 22, UP)
    { tx: 91, ty: 17, tw: 23, th: 19 }, // High loop deck
    { tx: 109, ty: 9, tw: 1, th: 1 }, // Cap above p8_launch1_out (tx 109, ty 10..12)
    { tx: 114, ty: 26, tw: 3, th: 10 }, // Under p8_launch1_in (tx 114..116, ty 25)
    // Spike basin tx 117..123 -> landing deck tx 124..148, ty 24
    { tx: 124, ty: 24, tw: 25, th: 12 },

    // ================= SECTION 3: Reverse-Direction (LEFT) Switchback =================
    { tx: 149, ty: 23, tw: 6, th: 13 },
    { tx: 159, ty: 21, tw: 6, th: 15 }, // Switchback balcony (LEFT of downward exit!)
    { tx: 165, ty: 13, tw: 2, th: 2 },
    { tx: 170, ty: 13, tw: 2, th: 2 },
    { tx: 165, ty: 26, tw: 9, th: 10 },
    { tx: 174, ty: 22, tw: 3, th: 14 },
    { tx: 177, ty: 27, tw: 3, th: 9 }, // Under p8_rev_in (tx 177..179, ty 26)
    { tx: 188, ty: 14, tw: 1, th: 1 }, // Cap above p8_bridge_out (tx 188, ty 15..17)
    { tx: 185, ty: 21, tw: 36, th: 15 },

    // ================= SECTION 4: Twin Crawlers, Mid-Air Launch & Crystal =================
    { tx: 221, ty: 22, tw: 18, th: 14 },
    { tx: 239, ty: 20, tw: 15, th: 16 },
    { tx: 254, ty: 22, tw: 6, th: 14 },
    { tx: 257, ty: 9, tw: 1, th: 1 },
    { tx: 260, ty: 27, tw: 3, th: 9 },
    { tx: 271, ty: 23, tw: 28, th: 13 },

    // ---- OPTIONAL CRYSTAL DETOUR ----
    { tx: 276, ty: 9, tw: 2, th: 10 },
    { tx: 278, ty: 9, tw: 1, th: 2 },
    { tx: 278, ty: 14, tw: 1, th: 1 },
    { tx: 281, ty: 14, tw: 4, th: 1 },
    { tx: 289, ty: 13, tw: 5, th: 1 },
    { tx: 288, ty: 6, tw: 8, th: 1 },
    { tx: 294, ty: 7, tw: 1, th: 7 },

    // ================= SECTION 5: Loop Finale =================
    { tx: 299, ty: 21, tw: 8, th: 15 },
    { tx: 303, ty: 9, tw: 1, th: 1 },
    { tx: 307, ty: 28, tw: 3, th: 8 },
    { tx: 317, ty: 25, tw: 3, th: 11 }, // Tight 3-tile pad
    { tx: 324, ty: 23, tw: 14, th: 13 },
    { tx: 338, ty: 27, tw: 3, th: 9 },
    { tx: 341, ty: 21, tw: 1, th: 7 },
    { tx: 342, ty: 13, tw: 4, th: 2 },
    { tx: 349, ty: 13, tw: 4, th: 2 },
    { tx: 342, ty: 26, tw: 11, th: 10 },
    { tx: 351, ty: 21, tw: 3, th: 15 },
    { tx: 358, ty: 21, tw: 13, th: 15 },
  ],

  portalPanels: [
    // Section 2
    { id: 'p8_cat1_in', tx: 80, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p8_cat1_out', tx: 86, ty: 22, lengthTiles: 3, orientation: 'UP' },
    { id: 'p8_launch1_in', tx: 114, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p8_launch1_out', tx: 109, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 3: Reverse LEFT dash-out-of-portal + return arch
    { id: 'p8_rev_in', tx: 177, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p8_rev_out', tx: 167, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
    { id: 'p8_bridge_in', tx: 160, ty: 21, lengthTiles: 3, orientation: 'UP' },
    { id: 'p8_bridge_out', tx: 188, ty: 15, lengthTiles: 3, orientation: 'LEFT' },

    // Section 4
    { id: 'p8_mid_in', tx: 260, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p8_mid_out', tx: 257, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p8_crys_in', tx: 282, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p8_crys_out', tx: 278, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 5
    { id: 'p8_launch2_in', tx: 307, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p8_launch2_out', tx: 303, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p8_final_in', tx: 338, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p8_final_out', tx: 346, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    { type: 'spikes', tx: 10, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 18, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 26, ty: 28, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(32), y1: 23 * T - 15, x2: tc(38), y2: 23 * T - 15, periodTicks: 125, phaseTicks: 0 },
    { type: 'saw', x1: tc(39), y1: 23 * T - 15, x2: tc(44), y2: 23 * T - 15, periodTicks: 125, phaseTicks: 62 },
    { type: 'spikes', tx: 46, ty: 28, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 60, ty: 28, count: 4, orientation: 'UP' },

    { type: 'spikes', tx: 83, ty: 27, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 117, ty: 27, count: 7, orientation: 'UP' },

    { type: 'spikes', tx: 165, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(206), y1: 17 * T, x2: tc(206), y2: 21 * T, periodTicks: 130, onTicks: 42, warnTicks: 30, phaseTicks: 15 },
    { type: 'saw', x1: tc(214), y1: 16 * T + 16, x2: tc(214), y2: 21 * T - 14, periodTicks: 110, phaseTicks: 0 },

    { type: 'saw', x1: tc(258), y1: 17 * T + 16, x2: tc(258), y2: 22 * T - 14, periodTicks: 108, phaseTicks: 20 },
    { type: 'spikes', tx: 263, ty: 27, count: 8, orientation: 'UP' },
    { type: 'laser', x1: tc(287), y1: 7 * T, x2: tc(287), y2: 14 * T, periodTicks: 120, onTicks: 42, warnTicks: 30, phaseTicks: 10 },
    { type: 'saw', x1: tc(290), y1: 8 * T, x2: tc(290), y2: 12 * T + 16, periodTicks: 98, phaseTicks: 0 },
    { type: 'spikes', tx: 281, ty: 13, count: 1, orientation: 'UP' },

    { type: 'laser', x1: tc(307), y1: 19 * T, x2: tc(310), y2: 19 * T, periodTicks: 135, onTicks: 42, warnTicks: 30, phaseTicks: 10 },
    { type: 'spikes', tx: 310, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 320, ty: 27, count: 4, orientation: 'UP' },
    { type: 'laser', x1: tc(332), y1: 19 * T, x2: tc(332), y2: 23 * T, periodTicks: 130, onTicks: 40, warnTicks: 30, phaseTicks: 35 },
    { type: 'spikes', tx: 342, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(350), y1: 15 * T, x2: tc(350), y2: 21 * T, periodTicks: 130, onTicks: 40, warnTicks: 30, phaseTicks: 0 },
    { type: 'spikes', tx: 354, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    { id: 'd8_crawler_1', x: tc(229), y: 22 * T - 12, minX: tc(223), maxX: tc(236), startDir: -1 },
    { id: 'd8_crawler_2', x: tc(246), y: 20 * T - 12, minX: tc(241), maxX: tc(251), startDir: 1 },
    { id: 'd8_crawler_3', x: tc(328), y: 23 * T - 12, minX: tc(325), maxX: tc(336), startDir: -1 },
  ],

  signs: [
    { x: tc(7.5), y: 26 * T - 26, text: 'DIM-08: PARADOX LOOP\nDON’T CROSS YOUR OWN PATH!' },
    { x: tc(75), y: 17 * T - 14, text: 'CATAPULT UP & DASH!' },
    { x: tc(173), y: 22 * T - 14, text: 'SWITCHBACK!\nDASH LEFT!!' },
    { x: tc(285), y: 23 * T - 14, text: 'CRYSTAL ↑\nHIGH PARADOX RISK.' },
  ],
};
