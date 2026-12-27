import Phaser from 'phaser';
import { PALETTE } from '../constants.ts';
import { MEDIUM_TUNING, type DifficultyTuning } from '../state/difficulty.ts';
import type { Orientation, PortalPanelDef } from '../types/level.ts';
import { sfx } from '../audio/sfx.ts';
import type { Player } from './Player.ts';
import {
  castPortalRay,
  orientationToNormal,
  tryComputePortalTeleport,
  type ActivePortal,
} from './portalMath.ts';

export class PortalSystem {
  private readonly scene: Phaser.Scene;
  private readonly solidGrid: Uint8Array;
  private readonly gridW: number;
  private readonly gridH: number;
  private readonly panels: readonly PortalPanelDef[];
  private readonly tuning: DifficultyTuning;

  portalA: ActivePortal | null = null;
  portalB: ActivePortal | null = null;

  private spriteA: Phaser.GameObjects.Sprite;
  private spriteB: Phaser.GameObjects.Sprite;
  private glowA: Phaser.GameObjects.Image;
  private glowB: Phaser.GameObjects.Image;
  private aimGraphics: Phaser.GameObjects.Graphics;
  private reticleGraphics: Phaser.GameObjects.Graphics;
  private beamGraphics: Phaser.GameObjects.Graphics;
  private beamTimer = 0;
  private ambientTick = 0;

  // Exposed for dev telemetry
  lastInvalidShotTick = -999;

  constructor(
    scene: Phaser.Scene,
    solidGrid: Uint8Array,
    gridW: number,
    gridH: number,
    panels: readonly PortalPanelDef[],
    tuning: DifficultyTuning = MEDIUM_TUNING
  ) {
    this.scene = scene;
    this.solidGrid = solidGrid;
    this.gridW = gridW;
    this.gridH = gridH;
    this.panels = panels;
    this.tuning = tuning;

    this.glowA = scene.add
      .image(0, 0, 'glow-soft')
      .setScale(1.8)
      .setTint(PALETTE.PORTAL_A)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.28)
      .setVisible(false)
      .setDepth(14);
    this.glowB = scene.add
      .image(0, 0, 'glow-soft')
      .setScale(1.8)
      .setTint(PALETTE.PORTAL_B)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.28)
      .setVisible(false)
      .setDepth(14);

    this.spriteA = scene.add.sprite(0, 0, 'portal-a', 0).setVisible(false).setDepth(16);
    this.spriteA.play('portal-a-anim');
    this.spriteB = scene.add.sprite(0, 0, 'portal-b', 0).setVisible(false).setDepth(16);
    this.spriteB.play('portal-b-anim');

    this.aimGraphics = scene.add.graphics().setDepth(14);
    this.beamGraphics = scene.add.graphics().setDepth(28);
    this.reticleGraphics = scene.add.graphics().setDepth(55);
  }

  reset(): void {
    this.portalA = null;
    this.portalB = null;
    this.spriteA.setVisible(false);
    this.spriteB.setVisible(false);
    this.glowA.setVisible(false);
    this.glowB.setVisible(false);
    this.beamGraphics.clear();
    this.beamTimer = 0;
  }

  updateAimPreview(player: Player, aimWorldX: number, aimWorldY: number): void {
    this.aimGraphics.clear();
    this.reticleGraphics.clear();
    if (!player.alive) return;

    this.ambientTick += 1;

    // Emit gentle outward vortex sparks so portal exit direction reads at a glance
    if (this.ambientTick % 9 === 0) {
      if (this.portalA) this.emitDirectionalSpark(this.portalA, PALETTE.PORTAL_A);
      if (this.portalB) this.emitDirectionalSpark(this.portalB, PALETTE.PORTAL_B);
    }

    const origin = player.getGunOrigin();
    const res = castPortalRay(
      origin.x,
      origin.y,
      aimWorldX,
      aimWorldY,
      this.solidGrid,
      this.gridW,
      this.gridH,
      this.panels,
      null,
      this.tuning
    );

    // Dotted pixel sightline from gun to ray impact
    const dx = res.hitX - origin.x;
    const dy = res.hitY - origin.y;
    const dist = Math.hypot(dx, dy);
    const step = 18;
    if (dist > step) {
      const ux = dx / dist;
      const uy = dy / dist;
      const lineColor = res.valid ? PALETTE.PORTAL_A_LIGHT : PALETTE.PANEL_BORDER;
      const lineAlpha = res.valid ? 0.52 : 0.22;
      this.aimGraphics.fillStyle(lineColor, lineAlpha);
      for (let d = 16; d < dist - 6; d += step) {
        this.aimGraphics.fillRect(Math.round(origin.x + ux * d), Math.round(origin.y + uy * d), 2, 2);
      }
    }

    // Valid panel snap diamond + outward normal chevron
    if (res.valid) {
      const hx = Math.round(res.hitX);
      const hy = Math.round(res.hitY);
      this.aimGraphics.lineStyle(2, PALETTE.WHITE, 0.95);
      this.aimGraphics.strokePoints(
        [
          { x: hx, y: hy - 6 },
          { x: hx + 6, y: hy },
          { x: hx, y: hy + 6 },
          { x: hx - 6, y: hy },
        ],
        true
      );
      if (res.hitNx !== 0 || res.hitNy !== 0) {
        this.aimGraphics.lineStyle(2, PALETTE.PORTAL_A, 0.9);
        this.aimGraphics.lineBetween(hx, hy, hx + res.hitNx * 14, hy + res.hitNy * 14);
      }
    } else {
      this.aimGraphics.lineStyle(1.5, PALETTE.PANEL_BORDER, 0.6);
      this.aimGraphics.lineBetween(res.hitX - 3, res.hitY - 3, res.hitX + 3, res.hitY + 3);
      this.aimGraphics.lineBetween(res.hitX + 3, res.hitY - 3, res.hitX - 3, res.hitY + 3);
    }

    // Custom Dual-Portal Reticle centered at mouse cursor
    const rx = Math.round(aimWorldX);
    const ry = Math.round(aimWorldY);
    const rad = res.valid ? 9 : 11;
    // Left half-bracket: Portal A (turquoise)
    this.reticleGraphics.lineStyle(2, PALETTE.PORTAL_A, this.portalA ? 1 : 0.45);
    this.reticleGraphics.beginPath();
    this.reticleGraphics.arc(rx, ry, rad, Math.PI * 0.65, Math.PI * 1.35, false);
    this.reticleGraphics.strokePath();
    // Right half-bracket: Portal B (neon lime)
    this.reticleGraphics.lineStyle(2, PALETTE.PORTAL_B, this.portalB ? 1 : 0.45);
    this.reticleGraphics.beginPath();
    this.reticleGraphics.arc(rx, ry, rad, -Math.PI * 0.35, Math.PI * 0.35, false);
    this.reticleGraphics.strokePath();
    // Crisp center crosshair pip
    this.reticleGraphics.fillStyle(res.valid ? PALETTE.WHITE : PALETTE.PANEL_BORDER, 0.95);
    this.reticleGraphics.fillRect(rx - 1, ry - 1, 2, 2);

    if (this.beamTimer > 0) {
      this.beamTimer -= 1;
      if (this.beamTimer === 0) {
        this.beamGraphics.clear();
      }
    }
  }

  private emitDirectionalSpark(portal: ActivePortal, color: number): void {
    const n = orientationToNormal(portal.orientation);
    const jitter = (Math.random() - 0.5) * 30;
    const sx = portal.x + (n.ny !== 0 ? jitter : n.nx * 4);
    const sy = portal.y + (n.nx !== 0 ? jitter : n.ny * 4);
    const dot = this.scene.add.rectangle(sx, sy, 3, 3, color, 0.9).setDepth(17);
    this.scene.tweens.add({
      targets: dot,
      x: sx + n.nx * 24,
      y: sy + n.ny * 24,
      alpha: 0,
      scale: 0.3,
      duration: 340,
      ease: 'Quad.easeOut',
      onComplete: () => dot.destroy(),
    });
  }

  fire(
    type: 'A' | 'B',
    player: Player,
    aimWorldX: number,
    aimWorldY: number,
    attemptTick: number
  ): boolean {
    if (!player.alive) return false;

    const origin = player.getGunOrigin();
    const other = type === 'A' ? this.portalB : this.portalA;
    const res = castPortalRay(
      origin.x,
      origin.y,
      aimWorldX,
      aimWorldY,
      this.solidGrid,
      this.gridW,
      this.gridH,
      this.panels,
      other,
      this.tuning
    );

    if (!res.valid || !res.panelId || !res.orientation || res.portalX === undefined || res.portalY === undefined) {
      this.lastInvalidShotTick = attemptTick;
      sfx.playPortalInvalid();
      player.triggerGunRecoil(PALETTE.PANEL_BORDER);
      this.scene.cameras.main.shake(75, 0.003);
      this.spawnFizzle(res.hitX, res.hitY, PALETTE.PANEL_BORDER, 6);
      this.drawBeam(origin.x, origin.y, res.hitX, res.hitY, PALETTE.PANEL_BORDER, 4);
      return false;
    }

    const portal: ActivePortal = {
      type,
      panelId: res.panelId,
      orientation: res.orientation,
      x: res.portalX,
      y: res.portalY,
    };

    const color = type === 'A' ? PALETTE.PORTAL_A : PALETTE.PORTAL_B;
    if (type === 'A') {
      this.portalA = portal;
      this.placePortalSprite(this.spriteA, this.glowA, portal);
    } else {
      this.portalB = portal;
      this.placePortalSprite(this.spriteB, this.glowB, portal);
    }

    sfx.playPortalPlace(type);
    player.triggerGunRecoil(color);
    this.drawBeam(origin.x, origin.y, portal.x, portal.y, color, 7);
    this.spawnFizzle(portal.x, portal.y, color, 10);
    return true;
  }

  private placePortalSprite(
    sprite: Phaser.GameObjects.Sprite,
    glow: Phaser.GameObjects.Image,
    portal: ActivePortal
  ): void {
    sprite.setVisible(true);
    sprite.setPosition(portal.x, portal.y);
    sprite.setRotation(this.orientationToRotation(portal.orientation));
    sprite.setScale(0.3, 1.3);
    this.scene.tweens.add({
      targets: sprite,
      scaleX: 1,
      scaleY: 1,
      duration: 120,
      ease: 'Back.easeOut',
    });

    glow.setVisible(true);
    glow.setPosition(portal.x, portal.y);
  }

  private orientationToRotation(o: Orientation): number {
    switch (o) {
      case 'UP':
        return 0;
      case 'DOWN':
        return Math.PI;
      case 'RIGHT':
        return Math.PI / 2;
      case 'LEFT':
        return -Math.PI / 2;
    }
  }

  private drawBeam(x1: number, y1: number, x2: number, y2: number, color: number, ticks: number): void {
    this.beamGraphics.clear();
    this.beamGraphics.lineStyle(5, color, 0.35);
    this.beamGraphics.lineBetween(x1, y1, x2, y2);
    this.beamGraphics.lineStyle(3, color, 0.9);
    this.beamGraphics.lineBetween(x1, y1, x2, y2);
    this.beamGraphics.lineStyle(1, PALETTE.WHITE, 1);
    this.beamGraphics.lineBetween(x1, y1, x2, y2);
    this.beamTimer = ticks;
  }

  private spawnFizzle(x: number, y: number, color: number, count: number): void {
    const emitter = this.scene.add.particles(x, y, 'pixel-dot', {
      lifespan: 220,
      speed: { min: 30, max: 145 },
      scale: { start: 1.4, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [color, PALETTE.WHITE],
      quantity: count,
      emitting: false,
    });
    emitter.setDepth(29);
    emitter.explode(count);
    this.scene.time.delayedCall(260, () => emitter.destroy());
  }

  tryTeleport(player: Player): boolean {
    if (!player.alive) return false;

    const prevBounds = player.getPrevBoundsAabb();
    const currBounds = player.getBoundsAabb();
    const dashSpd =
      player.move.sizeMode === 'MINI' ? this.tuning.miniDashSpeed : this.tuning.dashSpeed;
    const preStepVx =
      player.move.dashTicksLeft > 0 ? player.move.dashDirX * dashSpd : player.move.vx;
    const preStepVy =
      player.move.dashTicksLeft > 0 ? player.move.dashDirY * dashSpd : player.move.vy;

    const warp = tryComputePortalTeleport(
      prevBounds,
      currBounds,
      preStepVx,
      preStepVy,
      this.portalA,
      this.portalB,
      player.move.portalCooldownTicks,
      player.move.gravityDir,
      this.tuning
    );

    if (!warp) return false;

    const entryPortal = warp.entered === 'A' ? this.portalA! : this.portalB!;
    const exitPortal = warp.exited === 'A' ? this.portalA! : this.portalB!;
    this.spawnFizzle(
      entryPortal.x,
      entryPortal.y,
      warp.entered === 'A' ? PALETTE.PORTAL_A : PALETTE.PORTAL_B,
      12
    );

    player.applyPortalExit(warp.centerX, warp.centerY, warp.outVx, warp.outVy);
    this.spawnFizzle(
      exitPortal.x,
      exitPortal.y,
      warp.exited === 'A' ? PALETTE.PORTAL_A : PALETTE.PORTAL_B,
      14
    );
    sfx.playPortalWarp(warp.exitSpeed);
    this.scene.cameras.main.shake(75, warp.exitSpeed > 500 ? 0.0045 : 0.0025);
    return true;
  }

  destroy(): void {
    this.spriteA.destroy();
    this.spriteB.destroy();
    this.glowA.destroy();
    this.glowB.destroy();
    this.aimGraphics.destroy();
    this.reticleGraphics.destroy();
    this.beamGraphics.destroy();
  }
}
