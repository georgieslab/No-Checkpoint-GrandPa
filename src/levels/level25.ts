import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';
import { LEVEL_13 } from './level13.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 25: PARADOX INVERSION (World 5 — CHAOS: TIME + GRAVITY)
 * 3.6s Paradox Echo chases Grandpa across inverted ceilings and upside-down launches!
 */
export const LEVEL_25: LevelData = {
  ...LEVEL_13,
  id: 'dim-25-paradox-inversion',
  dimensionName: 'DIM-25: PARADOX INVERSION',
  ruleTwist: 'CHAOS',
  enableEcho: true,
  portalPanels: LEVEL_13.portalPanels.map((p) => ({ ...p, id: p.id.replace('p13_', 'p25_') })),
  hazards: LEVEL_13.hazards.map((h) =>
    h.type === 'laser' && h.onTicks > 42 ? { ...h, onTicks: 42 } : h
  ),
  enemies: LEVEL_13.enemies.map((e) => ({ ...e, id: e.id.replace('d13_', 'd25_') })),
  signs: [
    { x: tc(8), y: 26 * T - 26, text: 'WORLD 5: CHAOS!\nTIME + GRAVITY!\nECHO FLIPS TOO!' },
    { x: tc(114), y: 22 * T - 14, text: 'FALL UP → LAUNCH RIGHT!' },
    { x: tc(228), y: 6 * T + 44, text: 'STOMP IT FROM BELOW!' },
    { x: tc(299), y: 21 * T - 14, text: 'OUTRUN YOUR UPSIDE-DOWN SELF!' },
  ],
};
