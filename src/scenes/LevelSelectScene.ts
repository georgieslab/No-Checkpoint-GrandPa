import Phaser from 'phaser';
import { createParallaxBackdrop, type ParallaxBackdrop } from '../art/environment.ts';
import { sfx } from '../audio/sfx.ts';
import { GAME_HEIGHT, GAME_WIDTH, PALETTE } from '../constants.ts';
import {
  ALL_LEVEL_IDS,
  getWorldIndexForLevel,
  WORLDS,
} from '../levels/index.ts';
import { loadDifficulty, toggleDifficulty } from '../state/difficulty.ts';
import {
  computeCampaignRivalryVerdict,
  computeLevelRivalryVerdict,
  formatTimeMs,
  getLevelRecord,
  loadProfiles,
  PROFILE_DISPLAY_NAMES,
  type ProfileId,
} from '../state/profiles.ts';

interface LevelSelectData {
  profileId?: ProfileId;
  selectedLevelId?: string;
  worldIdx?: number;
}

export class LevelSelectScene extends Phaser.Scene {
  private profileId: ProfileId = 'georgie';
  private worldIdx = 0;
  private selectedIndex = 0;
  private backdrop!: ParallaxBackdrop;
  private scrollAcc = 0;

  private cardBorders: Phaser.GameObjects.Graphics[] = [];
  private rivalryHeadlineText!: Phaser.GameObjects.Text;
  private rivalryStatsText!: Phaser.GameObjects.Text;

  constructor() {
    super('LevelSelectScene');
  }

  init(data: LevelSelectData): void {
    this.profileId = data.profileId ?? 'georgie';
    if (typeof data.worldIdx === 'number' && data.worldIdx >= 0 && data.worldIdx < WORLDS.length) {
      this.worldIdx = data.worldIdx;
    } else if (data.selectedLevelId) {
      this.worldIdx = getWorldIndexForLevel(data.selectedLevelId);
    } else {
      this.worldIdx = 0;
    }

    const levels = WORLDS[this.worldIdx].levels;
    if (data.selectedLevelId) {
      const idx = levels.findIndex((l) => l.id === data.selectedLevelId);
      this.selectedIndex = idx >= 0 ? idx : 0;
    } else {
      this.selectedIndex = 0;
    }
    this.cardBorders = [];
  }

  create(): void {
    const world = WORLDS[this.worldIdx];
    const isChrono = this.worldIdx === 1;
    const isGrav = this.worldIdx === 2;
    const isMini = this.worldIdx === 3;
    const isChaos = this.worldIdx === 4;
    const worldAccentNum = isChrono
      ? PALETTE.HOT_CORAL
      : isGrav
        ? PALETTE.CRYSTAL_AMETHYST
        : isChaos
          ? PALETTE.PORTAL_B
          : PALETTE.PORTAL_A;
    const worldAccentCss = isChrono
      ? PALETTE.HOT_CORAL_CSS
      : isGrav
        ? '#c77dff'
        : isMini
          ? '#ffd166'
          : isChaos
            ? PALETTE.PORTAL_B_CSS
            : PALETTE.PORTAL_A_CSS;
    const cardSuffix = isChrono ? ' • ECHO' : isGrav ? ' • GRAV' : isMini ? ' • MINI' : isChaos ? ' • CHAOS' : '';

    this.cameras.main.setBackgroundColor(PALETTE.BG_DEEP);
    this.input.mouse?.disableContextMenu();
    this.game.canvas.style.cursor = 'default';

    this.backdrop = createParallaxBackdrop(this);
    if (isChrono) {
      this.backdrop.far.setTint(0xcbe2ff);
      this.backdrop.mid.setTint(0xcbe2ff);
    } else if (isGrav) {
      this.backdrop.far.setTint(0xe2d4ff);
      this.backdrop.mid.setTint(0xe2d4ff);
    } else if (isMini) {
      this.backdrop.far.setTint(0xfff0c2);
      this.backdrop.mid.setTint(0xfff0c2);
    } else if (isChaos) {
      this.backdrop.far.setTint(0xd2e8ff);
      this.backdrop.mid.setTint(0xd2e8ff);
    }
    this.scrollAcc = 0;
    this.add
      .particles(0, 0, 'pixel-dot', {
        x: { min: 0, max: GAME_WIDTH },
        y: { min: 0, max: GAME_HEIGHT },
        lifespan: { min: 4000, max: 7500 },
        speedX: { min: -16, max: -5 },
        speedY: { min: -8, max: 8 },
        scale: { min: 0.5, max: 1.0 },
        alpha: { start: 0, end: 0.32 },
        tint: isChrono
          ? [PALETTE.PORTAL_A, PALETTE.HOT_CORAL_LIGHT]
          : isGrav
            ? [PALETTE.CRYSTAL_AMETHYST, 0x56cfe1]
            : isMini
              ? [PALETTE.EXIT_GOLD, PALETTE.PORTAL_A]
              : [PALETTE.PORTAL_A, PALETTE.PORTAL_B],
        frequency: 230,
        quantity: 1,
      })
      .setDepth(-8);

    const profiles = loadProfiles();
    const g = profiles.georgie;
    const r = profiles.rene;
    const campaign = computeCampaignRivalryVerdict(g, r, ALL_LEVEL_IDS);

    // Interactive 5-World Switcher Tabs at top (exact 888px total: 5*168 + 4*12)
    const tabW = 168;
    const tabH = 34;
    const tabGap = 12;
    const tabStartX = GAME_WIDTH / 2 - 2 * (tabW + tabGap);
    const tabY = 26;
    WORLDS.forEach((wDef, i) => {
      const tx = tabStartX + i * (tabW + tabGap);
      const active = i === this.worldIdx;
      const tabColor =
        i === 1
          ? PALETTE.HOT_CORAL
          : i === 2
            ? PALETTE.CRYSTAL_AMETHYST
            : i === 3
              ? PALETTE.EXIT_GOLD
              : i === 4
                ? PALETTE.PORTAL_B
                : PALETTE.PORTAL_A;
      const tBg = this.add.graphics();
      tBg.fillStyle(PALETTE.UI_BG, active ? 0.98 : 0.72);
      tBg.lineStyle(2, active ? tabColor : PALETTE.UI_BORDER, active ? 1 : 0.65);
      tBg.fillRoundedRect(tx - tabW / 2, tabY - tabH / 2, tabW, tabH, 5);
      tBg.strokeRoundedRect(tx - tabW / 2, tabY - tabH / 2, tabW, tabH, 5);

      this.add
        .text(tx, tabY, wDef.shortTab, {
          fontFamily: 'monospace',
          fontSize: '12px',
          color: active ? '#ffffff' : '#87b2bc',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);

      this.add
        .zone(tx, tabY, tabW, tabH)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', (p: Phaser.Input.Pointer) => {
          if (p.button === 0 && i !== this.worldIdx) {
            sfx.playHover();
            this.scene.restart({ profileId: this.profileId, worldIdx: i });
          }
        });
    });

    // Active world twist banner & campaign scoreboard
    const name = PROFILE_DISPLAY_NAMES[this.profileId].toUpperCase();
    const totalLevels = ALL_LEVEL_IDS.length;
    this.add
      .text(
        GAME_WIDTH / 2,
        58,
        `${world.twistBanner}`,
        {
          fontFamily: 'monospace',
          fontSize: '11px',
          color: worldAccentCss,
          fontStyle: 'bold',
        }
      )
      .setOrigin(0.5);

    this.add
      .text(
        GAME_WIDTH / 2,
        78,
        `PLAYING AS: ${name}   •   ALL CROWNS: GEORGIE ${campaign.georgie.crowns} — ${campaign.rene.crowns} RENÉ   •   CRYSTALS: G ${campaign.georgie.crystalCount}/${totalLevels}  R ${campaign.rene.crystalCount}/${totalLevels}`,
        {
          fontFamily: 'monospace',
          fontSize: '11px',
          color: this.profileId === 'georgie' ? PALETTE.PORTAL_A_CSS : '#ffe66d',
          fontStyle: 'bold',
        }
      )
      .setOrigin(0.5);
    void worldAccentNum;

    // 3x2 Level Card Grid
    const cardW = 280;
    const cardH = 132;
    const gapX = 24;
    const gapY = 20;
    const gridW = cardW * 3 + gapX * 2;
    const startX = (GAME_WIDTH - gridW) / 2 + cardW / 2;
    const startY = 172;

    world.levels.forEach((lvl, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const cx = startX + col * (cardW + gapX);
      const cy = startY + row * (cardH + gapY);

      const bg = this.add.graphics();
      bg.fillStyle(PALETTE.UI_BG, 0.94);
      bg.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 6);
      bg.fillStyle(PALETTE.PANEL_RIVET, 1);
      bg.fillRect(cx - cardW / 2 + 7, cy - cardH / 2 + 7, 3, 3);
      bg.fillRect(cx + cardW / 2 - 10, cy - cardH / 2 + 7, 3, 3);
      bg.fillRect(cx - cardW / 2 + 7, cy + cardH / 2 - 10, 3, 3);
      bg.fillRect(cx + cardW / 2 - 10, cy + cardH / 2 - 10, 3, 3);

      const border = this.add.graphics();
      this.cardBorders.push(border);

      const shortName = lvl.dimensionName.replace(/^DIM-\d+:\s*/, '');
      const numStr = lvl.dimensionName.match(/^DIM-\d+/)?.[0] ?? `DIM-${String(idx + 1).padStart(2, '0')}`;

      this.add.text(cx - cardW / 2 + 16, cy - cardH / 2 + 13, numStr, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: worldAccentCss,
        fontStyle: 'bold',
      });

      const verdict = computeLevelRivalryVerdict(g, r, lvl.id);
      const tagText =
        verdict.winner === 'georgie'
          ? 'G ★'
          : verdict.winner === 'rene'
            ? 'R ★'
            : verdict.winner === 'tie'
              ? 'TIE'
              : 'OPEN';
      const tagColor =
        verdict.winner === 'georgie'
          ? PALETTE.PORTAL_A_CSS
          : verdict.winner === 'rene'
            ? '#ffe66d'
            : '#5f8d98';
      this.add
        .text(cx + cardW / 2 - 16, cy - cardH / 2 + 13, tagText, {
          fontFamily: 'monospace',
          fontSize: '12px',
          color: tagColor,
          fontStyle: 'bold',
        })
        .setOrigin(1, 0);

      this.add.text(cx - cardW / 2 + 16, cy - cardH / 2 + 34, shortName, {
        fontFamily: 'monospace',
        fontSize: '15px',
        color: '#ffffff',
        fontStyle: 'bold',
      });

      const activeRec = getLevelRecord(profiles[this.profileId], lvl.id);
      const statsLines = [
        `BEST:   ${formatTimeMs(activeRec.bestTimeMs)}`,
        `FEWEST: ${activeRec.fewestDeaths === null ? '--' : activeRec.fewestDeaths} deaths`,
      ];
      this.add.text(cx - cardW / 2 + 16, cy - cardH / 2 + 64, statsLines.join('\n'), {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#dff2f4',
        lineSpacing: 5,
      });

      const crysIcon = this.add
        .sprite(cx + cardW / 2 - 30, cy + cardH / 2 - 28, 'crystal', 0)
        .setScale(0.95)
        .setAlpha(activeRec.crystalCollected ? 1 : 0.2);
      if (activeRec.crystalCollected) crysIcon.play('crystal-spin');

      const perCardTag = lvl.quietHome ? ' • HOME' : cardSuffix;
      this.add.text(cx - cardW / 2 + 16, cy + cardH / 2 - 22, `[${idx + 1}] PLAY${perCardTag}`, {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: PALETTE.PORTAL_B_CSS,
        fontStyle: 'bold',
      });

      const hit = this.add
        .zone(cx, cy, cardW, cardH)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => {
          if (this.selectedIndex !== idx) {
            sfx.playHover();
            this.selectedIndex = idx;
            this.refreshSelection();
          }
        })
        .on('pointerdown', (pointer: Phaser.Input.Pointer) => {
          if (pointer.button === 0) {
            this.launchLevel(idx);
          }
        });
      hit.setDepth(5);
    });

    // Bottom selected-level side-by-side rivalry bar
    const barW = 888;
    const barH = 66;
    const barY = 452;
    const bar = this.add.graphics();
    bar.fillStyle(PALETTE.UI_BG, 0.94);
    bar.lineStyle(2, PALETTE.UI_BORDER, 0.95);
    bar.fillRoundedRect(GAME_WIDTH / 2 - barW / 2, barY - barH / 2, barW, barH, 6);
    bar.strokeRoundedRect(GAME_WIDTH / 2 - barW / 2, barY - barH / 2, barW, barH, 6);

    this.rivalryHeadlineText = this.add
      .text(GAME_WIDTH / 2, barY - 14, '', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#ffe66d',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.rivalryStatsText = this.add
      .text(GAME_WIDTH / 2, barY + 12, '', {
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#eef8fa',
      })
      .setOrigin(0.5);

    const diffMode = loadDifficulty();
    const diffLabel = diffMode === 'medium' ? 'MEDIUM (2 CP)' : 'HARD';
    this.add
      .text(
        GAME_WIDTH / 2,
        512,
        `[ENTER] PLAY  •  [Q/E] WORLD  •  [H] MODE: ${diffLabel}  •  [TAB] RIVAL  •  [M] AUDIO  •  [ESC] BACK`,
        {
          fontFamily: 'monospace',
          fontSize: '10px',
          color: diffMode === 'medium' ? PALETTE.PORTAL_B_CSS : PALETTE.HOT_CORAL_CSS,
          fontStyle: 'bold',
        }
      )
      .setOrigin(0.5);

    this.refreshSelection();

    // Keyboard controls
    const kb = this.input.keyboard!;
    const move = (delta: number) => {
      sfx.playHover();
      this.selectedIndex = (this.selectedIndex + delta + world.levels.length) % world.levels.length;
      this.refreshSelection();
    };
    kb.on('keydown-LEFT', () => move(-1));
    kb.on('keydown-A', () => move(-1));
    kb.on('keydown-RIGHT', () => move(1));
    kb.on('keydown-D', () => move(1));
    kb.on('keydown-UP', () => move(-3));
    kb.on('keydown-W', () => move(-3));
    kb.on('keydown-DOWN', () => move(3));
    kb.on('keydown-S', () => move(3));

    kb.once('keydown-Q', () => {
      const prevIdx = (this.worldIdx - 1 + WORLDS.length) % WORLDS.length;
      sfx.playHover();
      this.scene.restart({ profileId: this.profileId, worldIdx: prevIdx });
    });
    kb.once('keydown-E', () => {
      const nextIdx = (this.worldIdx + 1) % WORLDS.length;
      sfx.playHover();
      this.scene.restart({ profileId: this.profileId, worldIdx: nextIdx });
    });

    kb.once('keydown-ENTER', () => this.launchLevel(this.selectedIndex));
    kb.once('keydown-SPACE', () => this.launchLevel(this.selectedIndex));
    kb.once('keydown-H', () => {
      sfx.playHover();
      toggleDifficulty();
      this.scene.restart({
        profileId: this.profileId,
        worldIdx: this.worldIdx,
        selectedLevelId: world.levels[this.selectedIndex].id,
      });
    });
    kb.on('keydown-M', () => sfx.toggleMute());

    kb.once('keydown-TAB', (ev: KeyboardEvent) => {
      ev.preventDefault();
      const other: ProfileId = this.profileId === 'georgie' ? 'rene' : 'georgie';
      sfx.playHover();
      this.scene.restart({
        profileId: other,
        worldIdx: this.worldIdx,
        selectedLevelId: world.levels[this.selectedIndex].id,
      });
    });

    const numKeys = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX'];
    numKeys.forEach((keyName, idx) => {
      if (idx < world.levels.length) {
        kb.once(`keydown-${keyName}`, () => this.launchLevel(idx));
      }
    });

    kb.once('keydown-ESC', () => {
      this.scene.start('ProfileSelectScene');
    });

    if (import.meta.env.DEV) {
      (window as unknown as Record<string, unknown>).__GRANDPA_DEV__ = {
        sceneName: 'LevelSelectScene',
        profileId: this.profileId,
        worldIdx: this.worldIdx,
        levels: world.levels.map((l) => l.id),
        campaign,
        selectLevel: (idx: number) => this.launchLevel(idx),
      };
    }
  }

  private refreshSelection(): void {
    const world = WORLDS[this.worldIdx];
    const cardW = 280;
    const cardH = 132;
    const gapX = 24;
    const gapY = 20;
    const gridW = cardW * 3 + gapX * 2;
    const startX = (GAME_WIDTH - gridW) / 2 + cardW / 2;
    const startY = 172;
    const accent = this.profileId === 'georgie' ? PALETTE.PORTAL_A : PALETTE.EXIT_GOLD;

    this.cardBorders.forEach((g, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const cx = startX + col * (cardW + gapX);
      const cy = startY + row * (cardH + gapY);
      g.clear();
      if (idx === this.selectedIndex) {
        g.lineStyle(3, accent, 1);
      } else {
        g.lineStyle(2, PALETTE.UI_BORDER, 0.72);
      }
      g.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 6);
    });

    const profiles = loadProfiles();
    const lvl = world.levels[this.selectedIndex];
    const gRec = getLevelRecord(profiles.georgie, lvl.id);
    const rRec = getLevelRecord(profiles.rene, lvl.id);
    const verdict = computeLevelRivalryVerdict(profiles.georgie, profiles.rene, lvl.id);

    this.rivalryHeadlineText.setText(`${lvl.dimensionName}   —   ${verdict.headline}`);
    this.rivalryStatsText.setText(
      `GEORGIE: ${formatTimeMs(gRec.bestTimeMs)}  •  ${gRec.fewestDeaths === null ? '--' : gRec.fewestDeaths}d  •  ${gRec.crystalCollected ? 'CRYSTAL ★' : 'no crystal'}` +
        `     |     ` +
        `RENÉ: ${formatTimeMs(rRec.bestTimeMs)}  •  ${rRec.fewestDeaths === null ? '--' : rRec.fewestDeaths}d  •  ${rRec.crystalCollected ? 'CRYSTAL ★' : 'no crystal'}`
    );
  }

  private launchLevel(idx: number): void {
    const lvl = WORLDS[this.worldIdx].levels[idx];
    if (!lvl) return;
    sfx.playJump();
    this.scene.start('GameScene', { profileId: this.profileId, levelId: lvl.id });
  }

  update(): void {
    this.scrollAcc += 0.35;
    this.backdrop.updateScroll(this.scrollAcc, 0);
  }
}
