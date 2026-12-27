import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';
import { LEVEL_16 } from './level16.ts';
import { buildChaosLevel } from './world5Builder.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 27: WEIGHTLESS MICRO-VENT (World 5 — CHAOS: GRAVITY + SIZE)
 * Micro-Vent opener feeding directly into upside-down ceiling launch & twin inverted crawlers.
 */
export const LEVEL_27: LevelData = buildChaosLevel({
  id: 'dim-27-weightless-micro-vent',
  dimensionName: 'DIM-27: WEIGHTLESS MICRO-VENT',
  template: LEVEL_16,
  templatePanelPrefix: 'p16_',
  panelPrefix: 'p27_',
  templateEnemyPrefix: 'd16_',
  enemyPrefix: 'd27_',
  openerEndTx: 44,
  handoffTy: 22,
  enableEcho: false,
  signs: [
    { x: tc(5), y: 26 * T - 26, text: 'CHAOS: GRAVITY + SIZE!\nTINY NOW, INVERTED SOON!' },
    { x: tc(37), y: 24 * T - 40, text: 'GROW → POLARITY BAY!' },
    { x: tc(110), y: 22 * T - 14, text: 'FALL UP → LAUNCH RIGHT!' },
  ],
});
