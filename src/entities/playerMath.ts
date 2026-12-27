import { PHYSICS } from '../constants.ts';
import { HARD_TUNING, type DifficultyTuning } from '../state/difficulty.ts';
import type { TickInput } from '../state/input.ts';

export interface PlayerMoveState {
  vx: number;
  vy: number;
  gravityDir: 1 | -1;
  sizeMode: 'NORMAL' | 'MINI';
  coyoteTicks: number;
  jumpBufferTicks: number;
  isJumpRising: boolean;
  hasDash: boolean;
  dashTicksLeft: number;
  dashDirX: number;
  dashDirY: number;
  portalCooldownTicks: number;
  facing: 1 | -1;
}

export interface PlayerStepEvents {
  jumped: boolean;
  dashed: boolean;
  landed: boolean;
  rechargedDash: boolean;
}

export function createInitialPlayerMoveState(): PlayerMoveState {
  return {
    vx: 0,
    vy: 0,
    gravityDir: 1,
    sizeMode: 'NORMAL',
    coyoteTicks: 0,
    jumpBufferTicks: 0,
    isJumpRising: false,
    hasDash: true,
    dashTicksLeft: 0,
    dashDirX: 1,
    dashDirY: 0,
    portalCooldownTicks: 0,
    facing: 1,
  };
}

function approach(current: number, target: number, maxDelta: number): number {
  if (current < target) return Math.min(current + maxDelta, target);
  if (current > target) return Math.max(current - maxDelta, target);
  return target;
}

/**
 * Pure deterministic 60Hz movement step shared verbatim between Phaser Player.ts
 * and scripts/verify-level1.ts.
 */
export function stepPlayerVelocity(
  state: PlayerMoveState,
  input: TickInput,
  onGround: boolean,
  wasOnGround: boolean,
  hitCeiling: boolean,
  dt: number,
  tuning: DifficultyTuning = HARD_TUNING
): PlayerStepEvents {
  const events: PlayerStepEvents = {
    jumped: false,
    dashed: false,
    landed: false,
    rechargedDash: false,
  };

  if (state.portalCooldownTicks > 0) {
    state.portalCooldownTicks -= 1;
  }

  const g = state.gravityDir;
  const isMini = state.sizeMode === 'MINI';
  const maxRunSpeed = isMini ? tuning.miniRunSpeed : tuning.maxRunSpeed;
  const jumpSpeed = isMini ? tuning.miniJumpSpeed : tuning.jumpSpeed;
  const dashSpeed = isMini ? tuning.miniDashSpeed : tuning.dashSpeed;
  const moveX = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const moveY = (input.down ? 1 : 0) - (input.up ? 1 : 0);

  if (moveX !== 0 && state.dashTicksLeft === 0) {
    state.facing = moveX > 0 ? 1 : -1;
  }

  // Ground contact refreshes coyote time & air-dash charge.
  if (onGround && state.dashTicksLeft === 0) {
    if (!wasOnGround) {
      events.landed = true;
    }
    state.coyoteTicks = tuning.coyoteTicks;
    if (!state.hasDash) {
      state.hasDash = true;
      events.rechargedDash = true;
    }
    if (state.vy * g >= 0) {
      state.isJumpRising = false;
    }
  } else if (state.coyoteTicks > 0) {
    state.coyoteTicks -= 1;
  }

  // Jump buffering
  if (input.jumpJustPressed) {
    state.jumpBufferTicks = tuning.jumpBufferTicks;
  } else if (state.jumpBufferTicks > 0) {
    state.jumpBufferTicks -= 1;
  }

  // 8-direction Air-Dash (overrides current velocity immediately — critical for dash-out-of-portal!)
  if (input.dashJustPressed && state.hasDash && state.dashTicksLeft === 0) {
    let dx = moveX;
    let dy = moveY;
    if (dx === 0 && dy === 0) {
      dx = state.facing;
      dy = 0;
    }
    const len = Math.hypot(dx, dy);
    state.dashDirX = dx / len;
    state.dashDirY = dy / len;
    if (dx !== 0) state.facing = dx > 0 ? 1 : -1;

    state.hasDash = false;
    state.dashTicksLeft = tuning.dashTicks;
    state.isJumpRising = false;
    state.coyoteTicks = 0;
    state.jumpBufferTicks = 0;
    state.vx = state.dashDirX * dashSpeed;
    state.vy = state.dashDirY * dashSpeed;
    events.dashed = true;
    return events;
  }

  // Active Dash (zero gravity, locked burst velocity)
  if (state.dashTicksLeft > 0) {
    state.vx = state.dashDirX * dashSpeed;
    state.vy = state.dashDirY * dashSpeed;
    state.dashTicksLeft -= 1;
    if (state.dashTicksLeft === 0) {
      state.vx = state.dashDirX * PHYSICS.DASH_EXIT_X;
      const relDashY = state.dashDirY * g;
      if (relDashY < 0) {
        state.vy = g * Math.max(state.vy * g, PHYSICS.DASH_EXIT_UP_Y);
      } else if (relDashY > 0) {
        state.vy = g * Math.min(state.vy * g, 240);
      } else {
        state.vy = 0;
      }
      // If finishing dash on ground, recharge on the next landing tick.
    }
    return events;
  }

  // Jump execution (coyote + buffer)
  if (state.jumpBufferTicks > 0 && state.coyoteTicks > 0) {
    state.vy = -g * jumpSpeed;
    state.isJumpRising = true;
    state.coyoteTicks = 0;
    state.jumpBufferTicks = 0;
    events.jumped = true;
    if (!input.jumpHeld) {
      state.vy *= PHYSICS.JUMP_CUT_MULT;
      state.isJumpRising = false;
    }
  }

  // Variable jump height cut: strictly ONLY for player-initiated jumps (never portal launches or stomps!)
  if (input.jumpJustReleased && state.isJumpRising && state.vy * g < 0) {
    state.vy *= PHYSICS.JUMP_CUT_MULT;
    state.isJumpRising = false;
  }

  if (state.vy * g >= 0 || hitCeiling) {
    state.isJumpRising = false;
  }

  // Horizontal acceleration & momentum-preserving air drag
  if (onGround) {
    const targetVx = moveX * maxRunSpeed;
    if (moveX === 0) {
      state.vx = approach(state.vx, 0, PHYSICS.GROUND_DECEL * dt);
    } else if (state.vx !== 0 && Math.sign(moveX) !== Math.sign(state.vx)) {
      state.vx = approach(state.vx, targetVx, PHYSICS.GROUND_TURN_ACCEL * dt);
    } else if (Math.abs(state.vx) > maxRunSpeed) {
      state.vx = approach(state.vx, targetVx, PHYSICS.GROUND_DECEL * dt);
    } else {
      state.vx = approach(state.vx, targetVx, PHYSICS.GROUND_ACCEL * dt);
    }
  } else {
    if (Math.abs(state.vx) > maxRunSpeed) {
      // Never hard-clamp airborne horizontal speed above MAX_RUN_SPEED — preserves portal launches!
      if (moveX !== 0 && Math.sign(moveX) !== Math.sign(state.vx)) {
        state.vx = approach(state.vx, moveX * maxRunSpeed, PHYSICS.AIR_BRAKE_ACCEL * dt);
      } else {
        state.vx = approach(
          state.vx,
          Math.sign(state.vx) * maxRunSpeed,
          PHYSICS.LAUNCH_AIR_DRAG * dt
        );
      }
    } else if (moveX === 0) {
      state.vx = approach(state.vx, 0, PHYSICS.AIR_DECEL * dt);
    } else {
      state.vx = approach(state.vx, moveX * maxRunSpeed, PHYSICS.AIR_ACCEL * dt);
    }
  }

  // Asymmetric gravity for crisp jump arc
  const gravity =
    state.vy * g < 0 && input.jumpHeld && state.isJumpRising
      ? PHYSICS.GRAVITY_RISE
      : PHYSICS.GRAVITY_FALL;
  state.vy += g * gravity * dt;
  if (state.vy * g > PHYSICS.MAX_FALL_SPEED) {
    state.vy = g * PHYSICS.MAX_FALL_SPEED;
  }

  // Clamp safety speed cap
  if (Math.abs(state.vx) > PHYSICS.MAX_TOTAL_SPEED) {
    state.vx = Math.sign(state.vx) * PHYSICS.MAX_TOTAL_SPEED;
  }

  return events;
}
