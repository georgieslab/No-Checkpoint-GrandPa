import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';
import { LEVEL_18 } from './level18.ts';
import { buildChaosLevel } from './world5Builder.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 29: SINGULARITY GAUNTLET (World 5 — FULL CHAOS FINALE)
 * Every verb and every twist combined before heading HOME.
 */
export const LEVEL_29: LevelData = buildChaosLevel({
  id: 'dim-29-singularity-gauntlet',
  dimensionName: 'DIM-29: SINGULARITY GAUNTLET',
  template: LEVEL_18,
  templatePanelPrefix: 'p18_',
  panelPrefix: 'p29_',
  templateEnemyPrefix: 'd18_',
  enemyPrefix: 'd29_',
  openerEndTx: 56,
  handoffTy: 22,
  enableEcho: true,
  limboOnTicks: 40,
  signs: [
    { x: tc(5), y: 26 * T - 26, text: 'DIM-29: SINGULARITY!\nONE LAST RIFT BEFORE HOME!' },
    { x: tc(37), y: 24 * T - 40, text: 'ALL THREE TWISTS LIVE!' },
    { x: tc(366), y: 21 * T - 14, text: 'HOME IS JUST THROUGH\nTHIS LAST GATE, GRAMPS.' },
  ],
});
