import Phaser from 'phaser';
import { buildAutoTileMapData } from '../art/autotile.ts';
import { buildEnvironmentProps, createParallaxBackdrop, type ParallaxBackdrop } from '../art/environment.ts';
import { FIXED_DT, FIXED_DT_MS, GAME_HEIGHT, GAME_WIDTH, PALETTE, PHYSICS, TILE_SIZE } from '../constants.ts';
import { sfx } from '../audio/sfx.ts';
import { EchoClone, type RecordedTickFrame } from '../entities/EchoClone.ts';
import { EnemyManager } from '../entities/Enemy.ts';
import { GravityZoneManager } from '../entities/GravityZones.ts';
import { SizeZoneManager } from '../entities/SizeZones.ts';
import { aabbOverlap } from '../entities/hazardMath.ts';
import { HazardManager } from '../entities/Hazards.ts';
import { Player } from '../entities/Player.ts';
import { PortalSystem } from '../entities/PortalSystem.ts';
import { computeLevelCheckpoints, type CheckpointDef } from '../levels/checkpoints.ts';
import { getLevelById } from '../levels/index.ts';
import { buildSolidGrid } from '../levels/validator.ts';
import {
  getDifficultyTuning,
  loadDifficulty,
  MEDIUM_TUNING,
  type DifficultyMode,
  type DifficultyTuning,
} from '../state/difficulty.ts';
import { InputController, type TickInput } from '../state/input.ts';
import { recordDeath, recordLevelClear, type ProfileId } from '../state/profiles.ts';
import { InWorldDialogueBubble, pickNextQuip, pickParadoxQuip } from '../ui/Dialogue.ts';
import { Hud } from '../ui/Hud.ts';

interface GameSceneData {
  profileId?: ProfileId;
  levelId?: string;
  difficulty?: DifficultyMode;
}

interface CheckpointVisual {
  def: CheckpointDef;
  gfx: Phaser.GameObjects.Graphics;
  glow: Phaser.GameObjects.Image;
  activated: boolean;
}

export class GameScene extends Phaser.Scene {
  private profileId: ProfileId = 'georgie';
  private level = getLevelById('dim-01-sub-basement-zeta');
  private difficulty: DifficultyMode = 'medium';
  private tuning: DifficultyTuning = MEDIUM_TUNING;
  private activeSpawn = { x: 0, y: 0 };
  private checkpointVisuals: CheckpointVisual[] = [];
  private activatedCheckpointIndex = 0;
  private checkpointCrystalCollected = false;
  private solidGrid!: Uint8Array;
  private tileLayer!: Phaser.Tilemaps.TilemapLayer;
  private backdrop!: ParallaxBackdrop;
  private onMuteKeyBound?: (e: KeyboardEvent) => void;

  private player!: Player;
  private portals!: PortalSystem;
  private enemies!: EnemyManager;
  private hazards!: HazardManager;
  private gravityZones: GravityZoneManager | null = null;
  private sizeZones: SizeZoneManager | null = null;
  private inputCtrl!: InputController;
  private hud!: Hud;
  private dialogue!: InWorldDialogueBubble;

  private crystalSprite!: Phaser.GameObjects.Sprite;
  private exitSprite!: Phaser.GameObjects.Sprite;
  private deathFlash!: Phaser.GameObjects.Rectangle;

  private attemptTick = 0;
  private sessionDeaths = 0;
  private lastQuipIndex = -1;
  private lastParadoxQuipIndex = -1;
  private lastDeathCause: 'hazard' | 'echo' = 'hazard';
  private deathFreezeTicks = 0;
  private attemptCrystalCollected = false;
  private levelCompleted = false;
  private exitingScene = false;
  private cleanedUp = false;

  // World 2 TIME (Echo Clone) state
  private paradoxEcho: EchoClone | null = null;
  private prevGhostEcho: EchoClone | null = null;
  private recordedFrames: RecordedTickFrame[] = [];
  private previousAttemptFrames: RecordedTickFrame[] = [];
  private echoTimelineStarted = false;

  constructor() {
    super('GameScene');
  }

  init(data: GameSceneData): void {
    this.profileId = data.profileId ?? 'georgie';
    this.level = getLevelById(data.levelId ?? 'dim-01-sub-basement-zeta');
    this.difficulty = data.difficulty ?? loadDifficulty();
    this.tuning = getDifficultyTuning(this.difficulty);
    this.activeSpawn = { x: this.level.playerSpawn.x, y: this.level.playerSpawn.y };
    this.checkpointVisuals = [];
    this.activatedCheckpointIndex = 0;
    this.checkpointCrystalCollected = false;
    this.attemptTick = 0;
    this.sessionDeaths = 0;
    this.lastQuipIndex = -1;
    this.lastParadoxQuipIndex = -1;
    this.lastDeathCause = 'hazard';
    this.deathFreezeTicks = 0;
    this.attemptCrystalCollected = false;
    this.levelCompleted = false;
    this.exitingScene = false;
    this.cleanedUp = false;
    this.paradoxEcho = null;
    this.prevGhostEcho = null;
    this.gravityZones = null;
    this.sizeZones = null;
    this.recordedFrames = [];
    this.previousAttemptFrames = [];
    this.echoTimelineStarted = false;
  }

  create(): void {
    const worldW = this.level.widthTiles * TILE_SIZE;
    const worldH = this.level.heightTiles * TILE_SIZE;

    this.cameras.main.setBackgroundColor(PALETTE.BG_DEEP);
    this.cameras.main.setBounds(0, 0, worldW, worldH);
    this.physics.world.setBounds(0, 0, worldW, worldH);
    this.physics.world.setBoundsCollision(true, true, false, false);

    // Multi-layer dark-teal parallax dimensional backdrop + chamber props/lighting
    this.backdrop = createParallaxBackdrop(this);
    if (this.level.quietHome) {
      this.backdrop.far.setTint(0xffe8c2);
      this.backdrop.mid.setTint(0xffe8c2);
    } else if (this.level.ruleTwist === 'ECHO_CLONE') {
      this.backdrop.far.setTint(0xcbe2ff);
      this.backdrop.mid.setTint(0xcbe2ff);
    } else if (this.level.ruleTwist === 'GRAVITY_FLIP') {
      this.backdrop.far.setTint(0xe2d4ff);
      this.backdrop.mid.setTint(0xe2d4ff);
    } else if (this.level.ruleTwist === 'MINI_SIZE') {
      this.backdrop.far.setTint(0xfff0c2);
      this.backdrop.mid.setTint(0xfff0c2);
    } else if (this.level.ruleTwist === 'CHAOS') {
      this.backdrop.far.setTint(0xd2e8ff);
      this.backdrop.mid.setTint(0xd2e8ff);
    }
    buildEnvironmentProps(this, this.level);

    // Build auto-tiled 32-tile tilemap + raw solidGrid for deterministic raycasting
    this.solidGrid = buildSolidGrid(this.level);
    const mapData = buildAutoTileMapData(this.level, this.solidGrid);

    const map = this.make.tilemap({ data: mapData, tileWidth: TILE_SIZE, tileHeight: TILE_SIZE });
    const tileset = map.addTilesetImage('tileset', 'tileset', TILE_SIZE, TILE_SIZE, 0, 0)!;
    this.tileLayer = map.createLayer(0, tileset, 0, 0)!;
    this.tileLayer.setCollisionByExclusion([-1], true);
    this.tileLayer.setDepth(10);

    // In-world grandson panic signs (short, atmospheric, zero tutorial walls)
    for (const sign of this.level.signs) {
      this.addSign(sign.x, sign.y, sign.text);
    }

    // Optional crystal (placed on a much harder detour)
    this.crystalSprite = this.add
      .sprite(this.level.crystal.x, this.level.crystal.y, 'crystal', 0)
      .setDepth(18);
    this.crystalSprite.play('crystal-spin');

    // Standing exit portal
    this.exitSprite = this.add
      .sprite(this.level.exit.x, this.level.exit.y, 'exit-portal', 0)
      .setDepth(15);
    this.exitSprite.play('exit-swirl');

    // Entities
    this.hazards = new HazardManager(this, this.level.hazards, this.tuning);
    this.enemies = new EnemyManager(this, this.level.enemies, this.tuning);
    this.gravityZones =
      this.level.gravityZones && this.level.gravityZones.length > 0
        ? new GravityZoneManager(this, this.level.gravityZones)
        : null;
    this.sizeZones =
      this.level.sizeZones && this.level.sizeZones.length > 0
        ? new SizeZoneManager(this, this.level.sizeZones)
        : null;
    this.portals = new PortalSystem(
      this,
      this.solidGrid,
      this.level.widthTiles,
      this.level.heightTiles,
      this.level.portalPanels,
      this.tuning
    );
    this.player = new Player(
      this,
      this.level.playerSpawn.x,
      this.level.playerSpawn.y,
      this.tuning
    );
    this.player.setLevelGrid(this.solidGrid, this.level.widthTiles, this.level.heightTiles);
    if (this.level.startSize === 'MINI') {
      this.player.reset(this.level.playerSpawn.x, this.level.playerSpawn.y, 'MINI');
    }
    if (this.tuning.checkpointsEnabled && !this.level.quietHome) {
      const cpDefs = computeLevelCheckpoints(this.level, this.solidGrid);
      for (const cp of cpDefs) {
        const glow = this.add
          .image(cp.x, cp.y - 14, 'glow-soft')
          .setScale(1.6)
          .setTint(PALETTE.PORTAL_A)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setAlpha(0.18)
          .setDepth(6);
        const gfx = this.add.graphics().setDepth(7);
        const visual: CheckpointVisual = { def: cp, gfx, glow, activated: false };
        this.drawCheckpointBeacon(visual);
        this.checkpointVisuals.push(visual);
      }
    }
    const usesEcho =
      this.level.ruleTwist === 'ECHO_CLONE' ||
      (this.level.ruleTwist === 'CHAOS' && this.level.enableEcho !== false);
    if (usesEcho) {
      this.paradoxEcho = new EchoClone(
        this,
        this.tileLayer,
        this.solidGrid,
        this.level.widthTiles,
        this.level.heightTiles,
        this.level.portalPanels,
        this.activeSpawn.x,
        this.activeSpawn.y,
        'PARADOX_LETHAL',
        this.level.gravityZones ?? [],
        this.level.sizeZones ?? [],
        this.tuning
      );
      this.prevGhostEcho = new EchoClone(
        this,
        this.tileLayer,
        this.solidGrid,
        this.level.widthTiles,
        this.level.heightTiles,
        this.level.portalPanels,
        this.activeSpawn.x,
        this.activeSpawn.y,
        'PREV_RUN_GHOST',
        this.level.gravityZones ?? [],
        this.level.sizeZones ?? [],
        this.tuning
      );
    }
    this.inputCtrl = new InputController(this);
    this.hud = new Hud(this, this.profileId, this.level.dimensionName);
    this.dialogue = new InWorldDialogueBubble();

    // Hot-coral death flash overlay (one of the ONLY 3 allowed uses of #ff3b5c)
    this.deathFlash = this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, PALETTE.HOT_CORAL, 0)
      .setScrollFactor(0)
      .setDepth(80);

    // Player vs tileLayer collider with processCallback for zero-loss portal entry!
    this.physics.add.collider(
      this.player.sprite,
      this.tileLayer,
      undefined,
      () => {
        // Intercept BEFORE Arcade Physics separates and zeroes velocity!
        if (this.portals.tryTeleport(this.player)) {
          return false;
        }
        return true;
      },
      this
    );

    // Camera follows player cleanly with slight lookahead
    this.cameras.main.startFollow(this.player.sprite, true, 0.14, 0.12);
    this.cameras.main.setFollowOffset(-110, 15);
    this.cameras.main.centerOn(this.level.playerSpawn.x + 110, this.level.playerSpawn.y - 20);

    // Clamp physics accumulator on tab-switch so we never get runaway frames
    this.events.on('preupdate', this.clampPhysicsElapsed, this);

    // Deterministic fixed 60Hz world step
    this.physics.world.on('worldstep', this.onWorldStep, this);

    this.events.once('shutdown', this.cleanup, this);
    this.events.once('destroy', this.cleanup, this);

    this.hud.update(
      0,
      0,
      true,
      false,
      false,
      false,
      0,
      this.getInitialStatusBadge()
    );
    this.hazards.updateAtTick(0);

    // Quiet Home plays in genuine peaceful silence; other dimensions run the synth groove
    if (this.level.quietHome) {
      sfx.stopMusic();
    } else {
      sfx.startMusic();
    }
    this.game.canvas.style.cursor = 'none';
    this.onMuteKeyBound = (e: KeyboardEvent) => {
      if (e.code === 'KeyM' && !e.repeat) sfx.toggleMute();
    };
    window.addEventListener('keydown', this.onMuteKeyBound);

    if (import.meta.env.DEV) {
      this.exposeDevHandle();
    }
  }

  private addSign(x: number, y: number, text: string): void {
    const label = this.add
      .text(0, 0, text, {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#dff2f4',
        align: 'center',
        wordWrap: { width: 170 },
      })
      .setOrigin(0.5, 1);

    const padX = 7;
    const padY = 4;
    const box = this.add.graphics();
    box.fillStyle(PALETTE.UI_BG, 0.8);
    box.lineStyle(1, PALETTE.TILE_HIGHLIGHT, 0.9);
    box.fillRoundedRect(
      -label.width / 2 - padX,
      -label.height - padY * 2,
      label.width + padX * 2,
      label.height + padY * 2,
      3
    );
    box.strokeRoundedRect(
      -label.width / 2 - padX,
      -label.height - padY * 2,
      label.width + padX * 2,
      label.height + padY * 2,
      3
    );
    // Small signpost leg
    box.fillStyle(PALETTE.TILE_HIGHLIGHT, 0.9);
    box.fillRect(-1, 0, 2, 14);

    label.setPosition(0, -padY);
    this.add.container(x, y, [box, label]).setDepth(7);
  }

  private clampPhysicsElapsed(): void {
    // Arcade Physics World._elapsed is tracked in MILLISECONDS (msPerFrame ~= 16.67ms).
    const world = this.physics.world as unknown as { _elapsed?: number };
    if (typeof world._elapsed === 'number' && world._elapsed > 100) {
      world._elapsed = 100;
    }
  }

  private onWorldStep(): void {
    if (this.levelCompleted || this.exitingScene) return;

    const input = this.inputCtrl.consumeTickInput();

    if (input.escapeJustPressed) {
      this.exitingScene = true;
      // Defer scene transition out of the active Arcade worldstep callback.
      this.time.delayedCall(0, () => {
        this.scene.start('LevelSelectScene', {
          profileId: this.profileId,
          selectedLevelId: this.level.id,
        });
      });
      return;
    }

    if (input.restartJustPressed) {
      // Prevent exploiting R mid-fall to fake a 0-death rivalry clear.
      const leftSpawn =
        this.attemptTick > 90 || Math.abs(this.player.x - this.level.playerSpawn.x) > 96;
      if (this.recordedFrames.length >= 60) {
        this.previousAttemptFrames = this.recordedFrames.slice();
      }
      if (this.player.alive && leftSpawn) {
        this.sessionDeaths += 1;
        recordDeath(this.profileId, this.level.id);
      }
      this.resetAttempt(false);
      return;
    }

    // Parallax scroll follows camera smoothly
    this.backdrop.updateScroll(this.cameras.main.scrollX, this.cameras.main.scrollY);

    // During short death flash (< 0.5s), count down and respawn immediately at spawn.
    if (!this.player.alive) {
      this.deathFreezeTicks -= 1;
      if (this.deathFreezeTicks <= 0) {
        this.resetAttempt(true);
      }
      return;
    }

    // 1. Check portal teleportation if player crossed plane right before this step
    this.portals.tryTeleport(this.player);

    // 2. Check hazards, abyss (both bottom & inverted ceiling exit), enemies, crystal, exit at current attemptTick
    const pb = this.player.getBoundsAabb();

    if (pb.top > this.level.heightTiles * TILE_SIZE + 40 || pb.bottom < -40) {
      this.triggerDeath('hazard');
      return;
    }

    if (this.hazards.isLethalAtTick(pb, this.attemptTick)) {
      this.triggerDeath('hazard');
      return;
    }

    if (this.paradoxEcho && this.paradoxEcho.overlapsLethal(pb)) {
      this.triggerDeath('echo');
      return;
    }

    const willHoldBounceHigh = input.jumpHeld || this.player.move.jumpBufferTicks > 0;
    const enemyOutcome = this.enemies.checkPlayer(this.player, input.jumpHeld);
    if (enemyOutcome === 'death') {
      this.triggerDeath('hazard');
      return;
    }
    const stompBounceHigh = enemyOutcome === 'stomp' ? willHoldBounceHigh : null;

    if (!this.attemptCrystalCollected) {
      const cb = {
        left: this.level.crystal.x - 14,
        right: this.level.crystal.x + 14,
        top: this.level.crystal.y - 14,
        bottom: this.level.crystal.y + 14,
      };
      if (aabbOverlap(pb, cb)) {
        this.attemptCrystalCollected = true;
        this.crystalSprite.setVisible(false);
        sfx.playCrystal();
        const burst = this.add.particles(this.level.crystal.x, this.level.crystal.y, 'pixel-dot', {
          lifespan: 340,
          speed: { min: 40, max: 170 },
          scale: { start: 1.6, end: 0 },
          alpha: { start: 1, end: 0 },
          tint: [PALETTE.CRYSTAL_GOLD, PALETTE.CRYSTAL_AMETHYST, PALETTE.WHITE],
          quantity: 16,
          emitting: false,
        });
        burst.setDepth(30).explode(16);
        this.time.delayedCall(380, () => burst.destroy());
      }
    }

    // Exit portal check
    const eb = {
      left: this.level.exit.x - 18,
      right: this.level.exit.x + 18,
      top: this.level.exit.y - 26,
      bottom: this.level.exit.y + 28,
    };
    if (aabbOverlap(pb, eb)) {
      this.completeLevel();
      return;
    }

    // 3. Fire portals (strictly onto riveted panels)
    if (input.firePortalA) {
      this.portals.fire('A', this.player, input.aimWorldX, input.aimWorldY, this.attemptTick);
    }
    if (input.firePortalB) {
      this.portals.fire('B', this.player, input.aimWorldX, input.aimWorldY, this.attemptTick);
    }

    // 3b. Check directional anti-gravity field volumes (World 3)
    this.gravityZones?.checkPlayer(this.player);
    this.sizeZones?.checkPlayer(this.player);

    // 4. Record deterministic frame (World 2 Echo Clone) & step player/entities
    let statusBadge: string | null = null;
    let echoStatus: string | null = null;
    if (this.paradoxEcho) {
      const hasPlayerAction =
        input.left ||
        input.right ||
        input.jumpJustPressed ||
        input.dashJustPressed ||
        input.firePortalA ||
        input.firePortalB;
      if (!this.echoTimelineStarted && hasPlayerAction) {
        this.echoTimelineStarted = true;
      }

      if (!this.echoTimelineStarted) {
        this.paradoxEcho.renderChargeRift(
          this.activeSpawn.x,
          this.activeSpawn.y,
          0
        );
        echoStatus = 'ECHO: MOVE TO START';
      } else {
        const echoTick = this.recordedFrames.length;
        this.recordedFrames.push({ input, stompBounceHigh });

        if (echoTick < this.tuning.echoDelayTicks) {
          const prog = echoTick / this.tuning.echoDelayTicks;
          this.paradoxEcho.renderChargeRift(
            this.activeSpawn.x,
            this.activeSpawn.y,
            prog
          );
          const rem = ((this.tuning.echoDelayTicks - echoTick) * FIXED_DT).toFixed(1);
          echoStatus = `ECHO: ${rem}s`;
        } else {
          if (echoTick === this.tuning.echoDelayTicks) {
            this.paradoxEcho.activate(this.activeSpawn.x, this.activeSpawn.y);
            sfx.playEchoSpawn();
          }
          const echoFrame = this.recordedFrames[echoTick - this.tuning.echoDelayTicks];
          if (echoFrame) {
            this.paradoxEcho.stepFrame(echoFrame, FIXED_DT);
          }
          echoStatus = 'ECHO: LIVE';
        }

        if (this.prevGhostEcho && this.previousAttemptFrames.length > 0) {
          if (echoTick === 0) {
            this.prevGhostEcho.activate(this.activeSpawn.x, this.activeSpawn.y);
          }
          if (echoTick < this.previousAttemptFrames.length) {
            this.prevGhostEcho.stepFrame(this.previousAttemptFrames[echoTick], FIXED_DT);
          } else {
            this.prevGhostEcho.dissolve();
          }
        }
      }
    }
    // Check mid-level checkpoints in MEDIUM mode
    for (const cpv of this.checkpointVisuals) {
      if (cpv.activated) continue;
      const cp = cpv.def;
      if (
        pb.right >= cp.x - 16 &&
        pb.left <= cp.x + 16 &&
        Math.abs(this.player.y - cp.y) < 48
      ) {
        cpv.activated = true;
        this.activatedCheckpointIndex = Math.max(this.activatedCheckpointIndex, cp.index);
        this.activeSpawn = { x: cp.x, y: cp.y };
        this.checkpointCrystalCollected = this.attemptCrystalCollected;
        this.previousAttemptFrames = [];
        this.drawCheckpointBeacon(cpv);
        sfx.playCheckpoint();
        const burst = this.add.particles(cp.x, cp.y - 16, 'pixel-dot', {
          lifespan: 360,
          speed: { min: 45, max: 165 },
          scale: { start: 1.5, end: 0 },
          alpha: { start: 1, end: 0 },
          tint: [PALETTE.PORTAL_A, PALETTE.EXIT_GOLD, PALETTE.WHITE],
          quantity: 14,
          emitting: false,
        });
        burst.setDepth(30).explode(14);
        this.time.delayedCall(420, () => burst.destroy());
        const toast = this.add
          .text(cp.x, cp.y - 52, `CHECKPOINT ${cp.index}/${this.checkpointVisuals.length} SAVED!`, {
            fontFamily: 'monospace',
            fontSize: '12px',
            color: '#ffe66d',
            fontStyle: 'bold',
            stroke: '#06171b',
            strokeThickness: 4,
          })
          .setOrigin(0.5)
          .setDepth(50);
        this.tweens.add({
          targets: toast,
          y: toast.y - 24,
          alpha: 0,
          duration: 1400,
          ease: 'Quad.easeOut',
          onComplete: () => toast.destroy(),
        });
      }
    }

    if (this.level.quietHome) {
      statusBadge = 'HOME  •  NO TWIST  •  QUIET';
    } else {
      const modeTag =
        this.tuning.checkpointsEnabled && this.checkpointVisuals.length > 0
          ? `MED • CP ${this.activatedCheckpointIndex}/${this.checkpointVisuals.length}`
          : this.tuning.label;
      const parts: string[] = [modeTag];
      if (echoStatus) parts.push(echoStatus);
      if (this.level.gravityZones && this.level.gravityZones.length > 0) {
        parts.push(this.player.move.gravityDir === -1 ? 'GRAV: ▲' : 'GRAV: ▼');
      }
      if (this.level.sizeZones && this.level.sizeZones.length > 0) {
        parts.push(this.player.move.sizeMode === 'MINI' ? 'SIZE: ◆ MINI' : 'SIZE: ▣ NORM');
      }
      statusBadge = parts.join('  |  ');
    }

    this.player.snapshotPrevBounds();
    this.player.step(input, FIXED_DT);
    this.enemies.step(FIXED_DT);
    this.attemptTick += 1;
    this.hazards.updateAtTick(this.attemptTick);
    this.gravityZones?.updateAtTick(this.attemptTick);
    this.sizeZones?.updateAtTick(this.attemptTick);
    this.portals.updateAimPreview(this.player, input.aimWorldX, input.aimWorldY);

    // 5. Update HUD
    this.hud.update(
      this.attemptTick,
      this.sessionDeaths,
      this.player.move.hasDash,
      this.portals.portalA !== null,
      this.portals.portalB !== null,
      this.attemptCrystalCollected,
      Math.hypot(this.player.move.vx, this.player.move.vy),
      statusBadge
    );
  }

  private triggerDeath(cause: 'hazard' | 'echo' = 'hazard'): void {
    if (!this.player.alive) return;
    this.lastDeathCause = cause;
    if (this.paradoxEcho && this.recordedFrames.length >= 60) {
      this.previousAttemptFrames = this.recordedFrames.slice();
    }
    this.sessionDeaths += 1;
    recordDeath(this.profileId, this.level.id);

    this.player.playDeath();
    this.deathFreezeTicks = PHYSICS.DEATH_FREEZE_TICKS;
    sfx.playDeath();

    // Hot-coral death flash (fast, crisp, non-blocking)
    this.deathFlash.setAlpha(0.38);
    this.tweens.killTweensOf(this.deathFlash);
    this.tweens.add({
      targets: this.deathFlash,
      alpha: 0,
      duration: 280,
      ease: 'Quad.easeOut',
    });
    this.cameras.main.shake(120, 0.008);
  }

  private resetAttempt(showQuip: boolean): void {
    this.attemptTick = 0;
    this.deathFreezeTicks = 0;
    this.attemptCrystalCollected = this.checkpointCrystalCollected;
    this.crystalSprite.setVisible(!this.attemptCrystalCollected);

    this.portals.reset();
    this.enemies.reset();
    this.recordedFrames = [];
    this.echoTimelineStarted = false;
    this.paradoxEcho?.reset(this.activeSpawn.x, this.activeSpawn.y);
    this.prevGhostEcho?.reset(this.activeSpawn.x, this.activeSpawn.y);
    this.player.reset(
      this.activeSpawn.x,
      this.activeSpawn.y,
      this.activatedCheckpointIndex > 0 ? 'NORMAL' : (this.level.startSize ?? 'NORMAL')
    );
    this.hazards.updateAtTick(0);
    this.gravityZones?.updateAtTick(0);
    this.sizeZones?.updateAtTick(0);
    this.inputCtrl.clearLatches();

    this.cameras.main.centerOn(this.activeSpawn.x + 110, this.activeSpawn.y - 20);

    if (showQuip) {
      const quip =
        this.lastDeathCause === 'echo'
          ? pickParadoxQuip(this.sessionDeaths, this.lastParadoxQuipIndex)
          : pickNextQuip(this.sessionDeaths, this.lastQuipIndex);
      if (this.lastDeathCause === 'echo') {
        this.lastParadoxQuipIndex = quip.index;
      } else {
        this.lastQuipIndex = quip.index;
      }
      // Show in-world above active respawn point so grandpa runs immediately with ZERO delay!
      this.dialogue.show(
        this,
        this.activeSpawn.x + 48,
        this.activeSpawn.y - 36,
        quip
      );
    } else {
      this.dialogue.clear();
    }

    this.hud.update(
      0,
      this.sessionDeaths,
      true,
      false,
      false,
      this.attemptCrystalCollected,
      0,
      this.getInitialStatusBadge()
    );
  }

  private drawCheckpointBeacon(visual: CheckpointVisual): void {
    const { def, gfx, glow, activated } = visual;
    gfx.clear();
    const baseY = def.y + 16;
    // Recessed metallic pedestal
    gfx.fillStyle(PALETTE.UI_BG, 1);
    gfx.lineStyle(1, PALETTE.TILE_HIGHLIGHT, 0.9);
    gfx.fillRect(def.x - 10, baseY - 6, 20, 6);
    gfx.strokeRect(def.x - 10, baseY - 6, 20, 6);
    // Vertical mast
    gfx.fillStyle(activated ? PALETTE.EXIT_GOLD : PALETTE.PANEL_BORDER, 0.95);
    gfx.fillRect(def.x - 2, baseY - 38, 4, 32);
    // Floating beacon ring / flag
    gfx.fillStyle(activated ? PALETTE.EXIT_GOLD : PALETTE.PORTAL_A, 1);
    gfx.fillCircle(def.x, baseY - 40, 7);
    gfx.fillStyle(PALETTE.WHITE, 0.95);
    gfx.fillCircle(def.x, baseY - 40, 3);
    glow.setTint(activated ? PALETTE.EXIT_GOLD : PALETTE.PORTAL_A);
    glow.setAlpha(activated ? 0.36 : 0.16);
  }

  private getInitialStatusBadge(): string | null {
    if (this.level.quietHome) return 'HOME  •  NO TWIST  •  QUIET';
    const modeTag =
      this.tuning.checkpointsEnabled && this.checkpointVisuals.length > 0
        ? `MED • CP ${this.activatedCheckpointIndex}/${this.checkpointVisuals.length}`
        : this.tuning.label;
    const parts: string[] = [modeTag];
    if (this.level.ruleTwist === 'ECHO_CLONE' || (this.level.ruleTwist === 'CHAOS' && this.level.enableEcho !== false)) {
      parts.push('ECHO: MOVE TO START');
    }
    if (this.level.gravityZones && this.level.gravityZones.length > 0) parts.push('GRAV: ▼');
    if (this.level.sizeZones && this.level.sizeZones.length > 0) {
      parts.push(this.level.startSize === 'MINI' ? 'SIZE: ◆ MINI' : 'SIZE: ▣ NORM');
    }
    return parts.join('  |  ');
  }

  private completeLevel(): void {
    if (this.levelCompleted) return;
    this.levelCompleted = true;
    sfx.playClear();

    const timeMs = this.attemptTick * FIXED_DT_MS;
    const summary = recordLevelClear(
      this.profileId,
      this.level.id,
      timeMs,
      this.sessionDeaths,
      this.attemptCrystalCollected
    );

    this.time.delayedCall(0, () => {
      this.scene.start('RecordsScene', {
        profileId: this.profileId,
        levelId: this.level.id,
        clearTimeMs: timeMs,
        runDeaths: this.sessionDeaths,
        gotCrystal: this.attemptCrystalCollected,
        summary,
      });
    });
  }

  private cleanup(): void {
    if (this.cleanedUp) return;
    this.cleanedUp = true;
    if (this.onMuteKeyBound) {
      window.removeEventListener('keydown', this.onMuteKeyBound);
      this.onMuteKeyBound = undefined;
    }
    if (this.game?.canvas) {
      this.game.canvas.style.cursor = 'default';
    }
    this.events?.off('preupdate', this.clampPhysicsElapsed, this);
    this.physics?.world?.off('worldstep', this.onWorldStep, this);
    this.dialogue?.clear();
    this.inputCtrl?.destroy();
    this.portals?.destroy();
    this.enemies?.destroy();
    this.hazards?.destroy();
    for (const cpv of this.checkpointVisuals) {
      cpv.gfx.destroy();
      cpv.glow.destroy();
    }
    this.checkpointVisuals = [];
    this.gravityZones?.destroy();
    this.sizeZones?.destroy();
    this.paradoxEcho?.destroy();
    this.prevGhostEcho?.destroy();
    this.player?.destroy();
  }

  private exposeDevHandle(): void {
    (window as unknown as Record<string, unknown>).__GRANDPA_DEV__ = {
      sceneName: 'GameScene',
      getState: () => ({
        profileId: this.profileId,
        levelId: this.level.id,
        attemptTick: this.attemptTick,
        sessionDeaths: this.sessionDeaths,
        alive: this.player.alive,
        x: Math.round(this.player.x),
        y: Math.round(this.player.y),
        vx: Math.round(this.player.move.vx),
        vy: Math.round(this.player.move.vy),
        hasDash: this.player.move.hasDash,
        portalA: this.portals.portalA,
        portalB: this.portals.portalB,
        crystalCollected: this.attemptCrystalCollected,
        lastInvalidShotTick: this.portals.lastInvalidShotTick,
        echoActive: this.paradoxEcho?.isActive() ?? false,
        echoTimelineStarted: this.echoTimelineStarted,
        gravityDir: this.player.move.gravityDir,
        sizeMode: this.player.move.sizeMode,
        difficulty: this.difficulty,
        checkpointIndex: this.activatedCheckpointIndex,
        checkpointCount: this.checkpointVisuals.length,
        lastDeathCause: this.lastDeathCause,
      }),
      feedInputs: (inputs: TickInput[]) => {
        this.inputCtrl.setOverrideQueue(inputs);
      },
      // Allows automated dev smoke checks to step directly to exit portal state verification
      triggerClearForTest: () => this.completeLevel(),
      triggerDeathForTest: () => this.triggerDeath(),
    };
  }
}
