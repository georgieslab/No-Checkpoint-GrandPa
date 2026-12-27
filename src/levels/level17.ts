import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 17: MAG-BOOT FOUNDRY (World 3 — GRAVITY_FLIP)
 * Theme: Polarity-switching climbs + Mach Launch into UP-RIGHT Spike-Wall Vault!
 */
export const LEVEL_17: LevelData = {
  id: 'dim-17-mag-boot-foundry',
  dimensionName: 'DIM-17: MAG-BOOT FOUNDRY',
  ruleTwist: 'GRAVITY_FLIP',
  widthTiles: 368,
  heightTiles: 36,

  playerSpawn: { x: tc(4), y: 26 * T - 16 },
  exit: { x: tc(358), y: 21 * T - 32 },
  crystal: { x: tc(289), y: 11 * T + 16 },

  platforms: [
    { tx: 0, ty: 0, tw: 368, th: 2 },
    { tx: 0, ty: 0, tw: 1, th: 36 },
    { tx: 367, ty: 0, tw: 1, th: 36 },

    { tx: 10, ty: 29, tw: 60, th: 7 },
    { tx: 70, ty: 28, tw: 160, th: 8 },
    { tx: 230, ty: 28, tw: 137, th: 8 },

    // ================= SECTION 1: Polarity Mag-Boot Steps =================
    { tx: 1, ty: 26, tw: 12, th: 10 },
    { tx: 13, ty: 0, tw: 14, th: 6 }, // Ceiling step 1
    { tx: 26, ty: 24, tw: 12, th: 12 }, // Floor step 2
    { tx: 38, ty: 0, tw: 14, th: 6 }, // Ceiling step 3
    { tx: 52, ty: 22, tw: 20, th: 14 },

    // ================= SECTION 2: Crossover Gap + Overhead Launch #1 =================
    { tx: 72, ty: 22, tw: 14, th: 14 },
    { tx: 95, ty: 15, tw: 1, th: 1 },
    { tx: 92, ty: 22, tw: 22, th: 14 },
    { tx: 108, ty: 20, tw: 3, th: 16 },
    { tx: 111, ty: 18, tw: 3, th: 18 },
    { tx: 114, ty: 17, tw: 7, th: 19 },
    { tx: 117, ty: 9, tw: 1, th: 1 },
    { tx: 121, ty: 26, tw: 3, th: 10 },
    { tx: 131, ty: 24, tw: 23, th: 12 },

    // ================= SECTION 3: Mach Launch -> UP-RIGHT Spike-Wall Vault! =================
    { tx: 145, ty: 22, tw: 3, th: 14 },
    { tx: 148, ty: 20, tw: 3, th: 16 },
    { tx: 151, ty: 18, tw: 3, th: 18 },
    { tx: 154, ty: 17, tw: 10, th: 19 },
    { tx: 161, ty: 10, tw: 1, th: 1 }, // Cap above p17_vault_out (tx 161, ty 11..13)
    { tx: 164, ty: 26, tw: 3, th: 10 }, // Under p17_vault_in (tx 164..166, ty 25)
    { tx: 170, ty: 15, tw: 18, th: 21 }, // Balcony wall requiring UP-RIGHT dash at tick 18!
    { tx: 192, ty: 22, tw: 24, th: 14 },

    // ================= SECTION 4: Mid-Air Launch & Crystal =================
    { tx: 216, ty: 22, tw: 36, th: 14 },
    { tx: 252, ty: 9, tw: 1, th: 1 },
    { tx: 255, ty: 27, tw: 3, th: 9 },
    { tx: 266, ty: 23, tw: 29, th: 13 },

    // ---- OPTIONAL CRYSTAL DETOUR ----
    { tx: 274, ty: 9, tw: 2, th: 10 },
    { tx: 276, ty: 9, tw: 1, th: 2 },
    { tx: 276, ty: 14, tw: 1, th: 1 },
    { tx: 279, ty: 14, tw: 4, th: 1 },
    { tx: 287, ty: 13, tw: 5, th: 1 },
    { tx: 286, ty: 6, tw: 8, th: 1 },
    { tx: 292, ty: 7, tw: 1, th: 7 },

    // ================= SECTION 5: Foundry Finale =================
    { tx: 295, ty: 21, tw: 10, th: 15 },
    { tx: 301, ty: 9, tw: 1, th: 1 },
    { tx: 305, ty: 28, tw: 3, th: 8 },
    { tx: 315, ty: 25, tw: 3, th: 11 },
    { tx: 322, ty: 23, tw: 10, th: 13 },
    { tx: 332, ty: 27, tw: 3, th: 9 },
    { tx: 335, ty: 21, tw: 1, th: 7 },
    { tx: 336, ty: 13, tw: 4, th: 2 },
    { tx: 343, ty: 13, tw: 4, th: 2 },
    { tx: 336, ty: 26, tw: 11, th: 10 },
    { tx: 345, ty: 21, tw: 3, th: 15 },
    { tx: 352, ty: 21, tw: 15, th: 15 },
  ],

  gravityZones: [
    { id: 'gz17_m1_up', tx: 11, ty: 6, tw: 5, th: 20, targetGravity: -1 },
    { id: 'gz17_m1_dn', tx: 25, ty: 6, tw: 5, th: 18, targetGravity: 1 },
    { id: 'gz17_m2_up', tx: 36, ty: 6, tw: 5, th: 18, targetGravity: -1 },
    { id: 'gz17_m2_dn', tx: 51, ty: 6, tw: 6, th: 16, targetGravity: 1 },
  ],

  portalPanels: [
    { id: 'p17_gap_in', tx: 80, ty: 22, lengthTiles: 3, orientation: 'UP' },
    { id: 'p17_gap_out', tx: 95, ty: 16, lengthTiles: 3, orientation: 'LEFT' },
    { id: 'p17_launch1_in', tx: 121, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p17_launch1_out', tx: 117, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },

    // Mach Launch -> UP-RIGHT Spike-Wall Vault!
    { id: 'p17_vault_in', tx: 164, ty: 25, lengthTiles: 3, orientation: 'UP' },
    { id: 'p17_vault_out', tx: 161, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    // Mid-air launch & crystal
    { id: 'p17_mid_in', tx: 255, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p17_mid_out', tx: 252, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p17_crys_in', tx: 280, ty: 23, lengthTiles: 3, orientation: 'UP' },
    { id: 'p17_crys_out', tx: 276, ty: 11, lengthTiles: 3, orientation: 'RIGHT' },

    // Finale
    { id: 'p17_launch2_in', tx: 305, ty: 27, lengthTiles: 3, orientation: 'UP' },
    { id: 'p17_launch2_out', tx: 301, ty: 10, lengthTiles: 3, orientation: 'RIGHT' },
    { id: 'p17_final_in', tx: 332, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p17_final_out', tx: 340, ty: 14, lengthTiles: 3, orientation: 'DOWN' },
  ],

  hazards: [
    // Opening mag-boot spikes
    { type: 'spikes', tx: 18, ty: 6, count: 3, orientation: 'DOWN' },
    { type: 'spikes', tx: 31, ty: 23, count: 2, orientation: 'UP' },
    { type: 'spikes', tx: 43, ty: 6, count: 3, orientation: 'DOWN' },

    // Section 2
    { type: 'spikes', tx: 86, ty: 27, count: 6, orientation: 'UP' },
    { type: 'spikes', tx: 124, ty: 27, count: 7, orientation: 'UP' },

    // Section 3: Spike wall on face of vault balcony!
    { type: 'spikes', tx: 169, ty: 16, count: 5, orientation: 'LEFT' },
    { type: 'spikes', tx: 167, ty: 27, count: 3, orientation: 'UP' },
    { type: 'saw', x1: tc(176), y1: 15 * T - 15, x2: tc(183), y2: 15 * T - 15, periodTicks: 106, phaseTicks: 0 },

    // Section 4
    { type: 'saw', x1: tc(246), y1: 17 * T + 16, x2: tc(246), y2: 22 * T - 14, periodTicks: 106, phaseTicks: 15 },
    { type: 'spikes', tx: 258, ty: 27, count: 8, orientation: 'UP' },
    { type: 'laser', x1: tc(285), y1: 7 * T, x2: tc(285), y2: 14 * T, periodTicks: 118, onTicks: 40, warnTicks: 30, phaseTicks: 0 },
    { type: 'saw', x1: tc(288), y1: 8 * T, x2: tc(288), y2: 12 * T + 16, periodTicks: 96, phaseTicks: 20 },
    { type: 'spikes', tx: 279, ty: 13, count: 1, orientation: 'UP' },

    // Section 5
    { type: 'laser', x1: tc(305), y1: 19 * T, x2: tc(308), y2: 19 * T, periodTicks: 128, onTicks: 40, warnTicks: 30, phaseTicks: 10 },
    { type: 'spikes', tx: 308, ty: 27, count: 7, orientation: 'UP' },
    { type: 'spikes', tx: 318, ty: 27, count: 4, orientation: 'UP' },
    { type: 'spikes', tx: 336, ty: 25, count: 9, orientation: 'UP' },
    { type: 'laser', x1: tc(344), y1: 15 * T, x2: tc(344), y2: 21 * T, periodTicks: 128, onTicks: 40, warnTicks: 30, phaseTicks: 0 },
    { type: 'spikes', tx: 348, ty: 27, count: 4, orientation: 'UP' },
  ],

  enemies: [
    { id: 'd17_crawler_1', x: tc(228), y: 22 * T - 12, minX: tc(220), maxX: tc(238), startDir: -1 },
    { id: 'd17_crawler_2', x: tc(327), y: 23 * T - 12, minX: tc(323), maxX: tc(330), startDir: 1 },
  ],

  signs: [
    { x: tc(8), y: 26 * T - 26, text: 'MAG-BOOT FOUNDRY!\nSHIFT + UP-RIGHT\nOVER THE WALL!' },
    { x: tc(159), y: 17 * T - 14, text: 'MID-AIR ↗ DASH\nVAULTS THE SPIKES!' },
    { x: tc(283), y: 23 * T - 14, text: 'OPTIONAL CRYSTAL ↑' },
  ],
};
