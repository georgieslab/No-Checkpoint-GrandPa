import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 06: RIFT TERMINUS (World 1 Finale)
 * Theme: Full-Verb Graduation Gauntlet — Every World 1 move chained at max intensity!
 */
export const LEVEL_6: LevelData = {
  id: 'dim-06-rift-terminus',
  dimensionName: 'DIM-06: RIFT TERMINUS',
  ruleTwist: 'NONE',
  widthTiles: 382,
  heightTiles: 36,

  playerSpawn: { x: tc(4), y: 26 * T - 16 },
  exit: { x: tc(370), y: 21 * T - 32 },
  crystal: { x: tc(295), y: 11 * T + 16 },

  platforms: [
    { tx: 0, ty: 0, tw: 382, th: 2 },
    { tx: 0, ty: 0, tw: 1, th: 36 },
    { tx: 381, ty: 0, tw: 1, th: 36 },

    // Safety troughs
    { tx: 10, ty: 29, tw: 60, th: 7 },
    { tx: 70, ty: 28, tw: 160, th: 8 },
    { tx: 230, ty: 28, tw: 151, th: 8 },

    // ================= SECTION 1: Immediate Pressure Opener =================
    { tx: 1, ty: 26, tw: 9, th: 10 },
    { tx: 14, ty: 26, tw: 5, th: 10 }, // Tight 4-tile spike jump right out the gate!
    { tx: 23, ty: 23, tw: 6, th: 13 }, // Up-right diagonal dash climb
    // Low spike ceiling short-hop across 3-tile gap
    { tx: 28, ty: 18, tw: 7, th: 2 },
    { tx: 32, ty: 23, tw: 6, th: 13 },
    { tx: 42, ty: 22, tw: 24, th: 14 }, // Dual laser + fast saw sprint
    { tx: 48, ty: 16, tw: 2, th: 2 },
    { tx: 57, ty: 16, tw: 2, th: 2 },

    // ================= SECTION 2: Sightline Snipe & Overhead Launch #1 =================
    { tx: 66, ty: 22, tw: 15, th: 14 }, // Crawler #1 guards snipe pad
    // Floating LEFT arch above tx 92 (tx 92, ty 16..18)
    { tx: 92, ty: 15, tw: 1, th: 1 },
    // Unjumpable 8-tile chasm (tx 81..88)
    { tx: 89, ty: 22, tw: 21, th: 14 },
    // Diving board tx 110..117, ty 17
    { tx: 104, ty: 20, tw: 3, th: 16 },
    { tx: 107, ty: 18, tw: 3, th: 18 },
    { tx: 110, ty: 17, tw: 8, th: 19 },
    { tx: 114, ty: 9, tw: 1, th: 1 }, // Cap above p6_launch1_out (tx 114, ty 10..12)
    { tx: 118, ty: 26, tw: 3, th: 10 }, // Under p6_launch1_in (tx 118..120, ty 25)
    // Spike sea tx 121..127 -> landing deck tx 128..148, ty 24
    { tx: 128, ty: 24, tw: 21, th: 12 },

    // ================= SECTION 3: Downward Dash-Out-Of-Portal -> Vertical Catapult Chain! =================
    { tx: 149, ty: 22, tw: 15, th: 14 },
    { tx: 164, ty: 27, tw: 3, th: 9 }, // Under p6_dash1_in (tx 164..166, ty 26)
    { tx: 167, ty: 21, tw: 1, th: 7 }, // Short sightline divider
    { tx: 168, ty: 13, tw: 3, th: 2 },
    { tx: 174, ty: 13, tw: 3, th: 2 },
    { tx: 168, ty: 26, tw: 10, th: 10 },
    // Safe landing ledge (tx 176..187, ty 21) -> drops right into Vertical Catapult!
    { tx: 176, ty: 21, tw: 12, th: 15 },
    { tx: 188, ty: 27, tw: 3, th: 9 }, // Under p6_cat_in (tx 188..190, ty 26)
    { tx: 194, ty: 23, tw: 3, th: 13 }, // Under p6_cat_out (tx 194..196, ty 22, UP)
    { tx: 199, ty: 17, tw: 24, th: 19 }, // High deck after UP->UP catapult!

    // ================= SECTION 4: Twin Crawlers, Mid-Air Launch & Brutal Crystal =================
    { tx: 223, ty: 22, tw: 17, th: 14 }, // Crawler #2
    { tx: 244, ty: 22, tw: 18, th: 14 }, // Gap 4 -> Crawler #3 + saw perch
    { tx: 259, ty: 9, tw: 1, th: 1 }, // Cap above p6_mid_out (tx 259, ty 10..12)
    { tx: 262, ty: 27, tw: 3, th: 9 }, // Under p6_mid_in (tx 262..264, ty 26)
    // Spike canyon tx 265..272 -> junction bridge tx 273..304, ty 23!
    { tx: 273, ty: 23, tw: 32, th: 13 },

    // ---- BRUTAL OPTIONAL CRYSTAL DETOUR (dual lasers + fast saw!) ----
    { tx: 280, ty: 9, tw: 2, th: 10 },
    { tx: 282, ty: 9, tw: 1, th: 2 },
    { tx: 282, ty: 14, tw: 1, th: 1 },
    { tx: 285, ty: 14, tw: 4, th: 1 },
    { tx: 293, ty: 13, tw: 5, th: 1 },
    { tx: 292, ty: 6, tw: 8, th: 1 },
    { tx: 298, ty: 7, tw: 1, th: 7 },

    // ================= SECTION 5: World 1 Graduation Finale =================
    { tx: 305, ty: 21, tw: 6, th: 15 },
    { tx: 307, ty: 9, tw: 1, th: 1 }, // Cap above p6_launch2_out (tx 307, ty 10..12)
    { tx: 311, ty: 28, tw: 3, th: 8 }, // Under p6_launch2_in (tx 311..313, ty 27)
    // Tight 3-tile pad (tx 321..323, ty 25)
    { tx: 321, ty: 25, tw: 3, th: 11 },
    // Gap 4 -> Crawler #4 + saw strip
    { tx: 328, ty: 23, tw: 14, th: 13 },
    // Final Dash-Out-Of-Portal shaft (tx 342..344, ty 26)
    { tx: 342, ty: 27, tw: 3, th: 9 },
    { tx: 345, ty: 21, tw: 1, th: 7 },
    { tx: 346, ty: 13, tw: 4, th: 2 },
    { tx: 353, ty: 13, tw: 4, th: 2 },
    { tx: 346, ty: 26, tw: 11, th: 10 },
    // Tight 3-tile final landing ledge (tx 355..357, ty 21)
    { tx: 355, ty: 21, tw: 3, th: 15 },
    // Final 4-tile spike jump -> Grand Exit Chamber!
    { tx: 362, ty: 21, tw: 19, th: 15 },
  ],

  portalPanels: [
    // Section 2: Snipe & Overhead Launch #1
    { id: 'p6_gap_in', tx: 77, ty: 22, lengthTiles: 3, orientation: 'UP' },
    { id: 'p6_gap_out', tx: 92, ty: 16, lengthTiles: 3, orientation: 'LEFT' },
    { id: 'p6_launch1_in', tx: 118, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p6_launch1_out', tx: 114, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 3: Dash-Out-Of-Portal -> Vertical Catapult Chain
    { id: 'p6_dash1_in', tx: 164, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p6_dash1_out', tx: 171, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
    { id: 'p6_cat_in', tx: 188, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p6_cat_out', tx: 194, ty: 22, lengthTiles: 3, orientation: 'UP' },

    // Section 4: Mid-air overhead launch & Brutal Crystal
    { id: 'p6_mid_in', tx: 262, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p6_mid_out', tx: 259, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p6_crys_in', tx: 286, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p6_crys_out', tx: 282, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 5: Finale Launch & Final Dash-Out-Of-Portal
    { id: 'p6_launch2_in', tx: 311, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p6_launch2_out', tx: 307, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p6_final_in', tx: 342, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p6_final_out', tx: 350, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    // Section 1
    { type: 'spikes', tx: 10, ty: 28, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 19, ty: 28, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 28, ty: 20, count: 7, orientation: 'DOWN' },
    { type: 'spikes', tx: 29, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 38, ty: 28, count: 4, orientation: 'UP' },
    { type: 'laser', x1: tc(48), y1: 18 * T, x2: tc(48), y2: 22 * T, periodTicks: 130, onTicks: 46, warnTicks: 30, phaseTicks: 0 },
    { type: 'saw', x1: tc(52), y1: 22 * T - 15, x2: tc(55), y2: 22 * T - 15, periodTicks: 95, phaseTicks: 0 },
    { type: 'laser', x1: tc(57), y1: 18 * T, x2: tc(57), y2: 22 * T, periodTicks: 130, onTicks: 46, warnTicks: 30, phaseTicks: 60 },

    // Section 2
    { type: 'spikes', tx: 81, ty: 27, count: 8, orientation: 'UP' },
    { type: 'spikes', tx: 121, ty: 27, count: 7, orientation: 'UP' },

    // Section 3
    { type: 'spikes', tx: 168, ty: 25, count: 8, orientation: 'UP' },
    { type: 'spikes', tx: 191, ty: 27, count: 3, orientation: 'UP' },
    { type: 'saw', x1: tc(206), y1: 17 * T - 15, x2: tc(214), y2: 17 * T - 15, periodTicks: 115, phaseTicks: 0 },

    // Section 4
    { type: 'spikes', tx: 240, ty: 27, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(257), y1: 17 * T + 16, x2: tc(257), y2: 22 * T - 14, periodTicks: 105, phaseTicks: 20 },
    { type: 'spikes', tx: 265, ty: 27, count: 8, orientation: 'UP' },
    // Brutal Crystal detour
    { type: 'laser', x1: tc(289), y1: 7 * T, x2: tc(289), y2: 14 * T, periodTicks: 115, onTicks: 46, warnTicks: 28, phaseTicks: 0 },
    { type: 'saw', x1: tc(292), y1: 8 * T, x2: tc(292), y2: 12 * T + 16, periodTicks: 90, phaseTicks: 20 },
    { type: 'laser', x1: tc(296), y1: 7 * T, x2: tc(296), y2: 14 * T, periodTicks: 115, onTicks: 46, warnTicks: 28, phaseTicks: 55 },
    { type: 'spikes', tx: 285, ty: 13, count: 1, orientation: 'UP' },

    // Section 5
    { type: 'laser', x1: tc(311), y1: 19 * T, x2: tc(314), y2: 19 * T, periodTicks: 135, onTicks: 46, warnTicks: 30, phaseTicks: 15 },
    { type: 'spikes', tx: 314, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 324, ty: 27, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(338), y1: 18 * T, x2: tc(338), y2: 23 * T - 14, periodTicks: 102, phaseTicks: 0 },
    { type: 'spikes', tx: 346, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(354), y1: 15 * T, x2: tc(354), y2: 21 * T, periodTicks: 130, onTicks: 42, warnTicks: 30, phaseTicks: 0 },
    { type: 'spikes', tx: 358, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    { id: 'd6_crawler_1', x: tc(72), y: 22 * T - 12, minX: tc(68), maxX: tc(75), startDir: 1 },
    { id: 'd6_crawler_2', x: tc(231), y: 22 * T - 12, minX: tc(225), maxX: tc(237), startDir: -1 },
    { id: 'd6_crawler_3', x: tc(251), y: 22 * T - 12, minX: tc(246), maxX: tc(255), startDir: 1 },
    { id: 'd6_crawler_4', x: tc(332), y: 23 * T - 12, minX: tc(329), maxX: tc(336), startDir: -1 },
  ],

  signs: [
    { x: tc(7.5), y: 26 * T - 26, text: 'DIM-06: RIFT TERMINUS\nWORLD 1 FINALE. NO MERCY.' },
    { x: tc(158), y: 22 * T - 14, text: 'DASH RIGHT →\nTHEN CATAPULT UP!' },
    { x: tc(289), y: 23 * T - 14, text: 'WORLD 1 FINAL CRYSTAL ↑\nDON’T SAY I DIDN’T WARN YA.' },
    { x: tc(366), y: 21 * T - 14, text: 'WEIRD CHRONO-ECHOES AHEAD...\nGET TO THAT GATE, GRAMPS!' },
  ],
};
