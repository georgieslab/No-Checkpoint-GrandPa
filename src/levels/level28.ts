import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';
import { LEVEL_15 } from './level15.ts';
import { buildChaosLevel } from './world5Builder.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 28: QUANTUM CONVERGENCE (World 5 — CHAOS: TIME + GRAVITY + SIZE)
 * All three twists active at once: Micro-Vent, reverse LEFT dash into anti-grav lift, and Echo!
 */
export const LEVEL_28: LevelData = buildChaosLevel({
  id: 'dim-28-quantum-convergence',
  dimensionName: 'DIM-28: QUANTUM CONVERGENCE',
  template: LEVEL_15,
  templatePanelPrefix: 'p15_',
  panelPrefix: 'p28_',
  templateEnemyPrefix: 'd15_',
  enemyPrefix: 'd28_',
  openerEndTx: 55,
  handoffTy: 22,
  enableEcho: true,
  limboOnTicks: 42,
  signs: [
    { x: tc(5), y: 26 * T - 26, text: 'TRIPLE CHAOS!\nTIME + GRAVITY + SIZE!' },
    { x: tc(37), y: 24 * T - 40, text: 'KEEP MOVING! ECHO IN 3.6s!' },
    { x: tc(173), y: 21 * T - 14, text: '← DASH LEFT THEN CEILING!' },
  ],
});
