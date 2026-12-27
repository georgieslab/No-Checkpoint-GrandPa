import Phaser from 'phaser';
import { PALETTE, PHYSICS } from '../constants.ts';
import { MEDIUM_TUNING, type DifficultyTuning } from '../state/difficulty.ts';
import type { TickInput } from '../state/input.ts';
import { sfx } from '../audio/sfx.ts';
import {
  createInitialPlayerMoveState,
  stepPlayerVelocity,
  type PlayerMoveState,
} from './playerMath.ts';
import type { Aabb } from './hazardMath.ts';
import { computeSafeResizedCenter, getBodySizeFor } from './sizeMath.ts';
import type { SizeMode } from '../types/level.ts';

export class Player {
  /** Invisible unscaled Arcade Physics carrier — guarantees hitbox stays strictly 16x26! */
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  /** Dedicated visual sprite anchored at boots for hitbox-safe squash & stretch. */
  private readonly visualSprite: Phaser.GameObjects.Sprite;
  readonly gun: Phaser.GameObjects.Image;
  private readonly muzzleFlash: Phaser.GameObjects.Star;
  private readonly scene: Phaser.Scene;
  private readonly tuning: DifficultyTuning;
  private readonly dashTrailEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly leakEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly dashPackGlow: Phaser.GameObjects.Rectangle;

  move: PlayerMoveState = createInitialPlayerMoveState();
  alive = true;
  wasOnGround = false;

  prevLeft = 0;
  prevRight = 0;
  prevTop = 0;
  prevBottom = 0;

  private leakCounter = 0;
  private stepCounter = 0;
  private ghostCounter = 0;
  private gunRecoilTicks = 0;
  private muzzleFlashTicks = 0;
  private squashX = 1;
  private squashY = 1;
  private preLandVy = 0;
  private solidGrid: Uint8Array | undefined;
  private gridW = 0;
  private gridH = 0;

  setLevelGrid(solidGrid: Uint8Array, gridW: number, gridH: number): void {
    this.solidGrid = solidGrid;
    this.gridW = gridW;
    this.gridH = gridH;
  }

  private get baseScale(): number {
    return this.move.sizeMode === 'MINI' ? PHYSICS.MINI_VISUAL_SCALE : 1;
  }

  private applyBodyDimensions(width: number, height: number): void {
    this.body.setSize(width, height, false);
    this.body.setOffset((32 - width) * 0.5, 32 - height);
  }

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    tuning: DifficultyTuning = MEDIUM_TUNING
  ) {
    this.scene = scene;
    this.tuning = tuning;

    // Physics carrier (never scaled!)
    this.sprite = scene.physics.add.sprite(x, y, 'grandpa', 0);
    this.sprite.setVisible(false);
    this.sprite.setCollideWorldBounds(false);

    const body = this.body;
    body.setSize(PHYSICS.PLAYER_W, PHYSICS.PLAYER_H);
    body.setOffset(PHYSICS.PLAYER_OFFSET_X, PHYSICS.PLAYER_OFFSET_Y);
    body.setAllowGravity(false);
    body.setMaxVelocity(PHYSICS.MAX_TOTAL_SPEED, PHYSICS.MAX_TOTAL_SPEED);

    // Visual sprite (boot-anchored at origin 0.5, 1 for crisp squash & stretch)
    this.visualSprite = scene.add.sprite(x, y + 13, 'grandpa', 0);
    this.visualSprite.setOrigin(0.5, 1);
    this.visualSprite.setDepth(20);

    this.gun = scene.add.image(x, y, 'grandpa-gun');
    this.gun.setOrigin(0.24, 0.45);
    this.gun.setDepth(22);

    this.muzzleFlash = scene.add.star(x, y, 4, 2, 7, PALETTE.WHITE, 1);
    this.muzzleFlash.setVisible(false).setDepth(24);

    this.dashPackGlow = scene.add.rectangle(x, y, 5, 10, PALETTE.PORTAL_A, 0.9);
    this.dashPackGlow.setDepth(21);

    this.dashTrailEmitter = scene.add.particles(0, 0, 'pixel-dot', {
      lifespan: 220,
      speed: { min: 15, max: 60 },
      scale: { start: 1.5, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: [PALETTE.PORTAL_A, PALETTE.WHITE],
      emitting: false,
    });
    this.dashTrailEmitter.setDepth(18);

    this.leakEmitter = scene.add.particles(0, 0, 'pixel-dot', {
      lifespan: 360,
      speedY: { min: 18, max: 45 },
      speedX: { min: -12, max: 12 },
      scale: { start: 0.9, end: 0.2 },
      alpha: { start: 0.78, end: 0 },
      tint: [PALETTE.PORTAL_A, PALETTE.PORTAL_A_LIGHT],
      emitting: false,
    });
    this.leakEmitter.setDepth(17);

    this.setBodyCenterExact(x, y);
    this.snapshotPrevBounds();
    this.syncVisuals(x + 80, y);
  }

  get body(): Phaser.Physics.Arcade.Body {
    return this.sprite.body as Phaser.Physics.Arcade.Body;
  }

  get x(): number {
    return this.body.center.x;
  }

  get y(): number {
    return this.body.center.y;
  }

  getBoundsAabb(): Aabb {
    return {
      left: this.body.left,
      right: this.body.right,
      top: this.body.top,
      bottom: this.body.bottom,
    };
  }

  getPrevBoundsAabb(): Aabb {
    return {
      left: this.prevLeft,
      right: this.prevRight,
      top: this.prevTop,
      bottom: this.prevBottom,
    };
  }

  snapshotPrevBounds(): void {
    this.prevLeft = this.body.left;
    this.prevRight = this.body.right;
    this.prevTop = this.body.top;
    this.prevBottom = this.body.bottom;
  }

  getGunOrigin(): { x: number; y: number } {
    return {
      x: this.body.center.x,
      y: this.body.center.y - 2 * this.move.gravityDir * this.baseScale,
    };
  }

  private setBodyCenterExact(centerX: number, centerY: number): void {
    // 32x32 sprite centered at (spriteX, spriteY) -> top-left is (spriteX - 16, spriteY - 16).
    // Body offset is (8, 6) and size is (16, 26) -> body center is (spriteX, spriteY + 3).
    const spriteX = centerX;
    const spriteY = centerY - (this.body.offset.y + this.body.height * 0.5 - 16);
    this.body.reset(spriteX, spriteY);
    // Phaser 3 Dynamic Body.reset() omits body.offset when setting body.position from getTopLeft().
    this.body.position.x += this.body.offset.x;
    this.body.position.y += this.body.offset.y;
    this.body.prev.copy(this.body.position);
    this.body.prevFrame.copy(this.body.position);
    this.body.updateCenter();
  }

  reset(spawnX: number, spawnY: number, startSize: SizeMode = 'NORMAL'): void {
    this.alive = true;
    this.move = createInitialPlayerMoveState();
    this.move.sizeMode = startSize;
    const dims = getBodySizeFor(startSize);
    this.applyBodyDimensions(dims.width, dims.height);
    this.wasOnGround = false;
    this.squashX = 1;
    this.squashY = 1;
    this.gunRecoilTicks = 0;
    this.muzzleFlashTicks = 0;
    this.stepCounter = 0;
    this.ghostCounter = 0;
    this.preLandVy = 0;

    this.visualSprite.setVisible(true);
    this.visualSprite.clearTint();
    this.visualSprite.setOrigin(0.5, 1);
    this.visualSprite.setFlipX(false);
    this.visualSprite.setFlipY(false);
    this.visualSprite.setScale(1, 1);
    this.visualSprite.play('grandpa-idle', true);
    this.setBodyCenterExact(spawnX, spawnY);
    this.body.setVelocity(0, 0);

    this.gun.setVisible(true);
    this.muzzleFlash.setVisible(false);
    this.dashPackGlow.setVisible(true);
    this.snapshotPrevBounds();
    this.syncVisuals(spawnX + 80, spawnY);
  }

  triggerGunRecoil(color: number): void {
    this.gunRecoilTicks = 4;
    this.muzzleFlashTicks = 3;
    this.muzzleFlash.setFillStyle(color, 1);
    this.muzzleFlash.setVisible(true);
    this.muzzleFlash.setRotation(Math.random() * Math.PI);
  }

  step(input: TickInput, dt: number): void {
    if (!this.alive) return;

    const body = this.body;
    const g = this.move.gravityDir;
    const onGround =
      g === 1 ? body.blocked.down || body.touching.down : body.blocked.up || body.touching.up;
    const hitCeiling =
      g === 1 ? body.blocked.up || body.touching.up : body.blocked.down || body.touching.down;

    if (!onGround && this.move.vy * g > 0) {
      this.preLandVy = Math.abs(this.move.vy);
    }

    // Sync velocities from any collision resolution that occurred since last step.
    if (body.blocked.left || body.blocked.right) {
      if (this.move.dashTicksLeft === 0) {
        this.move.vx = body.velocity.x;
      }
    }
    if (onGround && this.move.vy * g > 0 && this.move.dashTicksLeft === 0) {
      this.move.vy = 0;
    }
    if (hitCeiling && this.move.vy * g < 0 && this.move.dashTicksLeft === 0) {
      this.move.vy = 0;
    }

    const events = stepPlayerVelocity(
      this.move,
      input,
      onGround,
      this.wasOnGround,
      hitCeiling,
      dt,
      this.tuning
    );
    this.wasOnGround = onGround;

    body.setVelocity(this.move.vx, this.move.vy);

    const feetY = g === 1 ? body.bottom : body.top;

    if (events.jumped) {
      sfx.playJump();
      this.squashX = 0.8;
      this.squashY = 1.22;
      this.spawnDustBurst(body.center.x, feetY, PALETTE.COAT_SHADE, 6);
    }
    if (events.landed && !events.jumped) {
      sfx.playLand(this.preLandVy);
      const amt = Math.min(1, this.preLandVy / 520);
      this.squashX = 1 + 0.24 * amt;
      this.squashY = 1 - 0.2 * amt;
      this.spawnDustBurst(body.center.x, feetY, PALETTE.TILE_HIGHLIGHT, 5);
      this.preLandVy = 0;
    }
    if (events.dashed) {
      sfx.playDash();
      this.squashX = 1.26;
      this.squashY = 0.78;
      this.dashTrailEmitter.emitParticleAt(body.center.x, body.center.y, 12);
    }
    if (events.rechargedDash) {
      sfx.playDashRecharge();
      this.spawnDustBurst(body.center.x, feetY - 4 * g, PALETTE.PORTAL_A, 8);
    }

    // Subtle grounded footsteps & dust puffs
    if (onGround && Math.abs(this.move.vx) > 120) {
      this.stepCounter += 1;
      if (this.stepCounter >= 11) {
        this.stepCounter = 0;
        sfx.playStep();
        this.spawnDustBurst(body.center.x - this.move.facing * 4, feetY, PALETTE.TILE_HIGHLIGHT, 2);
      }
    } else {
      this.stepCounter = 8;
    }

    // Ghost afterimage trails during air-dash OR Mach portal momentum flight!
    const speed = Math.hypot(this.move.vx, this.move.vy);
    if (this.move.dashTicksLeft > 0 || speed > 430) {
      this.ghostCounter += 1;
      if (this.ghostCounter % 2 === 0) {
        this.spawnGhost(this.move.dashTicksLeft > 0 ? PALETTE.PORTAL_A : PALETTE.PORTAL_A_LIGHT);
      }
      if (this.move.dashTicksLeft > 0) {
        this.dashTrailEmitter.emitParticleAt(body.center.x, body.center.y, 2);
      }
    } else {
      this.ghostCounter = 0;
    }

    this.syncVisuals(input.aimWorldX, input.aimWorldY);
  }

  applyPortalExit(centerX: number, centerY: number, outVx: number, outVy: number): void {
    this.move.dashTicksLeft = 0;
    this.move.isJumpRising = false;
    this.move.vx = outVx;
    this.move.vy = outVy;
    this.move.portalCooldownTicks = PHYSICS.PORTAL_COOLDOWN_TICKS;
    if (Math.abs(outVx) > 20) {
      this.move.facing = outVx > 0 ? 1 : -1;
    }

    // Punchy exit stretch oriented along launch vector
    if (Math.abs(outVx) >= Math.abs(outVy)) {
      this.squashX = 1.28;
      this.squashY = 0.76;
    } else {
      this.squashX = 0.78;
      this.squashY = 1.26;
    }

    this.setBodyCenterExact(centerX, centerY);
    this.body.setVelocity(outVx, outVy);
    this.snapshotPrevBounds();
    this.spawnGhost(PALETTE.PORTAL_A);
  }

  applySizeChange(newSize: SizeMode): void {
    if (this.move.sizeMode === newSize) return;
    const res = computeSafeResizedCenter(
      this.getBoundsAabb(),
      newSize,
      this.move.gravityDir,
      this.solidGrid,
      this.gridW,
      this.gridH
    );
    this.move.sizeMode = newSize;
    this.applyBodyDimensions(res.width, res.height);
    this.setBodyCenterExact(res.centerX, res.centerY);
    this.body.setVelocity(this.move.vx, this.move.vy);
    this.snapshotPrevBounds();
    if (newSize === 'MINI') {
      this.squashX = 1.34;
      this.squashY = 0.68;
    } else {
      this.squashX = 0.74;
      this.squashY = 1.32;
    }
    sfx.playSizeShift(newSize);
    this.spawnDustBurst(this.body.center.x, this.body.center.y, newSize === 'MINI' ? 0xffe66d : 0x90e0ef, 10);
  }

  applyGravityFlip(newDir: 1 | -1): void {
    if (this.move.gravityDir === newDir) return;
    this.move.gravityDir = newDir;
    this.move.isJumpRising = false;
    this.move.coyoteTicks = 0;
    this.wasOnGround = false;
    if (this.move.dashTicksLeft === 0) {
      this.move.vy *= PHYSICS.GRAV_FLIP_DAMPING;
      this.body.setVelocityY(this.move.vy);
    }
    this.squashX = 0.78;
    this.squashY = 1.28;
    sfx.playGravityFlip(newDir);
    const fxColor = newDir === -1 ? 0xc77dff : 0x2ec4b6;
    this.spawnDustBurst(this.body.center.x, this.body.center.y, fxColor, 10);
  }

  applyStompBounce(holdHigh: boolean, bounceDir: 1 | -1 = 1): void {
    this.move.dashTicksLeft = 0;
    this.move.isJumpRising = false;
    this.move.vy = bounceDir * (holdHigh ? -PHYSICS.STOMP_BOUNCE_HELD : -PHYSICS.STOMP_BOUNCE_TAP);
    this.move.hasDash = true;
    this.squashX = 0.76;
    this.squashY = 1.28;
    this.body.setVelocityY(this.move.vy);
    const feetY = bounceDir === 1 ? this.body.bottom : this.body.top;
    this.spawnDustBurst(this.body.center.x, feetY, PALETTE.SHELL_LIGHT, 10);
  }

  playDeath(): void {
    this.alive = false;
    const g = this.move.gravityDir;
    this.body.setVelocity(0, 0);
    this.visualSprite.clearTint();
    this.visualSprite.setScale(1.12 * this.baseScale, 1.12 * this.baseScale);
    this.visualSprite.setOrigin(0.5, g === 1 ? 1 : 0);
    this.visualSprite.setFlipY(g === -1);
    this.visualSprite.setPosition(this.body.center.x, g === 1 ? this.body.bottom : this.body.top);
    this.visualSprite.play('grandpa-death', true);
    this.gun.setVisible(false);
    this.muzzleFlash.setVisible(false);
    this.dashPackGlow.setVisible(false);
    this.spawnDustBurst(this.body.center.x, this.body.center.y, PALETTE.HOT_CORAL, 20);
  }

  private spawnGhost(tint: number): void {
    const ghost = this.scene.add.image(
      this.visualSprite.x,
      this.visualSprite.y,
      'grandpa',
      this.visualSprite.frame.name
    );
    ghost.setOrigin(0.5, this.visualSprite.originY);
    ghost.setFlipX(this.visualSprite.flipX);
    ghost.setFlipY(this.visualSprite.flipY);
    ghost.setScale(this.squashX * this.baseScale, this.squashY * this.baseScale);
    ghost.setTint(tint);
    ghost.setAlpha(0.45);
    ghost.setDepth(18);
    this.scene.tweens.add({
      targets: ghost,
      alpha: 0,
      duration: 165,
      ease: 'Quad.easeOut',
      onComplete: () => ghost.destroy(),
    });
  }

  private spawnDustBurst(x: number, y: number, color: number, count: number): void {
    const emitter = this.scene.add.particles(x, y, 'pixel-dot', {
      lifespan: 260,
      speed: { min: 45, max: 185 },
      scale: { start: 1.4, end: 0 },
      alpha: { start: 0.95, end: 0 },
      tint: [color, PALETTE.WHITE],
      quantity: count,
      emitting: false,
    });
    emitter.setDepth(30);
    emitter.explode(count);
    this.scene.time.delayedCall(320, () => emitter.destroy());
  }

  private syncVisuals(aimWorldX: number, aimWorldY: number): void {
    const body = this.body;
    const g = this.move.gravityDir;
    const onGround =
      g === 1 ? body.blocked.down || body.touching.down : body.blocked.up || body.touching.up;

    // Ease squash & stretch smoothly back to (1, 1)
    this.squashX += (1 - this.squashX) * 0.24;
    this.squashY += (1 - this.squashY) * 0.24;

    this.visualSprite.setOrigin(0.5, g === 1 ? 1 : 0);
    this.visualSprite.setFlipY(g === -1);
    this.visualSprite.setPosition(
      Math.round(body.center.x),
      Math.round(g === 1 ? body.bottom : body.top)
    );
    this.visualSprite.setScale(this.squashX * this.baseScale, this.squashY * this.baseScale);
    this.gun.setScale(this.baseScale === 1 ? 1 : 0.65);
    this.dashPackGlow.setScale(this.baseScale);

    // Clear visual state for dash available vs spent
    if (this.move.hasDash) {
      this.visualSprite.clearTint();
      this.dashPackGlow.setFillStyle(PALETTE.PORTAL_A, 0.95);
    } else {
      this.visualSprite.setTint(PALETTE.COAT_SPENT);
      this.dashPackGlow.setFillStyle(PALETTE.PANEL_RIVET, 0.7);
    }

    // Orient sprite & backpack
    this.visualSprite.setFlipX(this.move.facing < 0);
    this.dashPackGlow.setPosition(
      body.center.x - this.move.facing * 8 * this.baseScale,
      body.center.y + 1 * g * this.baseScale
    );

    // Choose animation
    if (this.move.dashTicksLeft > 0) {
      this.visualSprite.play('grandpa-dash', true);
    } else if (!onGround) {
      this.visualSprite.play(this.move.vy * g < 0 ? 'grandpa-jump' : 'grandpa-fall', true);
    } else if (Math.abs(this.move.vx) > 22) {
      this.visualSprite.play('grandpa-run', true);
    } else {
      this.visualSprite.play('grandpa-idle', true);
    }

    // Aim portal gun toward mouse world coords with subtle firing recoil kick
    const origin = this.getGunOrigin();
    const angle = Math.atan2(aimWorldY - origin.y, aimWorldX - origin.x);
    const recoil = this.gunRecoilTicks > 0 ? -4 * (this.gunRecoilTicks / 4) : 0;
    if (this.gunRecoilTicks > 0) this.gunRecoilTicks -= 1;

    this.gun.setPosition(
      origin.x + Math.cos(angle) * recoil,
      origin.y + Math.sin(angle) * recoil
    );
    this.gun.setRotation(angle);
    this.gun.setFlipY(Math.cos(angle) < 0);

    if (this.muzzleFlashTicks > 0) {
      this.muzzleFlashTicks -= 1;
      const mx = origin.x + Math.cos(angle) * 18;
      const my = origin.y + Math.sin(angle) * 18;
      this.muzzleFlash.setPosition(mx, my);
      this.muzzleFlash.setScale(0.7 + this.muzzleFlashTicks * 0.25);
      if (this.muzzleFlashTicks === 0) this.muzzleFlash.setVisible(false);
    }

    // Broken leaking portal gun drips turquoise sparks occasionally
    this.leakCounter += 1;
    if (this.leakCounter % 16 === 0) {
      const nozzleX = origin.x + Math.cos(angle) * 16;
      const nozzleY = origin.y + Math.sin(angle) * 16;
      this.leakEmitter.emitParticleAt(nozzleX, nozzleY, 1);
    }
  }

  destroy(): void {
    this.sprite.destroy();
    this.visualSprite.destroy();
    this.gun.destroy();
    this.muzzleFlash.destroy();
    this.dashPackGlow.destroy();
    this.dashTrailEmitter.destroy();
    this.leakEmitter.destroy();
  }
}
