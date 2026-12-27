import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 30: HOME (Final Level — NO TWIST, QUIET, ZERO HAZARDS)
 * A warm, silent porch & living room where Grandpa finally sets down the portal gun.
 */
export const LEVEL_30: LevelData = {
  id: 'dim-30-home',
  dimensionName: 'DIM-30: HOME',
  ruleTwist: 'NONE',
  quietHome: true,
  widthTiles: 76,
  heightTiles: 36,

  playerSpawn: { x: tc(4), y: 26 * T - 16 },
  exit: { x: tc(68), y: 24 * T - 32 },
  crystal: { x: tc(44), y: 19 * T + 16 },

  platforms: [
    // Perimeter walls & ceiling
    { tx: 0, ty: 0, tw: 76, th: 2 },
    { tx: 0, ty: 0, tw: 1, th: 36 },
    { tx: 75, ty: 0, tw: 1, th: 36 },

    // Porch, workshop & cozy living room floor (all steps <= 2 tiles)
    { tx: 1, ty: 26, tw: 34, th: 10 }, // Front porch & living room floor
    { tx: 35, ty: 24, tw: 6, th: 12 }, // Step up 2 tiles
    { tx: 41, ty: 22, tw: 7, th: 14 }, // Bookshelf landing (keepsake crystal sits safely here)
    { tx: 48, ty: 24, tw: 27, th: 12 }, // Front hearth & home door!

    // Floating arch cap holding optional nostalgic LEFT portal panel (tx 52, ty 17..19)
    { tx: 52, ty: 16, tw: 1, th: 1 },
  ],

  portalPanels: [
    // Two optional nostalgic panels — unobstructed sightlines from living room
    { id: 'p30_porch_in', tx: 26, ty: 26, lengthTiles: 3, orientation: 'UP' },
    { id: 'p30_hearth_out', tx: 52, ty: 17, lengthTiles: 3, orientation: 'LEFT' },
  ],

  // Peaceful epilogue: zero hazards, zero enemies
  hazards: [],
  enemies: [],

  signs: [
    { x: tc(9), y: 26 * T - 26, text: 'YOU ACTUALLY MADE IT\nHOME, GRANDPA!' },
    { x: tc(22), y: 26 * T - 26, text: 'NO SPIKES. NO SAWS.\nNO ECHO. JUST HOME.' },
    { x: tc(44), y: 22 * T - 52, text: 'I WARMED UP THE SOUP.\nZERO LASERS IN IT.' },
    { x: tc(62), y: 24 * T - 26, text: 'SET THE PORTAL GUN DOWN,\nGRAMPS. YOU WON.' },
  ],
};
