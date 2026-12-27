import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';
import { LEVEL_12 } from './level12.ts';
import { buildMicroLevel } from './world4Builder.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 24: SUB-ATOMIC HORIZON (World 4 - MINI_SIZE)
 * Micro-Vent opener (Shrinker gate, spiked 1-tile vent, low laser limbo, Expander gate)
 * grafted onto the proven portal/dash sections of DIM-12.
 */
export const LEVEL_24: LevelData = buildMicroLevel({
  id: 'dim-24-sub-atomic-horizon',
  dimensionName: 'DIM-24: SUB-ATOMIC HORIZON',
  template: LEVEL_12,
  templatePanelPrefix: 'p12_',
  panelPrefix: 'p24_',
  templateEnemyPrefix: 'd12_',
  enemyPrefix: 'd24_',
  openerEndTx: 42,
  handoffTy: null,
  ventTiles: 12,
  signs: [
    { x: tc(5), y: 26 * T - 26, text: 'DIM-24: SUB-ATOMIC HORIZON\nWORLD 4 FINALE!' },
    { x: tc(37), y: 24 * T - 40, text: 'GROW AND GO!' },
    { x: tc(366), y: 21 * T - 14, text: 'NEXT RIFT MIXES TIME, GRAVITY & SIZE...\nTHEN HOME, GRAMPS!' },
  ],
});
