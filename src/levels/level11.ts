import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 11: SPLIT-SECOND FOUNDRY (World 2 — ECHO_CLONE)
 * Theme: 8-Way Diagonal Dashes & Mach Wall-Launch -> UP-RIGHT Spike-Wall Vault Under Paradox Chase!
 */
export const LEVEL_11: LevelData = {
  id: 'dim-11-split-second-foundry',
  dimensionName: 'DIM-11: SPLIT-SECOND FOUNDRY',
  ruleTwist: 'ECHO_CLONE',
  widthTiles: 374,
  heightTiles: 36,

  playerSpawn: { x: tc(4), y: 26 * T - 16 },
  exit: { x: tc(364), y: 21 * T - 32 },
  crystal: { x: tc(289), y: 11 * T + 16 },

  platforms: [
    { tx: 0, ty: 0, tw: 374, th: 2 },
    { tx: 0, ty: 0, tw: 1, th: 36 },
    { tx: 373, ty: 0, tw: 1, th: 36 },

    { tx: 10, ty: 29, tw: 60, th: 7 },
    { tx: 70, ty: 28, tw: 160, th: 8 },
    { tx: 230, ty: 28, tw: 143, th: 8 },

    // ================= SECTION 1: Diagonal Dash Opener =================
    { tx: 1, ty: 26, tw: 9, th: 10 },
    { tx: 14, ty: 23, tw: 6, th: 13 },
    { tx: 24, ty: 20, tw: 6, th: 16 },
    { tx: 36, ty: 24, tw: 12, th: 12 },
    { tx: 42, ty: 18, tw: 2, th: 2 },
    { tx: 52, ty: 21, tw: 10, th: 15 },

    // ================= SECTION 2: Portal Chasm & Overhead Launch #1 =================
    { tx: 65, ty: 22, tw: 14, th: 14 }, // p11_gap_in on tx 76..78, ty 22
    { tx: 90, ty: 15, tw: 1, th: 1 }, // p11_gap_out (tx 90, ty 16..18, LEFT)
    { tx: 87, ty: 22, tw: 20, th: 14 },
    { tx: 97, ty: 16, tw: 2, th: 2 },
    { tx: 101, ty: 20, tw: 3, th: 16 },
    { tx: 104, ty: 18, tw: 3, th: 18 },
    { tx: 107, ty: 17, tw: 7, th: 19 },
    { tx: 110, ty: 9, tw: 1, th: 1 }, // p11_launch1_out (tx 110, ty 10..12)
    { tx: 114, ty: 26, tw: 3, th: 10 }, // p11_launch1_in (tx 114..116, ty 25)
    { tx: 124, ty: 24, tw: 25, th: 12 },

    // ================= SECTION 3: Mach Launch -> UP-RIGHT Spike-Wall Vault Under Paradox Chase! =================
    { tx: 146, ty: 22, tw: 3, th: 14 },
    { tx: 149, ty: 20, tw: 8, th: 16 },
    { tx: 155, ty: 18, tw: 2, th: 18 },
    { tx: 157, ty: 17, tw: 7, th: 19 },
    { tx: 159, ty: 10, tw: 1, th: 1 }, // p11_vault_out (tx 159, ty 11..13, RIGHT)
    { tx: 164, ty: 26, tw: 3, th: 10 }, // p11_vault_in (tx 164..166, ty 25)
    // Upper balcony above vertical LEFT spikes (tx 170, ty 15)
    { tx: 170, ty: 15, tw: 13, th: 21 },
    { tx: 187, ty: 17, tw: 10, th: 19 },
    { tx: 201, ty: 21, tw: 18, th: 15 },

    // ================= SECTION 4: Crawlers, Mid-Air Launch & Crystal =================
    { tx: 219, ty: 22, tw: 16, th: 14 },
    { tx: 235, ty: 22, tw: 18, th: 14 },
    { tx: 242, ty: 16, tw: 2, th: 2 },
    { tx: 253, ty: 9, tw: 1, th: 1 },
    { tx: 256, ty: 27, tw: 3, th: 9 },
    { tx: 267, ty: 23, tw: 32, th: 13 },

    // ---- OPTIONAL CRYSTAL DETOUR ----
    { tx: 274, ty: 9, tw: 2, th: 10 },
    { tx: 276, ty: 9, tw: 1, th: 2 },
    { tx: 276, ty: 14, tw: 1, th: 1 },
    { tx: 279, ty: 14, tw: 4, th: 1 },
    { tx: 287, ty: 13, tw: 5, th: 1 },
    { tx: 286, ty: 6, tw: 8, th: 1 },
    { tx: 292, ty: 7, tw: 1, th: 7 },

    // ================= SECTION 5: Split-Second Finale =================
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
    { tx: 358, ty: 21, tw: 15, th: 15 },
  ],

  portalPanels: [
    { id: 'p11_gap_in', tx: 76, ty: 22, lengthTiles: 3, orientation: 'UP' },
    { id: 'p11_gap_out', tx: 90, ty: 16, lengthTiles: 3, orientation: 'LEFT' },
    { id: 'p11_launch1_in', tx: 114, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p11_launch1_out', tx: 110, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    { id: 'p11_vault_in', tx: 164, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p11_vault_out', tx: 159, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    { id: 'p11_mid_in', tx: 256, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p11_mid_out', tx: 253, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p11_crys_in', tx: 280, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p11_crys_out', tx: 276, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    { id: 'p11_launch2_in', tx: 307, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p11_launch2_out', tx: 303, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p11_final_in', tx: 338, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p11_final_out', tx: 346, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    { type: 'spikes', tx: 10, ty: 28, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 20, ty: 28, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 30, ty: 28, count: 6, orientation: 'UP' },
    { type: 'laser', x1: tc(42), y1: 20 * T, x2: tc(42), y2: 24 * T, periodTicks: 125, onTicks: 40, warnTicks: 28, phaseTicks: 0 },
    { type: 'spikes', tx: 48, ty: 28, count: 4, orientation: 'UP' },

    { type: 'spikes', tx: 79, ty: 27, count: 8, orientation: 'UP' },
    { type: 'laser', x1: tc(97), y1: 18 * T, x2: tc(97), y2: 22 * T, periodTicks: 125, onTicks: 40, warnTicks: 28, phaseTicks: 20 },
    { type: 'spikes', tx: 117, ty: 27, count: 7, orientation: 'UP' },

    // Vertical LEFT spikes on vault barrier!
    { type: 'spikes', tx: 169, ty: 16, count: 6, orientation: 'LEFT' },
    { type: 'spikes', tx: 167, ty: 27, count: 3, orientation: 'UP' },
    { type: 'saw', x1: tc(191), y1: 12 * T, x2: tc(191), y2: 17 * T - 14, periodTicks: 106, phaseTicks: 0 },

    { type: 'laser', x1: tc(242), y1: 18 * T, x2: tc(242), y2: 22 * T, periodTicks: 125, onTicks: 40, warnTicks: 28, phaseTicks: 10 },
    { type: 'saw', x1: tc(251), y1: 17 * T + 16, x2: tc(251), y2: 22 * T - 14, periodTicks: 104, phaseTicks: 30 },
    { type: 'spikes', tx: 259, ty: 27, count: 8, orientation: 'UP' },
    // Crystal detour
    { type: 'laser', x1: tc(285), y1: 7 * T, x2: tc(285), y2: 14 * T, periodTicks: 118, onTicks: 40, warnTicks: 28, phaseTicks: 0 },
    { type: 'saw', x1: tc(288), y1: 8 * T, x2: tc(288), y2: 12 * T + 16, periodTicks: 94, phaseTicks: 25 },
    { type: 'spikes', tx: 279, ty: 13, count: 1, orientation: 'UP' },

    { type: 'laser', x1: tc(307), y1: 19 * T, x2: tc(310), y2: 19 * T, periodTicks: 130, onTicks: 40, warnTicks: 30, phaseTicks: 20 },
    { type: 'spikes', tx: 310, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 320, ty: 27, count: 4, orientation: 'UP' },
    { type: 'saw', x1: tc(334), y1: 18 * T, x2: tc(334), y2: 23 * T - 14, periodTicks: 102, phaseTicks: 0 },
    { type: 'spikes', tx: 342, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(350), y1: 15 * T, x2: tc(350), y2: 21 * T, periodTicks: 125, onTicks: 38, warnTicks: 28, phaseTicks: 0 },
    { type: 'spikes', tx: 354, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    { id: 'd11_crawler_1', x: tc(226), y: 22 * T - 12, minX: tc(221), maxX: tc(232), startDir: -1 },
    { id: 'd11_crawler_2', x: tc(246), y: 22 * T - 12, minX: tc(238), maxX: tc(250), startDir: 1 },
    { id: 'd11_crawler_3', x: tc(328), y: 23 * T - 12, minX: tc(325), maxX: tc(333), startDir: -1 },
  ],

  signs: [
    { x: tc(7.5), y: 26 * T - 26, text: 'DIM-11: SPLIT-SECOND\nOUTRUN YOUR GHOST!' },
    { x: tc(154), y: 20 * T - 14, text: 'SPIKE WALL!\nUP-RIGHT DASH MID-FLIGHT!' },
    { x: tc(283), y: 23 * T - 14, text: 'CRYSTAL ↑\nONE TRY, NO WAIT!' },
  ],
};
