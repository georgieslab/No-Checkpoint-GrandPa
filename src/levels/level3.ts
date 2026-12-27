import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 03: RICOCHET GALLERY
 * Theme: Long Sightline Snipes & Reverse-Direction (LEFT) Dash-Out-Of-Portal!
 */
export const LEVEL_3: LevelData = {
  id: 'dim-03-ricochet-gallery',
  dimensionName: 'DIM-03: RICOCHET GALLERY',
  ruleTwist: 'NONE',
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

    // ================= SECTION 1: Fast Pillar Sprint & Counter-Oscillating Saws =================
    { tx: 1, ty: 26, tw: 9, th: 10 },
    { tx: 13, ty: 25, tw: 4, th: 11 }, // Gap 3
    { tx: 20, ty: 23, tw: 4, th: 13 }, // Gap 3, 2 up
    // Tight 4-tile jump
    { tx: 28, ty: 23, tw: 4, th: 13 },
    { tx: 36, ty: 22, tw: 16, th: 14 }, // Counter-oscillating saw deck
    { tx: 55, ty: 22, tw: 4, th: 14 }, // Gap 3
    { tx: 63, ty: 22, tw: 17, th: 14 }, // Snipe approach

    // ================= SECTION 2: Long Sightline Snipe & Overhead Launch #1 =================
    // Floating LEFT arch at tx 90, ty 16..18 (open walkway underneath ty 19..21!)
    { tx: 90, ty: 15, tw: 1, th: 1 },
    // Unjumpable 8-tile chasm (tx 80..87)
    { tx: 88, ty: 22, tw: 20, th: 14 }, // Laser gallery
    { tx: 98, ty: 16, tw: 2, th: 2 },
    // Stepped climb to diving board tx 110..117, ty 17
    { tx: 105, ty: 20, tw: 3, th: 16 },
    { tx: 108, ty: 19, tw: 3, th: 17 },
    { tx: 111, ty: 17, tw: 7, th: 19 },
    // Overhead Launch #1 arch above tx 113 holding RIGHT panel p3_launch1_out (ty 10..12)
    { tx: 113, ty: 9, tw: 1, th: 1 },
    // Drop pit holding p3_launch1_in (tx 118..120, ty 25)
    { tx: 118, ty: 26, tw: 3, th: 10 },
    // Spike sea tx 121..127 -> landing deck tx 128..148, ty 25
    { tx: 128, ty: 25, tw: 21, th: 11 },

    // ================= SECTION 3: Reverse-Direction (LEFT) Dash-Out-Of-Portal =================
    { tx: 149, ty: 23, tw: 6, th: 13 },
    // Elevated switchback balcony to the LEFT of downward exit! (tx 159..164, ty 21)
    { tx: 159, ty: 21, tw: 6, th: 15 },
    // Ceiling overhang holding DOWN panel p3_rev_out (tx 167..169, ty 14)
    { tx: 165, ty: 13, tw: 2, th: 2 },
    { tx: 170, ty: 13, tw: 2, th: 2 },
    // Spike floor below reverse exit (tx 165..173, ty 26)
    { tx: 165, ty: 26, tw: 9, th: 10 },
    // Right approach ramp to drop shaft (tx 174..176, ty 22)
    { tx: 174, ty: 22, tw: 3, th: 14 },
    // Drop shaft holding p3_rev_in (tx 177..179, ty 26)
    { tx: 177, ty: 27, tw: 3, th: 9 },
    // Open skybridge return after LEFT dash onto balcony: jump right onto tx 191..220, ty 21 via p3_bridge_in -> p3_bridge_out!
    { tx: 188, ty: 14, tw: 1, th: 1 }, // Cap above LEFT arch p3_bridge_out (ty 15..17)
    { tx: 185, ty: 21, tw: 36, th: 15 }, // Gallery bridge into Section 4

    // ================= SECTION 4: Twin Crawlers, Mid-Air Launch & Crystal Detour =================
    { tx: 221, ty: 22, tw: 18, th: 14 }, // Crawler #1
    { tx: 239, ty: 20, tw: 15, th: 16 }, // Crawler #2
    { tx: 254, ty: 22, tw: 6, th: 14 }, // Perch for mid-air shot
    // Overhead launch arch above tx 257 holding p3_mid_out (ty 10..12)
    { tx: 257, ty: 9, tw: 1, th: 1 },
    // Drop pit holding p3_mid_in (tx 260..262, ty 26)
    { tx: 260, ty: 27, tw: 3, th: 9 },
    // Spike canyon tx 263..270 -> junction bridge tx 271..298, ty 23!
    { tx: 271, ty: 23, tw: 28, th: 13 },

    // ---- OPTIONAL CRYSTAL DETOUR (above junction bridge tx 276..296) ----
    { tx: 276, ty: 9, tw: 2, th: 10 },
    { tx: 278, ty: 9, tw: 1, th: 2 },
    { tx: 278, ty: 14, tw: 1, th: 1 },
    { tx: 281, ty: 14, tw: 4, th: 1 },
    { tx: 289, ty: 13, tw: 5, th: 1 },
    { tx: 288, ty: 6, tw: 8, th: 1 },
    { tx: 294, ty: 7, tw: 1, th: 7 },

    // ================= SECTION 5: Chained Momentum Finale =================
    { tx: 299, ty: 21, tw: 8, th: 15 },
    // Overhead Launch #2 arch above tx 303 holding p3_launch2_out (ty 10..12)
    { tx: 303, ty: 9, tw: 1, th: 1 },
    { tx: 307, ty: 28, tw: 3, th: 8 },
    // Tight 3-tile pad (tx 317..319, ty 25)
    { tx: 317, ty: 25, tw: 3, th: 11 },
    // Gap 4 -> Crawler #3 + laser strip
    { tx: 324, ty: 23, tw: 14, th: 13 },
    { tx: 332, ty: 17, tw: 2, th: 2 },
    // Final Dash-Out-Of-Portal shaft (tx 338..340, ty 26)
    { tx: 338, ty: 27, tw: 3, th: 9 },
    { tx: 341, ty: 21, tw: 1, th: 7 },
    { tx: 342, ty: 13, tw: 4, th: 2 },
    { tx: 349, ty: 13, tw: 4, th: 2 },
    { tx: 342, ty: 26, tw: 11, th: 10 },
    // Tight 3-tile landing ledge (tx 351..353, ty 21)
    { tx: 351, ty: 21, tw: 3, th: 15 },
    // Final tense 4-tile jump -> Exit Chamber!
    { tx: 358, ty: 21, tw: 13, th: 15 },
  ],

  portalPanels: [
    // Section 2: Long sightline snipe
    { id: 'p3_snipe_in', tx: 76, ty: 22, lengthTiles: 3, orientation: 'UP' },
    { id: 'p3_snipe_out', tx: 90, ty: 16, lengthTiles: 3, orientation: 'LEFT' },

    // Section 2: Overhead Momentum Launch #1
    { id: 'p3_launch1_in', tx: 118, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p3_launch1_out', tx: 113, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 3: Reverse-Direction (LEFT) Dash-Out-Of-Portal!
    { id: 'p3_rev_in', tx: 177, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p3_rev_out', tx: 167, ty: 14, lengthTiles: 3, orientation: 'DOWN' },

    // Section 3: Balcony hop across to gallery bridge
    { id: 'p3_bridge_in', tx: 160, ty: 21, lengthTiles: 3, orientation: 'UP' },
    { id: 'p3_bridge_out', tx: 188, ty: 15, lengthTiles: 3, orientation: 'LEFT' },

    // Section 4: Mid-air overhead launch
    { id: 'p3_mid_in', tx: 260, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p3_mid_out', tx: 257, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 4: Optional Crystal Detour
    { id: 'p3_crys_in', tx: 282, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p3_crys_out', tx: 278, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 5: Overhead Launch #2 & Final Dash-Out-Of-Portal
    { id: 'p3_launch2_in', tx: 307, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p3_launch2_out', tx: 303, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p3_final_in', tx: 338, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p3_final_out', tx: 346, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    // Section 1
    { type: 'spikes', tx: 10, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 17, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 24, ty: 28, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 32, ty: 28, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(38), y1: 22 * T - 15, x2: tc(49), y2: 22 * T - 15, periodTicks: 140, phaseTicks: 0 },
    { type: 'saw', x1: tc(38), y1: 22 * T - 15, x2: tc(49), y2: 22 * T - 15, periodTicks: 140, phaseTicks: 70 },
    { type: 'spikes', tx: 52, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 59, ty: 28, count: 4, orientation: 'UP' },

    // Section 2
    { type: 'spikes', tx: 80, ty: 27, count: 8, orientation: 'UP' },
    { type: 'laser', x1: tc(98), y1: 18 * T, x2: tc(98), y2: 22 * T, periodTicks: 140, onTicks: 48, warnTicks: 32, phaseTicks: 0 },
    { type: 'spikes', tx: 121, ty: 27, count: 7, orientation: 'UP' },

    // Section 3
    { type: 'spikes', tx: 165, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(206), y1: 17 * T, x2: tc(206), y2: 21 * T, periodTicks: 140, onTicks: 48, warnTicks: 32, phaseTicks: 40 },
    { type: 'saw', x1: tc(214), y1: 16 * T + 16, x2: tc(214), y2: 21 * T - 14, periodTicks: 115, phaseTicks: 0 },

    // Section 4
    { type: 'saw', x1: tc(258), y1: 17 * T + 16, x2: tc(258), y2: 22 * T - 14, periodTicks: 110, phaseTicks: 20 },
    { type: 'spikes', tx: 263, ty: 27, count: 8, orientation: 'UP' },
    // Crystal detour
    { type: 'laser', x1: tc(287), y1: 7 * T, x2: tc(287), y2: 14 * T, periodTicks: 125, onTicks: 48, warnTicks: 30, phaseTicks: 15 },
    { type: 'saw', x1: tc(290), y1: 8 * T, x2: tc(290), y2: 12 * T + 16, periodTicks: 100, phaseTicks: 0 },
    { type: 'spikes', tx: 281, ty: 13, count: 1, orientation: 'UP' },

    // Section 5
    { type: 'laser', x1: tc(307), y1: 19 * T, x2: tc(310), y2: 19 * T, periodTicks: 145, onTicks: 46, warnTicks: 32, phaseTicks: 10 },
    { type: 'spikes', tx: 310, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 320, ty: 27, count: 4, orientation: 'UP' },
    { type: 'laser', x1: tc(332), y1: 19 * T, x2: tc(332), y2: 23 * T, periodTicks: 135, onTicks: 46, warnTicks: 30, phaseTicks: 35 },
    { type: 'spikes', tx: 342, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(350), y1: 15 * T, x2: tc(350), y2: 21 * T, periodTicks: 140, onTicks: 42, warnTicks: 32, phaseTicks: 0 },
    { type: 'spikes', tx: 354, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    { id: 'd3_crawler_1', x: tc(229), y: 22 * T - 12, minX: tc(223), maxX: tc(236), startDir: -1 },
    { id: 'd3_crawler_2', x: tc(246), y: 20 * T - 12, minX: tc(241), maxX: tc(251), startDir: 1 },
    { id: 'd3_crawler_3', x: tc(328), y: 23 * T - 12, minX: tc(325), maxX: tc(336), startDir: -1 },
  ],

  signs: [
    { x: tc(7.5), y: 26 * T - 26, text: 'DIM-03: RICOCHET GALLERY\nSNIPE ACROSS THE VOID.' },
    { x: tc(73), y: 22 * T - 14, text: 'LMB: TEAL   RMB: LIME\nAIM FOR THE ARCH!' },
    { x: tc(173), y: 22 * T - 14, text: 'WAIT—WRONG WAY!\nDASH LEFT!!' },
    { x: tc(285), y: 23 * T - 14, text: 'AMETHYST CRYSTAL ↑\nNOT MANDATORY!' },
    { x: tc(302), y: 21 * T - 14, text: 'FINALE. STAY SHARP!' },
  ],
};
