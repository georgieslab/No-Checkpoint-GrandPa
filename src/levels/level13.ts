import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 13: INVERSION BAY (World 3 Opener — GRAVITY_FLIP)
 * Theme: First Anti-Grav Flip, Ceiling Hops, Inverted Ceiling Launch & Ceiling Crawler!
 */
export const LEVEL_13: LevelData = {
  id: 'dim-13-inversion-bay',
  dimensionName: 'DIM-13: INVERSION BAY',
  ruleTwist: 'GRAVITY_FLIP',
  widthTiles: 368,
  heightTiles: 36,

  playerSpawn: { x: tc(4), y: 26 * T - 16 },
  exit: { x: tc(358), y: 21 * T - 32 },
  crystal: { x: tc(289), y: 11 * T + 16 },

  platforms: [
    // Perimeter bounds
    { tx: 0, ty: 0, tw: 368, th: 2 },
    { tx: 0, ty: 0, tw: 1, th: 36 },
    { tx: 367, ty: 0, tw: 1, th: 36 },

    // Safety troughs
    { tx: 42, ty: 29, tw: 48, th: 7 },
    { tx: 90, ty: 28, tw: 140, th: 8 },
    { tx: 230, ty: 28, tw: 137, th: 8 },

    // ================= SECTION 1: Immediate First Anti-Grav Reveal & Ceiling Runway =================
    { tx: 1, ty: 26, tw: 24, th: 10 }, // Safe runway into first -1 field (tx 12..24)
    { tx: 10, ty: 0, tw: 16, th: 6 }, // First ceiling walk deck (feet at y = 6*T!)
    { tx: 29, ty: 0, tw: 9, th: 6 }, // Gap 3 ceiling hop
    { tx: 41, ty: 0, tw: 10, th: 7 }, // 1 tile lower ceiling deck
    { tx: 54, ty: 24, tw: 18, th: 12 }, // Drop back down in +1 zone!

    // ================= SECTION 2: Floor Gap Portal & Upside-Down Ceiling Launch #1 =================
    { tx: 72, ty: 22, tw: 17, th: 14 }, // Approach deck: p13_gap_in at tx 81..83
    { tx: 97, ty: 15, tw: 1, th: 1 }, // Cap above LEFT arch p13_gap_out (tx 97, ty 16..18)
    { tx: 94, ty: 22, tw: 16, th: 14 },
    // Gravity flip launch bay: step into -1 zone, fall UP into 'DOWN' panel p13_inv_in, exit 'RIGHT' arch!
    { tx: 110, ty: 22, tw: 10, th: 14 }, // Floor launch pad under -1 field
    { tx: 117, ty: 18, tw: 1, th: 1 }, // Cap above p13_inv_out (tx 117, ty 19..21, RIGHT)
    { tx: 119, ty: 6, tw: 3, th: 1 }, // Backing cap above p13_inv_in (tx 119..121, ty 7, DOWN)
    // Player launches RIGHT while gravityDir = -1, catches inverted ceiling runway (tx 131..152, ty 0..6)!
    { tx: 131, ty: 0, tw: 22, th: 6 },
    { tx: 148, ty: 24, tw: 16, th: 12 }, // Catch deck after +1 return field (tx 148..154)

    // ================= SECTION 3: Downward Dash-Out-Of-Portal #1 =================
    { tx: 164, ty: 27, tw: 3, th: 9 }, // Under p13_dash1_in (tx 164..166, ty 26)
    { tx: 167, ty: 21, tw: 1, th: 7 },
    { tx: 168, ty: 13, tw: 3, th: 2 },
    { tx: 174, ty: 13, tw: 3, th: 2 },
    { tx: 168, ty: 26, tw: 10, th: 10 },
    { tx: 176, ty: 21, tw: 11, th: 15 },
    { tx: 193, ty: 22, tw: 22, th: 14 }, // 6-tile air-dash chasm

    // ================= SECTION 4: Inverted Ceiling Crawler, Mid-Air Launch & Crystal =================
    { tx: 215, ty: 22, tw: 10, th: 14 }, // Entry into ceiling crawler bay
    { tx: 218, ty: 0, tw: 27, th: 6 }, // Inverted crawler ceiling (enemy hangs from y=6*T!)
    { tx: 240, ty: 22, tw: 15, th: 14 }, // Normal gravity return deck
    { tx: 252, ty: 9, tw: 1, th: 1 }, // Cap above p13_mid_out
    { tx: 255, ty: 27, tw: 3, th: 9 }, // Under p13_mid_in
    { tx: 266, ty: 23, tw: 29, th: 13 }, // Crystal junction bridge

    // ---- OPTIONAL CRYSTAL DETOUR ----
    { tx: 274, ty: 9, tw: 2, th: 10 },
    { tx: 276, ty: 9, tw: 1, th: 2 },
    { tx: 276, ty: 14, tw: 1, th: 1 },
    { tx: 279, ty: 14, tw: 4, th: 1 },
    { tx: 287, ty: 13, tw: 5, th: 1 },
    { tx: 286, ty: 6, tw: 8, th: 1 },
    { tx: 292, ty: 7, tw: 1, th: 7 },

    // ================= SECTION 5: Gravity Finale =================
    { tx: 295, ty: 21, tw: 10, th: 15 },
    { tx: 301, ty: 9, tw: 1, th: 1 },
    { tx: 305, ty: 28, tw: 3, th: 8 },
    { tx: 315, ty: 25, tw: 3, th: 11 }, // Tight 3-tile pad
    { tx: 322, ty: 23, tw: 10, th: 13 }, // Crawler #2 strip
    { tx: 332, ty: 27, tw: 3, th: 9 },
    { tx: 335, ty: 21, tw: 1, th: 7 },
    { tx: 336, ty: 13, tw: 4, th: 2 },
    { tx: 343, ty: 13, tw: 4, th: 2 },
    { tx: 336, ty: 26, tw: 11, th: 10 },
    { tx: 345, ty: 21, tw: 3, th: 15 },
    { tx: 352, ty: 21, tw: 15, th: 15 },
  ],

  gravityZones: [
    // Immediate opening inversion right ahead of spawn (no spikes in landing zone!)
    { id: 'gz13_intro_up', tx: 12, ty: 6, tw: 12, th: 20, targetGravity: -1 },
    // Flip back to normal after ceiling runway
    { id: 'gz13_intro_dn', tx: 52, ty: 2, tw: 8, th: 22, targetGravity: 1 },
    // Ceiling launch bay (fall UP into p13_inv_in, launch RIGHT along ceiling)
    { id: 'gz13_launch_up', tx: 117, ty: 8, tw: 6, th: 14, targetGravity: -1 },
    // Return to normal gravity at end of inverted landing deck
    { id: 'gz13_launch_dn', tx: 147, ty: 6, tw: 7, th: 18, targetGravity: 1 },
    // Inverted crawler containment ceiling
    { id: 'gz13_crawl_up', tx: 219, ty: 6, tw: 6, th: 16, targetGravity: -1 },
    { id: 'gz13_crawl_dn', tx: 240, ty: 6, tw: 6, th: 16, targetGravity: 1 },
  ],

  portalPanels: [
    // Section 2: Crossover gap + Inverted Ceiling Launch #1
    { id: 'p13_gap_in', tx: 81, ty: 22, lengthTiles: 3, orientation: 'UP' },
    { id: 'p13_gap_out', tx: 97, ty: 16, lengthTiles: 3, orientation: 'LEFT' },
    { id: 'p13_inv_in', tx: 119, ty: 7, lengthTiles: 3, orientation: 'DOWN' },
    { id: 'p13_inv_out', tx: 117, ty: 19, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 3: Downward Dash-Out-Of-Portal #1
    { id: 'p13_dash1_in', tx: 164, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p13_dash1_out', tx: 171, ty: 14, lengthTiles: 3, orientation: 'DOWN' },

    // Section 4: Mid-air overhead launch & Crystal Detour
    { id: 'p13_mid_in', tx: 255, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p13_mid_out', tx: 252, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p13_crys_in', tx: 280, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p13_crys_out', tx: 276, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    // Section 5: Finale Launch & Final Dash-Out-Of-Portal
    { id: 'p13_launch2_in', tx: 305, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p13_launch2_out', tx: 301, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p13_final_in', tx: 332, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p13_final_out', tx: 340, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    // Section 1: Ceiling spikes (inverted!) after safe landing zone
    { type: 'spikes', tx: 26, ty: 2, count: 3, orientation: 'DOWN' },
    { type: 'spikes', tx: 38, ty: 2, count: 3, orientation: 'DOWN' },
    { type: 'saw', x1: tc(33), y1: 6 * T + 15, x2: tc(36), y2: 6 * T + 15, periodTicks: 120, phaseTicks: 0 },
    { type: 'spikes', tx: 45, ty: 28, count: 4, orientation: 'UP' },

    // Section 2
    { type: 'spikes', tx: 89, ty: 27, count: 5, orientation: 'UP' },
    { type: 'laser', x1: tc(102), y1: 18 * T, x2: tc(102), y2: 22 * T, periodTicks: 130, onTicks: 40, warnTicks: 30, phaseTicks: 0 },
    { type: 'spikes', tx: 136, ty: 6, count: 3, orientation: 'DOWN' },
    { type: 'saw', x1: tc(142), y1: 6 * T + 15, x2: tc(145), y2: 6 * T + 15, periodTicks: 112, phaseTicks: 10 },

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
    // Inverted ceiling Rift Crawler — stomp from BELOW!
    { id: 'd13_crawler_inv', x: tc(232), y: 6 * T + 12, minX: tc(226), maxX: tc(238), startDir: -1, inverted: true },
    { id: 'd13_crawler_2', x: tc(327), y: 23 * T - 12, minX: tc(323), maxX: tc(330), startDir: 1 },
  ],

  signs: [
    { x: tc(8), y: 26 * T - 26, text: 'WORLD 3: GRAVITY!\nWALK INTO THE VIOLET\nFIELD — HOLD ON!' },
    { x: tc(114), y: 22 * T - 14, text: 'FALL UP INTO PANEL ↓\nLAUNCH ONTO CEILING!' },
    { x: tc(228), y: 6 * T + 44, text: 'STOMP IT FROM BELOW!' },
    { x: tc(283), y: 23 * T - 14, text: 'OPTIONAL CRYSTAL ↑' },
    { x: tc(299), y: 21 * T - 14, text: 'ONE LAST LAUNCH!' },
  ],
};
