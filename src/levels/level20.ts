import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';
import { LEVEL_10 } from './level10.ts';
import { buildMicroLevel } from './world4Builder.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 20: MICRO-VENT MATRIX (World 4 - MINI_SIZE)
 * Micro-Vent opener (Shrinker gate, spiked 1-tile vent, low laser limbo, Expander gate)
 * grafted onto the proven portal/dash sections of DIM-10.
 */
export const LEVEL_20: LevelData = buildMicroLevel({
  id: 'dim-20-micro-vent-matrix',
  dimensionName: 'DIM-20: MICRO-VENT MATRIX',
  template: LEVEL_10,
  templatePanelPrefix: 'p10_',
  panelPrefix: 'p20_',
  templateEnemyPrefix: 'd10_',
  enemyPrefix: 'd20_',
  openerEndTx: 45,
  handoffTy: 22,
  ventTiles: 12,
  signs: [
    { x: tc(5), y: 26 * T - 26, text: 'MICRO-VENT MATRIX!\nTINY GRANDPA ONLY\nPAST THE TEETH!' },
    { x: tc(37), y: 24 * T - 40, text: 'GROW, THEN CATAPULT!' },
  ],
});
