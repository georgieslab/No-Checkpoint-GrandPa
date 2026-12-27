import { TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';
import { LEVEL_19 } from './level19.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

/**
 * DIMENSION 26: MICRO-PARADOX (World 5 — CHAOS: TIME + SIZE)
 * Shrinker Gate, 1-tile spiked Micro-Vent & low laser limbo chased by a tiny 3.6s Paradox Echo!
 */
export const LEVEL_26: LevelData = {
  ...LEVEL_19,
  id: 'dim-26-micro-paradox',
  dimensionName: 'DIM-26: MICRO-PARADOX',
  ruleTwist: 'CHAOS',
  enableEcho: true,
  portalPanels: LEVEL_19.portalPanels.map((p) => ({ ...p, id: p.id.replace('p19_', 'p26_') })),
  hazards: LEVEL_19.hazards.map((h) =>
    h.type === 'laser' && h.onTicks > 42 ? { ...h, onTicks: 42 } : h
  ),
  enemies: LEVEL_19.enemies.map((e) => ({ ...e, id: e.id.replace('d19_', 'd26_') })),
  signs: [
    { x: tc(5), y: 26 * T - 26, text: 'CHAOS: TIME + SIZE!\nYES, THE ECHO\nSHRINKS TOO!' },
    { x: tc(37), y: 24 * T - 40, text: 'GROW & KEEP MOVING!' },
  ],
};
