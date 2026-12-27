import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';
import { LEVEL_11 } from './level11.ts';
import { buildMicroLevel } from './world4Builder.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 23: QUANTUM POCKET FOUNDRY (World 4 - MINI_SIZE)
 * Micro-Vent opener (Shrinker gate, spiked 1-tile vent, low laser limbo, Expander gate)
 * grafted onto the proven portal/dash sections of DIM-11.
 */
export const LEVEL_23: LevelData = buildMicroLevel({
  id: 'dim-23-quantum-pocket-foundry',
  dimensionName: 'DIM-23: QUANTUM POCKET FOUNDRY',
  template: LEVEL_11,
  templatePanelPrefix: 'p11_',
  panelPrefix: 'p23_',
  templateEnemyPrefix: 'd11_',
  enemyPrefix: 'd23_',
  openerEndTx: 48,
  handoffTy: 22,
  ventTiles: 12,
  signs: [
    { x: tc(5), y: 26 * T - 26, text: 'QUANTUM POCKET FOUNDRY!\nSHRINK, LIMBO, GROW,\nTHEN VAULT THE WALL!' },
    { x: tc(37), y: 24 * T - 40, text: 'UP-RIGHT DASH AHEAD!' },
  ],
});
