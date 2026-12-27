import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';
import { LEVEL_8 } from './level8.ts';
import { buildMicroLevel } from './world4Builder.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 21: NEEDLE-EYE GALLERY (World 4 - MINI_SIZE)
 * Micro-Vent opener (Shrinker gate, spiked 1-tile vent, low laser limbo, Expander gate)
 * grafted onto the proven portal/dash sections of DIM-08.
 */
export const LEVEL_21: LevelData = buildMicroLevel({
  id: 'dim-21-needle-eye-gallery',
  dimensionName: 'DIM-21: NEEDLE-EYE GALLERY',
  template: LEVEL_8,
  templatePanelPrefix: 'p8_',
  panelPrefix: 'p21_',
  templateEnemyPrefix: 'd8_',
  enemyPrefix: 'd21_',
  openerEndTx: 46,
  handoffTy: 22,
  ventTiles: 12,
  signs: [
    { x: tc(5), y: 26 * T - 26, text: 'NEEDLE-EYE GALLERY!\nDUCK UNDER THE LASER\nWHILE YOU ARE SMALL!' },
    { x: tc(37), y: 24 * T - 40, text: 'BIG AGAIN - DASH LEFT LATER!' },
  ],
});
