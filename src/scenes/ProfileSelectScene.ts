import Phaser from 'phaser';
import { createParallaxBackdrop, type ParallaxBackdrop } from '../art/environment.ts';
import { ensureWelcomeArtTextures } from '../art/welcomeArt.ts';
import { sfx } from '../audio/sfx.ts';
import { GAME_HEIGHT, GAME_WIDTH, PALETTE } from '../constants.ts';
import { ALL_LEVEL_IDS } from '../levels/index.ts';
import { loadDifficulty, toggleDifficulty } from '../state/difficulty.ts';
import {
  computeCampaignRivalryVerdict,
  loadProfiles,
  type CampaignSummary,
  type ProfileId,
  type ProfileRecord,
} from '../state/profiles.ts';

export class ProfileSelectScene extends Phaser.Scene {
  private selected: ProfileId = 'georgie';
  private backdrop!: ParallaxBackdrop;
  private scrollAcc = 0;
  private cardBorders: Record<ProfileId, Phaser.GameObjects.Graphics> = {} as Record<
    ProfileId,
    Phaser.GameObjects.Graphics
  >;
  private calloutTexts: Record<ProfileId, Phaser.GameObjects.Text> = {} as Record<
    ProfileId,
    Phaser.GameObjects.Text
  >;

  constructor() {
    super('ProfileSelectScene');
  }

  create(): void {
    this.cameras.main.setBackgroundColor(PALETTE.BG_DEEP);
    this.input.mouse?.disableContextMenu();
    this.game.canvas.style.cursor = 'default';

    ensureWelcomeArtTextures(this);

    // Alive multi-layer parallax backdrop + warm ambient teal & gold dust motes
    this.backdrop = createParallaxBackdrop(this);
    this.scrollAcc = 0;
    this.add
      .particles(0, 0, 'pixel-dot', {
        x: { min: 0, max: GAME_WIDTH },
        y: { min: 0, max: GAME_HEIGHT },
        lifespan: { min: 4000, max: 7500 },
        speedX: { min: -14, max: -4 },
        speedY: { min: -8, max: 6 },
        scale: { min: 0.5, max: 1.0 },
        alpha: { start: 0, end: 0.36 },
        tint: [PALETTE.PORTAL_A, PALETTE.EXIT_GOLD, PALETTE.TILE_HIGHLIGHT],
        frequency: 190,
        quantity: 1,
      })
      .setDepth(-8);

    const profiles = loadProfiles();
    const verdict = computeCampaignRivalryVerdict(profiles.georgie, profiles.rene, ALL_LEVEL_IDS);

    // ================= HEADER (y = 8..104) =================
    if (this.textures.exists('brand-logo')) {
      const logo = this.add.image(GAME_WIDTH / 2, 46, 'brand-logo');
      const scale = Math.min(540 / logo.width, 64 / logo.height, 1);
      logo.setScale(scale);
    } else {
      // Machined corner brackets flanking the main title banner
      const br = this.add.graphics();
      br.lineStyle(2, PALETTE.PORTAL_A, 0.85);
      br.lineBetween(GAME_WIDTH / 2 - 266, 16, GAME_WIDTH / 2 - 246, 16);
      br.lineBetween(GAME_WIDTH / 2 - 266, 16, GAME_WIDTH / 2 - 266, 40);
      br.lineStyle(2, PALETTE.PORTAL_B, 0.85);
      br.lineBetween(GAME_WIDTH / 2 + 246, 16, GAME_WIDTH / 2 + 266, 16);
      br.lineBetween(GAME_WIDTH / 2 + 266, 16, GAME_WIDTH / 2 + 266, 40);

      this.add
        .text(GAME_WIDTH / 2, 30, 'NO CHECKPOINTS, GRANDPA', {
          fontFamily: 'monospace',
          fontSize: '32px',
          color: '#ffffff',
          fontStyle: 'bold',
          stroke: '#0d272d',
          strokeThickness: 6,
        })
        .setOrigin(0.5);

      // Glowing dual-color turquoise -> neon-lime pixel divider line
      const div = this.add.graphics();
      div.fillStyle(PALETTE.PORTAL_A, 0.9);
      div.fillRect(GAME_WIDTH / 2 - 220, 50, 220, 2);
      div.fillStyle(PALETTE.PORTAL_B, 0.9);
      div.fillRect(GAME_WIDTH / 2, 50, 220, 2);
      div.fillStyle(PALETTE.WHITE, 1);
      div.fillRect(GAME_WIDTH / 2 - 3, 49, 6, 4);

      this.add
        .text(
          GAME_WIDTH / 2,
          65,
          'WELCOME BACK TO THE LAB! PICK YOUR PROFILE TO CROSS 30 DIMENSIONS & GET HOME.',
          {
            fontFamily: 'monospace',
            fontSize: '12px',
            color: '#fff6cc',
            fontStyle: 'bold',
          }
        )
        .setOrigin(0.5);
    }

    const difficulty = loadDifficulty();
    const isMedium = difficulty === 'medium';

    // Compact rivalry status strip (left) + interactive Difficulty Toggle pill (right)
    const strip = this.add.graphics();
    strip.fillStyle(PALETTE.UI_BG, 0.94);
    strip.lineStyle(1, PALETTE.PORTAL_A, 0.78);
    strip.fillRoundedRect(32, 80, 658, 23, 4);
    strip.strokeRoundedRect(32, 80, 658, 23, 4);
    this.add
      .text(361, 91.5, `5 WORLDS  •  30 DIMENSIONS   |   ${verdict.headline}`, {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: verdict.winner ? '#ffe66d' : '#dff2f4',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const diffColor = isMedium ? PALETTE.PORTAL_B : PALETTE.HOT_CORAL;
    const diffCss = isMedium ? PALETTE.PORTAL_B_CSS : PALETTE.HOT_CORAL_CSS;
    strip.fillStyle(PALETTE.UI_BG, 0.96);
    strip.lineStyle(2, diffColor, 0.95);
    strip.fillRoundedRect(706, 80, 222, 23, 4);
    strip.strokeRoundedRect(706, 80, 222, 23, 4);
    this.add
      .text(817, 91.5, `[H] MODE: ${isMedium ? 'MEDIUM (2 CP)' : 'HARD (CLASSIC)'}`, {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: diffCss,
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .zone(817, 91.5, 222, 23)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', (p: Phaser.Input.Pointer) => {
        if (p.button === 0) {
          sfx.playHover();
          toggleDifficulty();
          this.scene.restart();
        }
      });

    // ================= HERO ART + PROFILE CARDS ROW (y = 112..258) =================
    this.buildPortraitFrame(
      104,
      185,
      'portrait-grandpa',
      'DR. GRANDPA',
      PALETTE.PORTAL_A,
      PALETTE.PORTAL_A_CSS,
      'grandpa'
    );
    this.buildProfileCard(
      'georgie',
      profiles.georgie,
      verdict.georgie,
      331,
      185,
      verdict.winner === 'georgie',
      '1'
    );
    this.buildProfileCard(
      'rene',
      profiles.rene,
      verdict.rene,
      629,
      185,
      verdict.winner === 'rene',
      '2'
    );
    this.buildPortraitFrame(
      856,
      185,
      'portrait-grandpa-leap',
      'PORTAL LAUNCH!',
      PALETTE.PORTAL_B,
      PALETTE.PORTAL_B_CSS,
      'leap'
    );

    // ================= HIGH-FIDELITY HOW TO PLAY & CONTROLS (y = 268..498) =================
    const cx = GAME_WIDTH / 2;
    const panelX = 32;
    const panelY = 268;
    const panelW = 896;
    const panelH = 230;

    const panel = this.add.graphics();
    // Outer frame & dark metallic fill
    panel.fillStyle(PALETTE.UI_BG, 0.95);
    panel.lineStyle(2, PALETTE.UI_BORDER, 0.95);
    panel.fillRoundedRect(panelX, panelY, panelW, panelH, 6);
    panel.strokeRoundedRect(panelX, panelY, panelW, panelH, 6);
    // Beveled header strip
    panel.fillStyle(0x0e2f38, 0.96);
    panel.fillRoundedRect(panelX + 2, panelY + 2, panelW - 4, 26, { tl: 4, tr: 4, bl: 0, br: 0 });
    panel.lineStyle(1, PALETTE.UI_BORDER, 0.8);
    panel.lineBetween(panelX + 2, panelY + 28, panelX + panelW - 2, panelY + 28);
    // Corner accent ticks
    panel.fillStyle(PALETTE.PORTAL_A, 0.95);
    panel.fillRect(panelX, panelY, 12, 2);
    panel.fillRect(panelX, panelY, 2, 12);
    panel.fillStyle(PALETTE.PORTAL_B, 0.95);
    panel.fillRect(panelX + panelW - 12, panelY, 12, 2);
    panel.fillRect(panelX + panelW - 2, panelY, 2, 12);

    this.add
      .text(
        cx,
        panelY + 15,
        isMedium
          ? 'HOW TO PLAY & CONTROLS   •   MEDIUM MODE (2 CHECKPOINTS)   •   PRESS [H] FOR HARD'
          : 'HOW TO PLAY & CONTROLS   •   HARD MODE (ZERO CHECKPOINTS)   •   PRESS [H] FOR MEDIUM',
        {
          fontFamily: 'monospace',
          fontSize: '11px',
          color: isMedium ? PALETTE.PORTAL_B_CSS : PALETTE.HOT_CORAL_CSS,
          fontStyle: 'bold',
        }
      )
      .setOrigin(0.5);

    // 2-Column 3D-Beveled Mechanical Keycaps
    const leftControls: Array<[string, string, string]> = [
      ['A / D  or  ← / →', 'Run (tight air control, keeps momentum)', '#ffe66d'],
      ['Space / W / ↑', 'Jump (hold = higher; stomp enemies!)', '#ffe66d'],
      ['Mouse Aim', 'Aim gun (snaps to riveted panels)', '#eef8fa'],
      ['Left Click', 'Portal A (Turquoise) — fall in, fly out!', PALETTE.PORTAL_A_CSS],
    ];
    const rightControls: Array<[string, string, string]> = [
      ['Right Click', 'Portal B (Neon Lime) — links with A', PALETTE.PORTAL_B_CSS],
      ['Shift / Mid-Click', '8-Way Air-Dash (recharges on land)', '#ffe66d'],
      ['R  /  M', 'Instant Restart  •  Toggle Audio', '#eef8fa'],
      ['Esc  /  Q / E', 'Level Select  •  Switch Worlds 1–5', '#eef8fa'],
    ];

    const drawKeyRow = (x: number, y: number, keyLabel: string, desc: string, keyColor: string) => {
      const capW = 132;
      const capH = 22;
      // Drop shadow (3D keycap base)
      panel.fillStyle(0x041216, 1);
      panel.fillRoundedRect(x, y + 2, capW, capH, 4);
      // Keycap body
      panel.fillStyle(0x113640, 1);
      panel.lineStyle(1, PALETTE.TILE_HIGHLIGHT, 0.95);
      panel.fillRoundedRect(x, y, capW, capH, 4);
      panel.strokeRoundedRect(x, y, capW, capH, 4);
      // Crisp top bevel highlight
      panel.fillStyle(0x4d9aac, 0.75);
      panel.fillRect(x + 4, y + 1, capW - 8, 1);

      this.add
        .text(x + capW / 2, y + capH / 2, keyLabel, {
          fontFamily: 'monospace',
          fontSize: '10px',
          color: keyColor,
          fontStyle: 'bold',
        })
        .setOrigin(0.5);

      this.add
        .text(x + capW + 10, y + capH / 2, desc, {
          fontFamily: 'monospace',
          fontSize: '10px',
          color: '#dff2f4',
        })
        .setOrigin(0, 0.5);
    };

    leftControls.forEach(([key, desc, color], idx) => {
      drawKeyRow(panelX + 16, panelY + 38 + idx * 28, key, desc, color);
    });
    rightControls.forEach(([key, desc, color], idx) => {
      drawKeyRow(panelX + 454, panelY + 38 + idx * 28, key, desc, color);
    });

    // Steel divider above live animated sprite legend
    panel.lineStyle(1, PALETTE.UI_BORDER, 0.75);
    panel.lineBetween(panelX + 16, panelY + 154, panelX + panelW - 16, panelY + 154);

    // Live animated in-game sprite legend row (y = 446 -> panelY + 178)
    const legendY = panelY + 178;

    const legPortalA = this.add.sprite(panelX + 34, legendY, 'portal-a', 0).setScale(0.42);
    legPortalA.play('portal-a-anim');
    const legPortalB = this.add.sprite(panelX + 58, legendY, 'portal-b', 0).setScale(0.42);
    legPortalB.play('portal-b-anim');
    this.add
      .text(panelX + 76, legendY, 'Portals (riveted panels only)', {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#dff2f4',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);

    this.add.image(panelX + 318, legendY - 1, 'spikes-up').setScale(0.62);
    this.add
      .text(panelX + 336, legendY, 'Coral = 1-Hit Death', {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#ff96a8',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);

    const legCrystal = this.add.sprite(panelX + 516, legendY, 'crystal', 0).setScale(0.72);
    legCrystal.play('crystal-spin');
    this.add
      .text(panelX + 534, legendY, 'Optional Crystal', {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#eac4ff',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);

    const legExit = this.add.sprite(panelX + 712, legendY, 'exit-portal', 0).setScale(0.36);
    legExit.play('exit-swirl');
    this.add
      .text(panelX + 734, legendY, 'Exit Arch (Goal!)', {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#ffe66d',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);

    // Recessed Pro Tip bar
    panel.fillStyle(0x06161b, 0.9);
    panel.lineStyle(1, PALETTE.TILE_HIGHLIGHT, 0.6);
    panel.fillRoundedRect(panelX + 16, panelY + 198, panelW - 32, 22, 4);
    panel.strokeRoundedRect(panelX + 16, panelY + 198, panelW - 32, 22, 4);
    this.add
      .text(
        cx,
        panelY + 209,
        'TIP: Fall into a floor portal → exit a wall portal to fly!  Dash sideways out of downward portals.  Worlds: TIME, GRAVITY, SIZE & CHAOS!',
        {
          fontFamily: 'monospace',
          fontSize: '10px',
          color: '#fff6cc',
          fontStyle: 'bold',
        }
      )
      .setOrigin(0.5);

    // Bottom prompt
    this.add
      .text(cx, 519, 'CLICK A PROFILE OR PRESS [1] GEORGIE  •  [2] RENÉ  •  [ENTER] PLAY  •  [M] AUDIO', {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#87b2bc',
      })
      .setOrigin(0.5);

    this.refreshSelectionBorders();

    // Keyboard navigation
    const kb = this.input.keyboard!;
    const startSelected = () => this.launchProfile(this.selected);
    kb.once('keydown-ONE', () => this.launchProfile('georgie'));
    kb.once('keydown-TWO', () => this.launchProfile('rene'));
    kb.on('keydown-M', () => sfx.toggleMute());
    kb.once('keydown-H', () => {
      sfx.playHover();
      toggleDifficulty();
      this.scene.restart();
    });
    kb.on('keydown-LEFT', () => {
      this.selected = 'georgie';
      this.refreshSelectionBorders();
    });
    kb.on('keydown-A', () => {
      this.selected = 'georgie';
      this.refreshSelectionBorders();
    });
    kb.on('keydown-RIGHT', () => {
      this.selected = 'rene';
      this.refreshSelectionBorders();
    });
    kb.on('keydown-D', () => {
      this.selected = 'rene';
      this.refreshSelectionBorders();
    });
    kb.once('keydown-ENTER', startSelected);
    kb.once('keydown-SPACE', startSelected);

    if (import.meta.env.DEV) {
      (window as unknown as Record<string, unknown>).__GRANDPA_DEV__ = {
        sceneName: 'ProfileSelectScene',
        profiles,
        verdict,
        selectProfile: (id: ProfileId) => this.launchProfile(id),
      };
    }
  }

  private buildPortraitFrame(
    x: number,
    y: number,
    textureKey: string,
    nameplate: string,
    borderColor: number,
    labelColor: string,
    character: 'grandpa' | 'leap'
  ): void {
    const w = 144;
    const h = 146;

    // Soft ambient glow behind frame
    this.add
      .image(x, y, 'glow-soft')
      .setScale(2.8)
      .setTint(borderColor)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.2)
      .setDepth(1);

    // Machined double-bevel pixel frame
    const frame = this.add.graphics().setDepth(2);
    frame.fillStyle(0x041115, 1);
    frame.fillRoundedRect(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4, 7);
    frame.fillStyle(PALETTE.UI_BG, 0.96);
    frame.lineStyle(2, borderColor, 0.95);
    frame.fillRoundedRect(x - w / 2, y - h / 2, w, h, 6);
    frame.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 6);
    // Inner metallic bevel rim
    frame.lineStyle(1, PALETTE.TILE_HIGHLIGHT, 0.65);
    frame.strokeRoundedRect(x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, 3);

    // Crisp native 1:1 128x128 portrait (4x pixel resolution vs 64x64!)
    const portrait = this.add.image(x, y - 3, textureKey).setScale(1).setDepth(3);

    // Subtle gloss bar along top glass of frame
    const gloss = this.add.graphics().setDepth(4);
    gloss.fillStyle(PALETTE.WHITE, 0.05);
    gloss.fillRect(x - 64, y - 67, 128, 12);

    // Gentle living bob animation
    this.tweens.add({
      targets: portrait,
      y: y - 5,
      duration: character === 'grandpa' ? 1400 : 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Live ambient sparks: leaking gun droplets on Grandpa, Mach launch trail on Portal Launch!
    if (character === 'grandpa') {
      this.add
        .particles(x + 42, y + 26, 'pixel-dot', {
          lifespan: { min: 450, max: 850 },
          speedX: { min: 6, max: 24 },
          speedY: { min: -10, max: 28 },
          scale: { start: 1.0, end: 0 },
          alpha: { start: 0.95, end: 0 },
          tint: [PALETTE.PORTAL_A, PALETTE.PORTAL_B, PALETTE.PORTAL_A_LIGHT],
          frequency: 190,
          quantity: 1,
        })
        .setDepth(5);
    } else {
      this.add
        .particles(x - 42, y - 16, 'pixel-dot', {
          y: { min: -18, max: 18 },
          lifespan: { min: 450, max: 850 },
          speedX: { min: 35, max: 75 },
          speedY: { min: -10, max: 10 },
          scale: { start: 1.0, end: 0 },
          alpha: { start: 0.9, end: 0 },
          tint: [PALETTE.PORTAL_B, PALETTE.PORTAL_A, PALETTE.WHITE],
          frequency: 180,
          quantity: 1,
        })
        .setDepth(5);
    }

    // Crisp shaded corner rivets on frame
    frame.fillStyle(PALETTE.TILE_HIGHLIGHT, 1);
    frame.fillRect(x - w / 2 + 4, y - h / 2 + 4, 3, 3);
    frame.fillRect(x + w / 2 - 7, y - h / 2 + 4, 3, 3);
    frame.fillRect(x - w / 2 + 4, y + h / 2 - 7, 3, 3);
    frame.fillRect(x + w / 2 - 7, y + h / 2 - 7, 3, 3);
    frame.fillStyle(0x0a1f24, 1);
    frame.fillRect(x - w / 2 + 5, y - h / 2 + 5, 2, 2);
    frame.fillRect(x + w / 2 - 6, y - h / 2 + 5, 2, 2);
    frame.fillRect(x - w / 2 + 5, y + h / 2 - 6, 2, 2);
    frame.fillRect(x + w / 2 - 6, y + h / 2 - 6, 2, 2);

    // Nameplate banner along bottom edge of portrait frame
    const plate = this.add.graphics().setDepth(4);
    plate.fillStyle(PALETTE.UI_BG, 0.92);
    plate.lineStyle(1, borderColor, 0.85);
    plate.fillRoundedRect(x - w / 2 + 10, y + h / 2 - 21, w - 20, 17, 3);
    plate.strokeRoundedRect(x - w / 2 + 10, y + h / 2 - 21, w - 20, 17, 3);

    this.add
      .text(x, y + h / 2 - 12.5, nameplate, {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: labelColor,
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(6);
  }

  private buildProfileCard(
    id: ProfileId,
    rec: ProfileRecord,
    summary: CampaignSummary,
    x: number,
    y: number,
    isLeader: boolean,
    shortcut: string
  ): void {
    const w = 274;
    const h = 146;

    const bg = this.add.graphics().setDepth(2);
    bg.fillStyle(PALETTE.UI_BG, 0.95);
    bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 6);
    bg.fillStyle(PALETTE.PANEL_RIVET, 1);
    bg.fillRect(x - w / 2 + 8, y - h / 2 + 8, 3, 3);
    bg.fillRect(x + w / 2 - 11, y - h / 2 + 8, 3, 3);
    bg.fillRect(x - w / 2 + 8, y + h / 2 - 11, 3, 3);
    bg.fillRect(x + w / 2 - 11, y + h / 2 - 11, 3, 3);

    const border = this.add.graphics().setDepth(3);
    this.cardBorders[id] = border;

    const accent = id === 'georgie' ? PALETTE.PORTAL_A_CSS : '#ffe66d';
    const crown = isLeader ? ' ★' : '';
    this.add
      .text(x - w / 2 + 16, y - h / 2 + 14, `PLAY AS ${rec.displayName.toUpperCase()}${crown}`, {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: accent,
        fontStyle: 'bold',
      })
      .setDepth(4);

    this.add
      .text(x + w / 2 - 14, y - h / 2 + 16, `[${shortcut}]`, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#87b2bc',
      })
      .setOrigin(1, 0)
      .setDepth(4);

    const lines = [
      `CLEARED:      ${summary.clearedCount} / ${summary.totalLevels}`,
      `LEVEL CROWNS: ${summary.crowns}`,
      `CRYSTALS:     ${summary.crystalCount} / ${summary.totalLevels}`,
      `TOTAL DEATHS: ${rec.totalDeaths}`,
    ];
    this.add
      .text(x - w / 2 + 16, y - h / 2 + 46, lines.join('\n'), {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#eef8fa',
        lineSpacing: 6,
      })
      .setDepth(4);

    this.calloutTexts[id] = this.add
      .text(x + w / 2 - 14, y + h / 2 - 12, 'CLICK / ENTER →', {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: accent,
        fontStyle: 'bold',
      })
      .setOrigin(1, 1)
      .setDepth(4);

    const hit = this.add
      .zone(x, y, w, h)
      .setInteractive({ useHandCursor: true })
      .on('pointerover', () => {
        if (this.selected !== id) sfx.playHover();
        this.selected = id;
        this.refreshSelectionBorders();
      })
      .on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (pointer.button === 0) {
          this.launchProfile(id);
        }
      });
    hit.setDepth(5);
  }

  private refreshSelectionBorders(): void {
    (['georgie', 'rene'] as ProfileId[]).forEach((id) => {
      const g = this.cardBorders[id];
      const x = id === 'georgie' ? 331 : 629;
      const y = 185;
      const w = 274;
      const h = 146;
      const active = this.selected === id;
      g.clear();
      if (active) {
        g.lineStyle(3, id === 'georgie' ? PALETTE.PORTAL_A : PALETTE.EXIT_GOLD, 1);
      } else {
        g.lineStyle(2, PALETTE.UI_BORDER, 0.72);
      }
      g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 6);
      this.calloutTexts[id].setAlpha(active ? 1 : 0.35);
    });
  }

  update(): void {
    this.scrollAcc += 0.35;
    this.backdrop.updateScroll(this.scrollAcc, 0);
  }

  private launchProfile(profileId: ProfileId): void {
    sfx.playJump();
    this.scene.start('LevelSelectScene', { profileId });
  }
}
