import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';
import { LEVEL_9 } from './level9.ts';
import { buildMicroLevel } from './world4Builder.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 22: PISTON CRUSHER DUCT (World 4 - MINI_SIZE)
 * Micro-Vent opener (Shrinker gate, spiked 1-tile vent, low laser limbo, Expander gate)
 * grafted onto the proven portal/dash sections of DIM-09.
 */
export const LEVEL_22: LevelData = buildMicroLevel({
  id: 'dim-22-piston-crusher-duct',
  dimensionName: 'DIM-22: PISTON CRUSHER DUCT',
  template: LEVEL_9,
  templatePanelPrefix: 'p9_',
  panelPrefix: 'p22_',
  templateEnemyPrefix: 'd9_',
  enemyPrefix: 'd22_',
  openerEndTx: 46,
  handoffTy: 23,
  ventTiles: 12,
  signs: [
    { x: tc(5), y: 26 * T - 26, text: 'PISTON CRUSHER DUCT!\nSTAY TINY IN THE VENT!' },
    { x: tc(37), y: 24 * T - 40, text: 'BIG BOOTS STOMP CRAWLERS!' },
  ],
});
