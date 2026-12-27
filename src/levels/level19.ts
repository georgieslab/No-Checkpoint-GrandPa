import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';
import { LEVEL_7 } from './level7.ts';
import { buildMicroLevel } from './world4Builder.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 19: ATOMIC SHRINKWAY (World 4 - MINI_SIZE)
 * Micro-Vent opener (Shrinker gate, spiked 1-tile vent, low laser limbo, Expander gate)
 * grafted onto the proven portal/dash sections of DIM-07.
 */
export const LEVEL_19: LevelData = buildMicroLevel({
  id: 'dim-19-atomic-shrinkway',
  dimensionName: 'DIM-19: ATOMIC SHRINKWAY',
  template: LEVEL_7,
  templatePanelPrefix: 'p7_',
  panelPrefix: 'p19_',
  templateEnemyPrefix: 'd7_',
  enemyPrefix: 'd19_',
  openerEndTx: 50,
  handoffTy: 22,
  ventTiles: 12,
  signs: [
    { x: tc(5), y: 26 * T - 26, text: 'WORLD 4: SIZE!\nGOLD GATE SHRINKS YOU.\nCRAWL THE SPIKE VENT!' },
    { x: tc(37), y: 24 * T - 40, text: 'CYAN GATE = BIG AGAIN!' },
  ],
});
