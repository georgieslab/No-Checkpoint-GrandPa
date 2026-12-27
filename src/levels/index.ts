import type { LevelData } from '../types/level.ts';
import { LEVEL_1 } from './level1.ts';
import { LEVEL_2 } from './level2.ts';
import { LEVEL_3 } from './level3.ts';
import { LEVEL_4 } from './level4.ts';
import { LEVEL_5 } from './level5.ts';
import { LEVEL_6 } from './level6.ts';
import { LEVEL_7 } from './level7.ts';
import { LEVEL_8 } from './level8.ts';
import { LEVEL_9 } from './level9.ts';
import { LEVEL_10 } from './level10.ts';
import { LEVEL_11 } from './level11.ts';
import { LEVEL_12 } from './level12.ts';
import { LEVEL_13 } from './level13.ts';
import { LEVEL_14 } from './level14.ts';
import { LEVEL_15 } from './level15.ts';
import { LEVEL_16 } from './level16.ts';
import { LEVEL_17 } from './level17.ts';
import { LEVEL_18 } from './level18.ts';
import { LEVEL_19 } from './level19.ts';
import { LEVEL_20 } from './level20.ts';
import { LEVEL_21 } from './level21.ts';
import { LEVEL_22 } from './level22.ts';
import { LEVEL_23 } from './level23.ts';
import { LEVEL_24 } from './level24.ts';
import { LEVEL_25 } from './level25.ts';
import { LEVEL_26 } from './level26.ts';
import { LEVEL_27 } from './level27.ts';
import { LEVEL_28 } from './level28.ts';
import { LEVEL_29 } from './level29.ts';
import { LEVEL_30 } from './level30.ts';

export interface WorldDef {
  index: number;
  name: string;
  shortTab: string;
  twistBanner: string;
  levels: readonly LevelData[];
}

export const WORLD_1_NAME = 'WORLD 1: PORTAL BASICS';
export const WORLD_2_NAME = 'WORLD 2: TIME — ECHO CLONE';
export const WORLD_3_NAME = 'WORLD 3: GRAVITY — INVERSION';
export const WORLD_4_NAME = 'WORLD 4: SIZE — ATOMIC MINI';
export const WORLD_5_NAME = 'WORLD 5: CHAOS & HOME';

export const WORLD_4_LEVELS: readonly LevelData[] = [
  LEVEL_19,
  LEVEL_20,
  LEVEL_21,
  LEVEL_22,
  LEVEL_23,
  LEVEL_24,
];

export const WORLD_5_LEVELS: readonly LevelData[] = [
  LEVEL_25,
  LEVEL_26,
  LEVEL_27,
  LEVEL_28,
  LEVEL_29,
  LEVEL_30,
];

export const WORLD_1_LEVELS: readonly LevelData[] = [
  LEVEL_1,
  LEVEL_2,
  LEVEL_3,
  LEVEL_4,
  LEVEL_5,
  LEVEL_6,
];

export const WORLD_2_LEVELS: readonly LevelData[] = [
  LEVEL_7,
  LEVEL_8,
  LEVEL_9,
  LEVEL_10,
  LEVEL_11,
  LEVEL_12,
];

export const WORLD_3_LEVELS: readonly LevelData[] = [
  LEVEL_13,
  LEVEL_14,
  LEVEL_15,
  LEVEL_16,
  LEVEL_17,
  LEVEL_18,
];

export const WORLDS: readonly WorldDef[] = [
  {
    index: 1,
    name: WORLD_1_NAME,
    shortTab: 'W1: PORTALS',
    twistBanner: 'PURE PORTAL + DASH PRECISION   •   NO CHECKPOINTS',
    levels: WORLD_1_LEVELS,
  },
  {
    index: 2,
    name: WORLD_2_NAME,
    shortTab: 'W2: TIME',
    twistBanner: 'TWIST: ECHO WAITS FOR FIRST MOVE, THEN CHASES 3.6s BEHIND!',
    levels: WORLD_2_LEVELS,
  },
  {
    index: 3,
    name: WORLD_3_NAME,
    shortTab: 'W3: GRAVITY',
    twistBanner: 'TWIST: ANTI-GRAV FIELDS FLIP FLOOR & CEILING POLARITY!',
    levels: WORLD_3_LEVELS,
  },
  {
    index: 4,
    name: WORLD_4_NAME,
    shortTab: 'W4: SIZE',
    twistBanner: 'TWIST: ATOMIC GATES SHRINK GRANDPA TO 0.5x FOR MICRO-VENTS!',
    levels: WORLD_4_LEVELS,
  },
  {
    index: 5,
    name: WORLD_5_NAME,
    shortTab: 'W5: CHAOS',
    twistBanner: 'TWIST: TIME + GRAVITY + SIZE COMBOS  •  DIM-30: HOME (QUIET)',
    levels: WORLD_5_LEVELS,
  },
];

export const ALL_LEVELS: readonly LevelData[] = [
  ...WORLD_1_LEVELS,
  ...WORLD_2_LEVELS,
  ...WORLD_3_LEVELS,
  ...WORLD_4_LEVELS,
  ...WORLD_5_LEVELS,
];
export const ALL_LEVEL_IDS: readonly string[] = ALL_LEVELS.map((l) => l.id);
export const WORLD_1_LEVEL_IDS: readonly string[] = WORLD_1_LEVELS.map((l) => l.id);

export function getLevelById(id: string): LevelData {
  return ALL_LEVELS.find((l) => l.id === id) ?? LEVEL_1;
}

export function getLevelIndex(id: string): number {
  const idx = ALL_LEVELS.findIndex((l) => l.id === id);
  return idx >= 0 ? idx : 0;
}

export function getNextLevel(id: string): LevelData | null {
  const idx = ALL_LEVELS.findIndex((l) => l.id === id);
  if (idx < 0 || idx + 1 >= ALL_LEVELS.length) return null;
  return ALL_LEVELS[idx + 1];
}

export function getWorldIndexForLevel(levelId: string): number {
  for (let i = 0; i < WORLDS.length; i++) {
    if (WORLDS[i].levels.some((l) => l.id === levelId)) return i;
  }
  return 0;
}
