import Phaser from 'phaser';
import { PALETTE, PHYSICS } from '../constants.ts';
import { MEDIUM_TUNING, type DifficultyTuning } from '../state/difficulty.ts';
import type { TickInput } from '../state/input.ts';
import type { GravityZoneDef, PortalPanelDef, SizeZoneDef } from '../types/level.ts';
import { checkGravityZoneEntry } from './gravityMath.ts';
import { aabbOverlap, type Aabb } from './hazardMath.ts';
import { computeSafeResizedCenter, checkSizeZoneEntry, getBodySizeFor } from './sizeMath.ts';
import {
  createInitialPlayerMoveState,
  stepPlayerVelocity,
  type PlayerMoveState,
} from './playerMath.ts';
import {
  castPortalRay,
  tryComputePortalTeleport,
  type ActivePortal,
} from './portalMath.ts';

export interface RecordedTickFrame {
  input: TickInput;
  stompBounceHigh: boolean | null;
}

export type EchoMode = 'PARADOX_LETHAL' | 'PREV_RUN_GHOST';

/**
 * Deterministic temporal Echo Clone used by World 2 (`ruleTwist: 'ECHO_CLONE'`).
 *
 * - PARADOX_LETHAL: Hot-coral glitch echo spawned 216 ticks (3.60s) behind Grandpa once he
 *   starts moving, replaying the current attempt's exact inputs and private ghost portals.
 * - PREV_RUN_GHOST: Non-lethal faint cyan memory ghost replaying the previous attempt from tick 0.
 *
 * Never collides physically with Player's Arcade.Body — lethal checks use pure forgiving AABB overlap.
 */
export class EchoClone {
  readonly mode: EchoMode;
  private readonly scene: Phaser.Scene;
  private readonly solidGrid: Uint8Array;
  private readonly gridW: number;
  private readonly gridH: number;
  private readonly panels: readonly PortalPanelDef[];
  private readonly gravityZones: readonly GravityZoneDef[];
  private readonly sizeZones: readonly SizeZoneDef[];
  private readonly tuning: DifficultyTuning;

  private readonly carrier: Phaser.Physics.Arcade.Sprite;
  private readonly collider: Phaser.Physics.Arcade.Collider;
  private readonly visualSprite: Phaser.GameObjects.Sprite;
  private readonly glow: Phaser.GameObjects.Image | null;
  private readonly fxGraphics: Phaser.GameObjects.Graphics;

  private move: PlayerMoveState = createInitialPlayerMoveState();
  private wasOnGround = false;
  private active = false;
  private dissolved = false;
  private prevLeft = 0;
  private prevRight = 0;
  private prevTop = 0;
  private prevBottom = 0;

  private echoPortalA: ActivePortal | null = null;
  private echoPortalB: ActivePortal | null = null;
  private flickerTick = 0;

  constructor(
    scene: Phaser.Scene,
    tileLayer: Phaser.Tilemaps.TilemapLayer,
    solidGrid: Uint8Array,
    gridW: number,
    gridH: number,
    panels: readonly PortalPanelDef[],
    spawnX: number,
    spawnY: number,
    mode: EchoMode,
    gravityZones: readonly GravityZoneDef[] = [],
    sizeZones: readonly SizeZoneDef[] = [],
    tuning: DifficultyTuning = MEDIUM_TUNING
  ) {
    this.mode = mode;
    this.scene = scene;
    this.solidGrid = solidGrid;
    this.gridW = gridW;
    this.gridH = gridH;
    this.panels = panels;
    this.gravityZones = gravityZones;
    this.sizeZones = sizeZones;
    this.tuning = tuning;

    // Invisible unscaled 16x26 physics carrier (matches Player.ts verbatim)
    this.carrier = scene.physics.add.sprite(spawnX, spawnY, 'grandpa', 0);
    this.carrier.setVisible(false);
    this.carrier.setCollideWorldBounds(false);

    const body = this.body;
    body.setSize(PHYSICS.PLAYER_W, PHYSICS.PLAYER_H);
    body.setOffset(PHYSICS.PLAYER_OFFSET_X, PHYSICS.PLAYER_OFFSET_Y);
    body.setAllowGravity(false);
    body.setMaxVelocity(PHYSICS.MAX_TOTAL_SPEED, PHYSICS.MAX_TOTAL_SPEED);

    this.collider = scene.physics.add.collider(
      this.carrier,
      tileLayer,
      undefined,
      () => {
        if (this.active && this.tryTeleport()) {
          return false;
        }
        return true;
      },
      this
    );

    const isParadox = mode === 'PARADOX_LETHAL';
    this.visualSprite = scene.add.sprite(spawnX, spawnY + 13, 'grandpa', 0);
    this.visualSprite.setOrigin(0.5, 1);
    this.visualSprite.setDepth(isParadox ? 19 : 17);
    this.visualSprite.setTint(isParadox ? PALETTE.HOT_CORAL : PALETTE.PORTAL_A_LIGHT);
    this.visualSprite.setAlpha(isParadox ? 0.85 : 0.26);
    this.visualSprite.setVisible(false);

    this.glow = isParadox
      ? scene.add
          .image(spawnX, spawnY, 'glow-soft')
          .setScale(1.35)
          .setTint(PALETTE.HOT_CORAL)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setAlpha(0.24)
          .setVisible(false)
          .setDepth(18)
      : null;

    this.fxGraphics = scene.add.graphics().setDepth(isParadox ? 16 : 15);
    this.setBodyCenterExact(spawnX, spawnY);
    this.snapshotPrevBounds();
  }

  private get body(): Phaser.Physics.Arcade.Body {
    return this.carrier.body as Phaser.Physics.Arcade.Body;
  }

  private applyBodyDimensions(width: number, height: number): void {
    this.body.setSize(width, height, false);
    this.body.setOffset((32 - width) * 0.5, 32 - height);
  }

  private setBodyCenterExact(centerX: number, centerY: number): void {
    const spriteX = centerX;
    const spriteY = centerY - (this.body.offset.y + this.body.height * 0.5 - 16);
    this.body.reset(spriteX, spriteY);
    this.body.position.x += this.body.offset.x;
    this.body.position.y += this.body.offset.y;
    this.body.prev.copy(this.body.position);
    this.body.prevFrame.copy(this.body.position);
    this.body.updateCenter();
  }

  private snapshotPrevBounds(): void {
    this.prevLeft = this.body.left;
    this.prevRight = this.body.right;
    this.prevTop = this.body.top;
    this.prevBottom = this.body.bottom;
  }

  isActive(): boolean {
    return this.active;
  }

  reset(spawnX: number, spawnY: number): void {
    this.move = createInitialPlayerMoveState();
    this.wasOnGround = false;
    this.active = false;
    this.dissolved = false;
    this.echoPortalA = null;
    this.echoPortalB = null;
    this.flickerTick = 0;

    const dims = getBodySizeFor('NORMAL');
    this.applyBodyDimensions(dims.width, dims.height);
    this.setBodyCenterExact(spawnX, spawnY);
    this.body.setVelocity(0, 0);
    this.snapshotPrevBounds();

    this.visualSprite.setVisible(false);
    this.visualSprite.setOrigin(0.5, 1);
    this.visualSprite.setFlipY(false);
    this.visualSprite.setScale(1, 1);
    this.visualSprite.play('grandpa-idle', true);
    this.glow?.setVisible(false);
    this.fxGraphics.clear();
  }

  /** Draws converging hot-coral temporal rift ring at spawn while waiting for tick 216. */
  renderChargeRift(spawnX: number, spawnY: number, progress: number): void {
    if (this.mode !== 'PARADOX_LETHAL' || this.active) return;
    this.fxGraphics.clear();
    const clamped = Math.max(0, Math.min(1, progress));
    const r = 28 - clamped * 16;
    this.fxGraphics.lineStyle(2, PALETTE.HOT_CORAL, 0.45 + clamped * 0.45);
    this.fxGraphics.strokeCircle(spawnX, spawnY, r);
    this.fxGraphics.lineStyle(1, PALETTE.HOT_CORAL_LIGHT, 0.35 + clamped * 0.45);
    this.fxGraphics.strokeCircle(spawnX, spawnY, Math.max(4, r * 0.55));
  }

  activate(spawnX: number, spawnY: number): void {
    this.active = true;
    this.dissolved = false;
    this.setBodyCenterExact(spawnX, spawnY);
    this.body.setVelocity(0, 0);
    this.snapshotPrevBounds();
    this.visualSprite.setVisible(true);
    this.glow?.setVisible(true);
    this.fxGraphics.clear();

    const color = this.mode === 'PARADOX_LETHAL' ? PALETTE.HOT_CORAL : PALETTE.PORTAL_A_LIGHT;
    this.spawnPuff(spawnX, spawnY, color, this.mode === 'PARADOX_LETHAL' ? 12 : 6);
  }

  dissolve(): void {
    if (!this.active || this.dissolved) return;
    this.dissolved = true;
    this.active = false;
    const cx = this.body.center.x;
    const cy = this.body.center.y;
    this.visualSprite.setVisible(false);
    this.glow?.setVisible(false);
    this.fxGraphics.clear();
    this.spawnPuff(cx, cy, PALETTE.PORTAL_A_LIGHT, 8);
  }

  stepFrame(frame: RecordedTickFrame, dt: number): void {
    if (!this.active) return;

    this.tryTeleport();

    // Follow Chaos gravity & size zones faithfully
    const currBounds: Aabb = {
      left: this.body.left,
      right: this.body.right,
      top: this.body.top,
      bottom: this.body.bottom,
    };
    if (this.gravityZones.length > 0) {
      const nextG = checkGravityZoneEntry(currBounds, this.move.gravityDir, this.gravityZones);
      if (nextG !== null) {
        this.move.gravityDir = nextG;
        this.move.isJumpRising = false;
        this.move.coyoteTicks = 0;
        this.wasOnGround = false;
        if (this.move.dashTicksLeft === 0) {
          this.move.vy *= PHYSICS.GRAV_FLIP_DAMPING;
          this.body.setVelocityY(this.move.vy);
        }
      }
    }
    if (this.sizeZones.length > 0) {
      const nextS = checkSizeZoneEntry(currBounds, this.move.sizeMode, this.sizeZones);
      if (nextS !== null) {
        const res = computeSafeResizedCenter(
          currBounds,
          nextS,
          this.move.gravityDir,
          this.solidGrid,
          this.gridW,
          this.gridH
        );
        this.move.sizeMode = nextS;
        this.applyBodyDimensions(res.width, res.height);
        this.setBodyCenterExact(res.centerX, res.centerY);
        this.body.setVelocity(this.move.vx, this.move.vy);
        this.snapshotPrevBounds();
      }
    }

    const g = this.move.gravityDir;
    // Replay recorded enemy stomp bounce even if Grandpa already killed that enemy!
    if (frame.stompBounceHigh !== null) {
      this.move.dashTicksLeft = 0;
      this.move.isJumpRising = false;
      this.move.vy = g * (frame.stompBounceHigh ? -PHYSICS.STOMP_BOUNCE_HELD : -PHYSICS.STOMP_BOUNCE_TAP);
      this.move.hasDash = true;
      this.body.setVelocityY(this.move.vy);
    }

    // Fire echo's private ghost portals (never overwrites Grandpa's real portals!)
    if (frame.input.firePortalA) this.fireEchoPortal('A', frame.input.aimWorldX, frame.input.aimWorldY);
    if (frame.input.firePortalB) this.fireEchoPortal('B', frame.input.aimWorldX, frame.input.aimWorldY);

    this.snapshotPrevBounds();

    const body = this.body;
    const onGround =
      g === 1 ? body.blocked.down || body.touching.down : body.blocked.up || body.touching.up;
    const hitCeiling =
      g === 1 ? body.blocked.up || body.touching.up : body.blocked.down || body.touching.down;

    if ((body.blocked.left || body.blocked.right) && this.move.dashTicksLeft === 0) {
      this.move.vx = body.velocity.x;
    }
    if (onGround && this.move.vy * g > 0 && this.move.dashTicksLeft === 0) {
      this.move.vy = 0;
    }
    if (hitCeiling && this.move.vy * g < 0 && this.move.dashTicksLeft === 0) {
      this.move.vy = 0;
    }

    stepPlayerVelocity(
      this.move,
      frame.input,
      onGround,
      this.wasOnGround,
      hitCeiling,
      dt,
      this.tuning
    );
    this.wasOnGround = onGround;
    body.setVelocity(this.move.vx, this.move.vy);

    // Update visuals
    const baseScale = this.move.sizeMode === 'MINI' ? PHYSICS.MINI_VISUAL_SCALE : 1;
    this.flickerTick += 1;
    this.visualSprite.setOrigin(0.5, g === 1 ? 1 : 0);
    this.visualSprite.setFlipY(g === -1);
    this.visualSprite.setScale(baseScale, baseScale);
    this.visualSprite.setPosition(
      Math.round(body.center.x),
      Math.round(g === 1 ? body.bottom : body.top)
    );
    this.visualSprite.setFlipX(this.move.facing < 0);
    if (this.move.dashTicksLeft > 0) {
      this.visualSprite.play('grandpa-dash', true);
    } else if (!onGround) {
      this.visualSprite.play(this.move.vy * g < 0 ? 'grandpa-jump' : 'grandpa-fall', true);
    } else if (Math.abs(this.move.vx) > 22) {
      this.visualSprite.play('grandpa-run', true);
    } else {
      this.visualSprite.play('grandpa-idle', true);
    }

    if (this.mode === 'PARADOX_LETHAL') {
      const glitch = this.flickerTick % 4 < 2;
      this.visualSprite.setAlpha(glitch ? 0.92 : 0.72);
      this.glow?.setPosition(body.center.x, body.center.y);
      this.glow?.setScale(1.35 * baseScale);

      if (this.flickerTick % 3 === 0 && (this.move.dashTicksLeft > 0 || Math.hypot(this.move.vx, this.move.vy) > 380)) {
        const ghost = this.scene.add
          .image(this.visualSprite.x, this.visualSprite.y, 'grandpa', this.visualSprite.frame.name)
          .setOrigin(0.5, this.visualSprite.originY)
          .setFlipX(this.visualSprite.flipX)
          .setFlipY(this.visualSprite.flipY)
          .setScale(baseScale, baseScale)
          .setTint(PALETTE.HOT_CORAL)
          .setAlpha(0.32)
          .setDepth(18);
        this.scene.tweens.add({
          targets: ghost,
          alpha: 0,
          duration: 130,
          onComplete: () => ghost.destroy(),
        });
      }

      // Draw faint coral outlines for echo's private ghost portals
      this.fxGraphics.clear();
      if (this.echoPortalA) {
        this.fxGraphics.lineStyle(1.5, PALETTE.HOT_CORAL, 0.45);
        this.fxGraphics.strokeCircle(this.echoPortalA.x, this.echoPortalA.y, 12);
      }
      if (this.echoPortalB) {
        this.fxGraphics.lineStyle(1.5, PALETTE.HOT_CORAL_LIGHT, 0.45);
        this.fxGraphics.strokeCircle(this.echoPortalB.x, this.echoPortalB.y, 12);
      }
    }
  }

  private fireEchoPortal(type: 'A' | 'B', aimX: number, aimY: number): void {
    const other = type === 'A' ? this.echoPortalB : this.echoPortalA;
    const res = castPortalRay(
      this.body.center.x,
      this.body.center.y - 2,
      aimX,
      aimY,
      this.solidGrid,
      this.gridW,
      this.gridH,
      this.panels,
      other,
      this.tuning
    );
    if (!res.valid || !res.panelId || !res.orientation || res.portalX === undefined || res.portalY === undefined) {
      return;
    }
    const p: ActivePortal = {
      type,
      panelId: res.panelId,
      orientation: res.orientation,
      x: res.portalX,
      y: res.portalY,
    };
    if (type === 'A') this.echoPortalA = p;
    else this.echoPortalB = p;
  }

  private tryTeleport(): boolean {
    const prev: Aabb = {
      left: this.prevLeft,
      right: this.prevRight,
      top: this.prevTop,
      bottom: this.prevBottom,
    };
    const curr: Aabb = {
      left: this.body.left,
      right: this.body.right,
      top: this.body.top,
      bottom: this.body.bottom,
    };
    const dashSpd =
      this.move.sizeMode === 'MINI' ? this.tuning.miniDashSpeed : this.tuning.dashSpeed;
    const vx = this.move.dashTicksLeft > 0 ? this.move.dashDirX * dashSpd : this.move.vx;
    const vy = this.move.dashTicksLeft > 0 ? this.move.dashDirY * dashSpd : this.move.vy;

    const warp = tryComputePortalTeleport(
      prev,
      curr,
      vx,
      vy,
      this.echoPortalA,
      this.echoPortalB,
      this.move.portalCooldownTicks,
      this.move.gravityDir,
      this.tuning
    );
    if (!warp) return false;

    this.move.dashTicksLeft = 0;
    this.move.isJumpRising = false;
    this.move.vx = warp.outVx;
    this.move.vy = warp.outVy;
    this.move.portalCooldownTicks = PHYSICS.PORTAL_COOLDOWN_TICKS;
    if (Math.abs(warp.outVx) > 20) this.move.facing = warp.outVx > 0 ? 1 : -1;

    this.setBodyCenterExact(warp.centerX, warp.centerY);
    this.body.setVelocity(warp.outVx, warp.outVy);
    this.snapshotPrevBounds();
    return true;
  }

  /** Forgiving 10x16 lethal hitbox for PARADOX_LETHAL echo only. */
  overlapsLethal(playerBounds: Aabb): boolean {
    if (this.mode !== 'PARADOX_LETHAL' || !this.active) return false;
    const cx = this.body.center.x;
    const cy = this.body.center.y;
    const hw = this.tuning.echoHitboxW * 0.5;
    const hh = this.tuning.echoHitboxH * 0.5;
    return aabbOverlap(playerBounds, {
      left: cx - hw,
      right: cx + hw,
      top: cy - hh,
      bottom: cy + hh,
    });
  }

  private spawnPuff(x: number, y: number, color: number, count: number): void {
    const emitter = this.scene.add.particles(x, y, 'pixel-dot', {
      lifespan: 260,
      speed: { min: 40, max: 165 },
      scale: { start: 1.4, end: 0 },
      alpha: { start: 0.95, end: 0 },
      tint: [color, PALETTE.WHITE],
      quantity: count,
      emitting: false,
    });
    emitter.setDepth(28).explode(count);
    this.scene.time.delayedCall(300, () => emitter.destroy());
  }

  destroy(): void {
    this.collider.destroy();
    this.carrier.destroy();
    this.visualSprite.destroy();
    this.glow?.destroy();
    this.fxGraphics.destroy();
  }
}
