import { PHYSICS } from '../constants.ts';

export type DifficultyMode = 'medium' | 'hard';

export interface DifficultyTuning {
  mode: DifficultyMode;
  label: string;
  checkpointsEnabled: boolean;
  maxRunSpeed: number;
  miniRunSpeed: number;
  jumpSpeed: number;
  miniJumpSpeed: number;
  coyoteTicks: number;
  jumpBufferTicks: number;
  dashSpeed: number;
  miniDashSpeed: number;
  dashTicks: number;
  portalEdgeEps: number;
  portalEntryHalfSpan: number;
  maxPortalRange: number;
  downPortalMaxExitVy: number | null;
  spikeEndInset: number;
  spikeTipTrim: number;
  sawPeriodMult: number;
  sawHalfHitbox: number;
  laserPeriodMult: number;
  laserOnMult: number;
  laserWarnBonusTicks: number;
  enemySpeed: number;
  stompMarginPx: number;
  stompVyGrace: number;
  echoDelayTicks: number;
  echoHitboxW: number;
  echoHitboxH: number;
}

export const MEDIUM_TUNING: DifficultyTuning = {
  mode: 'medium',
  label: 'MEDIUM',
  checkpointsEnabled: true,
  maxRunSpeed: 250,
  miniRunSpeed: 276,
  jumpSpeed: 505,
  miniJumpSpeed: 530,
  coyoteTicks: 11, // ~183ms
  jumpBufferTicks: 11, // ~183ms
  dashSpeed: 550,
  miniDashSpeed: 580,
  dashTicks: 12, // 200ms
  portalEdgeEps: 22, // generous magnet snapping onto riveted panels
  portalEntryHalfSpan: 24,
  maxPortalRange: 1200,
  downPortalMaxExitVy: 340, // calmer downward exit for easy sideways dash reaction
  spikeEndInset: 8,
  spikeTipTrim: 8,
  sawPeriodMult: 1.55,
  sawHalfHitbox: 6, // forgiving 12x12 core
  laserPeriodMult: 1.45,
  laserOnMult: 0.72,
  laserWarnBonusTicks: 15,
  enemySpeed: 95,
  stompMarginPx: 16,
  stompVyGrace: 60,
  echoDelayTicks: 360, // 6.00s head start
  echoHitboxW: 8,
  echoHitboxH: 14,
};

export const HARD_TUNING: DifficultyTuning = {
  mode: 'hard',
  label: 'HARD',
  checkpointsEnabled: false,
  maxRunSpeed: PHYSICS.MAX_RUN_SPEED,
  miniRunSpeed: PHYSICS.MINI_RUN_SPEED,
  jumpSpeed: PHYSICS.JUMP_SPEED,
  miniJumpSpeed: PHYSICS.MINI_JUMP_SPEED,
  coyoteTicks: PHYSICS.COYOTE_TICKS,
  jumpBufferTicks: PHYSICS.JUMP_BUFFER_TICKS,
  dashSpeed: PHYSICS.DASH_SPEED,
  miniDashSpeed: PHYSICS.MINI_DASH_SPEED,
  dashTicks: PHYSICS.DASH_TICKS,
  portalEdgeEps: 6,
  portalEntryHalfSpan: PHYSICS.PORTAL_ENTRY_HALF_SPAN,
  maxPortalRange: PHYSICS.MAX_PORTAL_RANGE,
  downPortalMaxExitVy: null,
  spikeEndInset: 5,
  spikeTipTrim: 6,
  sawPeriodMult: 1,
  sawHalfHitbox: 9,
  laserPeriodMult: 1,
  laserOnMult: 1,
  laserWarnBonusTicks: 0,
  enemySpeed: PHYSICS.ENEMY_SPEED,
  stompMarginPx: 10,
  stompVyGrace: 30,
  echoDelayTicks: PHYSICS.ECHO_DELAY_TICKS,
  echoHitboxW: PHYSICS.ECHO_HITBOX_W,
  echoHitboxH: PHYSICS.ECHO_HITBOX_H,
};

export function getDifficultyTuning(mode: DifficultyMode): DifficultyTuning {
  return mode === 'hard' ? HARD_TUNING : MEDIUM_TUNING;
}

const STORAGE_KEY = 'no_checkpoints_grandpa_difficulty_v1';

export function loadDifficulty(): DifficultyMode {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 'medium';
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === 'hard' ? 'hard' : 'medium';
  } catch {
    return 'medium';
  }
}

export function saveDifficulty(mode: DifficultyMode): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, mode);
    }
  } catch {
    // Ignore storage errors silently.
  }
}

export function toggleDifficulty(): DifficultyMode {
  const next: DifficultyMode = loadDifficulty() === 'medium' ? 'hard' : 'medium';
  saveDifficulty(next);
  return next;
}
