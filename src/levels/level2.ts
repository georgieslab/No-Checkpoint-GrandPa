import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 02: COOLANT SPILLWAY
 * Theme: Floor-to-Floor Vertical Catapults (UP -> UP) + Overhead Launches + Coolant Basins.
 */
export const LEVEL_2: LevelData = {
  id: 'dim-02-coolant-spillway',
  dimensionName: 'DIM-02: COOLANT SPILLWAY',
  ruleTwist: 'NONE',
  widthTiles: 368,
  heightTiles: 36,

  playerSpawn: { x: tc(4), y: 26 * T - 16 },
  exit: { x: tc(358), y: 21 * T - 32 },
  crystal: { x: tc(289), y: 11 * T + 16 },

  platforms: [
    // Outer shell
    { tx: 0, ty: 0, tw: 368, th: 2 },
    { tx: 0, ty: 0, tw: 1, th: 36 },
    { tx: 367, ty: 0, tw: 1, th: 36 },

    // Safety floor troughs under spike basins
    { tx: 10, ty: 29, tw: 60, th: 7 },
    { tx: 70, ty: 28, tw: 160, th: 8 },
    { tx: 230, ty: 28, tw: 137, th: 8 },

    // ================= SECTION 1: Coolant Bridge Hops & Alternating Saws =================
    { tx: 1, ty: 26, tw: 9, th: 10 }, // Spawn pad (ends tx 9)
    { tx: 13, ty: 25, tw: 6, th: 11 }, // Gap 3 tiles
    { tx: 22, ty: 24, tw: 6, th: 12 }, // Gap 3 tiles
    // Tight 4-tile jump over spikes (tx 28..31)
    { tx: 32, ty: 24, tw: 16, th: 12 }, // Dual alternating horizontal saws
    // Low spike ceiling short-hop across 3-tile gap
    { tx: 46, ty: 19, tw: 7, th: 2 },
    { tx: 51, ty: 24, tw: 6, th: 12 },
    { tx: 60, ty: 22, tw: 5, th: 14 }, // Gap 3, 2 up
    { tx: 67, ty: 20, tw: 5, th: 16 }, // Step up to Catapult #1 tower

    // ================= SECTION 2: Vertical Catapult #1 (UP -> UP) & Overhead Launch #1 =================
    { tx: 70, ty: 18, tw: 2, th: 18 },
    { tx: 72, ty: 17, tw: 8, th: 19 }, // Diving tower (tx 72..79, ty 17)
    // Sunken UP panel p2_cat1_in (tx 80..82, ty 25) -> 8-tile drop!
    { tx: 80, ty: 26, tw: 3, th: 10 },
    // Elevated UP panel p2_cat1_out (tx 86..88, ty 22) -> catapult straight up + dash RIGHT onto high mezzanine!
    { tx: 86, ty: 23, tw: 3, th: 13 },
    { tx: 91, ty: 17, tw: 13, th: 19 }, // High mezzanine (tx 91..103, ty 17)
    // Overhead Launch #1 arch above tx 109 holding RIGHT panel p2_launch1_out (ty 10..12)
    { tx: 104, ty: 17, tw: 10, th: 19 }, // Diving deck (tx 104..113, ty 17)
    { tx: 109, ty: 9, tw: 1, th: 1 },
    // Drop pit holding p2_launch1_in (tx 114..116, ty 25)
    { tx: 114, ty: 26, tw: 3, th: 10 },
    // Spike basin tx 117..123 (total clear from x=110*32 -> lands tx 124.8!)
    { tx: 124, ty: 24, tw: 19, th: 12 }, // Landing spillway deck

    // ================= SECTION 3: Downward Dash-Out-Of-Portal #1 & Laser Cadence =================
    { tx: 143, ty: 22, tw: 15, th: 14 }, // Approach deck (ends tx 157)
    // Drop shaft holding p2_dash1_in (tx 158..160, ty 26)
    { tx: 158, ty: 27, tw: 3, th: 9 },
    // Short divider leaving sightline window ty 15..20 to p2_dash1_out!
    { tx: 161, ty: 21, tw: 1, th: 7 },
    // Ceiling overhang holding DOWN panel p2_dash1_out (tx 165..167, ty 14)
    { tx: 162, ty: 13, tw: 3, th: 2 },
    { tx: 168, ty: 13, tw: 3, th: 2 },
    // Spike floor below downward exit
    { tx: 162, ty: 26, tw: 10, th: 10 },
    // Elevated safe ledge to the RIGHT (tx 170..178, ty 21)
    { tx: 170, ty: 21, tw: 9, th: 15 },
    // Twin laser walkway + 4-tile chasm (tx 188..191)
    { tx: 179, ty: 22, tw: 9, th: 14 },
    { tx: 182, ty: 16, tw: 2, th: 2 },
    { tx: 192, ty: 22, tw: 23, th: 14 }, // Post-dash deck
    { tx: 202, ty: 16, tw: 2, th: 2 },

    // ================= SECTION 4: Rift Crawler, Vertical Catapult #2 & Crystal Detour =================
    { tx: 215, ty: 22, tw: 16, th: 14 }, // Narrow coolant catwalk (Crawler #1)
    { tx: 231, ty: 20, tw: 2, th: 16 }, // 2-tile barrier (stomp-bounce vaults straight over!)
    { tx: 233, ty: 20, tw: 15, th: 16 }, // High run-up to Catapult #2
    // Sunken UP panel p2_cat2_in (tx 248..250, ty 26)
    { tx: 248, ty: 27, tw: 3, th: 9 },
    // Elevated UP panel p2_cat2_out (tx 254..256, ty 22) -> catapults to high deck ty 18!
    { tx: 254, ty: 23, tw: 3, th: 13 },
    { tx: 259, ty: 18, tw: 15, th: 18 },
    // Junction bridge (tx 274..294, ty 23)
    { tx: 274, ty: 23, tw: 21, th: 13 },

    // ---- OPTIONAL CRYSTAL DETOUR (above junction bridge tx 274..294) ----
    { tx: 274, ty: 9, tw: 2, th: 10 },
    { tx: 276, ty: 9, tw: 1, th: 2 },
    { tx: 276, ty: 14, tw: 1, th: 1 },
    { tx: 279, ty: 14, tw: 4, th: 1 },
    { tx: 287, ty: 13, tw: 5, th: 1 },
    { tx: 286, ty: 6, tw: 8, th: 1 },
    { tx: 292, ty: 7, tw: 1, th: 7 },

    // ================= SECTION 5: Combination Finale to Exit =================
    { tx: 295, ty: 21, tw: 10, th: 15 },
    // Overhead Launch #2 arch above tx 301 holding RIGHT panel p2_launch2_out (ty 10..12)
    { tx: 301, ty: 9, tw: 1, th: 1 },
    // Drop pit holding p2_launch2_in (tx 305..307, ty 27)
    { tx: 305, ty: 28, tw: 3, th: 8 },
    // Spike chasm tx 308..314 -> tight 3-tile pad tx 315..317, ty 25!
    { tx: 315, ty: 25, tw: 3, th: 11 },
    // 4-tile jump to final Crawler #2 strip
    { tx: 322, ty: 23, tw: 10, th: 13 },
    // Signature Dash-Out-Of-Portal #2 shaft (tx 332..334, ty 26)
    { tx: 332, ty: 27, tw: 3, th: 9 },
    { tx: 335, ty: 21, tw: 1, th: 7 }, // Short sightline divider
    { tx: 336, ty: 13, tw: 4, th: 2 },
    { tx: 343, ty: 13, tw: 4, th: 2 },
    { tx: 336, ty: 26, tw: 11, th: 10 },
    // Tight 3-tile landing ledge (tx 345..347, ty 21)
    { tx: 345, ty: 21, tw: 3, th: 15 },
    // Final tense 4-tile jump (tx 348..351) over spikes -> Exit Chamber!
    { tx: 352, ty: 21, tw: 15, th: 15 },
  ],

  portalPanels: [
    // Section 2: Vertical Catapult #1 (UP -> UP)
    { id: 'p2_cat1_in', tx: 80, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p2_cat1_out', tx: 86, ty: 22, lengthTiles: 3, orientation: 'UP' },

    // Section 2: Overhead Momentum Launch #1
    { id: 'p2_launch1_in', tx: 114, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p2_launch1_out', tx: 109, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 3: Downward Dash-Out-Of-Portal #1
    { id: 'p2_dash1_in', tx: 158, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p2_dash1_out', tx: 165, ty: 14, lengthTiles: 3, orientation: 'DOWN' },

    // Section 4: Vertical Catapult #2 (UP -> UP)
    { id: 'p2_cat2_in', tx: 248, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p2_cat2_out', tx: 254, ty: 22, lengthTiles: 3, orientation: 'UP' },

    // Section 4: Optional Crystal Detour
    { id: 'p2_crys_in', tx: 280, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p2_crys_out', tx: 276, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 5: Overhead Momentum Launch #2
    { id: 'p2_launch2_in', tx: 305, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p2_launch2_out', tx: 301, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 5: Downward Dash-Out-Of-Portal #2
    { id: 'p2_final_in', tx: 332, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p2_final_out', tx: 340, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    // Section 1
    { type: 'spikes', tx: 10, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 19, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 28, ty: 28, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(34), y1: 24 * T - 15, x2: tc(40), y2: 24 * T - 15, periodTicks: 130, phaseTicks: 0 },
    { type: 'saw', x1: tc(41), y1: 24 * T - 15, x2: tc(46), y2: 24 * T - 15, periodTicks: 130, phaseTicks: 65 },
    { type: 'spikes', tx: 46, ty: 21, count: 7, orientation: 'DOWN' },
    { type: 'spikes', tx: 48, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 57, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 65, ty: 28, count: 2, orientation: 'UP' },

    // Section 2
    { type: 'spikes', tx: 83, ty: 27, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 89, ty: 27, count: 2, orientation: 'UP' },
    { type: 'spikes', tx: 117, ty: 27, count: 7, orientation: 'UP' },

    // Section 3
    { type: 'spikes', tx: 162, ty: 25, count: 8, orientation: 'UP' },
    { type: 'laser', x1: tc(182), y1: 18 * T, x2: tc(182), y2: 22 * T, periodTicks: 145, onTicks: 50, warnTicks: 32, phaseTicks: 0 },
    { type: 'spikes', tx: 188, ty: 27, count: 4, orientation: 'UP' },
    { type: 'laser', x1: tc(202), y1: 18 * T, x2: tc(202), y2: 22 * T, periodTicks: 140, onTicks: 48, warnTicks: 32, phaseTicks: 55 },

    // Section 4
    { type: 'saw', x1: tc(219), y1: 17 * T + 16, x2: tc(219), y2: 22 * T - 14, periodTicks: 120, phaseTicks: 0 },
    { type: 'spikes', tx: 251, ty: 27, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 257, ty: 27, count: 2, orientation: 'UP' },
    { type: 'saw', x1: tc(265), y1: 18 * T - 15, x2: tc(271), y2: 18 * T - 15, periodTicks: 125, phaseTicks: 25 },
    // Crystal detour hazards
    { type: 'laser', x1: tc(285), y1: 7 * T, x2: tc(285), y2: 14 * T, periodTicks: 125, onTicks: 48, warnTicks: 30, phaseTicks: 0 },
    { type: 'saw', x1: tc(288), y1: 8 * T, x2: tc(288), y2: 12 * T + 16, periodTicks: 100, phaseTicks: 20 },
    { type: 'spikes', tx: 279, ty: 13, count: 1, orientation: 'UP' },

    // Section 5
    { type: 'laser', x1: tc(305), y1: 19 * T, x2: tc(308), y2: 19 * T, periodTicks: 145, onTicks: 46, warnTicks: 32, phaseTicks: 20 },
    { type: 'spikes', tx: 308, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 318, ty: 27, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 336, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(344), y1: 15 * T, x2: tc(344), y2: 21 * T, periodTicks: 140, onTicks: 42, warnTicks: 32, phaseTicks: 0 },
    { type: 'spikes', tx: 348, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    { id: 'd2_crawler_1', x: tc(225), y: 22 * T - 12, minX: tc(220), maxX: tc(229), startDir: -1 },
    { id: 'd2_crawler_2', x: tc(327), y: 23 * T - 12, minX: tc(323), maxX: tc(330), startDir: 1 },
  ],

  signs: [
    { x: tc(7.5), y: 26 * T - 26, text: 'DIM-02: COOLANT SPILLWAY\nWATCH THE TURBINES!' },
    { x: tc(76), y: 17 * T - 14, text: 'FLOOR → FLOOR!\nLAUNCH STRAIGHT UP!' },
    { x: tc(154), y: 22 * T - 14, text: 'DOWN EXIT?\nDASH RIGHT!' },
    { x: tc(245), y: 20 * T - 14, text: 'CATAPULT UP → CP2!\nPORTAL BOTH & HOLD RIGHT!' },
    { x: tc(283), y: 23 * T - 14, text: 'CRYSTAL ↑\nSTILL OPTIONAL, GRAMPS.' },
    { x: tc(299), y: 21 * T - 14, text: 'ALMOST DRY.\nBREATHE & LAUNCH.' },
  ],
};
