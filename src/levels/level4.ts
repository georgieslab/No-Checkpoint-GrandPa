import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 04: CENTRIFUGE WALK
 * Theme: Multi-Crawler Stomp Chains & High-Speed Saw Corridors.
 */
export const LEVEL_4: LevelData = {
  id: 'dim-04-centrifuge-walk',
  dimensionName: 'DIM-04: CENTRIFUGE WALK',
  ruleTwist: 'NONE',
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

    // ================= SECTION 1: Tight 4-Tile Jumps & Saw Rhythm =================
    { tx: 1, ty: 26, tw: 9, th: 10 },
    { tx: 14, ty: 25, tw: 7, th: 11 }, // Tight 4-tile jump
    { tx: 25, ty: 24, tw: 7, th: 12 }, // Tight 4-tile jump
    { tx: 36, ty: 23, tw: 15, th: 13 }, // Vertical saw corridor
    { tx: 55, ty: 23, tw: 10, th: 13 }, // 4-tile jump

    // ================= SECTION 2: Rift Crawler Stomp Chain & Overhead Launch #1 =================
    { tx: 69, ty: 23, tw: 11, th: 13 }, // Crawler #1 island (tx 69..79)
    { tx: 80, ty: 21, tw: 2, th: 15 }, // 2-tile barrier (stomp-bounce over!)
    { tx: 86, ty: 22, tw: 10, th: 14 }, // Gap 4 dash -> Crawler #2 island (tx 86..95)
    { tx: 94, ty: 20, tw: 2, th: 16 },
    { tx: 96, ty: 18, tw: 10, th: 18 }, // Diving tower (tx 96..105, ty 18)
    // Overhead Launch #1 arch above tx 102 holding RIGHT panel p4_launch1_out (ty 10..12)
    { tx: 102, ty: 9, tw: 1, th: 1 },
    // Drop pit holding p4_launch1_in (tx 106..108, ty 25)
    { tx: 106, ty: 26, tw: 3, th: 10 },
    // Spike sea tx 109..115 -> landing deck tx 116..142, ty 24
    { tx: 116, ty: 24, tw: 27, th: 12 },

    // ================= SECTION 3: Saw-Swept Dash & Signature Downward Dash-Out-Of-Portal =================
    { tx: 143, ty: 22, tw: 8, th: 14 },
    { tx: 157, ty: 22, tw: 9, th: 14 }, // 6-tile air-dash chasm (tx 151..156)
    // Drop shaft holding p4_dash1_in (tx 166..168, ty 26)
    { tx: 166, ty: 27, tw: 3, th: 9 },
    // Short divider leaving sightline window ty 15..20 to p4_dash1_out!
    { tx: 169, ty: 21, tw: 1, th: 7 },
    { tx: 170, ty: 13, tw: 3, th: 2 },
    { tx: 176, ty: 13, tw: 3, th: 2 },
    { tx: 170, ty: 26, tw: 10, th: 10 },
    // Elevated safe landing ledge (tx 178..186, ty 21)
    { tx: 178, ty: 21, tw: 9, th: 15 },
    // Diagonal dash climb up 3 tiles to tx 191..212, ty 18
    { tx: 191, ty: 18, tw: 22, th: 18 },

    // ================= SECTION 4: Saw Corridor, Mid-Air Launch & Crystal Detour =================
    { tx: 213, ty: 21, tw: 17, th: 15 },
    { tx: 230, ty: 16, tw: 2, th: 2 },
    { tx: 235, ty: 22, tw: 17, th: 14 }, // Crawler #3 + perch
    // Overhead launch arch above tx 249 holding p4_mid_out (ty 10..12)
    { tx: 249, ty: 9, tw: 1, th: 1 },
    { tx: 252, ty: 27, tw: 3, th: 9 },
    // Spike canyon tx 255..262 -> junction bridge tx 263..292, ty 23!
    { tx: 263, ty: 23, tw: 30, th: 13 },

    // ---- OPTIONAL CRYSTAL DETOUR (above junction bridge tx 270..290) ----
    { tx: 270, ty: 9, tw: 2, th: 10 },
    { tx: 272, ty: 9, tw: 1, th: 2 },
    { tx: 272, ty: 14, tw: 1, th: 1 },
    { tx: 275, ty: 14, tw: 4, th: 1 },
    { tx: 283, ty: 13, tw: 5, th: 1 },
    { tx: 282, ty: 6, tw: 8, th: 1 },
    { tx: 288, ty: 7, tw: 1, th: 7 },

    // ================= SECTION 5: Centrifuge Finale =================
    { tx: 293, ty: 21, tw: 10, th: 15 },
    { tx: 299, ty: 9, tw: 1, th: 1 }, // Cap above p4_launch2_out (tx 299, ty 10..12)
    { tx: 303, ty: 28, tw: 3, th: 8 },
    // Tight 3-tile pad (tx 313..315, ty 25)
    { tx: 313, ty: 25, tw: 3, th: 11 },
    // Gap 4 -> Crawler #4 strip
    { tx: 320, ty: 23, tw: 12, th: 13 },
    // Final Dash-Out-Of-Portal shaft (tx 332..334, ty 26)
    { tx: 332, ty: 27, tw: 3, th: 9 },
    { tx: 335, ty: 21, tw: 1, th: 7 },
    { tx: 336, ty: 13, tw: 4, th: 2 },
    { tx: 343, ty: 13, tw: 4, th: 2 },
    { tx: 336, ty: 26, tw: 11, th: 10 },
    // Tight 3-tile landing ledge (tx 345..347, ty 21)
    { tx: 345, ty: 21, tw: 3, th: 15 },
    // Final 4-tile jump -> Exit Chamber!
    { tx: 352, ty: 21, tw: 13, th: 15 },
  ],

  portalPanels: [
    // Section 2: Overhead Momentum Launch #1
    { id: 'p4_launch1_in', tx: 106, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p4_launch1_out', tx: 102, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 3: Signature Downward Dash-Out-Of-Portal
    { id: 'p4_dash1_in', tx: 166, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p4_dash1_out', tx: 173, ty: 14, lengthTiles: 3, orientation: 'DOWN' },

    // Section 4: Mid-air overhead launch
    { id: 'p4_mid_in', tx: 252, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p4_mid_out', tx: 249, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 4: Optional Crystal Detour
    { id: 'p4_crys_in', tx: 276, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p4_crys_out', tx: 272, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 5: Finale Launch & Dash-Out-Of-Portal #2
    { id: 'p4_launch2_in', tx: 303, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p4_launch2_out', tx: 299, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p4_final_in', tx: 332, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p4_final_out', tx: 340, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    // Section 1
    { type: 'spikes', tx: 10, ty: 28, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(17), y1: 20 * T, x2: tc(17), y2: 25 * T - 14, periodTicks: 115, phaseTicks: 0 },
    { type: 'spikes', tx: 21, ty: 28, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(28), y1: 19 * T, x2: tc(28), y2: 24 * T - 14, periodTicks: 115, phaseTicks: 50 },
    { type: 'spikes', tx: 32, ty: 28, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(40), y1: 18 * T, x2: tc(40), y2: 23 * T - 14, periodTicks: 105, phaseTicks: 0 },
    { type: 'saw', x1: tc(46), y1: 18 * T, x2: tc(46), y2: 23 * T - 14, periodTicks: 105, phaseTicks: 52 },
    { type: 'spikes', tx: 51, ty: 28, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 65, ty: 28, count: 4, orientation: 'UP' },

    // Section 2
    { type: 'spikes', tx: 82, ty: 27, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 109, ty: 27, count: 7, orientation: 'UP' },
    { type: 'saw', x1: tc(128), y1: 24 * T - 15, x2: tc(138), y2: 24 * T - 15, periodTicks: 135, phaseTicks: 0 },

    // Section 3
    { type: 'spikes', tx: 151, ty: 27, count: 6, orientation: 'UP' },
    { type: 'spikes', tx: 170, ty: 25, count: 8, orientation: 'UP' },
    { type: 'laser', x1: tc(177), y1: 15 * T, x2: tc(177), y2: 21 * T, periodTicks: 135, onTicks: 42, warnTicks: 30, phaseTicks: 10 },
    { type: 'saw', x1: tc(198), y1: 13 * T, x2: tc(198), y2: 18 * T - 14, periodTicks: 110, phaseTicks: 0 },

    // Section 4
    { type: 'laser', x1: tc(230), y1: 18 * T, x2: tc(230), y2: 21 * T, periodTicks: 135, onTicks: 46, warnTicks: 30, phaseTicks: 0 },
    { type: 'spikes', tx: 255, ty: 27, count: 8, orientation: 'UP' },
    // Crystal detour
    { type: 'laser', x1: tc(281), y1: 7 * T, x2: tc(281), y2: 14 * T, periodTicks: 120, onTicks: 48, warnTicks: 30, phaseTicks: 10 },
    { type: 'saw', x1: tc(284), y1: 8 * T, x2: tc(284), y2: 12 * T + 16, periodTicks: 96, phaseTicks: 0 },
    { type: 'spikes', tx: 275, ty: 13, count: 1, orientation: 'UP' },

    // Section 5
    { type: 'laser', x1: tc(303), y1: 19 * T, x2: tc(306), y2: 19 * T, periodTicks: 140, onTicks: 46, warnTicks: 32, phaseTicks: 0 },
    { type: 'spikes', tx: 306, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 316, ty: 27, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(328), y1: 18 * T, x2: tc(328), y2: 23 * T - 14, periodTicks: 110, phaseTicks: 0 },
    { type: 'spikes', tx: 336, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(344), y1: 15 * T, x2: tc(344), y2: 21 * T, periodTicks: 135, onTicks: 42, warnTicks: 32, phaseTicks: 0 },
    { type: 'spikes', tx: 348, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    { id: 'd4_crawler_1', x: tc(75), y: 23 * T - 12, minX: tc(70), maxX: tc(78), startDir: -1 },
    { id: 'd4_crawler_2', x: tc(91), y: 22 * T - 12, minX: tc(87), maxX: tc(93), startDir: 1 },
    { id: 'd4_crawler_3', x: tc(243), y: 22 * T - 12, minX: tc(237), maxX: tc(248), startDir: -1 },
    { id: 'd4_crawler_4', x: tc(325), y: 23 * T - 12, minX: tc(321), maxX: tc(329), startDir: 1 },
  ],

  signs: [
    { x: tc(7.5), y: 26 * T - 26, text: 'DIM-04: CENTRIFUGE WALK\nSO MANY SPINNING BLADES!' },
    { x: tc(72), y: 23 * T - 14, text: 'STOMP, BOUNCE, DASH!\nDON’T TOUCH THE JAWS.' },
    { x: tc(161), y: 22 * T - 14, text: 'DOWN EXIT + LASER!\nTIME YOUR DASH.' },
    { x: tc(279), y: 23 * T - 14, text: 'CRYSTAL ↑\nWHY ARE YOU LOOKING?!' },
    { x: tc(297), y: 21 * T - 14, text: 'LAST RUN. FULL COMMIT.' },
  ],
};
