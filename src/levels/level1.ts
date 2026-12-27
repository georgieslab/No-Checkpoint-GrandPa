import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 01: SUB-BASEMENT ZETA
 * Milestone 1 single level (no checkpoints, hard by default, 5 sections + optional crystal detour).
 *
 * All future worlds (TIME echo clone, gravity flip, mini size, chaos combos) plug into this
 * exact LevelData schema via `ruleTwist` without rewriting the core engine.
 */
export const LEVEL_1: LevelData = {
  id: 'dim-01-sub-basement-zeta',
  dimensionName: 'DIM-01: SUB-BASEMENT ZETA',
  ruleTwist: 'NONE',
  widthTiles: 380,
  heightTiles: 36,

  playerSpawn: { x: tc(4), y: 26 * T - 16 },
  exit: { x: tc(368), y: 21 * T - 32 },
  crystal: { x: tc(295), y: 11 * T + 16 },

  platforms: [
    // Outer shell ceiling & side walls
    { tx: 0, ty: 0, tw: 380, th: 2 },
    { tx: 0, ty: 0, tw: 1, th: 36 },
    { tx: 379, ty: 0, tw: 1, th: 36 },

    // Safety floor troughs under spike pits (never instant abyss unless truly outside)
    { tx: 10, ty: 29, tw: 70, th: 7 },
    { tx: 80, ty: 28, tw: 150, th: 8 },
    { tx: 230, ty: 28, tw: 149, th: 8 },

    // ================= SECTION 1: Run, Variable Jump, Tight 4-Tile Gap, First Saw =================
    { tx: 1, ty: 26, tw: 9, th: 10 }, // Spawn pad (ends tx 9)
    { tx: 12, ty: 25, tw: 6, th: 11 }, // Gap 2 tiles (tx 10..11), 1 up
    { tx: 20, ty: 23, tw: 7, th: 13 }, // Gap 2 tiles (tx 18..19), 2 up
    // Low ceiling overhang forcing controlled jump height across 3-tile gap
    { tx: 29, ty: 18, tw: 6, th: 2 }, // DOWN spikes hang at ty 20
    { tx: 30, ty: 23, tw: 7, th: 13 }, // Gap 3 tiles (tx 27..29)
    { tx: 39, ty: 23, tw: 3, th: 13 }, // Pillar 1 (gap 2)
    { tx: 44, ty: 22, tw: 3, th: 14 }, // Pillar 2 (gap 2, 1 up)
    { tx: 49, ty: 22, tw: 6, th: 14 }, // Pre-gap deck (ends tx 54)
    // Tight 4-tile flat jump (tx 55..58) over spikes!
    { tx: 59, ty: 22, tw: 19, th: 14 }, // Bridge with horizontal saw -> Section 2

    // ================= SECTION 2: First Riveted Panels & Momentum Launch #1 =================
    // Near-side ledge with UP floor panel p_gap1_in (tx 81..83, ty 22)
    { tx: 78, ty: 22, tw: 6, th: 14 },
    // Unjumpable 8-tile chasm (tx 84..91) with spikes at ty 27
    // Far-side landing floor (tx 92..121, ty 22)
    { tx: 92, ty: 22, tw: 30, th: 14 }, // Timed laser walkway (tx 92..121)
    // Elevated portal arch above tx 95 holding LEFT panel p_gap1_out (ty 16..18, 3 tiles open headroom underneath!)
    { tx: 95, ty: 15, tw: 1, th: 1 },
    // Laser emitter overhead housings
    { tx: 100, ty: 16, tw: 2, th: 2 },
    { tx: 110, ty: 16, tw: 2, th: 2 },
    // Stepped climb to Momentum Launch #1 tower (tx 122..135)
    { tx: 122, ty: 20, tw: 4, th: 16 },
    { tx: 126, ty: 18, tw: 4, th: 18 },
    { tx: 130, ty: 17, tw: 6, th: 19 }, // Diving board (tx 130..135, ty 17); drop 8 tiles into UP panel at ty 25!
    // Overhead launch arch above tx 131 holding RIGHT panel p_launch1_out (ty 10..12, 4 tiles open headroom underneath!)
    { tx: 131, ty: 9, tw: 1, th: 1 },
    // Drop pit floor backing p_launch1_in (tx 136..138, ty 25)
    { tx: 136, ty: 26, tw: 3, th: 10 },
    // 7-tile spike sea (tx 139..145; total gap from diving board tx 135 is 10 tiles!)
    { tx: 146, ty: 25, tw: 16, th: 11 }, // Safe landing deck (13.5 tiles below exit panel center)

    // ================= SECTION 3: Air-Dash & Signature Dash-Out-Of-Portal =================
    // 6-tile air-dash chasm (tx 162..167)
    { tx: 168, ty: 25, tw: 8, th: 11 },
    // Up-right diagonal dash climb (3 tiles up, tx 178..184)
    { tx: 178, ty: 22, tw: 7, th: 14 },
    // Signature Move #1 drop shaft: UP panel at tx 185..187, ty 26
    { tx: 185, ty: 27, tw: 3, th: 9 },
    // Short divider separating shaft bottom from spike arena (leaves open sightline window ty 15..20!)
    { tx: 188, ty: 21, tw: 1, th: 7 },
    // Ceiling overhang holding DOWN panel p_dash1_out (tx 192..194, ty 14)
    { tx: 189, ty: 13, tw: 3, th: 2 },
    { tx: 195, ty: 13, tw: 3, th: 2 },
    // Spike floor right below DOWN exit (must dash RIGHT or die!)
    { tx: 189, ty: 26, tw: 10, th: 10 },
    // Elevated safe ledge to the RIGHT of the downward exit
    { tx: 197, ty: 21, tw: 8, th: 15 },
    // Second quick dash + laser cadence pad
    { tx: 205, ty: 15, tw: 2, th: 2 },
    { tx: 209, ty: 21, tw: 5, th: 15 }, // Gap 4 tiles (tx 205..208)
    { tx: 218, ty: 22, tw: 18, th: 14 }, // Gap 4 tiles (tx 214..217) -> Section 4

    // ================= SECTION 4: Fast Enemy, Timed Saw, Mid-Air Shot & Crystal Detour =================
    // Barrier wall after Crawler #1 (stomp-bounce vaults straight over!)
    { tx: 236, ty: 20, tw: 2, th: 16 },
    { tx: 238, ty: 20, tw: 9, th: 16 },
    // Lower enemy + laser bridge
    { tx: 247, ty: 22, tw: 18, th: 14 },
    { tx: 256, ty: 16, tw: 2, th: 2 },
    // Mid-air portal placement drop shaft (tx 265..267, UP panel at ty 26)
    { tx: 265, ty: 27, tw: 3, th: 9 },
    // Overhead launch arch above tx 262 holding RIGHT panel p_midair_out (ty 10..12, 9 tiles open headroom above perch!)
    { tx: 262, ty: 9, tw: 1, th: 1 },
    // Spike canyon (tx 268..275; total gap from perch tx 264 is 11 tiles!)
    // Junction bridge (tx 276..301)
    { tx: 276, ty: 23, tw: 26, th: 13 },

    // ---- OPTIONAL CRYSTAL DETOUR (above junction bridge tx 280..300) ----
    // Left tower framing p_crys_out (RIGHT panel at tx 282, ty 11..13)
    { tx: 280, ty: 9, tw: 2, th: 10 },
    { tx: 282, ty: 9, tw: 1, th: 2 },
    { tx: 282, ty: 14, tw: 1, th: 1 },
    // Stepping ledge inside upper crystal chamber
    { tx: 285, ty: 14, tw: 4, th: 1 },
    // High crystal alcove floor & frame (tx 293..298, ty 13)
    { tx: 293, ty: 13, tw: 5, th: 1 },
    { tx: 292, ty: 6, tw: 8, th: 1 },
    { tx: 298, ty: 7, tw: 1, th: 7 }, // Back wall behind crystal

    // ================= SECTION 5: Combination Finale to Standing Exit Portal =================
    // Entry ledge to final laser drop (tx 302..306)
    { tx: 302, ty: 21, tw: 5, th: 15 },
    // Overhead launch arch above tx 303 holding RIGHT panel p_launch2_out (ty 10..12, open headroom ty 13..20!)
    { tx: 303, ty: 9, tw: 1, th: 1 },
    // Drop shaft into Momentum Launch #2 (tx 307..309, UP panel at ty 27)
    { tx: 307, ty: 28, tw: 3, th: 8 },
    // 7-tile spike chasm (tx 310..316) -> tight 3-tile recharge pad!
    { tx: 317, ty: 25, tw: 3, th: 11 }, // Tight recharge pad (3 tiles, 11.5 tiles below exit panel center)
    // Gap 4 tiles (tx 320..323) -> final Rift Crawler strip
    { tx: 324, ty: 23, tw: 14, th: 13 },
    // Signature Move #2 drop shaft (tx 338..340, UP panel at ty 26)
    { tx: 338, ty: 27, tw: 3, th: 9 },
    // Short divider wall (leaves open sightline window ty 15..20 to p_final_out!)
    { tx: 341, ty: 21, tw: 1, th: 7 },
    // Ceiling overhang holding DOWN panel p_final_out (tx 346..348, ty 14)
    { tx: 342, ty: 13, tw: 4, th: 2 },
    { tx: 349, ty: 13, tw: 4, th: 2 },
    // Spike floor below downward exit
    { tx: 342, ty: 26, tw: 11, th: 10 },
    // Tight 3-tile final landing ledge to the right (tx 351..353, ty 21)
    { tx: 351, ty: 21, tw: 3, th: 15 },
    // Final tense 4-tile flat jump (tx 354..357) over spikes!
    // Grand Standing Exit Portal Chamber (tx 358..378, ty 21)
    { tx: 358, ty: 21, tw: 21, th: 15 },
  ],

  portalPanels: [
    // Section 2: Unjumpable 8-tile gap (shoot UP at feet, shoot LEFT across chasm)
    { id: 'p_gap1_in', tx: 81, ty: 22, lengthTiles: 3, orientation: 'UP' },
    { id: 'p_gap1_out', tx: 95, ty: 16, lengthTiles: 3, orientation: 'LEFT' },

    // Section 2: Momentum Launch #1 (8-tile fall -> 720 px/s horizontal blast from overhead arch!)
    { id: 'p_launch1_in', tx: 136, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p_launch1_out', tx: 131, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 3: Signature Dash-Out-Of-Portal #1
    { id: 'p_dash1_in', tx: 185, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p_dash1_out', tx: 192, ty: 14, lengthTiles: 3, orientation: 'DOWN' },

    // Section 4: Mid-air portal placement under saw pressure (shoot overhead RIGHT arch mid-jump!)
    { id: 'p_midair_in', tx: 265, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p_midair_out', tx: 262, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 4: Optional Crystal Detour panels
    { id: 'p_crys_in', tx: 286, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p_crys_out', tx: 282, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 5: Momentum Launch #2 (7-tile fall -> blast onto tight 3-tile pad!)
    { id: 'p_launch2_in', tx: 307, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p_launch2_out', tx: 303, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 5: Signature Dash-Out-Of-Portal #2
    { id: 'p_final_in', tx: 338, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p_final_out', tx: 346, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    // Section 1 spikes
    { type: 'spikes', tx: 10, ty: 28, count: 2, orientation: 'UP' },
    { type: 'spikes', tx: 18, ty: 28, count: 2, orientation: 'UP' },
    { type: 'spikes', tx: 27, ty: 28, count: 3, orientation: 'UP' },
    { type: 'spikes', tx: 29, ty: 20, count: 6, orientation: 'DOWN' },
    { type: 'spikes', tx: 37, ty: 28, count: 2, orientation: 'UP' },
    { type: 'spikes', tx: 42, ty: 28, count: 2, orientation: 'UP' },
    { type: 'spikes', tx: 47, ty: 28, count: 2, orientation: 'UP' },
    // Tight 4-tile jump spikes
    { type: 'spikes', tx: 55, ty: 28, count: 4, orientation: 'UP' },
    // Section 1 readable horizontal moving saw
    { type: 'saw', x1: tc(63), y1: 22 * T - 15, x2: tc(73), y2: 22 * T - 15, periodTicks: 160, phaseTicks: 0 },

    // Section 2 chasm spikes
    { type: 'spikes', tx: 84, ty: 27, count: 8, orientation: 'UP' },
    // Section 2 timed laser walkway (clear warning flash before ON)
    { type: 'laser', x1: tc(100), y1: 18 * T, x2: tc(100), y2: 22 * T, periodTicks: 150, onTicks: 54, warnTicks: 34, phaseTicks: 0 },
    { type: 'laser', x1: tc(110), y1: 18 * T, x2: tc(110), y2: 22 * T, periodTicks: 150, onTicks: 54, warnTicks: 34, phaseTicks: 75 },
    // Section 2 Momentum Launch #1 spike sea
    { type: 'spikes', tx: 139, ty: 27, count: 7, orientation: 'UP' },

    // Section 3 air-dash chasm spikes
    { type: 'spikes', tx: 162, ty: 27, count: 6, orientation: 'UP' },
    { type: 'spikes', tx: 176, ty: 27, count: 2, orientation: 'UP' },
    // Section 3 Signature Dash-Out-Of-Portal spike trap floor!
    { type: 'spikes', tx: 189, ty: 25, count: 8, orientation: 'UP' },
    // Section 3 follow-up laser + gap spikes
    { type: 'laser', x1: tc(205), y1: 17 * T, x2: tc(205), y2: 21 * T, periodTicks: 140, onTicks: 48, warnTicks: 32, phaseTicks: 20 },
    { type: 'spikes', tx: 205, ty: 27, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 214, ty: 27, count: 4, orientation: 'UP' },

    // Section 4 timed saw guarding Crawler #1 platform
    { type: 'saw', x1: tc(224), y1: 18 * T, x2: tc(224), y2: 22 * T - 14, periodTicks: 130, phaseTicks: 0 },
    // Section 4 mid-bridge saw + laser
    { type: 'saw', x1: tc(251), y1: 22 * T - 14, x2: tc(251), y2: 18 * T, periodTicks: 120, phaseTicks: 40 },
    { type: 'laser', x1: tc(256), y1: 18 * T, x2: tc(256), y2: 22 * T, periodTicks: 140, onTicks: 48, warnTicks: 32, phaseTicks: 0 },
    // Section 4 launch perch saw (pressure for mid-air portal placement!)
    { type: 'saw', x1: tc(263), y1: 17 * T + 16, x2: tc(263), y2: 22 * T - 14, periodTicks: 110, phaseTicks: 20 },
    // Section 4 spike canyon
    { type: 'spikes', tx: 268, ty: 27, count: 8, orientation: 'UP' },

    // Optional Crystal Detour hazards (brutal laser + saw + spikes)
    { type: 'laser', x1: tc(291), y1: 7 * T, x2: tc(291), y2: 14 * T, periodTicks: 130, onTicks: 50, warnTicks: 30, phaseTicks: 10 },
    { type: 'saw', x1: tc(294), y1: 8 * T, x2: tc(294), y2: 12 * T + 16, periodTicks: 100, phaseTicks: 0 },
    { type: 'spikes', tx: 285, ty: 13, count: 1, orientation: 'UP' },

    // Section 5 Finale hazards
    { type: 'laser', x1: tc(307), y1: 19 * T, x2: tc(310), y2: 19 * T, periodTicks: 145, onTicks: 48, warnTicks: 32, phaseTicks: 30 },
    { type: 'spikes', tx: 310, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 320, ty: 27, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(335), y1: 18 * T + 16, x2: tc(335), y2: 23 * T - 14, periodTicks: 115, phaseTicks: 0 },
    // Section 5 Signature Dash-Out-Of-Portal #2 spike trap + laser window
    { type: 'spikes', tx: 342, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(350), y1: 15 * T, x2: tc(350), y2: 21 * T, periodTicks: 140, onTicks: 42, warnTicks: 32, phaseTicks: 0 },
    // Final tense 4-tile jump spikes right before exit
    { type: 'spikes', tx: 354, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    // Section 4: Fast Rift Crawler #1 on narrow strip before barrier
    {
      id: 'crawler_1',
      x: tc(231),
      y: 22 * T - 12,
      minX: tc(226),
      maxX: tc(235),
      startDir: -1,
    },
    // Section 4: Fast Rift Crawler #2 on bridge before mid-air shot
    {
      id: 'crawler_2',
      x: tc(254),
      y: 22 * T - 12,
      minX: tc(248),
      maxX: tc(260),
      startDir: 1,
    },
    // Section 5: Final Rift Crawler guarding finale shaft
    {
      id: 'crawler_3',
      x: tc(330),
      y: 23 * T - 12,
      minX: tc(326),
      maxX: tc(336),
      startDir: -1,
    },
  ],

  signs: [
    { x: tc(7.5), y: 26 * T - 26, text: 'GRAMPS! THE FLOOR IS\nMOSTLY SPIKES. JUMP!' },
    { x: tc(80), y: 22 * T - 14, text: 'RIVETED PLATES ONLY!\nLMB: TEAL   RMB: LIME' },
    { x: tc(158), y: 25 * T - 14, text: 'SHIFT = 1 COAT-DASH\nRECHARGES ON LANDING' },
    { x: tc(181), y: 22 * T - 14, text: 'FALLING OUT?\nDASH RIGHT OR FRY!' },
    { x: tc(221), y: 22 * T - 14, text: 'STOMP GOLD SHELLS.\nAVOID RED MANDIBLES.' },
    { x: tc(289), y: 23 * T - 14, text: 'OPTIONAL CRYSTAL ↑\nPLEASE DON’T, GRANDPA.' },
    { x: tc(304), y: 21 * T - 14, text: 'EXIT AHEAD. ZERO\nCHECKPOINTS. BREATHE.' },
  ],
};
