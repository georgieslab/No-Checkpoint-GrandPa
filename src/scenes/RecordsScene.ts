import Phaser from 'phaser';
import { createParallaxBackdrop, type ParallaxBackdrop } from '../art/environment.ts';
import { getWorldThemeForLevel } from '../art/themes.ts';
import { sfx } from '../audio/sfx.ts';
import { GAME_HEIGHT, GAME_WIDTH, PALETTE } from '../constants.ts';
import { ALL_LEVEL_IDS, getLevelById, getNextLevel } from '../levels/index.ts';
import {
  computeCampaignRivalryVerdict,
  computeLevelRivalryVerdict,
  formatTimeMs,
  getLevelRecord,
  loadProfiles,
  PROFILE_DISPLAY_NAMES,
  type ClearSummary,
  type ProfileId,
} from '../state/profiles.ts';

interface RecordsSceneData {
  profileId: ProfileId;
  levelId: string;
  clearTimeMs: number;
  runDeaths: number;
  gotCrystal: boolean;
  summary: ClearSummary;
}

export class RecordsScene extends Phaser.Scene {
  private dataPayload!: RecordsSceneData;
  private backdrop!: ParallaxBackdrop;
  private scrollAcc = 0;

  constructor() {
    super('RecordsScene');
  }

  init(data: RecordsSceneData): void {
    this.dataPayload = data;
  }

  create(): void {
    const lvl = getLevelById(this.dataPayload.levelId);
    const nextLvl = getNextLevel(lvl.id);
    const theme = getWorldThemeForLevel(lvl);

    this.cameras.main.setBackgroundColor(theme.bgDeepHex);
    this.game.canvas.style.cursor = 'default';
    this.backdrop = createParallaxBackdrop(this, theme.id);
    this.scrollAcc = 0;
    this.add
      .particles(0, 0, 'pixel-dot', {
        x: { min: 0, max: GAME_WIDTH },
        y: { min: 0, max: GAME_HEIGHT },
        lifespan: { min: 3800, max: 6800 },
        speedX: { min: -14, max: -4 },
        speedY: { min: -14, max: 4 },
        scale: { min: 0.6, max: 1.2 },
        alpha: { start: 0, end: 0.45 },
        tint: [PALETTE.EXIT_GOLD, theme.accentHex, PALETTE.PORTAL_B],
        frequency: 170,
        quantity: 1,
      })
      .setDepth(-8);
    const profiles = loadProfiles();
    const g = getLevelRecord(profiles.georgie, lvl.id);
    const r = getLevelRecord(profiles.rene, lvl.id);
    const verdict = computeLevelRivalryVerdict(profiles.georgie, profiles.rene, lvl.id);
    const campaign = computeCampaignRivalryVerdict(profiles.georgie, profiles.rene, ALL_LEVEL_IDS);

    const activeName = PROFILE_DISPLAY_NAMES[this.dataPayload.profileId].toUpperCase();

    // Clear header
    this.add
      .text(GAME_WIDTH / 2, 36, lvl.quietHome ? 'WELCOME HOME, GRANDPA!' : 'DIMENSION ESCAPED!', {
        fontFamily: 'monospace',
        fontSize: '32px',
        color: PALETTE.EXIT_CSS,
        fontStyle: 'bold',
        stroke: '#0d272d',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const badges: string[] = [];
    if (this.dataPayload.summary.isNewBestTime) badges.push('NEW BEST TIME');
    if (this.dataPayload.summary.isNewFewestDeaths) badges.push('FEWEST DEATHS');
    if (this.dataPayload.summary.isFirstCrystal) badges.push('FIRST CRYSTAL');

    this.add
      .text(
        GAME_WIDTH / 2,
        70,
        `${lvl.dimensionName}  •  ${activeName}  •  ${formatTimeMs(this.dataPayload.clearTimeMs)}  •  ${this.dataPayload.runDeaths} DEATHS  •  CRYSTAL: ${this.dataPayload.gotCrystal ? 'YES' : 'NO'}` +
          (badges.length > 0 ? `  [${badges.join(' / ')}]` : ''),
        {
          fontFamily: 'monospace',
          fontSize: '11px',
          color: '#1ff0dc',
          fontStyle: 'bold',
        }
      )
      .setOrigin(0.5);

    // Rivalry winner banner
    const banner = this.add.graphics();
    banner.fillStyle(PALETTE.UI_BG, 0.95);
    banner.lineStyle(2, verdict.winner === 'rene' ? PALETTE.EXIT_GOLD : PALETTE.PORTAL_A, 1);
    banner.fillRoundedRect(GAME_WIDTH / 2 - 360, 92, 720, 44, 6);
    banner.strokeRoundedRect(GAME_WIDTH / 2 - 360, 92, 720, 44, 6);

    this.add
      .text(GAME_WIDTH / 2, 108, verdict.headline, {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#ffe66d',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add
      .text(
        GAME_WIDTH / 2,
        126,
        `CAMPAIGN CROWNS: GEORGIE ${campaign.georgie.crowns} — ${campaign.rene.crowns} RENÉ   •   CLEARED: G ${campaign.georgie.clearedCount}/${ALL_LEVEL_IDS.length}  R ${campaign.rene.clearedCount}/${ALL_LEVEL_IDS.length}`,
        {
          fontFamily: 'monospace',
          fontSize: '10px',
          color: '#87b2bc',
        }
      )
      .setOrigin(0.5);

    // Side-by-side comparison table (for this dimension)
    const tx = GAME_WIDTH / 2;
    const ty = 286;
    const tw = 740;
    const th = 250;

    const tbl = this.add.graphics();
    tbl.fillStyle(PALETTE.UI_BG, 0.94);
    tbl.lineStyle(2, PALETTE.UI_BORDER, 0.95);
    tbl.fillRoundedRect(tx - tw / 2, ty - th / 2, tw, th, 6);
    tbl.strokeRoundedRect(tx - tw / 2, ty - th / 2, tw, th, 6);

    const colLabel = tx - 340;
    const colG = tx - 30;
    const colR = tx + 210;

    this.add.text(colLabel, ty - 102, 'DIMENSION METRIC', {
      fontFamily: 'monospace',
      fontSize: '13px',
      color: '#87b2bc',
      fontStyle: 'bold',
    });
    this.add
      .text(colG, ty - 102, verdict.winner === 'georgie' ? 'GEORGIE ★' : 'GEORGIE', {
        fontFamily: 'monospace',
        fontSize: '18px',
        color: PALETTE.PORTAL_A_CSS,
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0);
    this.add
      .text(colR, ty - 102, verdict.winner === 'rene' ? 'RENÉ ★' : 'RENÉ', {
        fontFamily: 'monospace',
        fontSize: '18px',
        color: '#ffe66d',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0);

    tbl.lineStyle(1, PALETTE.UI_BORDER, 0.7);
    tbl.lineBetween(tx - tw / 2 + 18, ty - 70, tx + tw / 2 - 18, ty - 70);

    const rows: Array<{
      label: string;
      gVal: string;
      rVal: string;
      gWin: boolean;
      rWin: boolean;
    }> = [
      {
        label: 'BEST TIME',
        gVal: formatTimeMs(g.bestTimeMs),
        rVal: formatTimeMs(r.bestTimeMs),
        gWin: verdict.fasterTime === 'georgie',
        rWin: verdict.fasterTime === 'rene',
      },
      {
        label: 'FEWEST DEATHS (CLEAR)',
        gVal: g.fewestDeaths === null ? '--' : String(g.fewestDeaths),
        rVal: r.fewestDeaths === null ? '--' : String(r.fewestDeaths),
        gWin: verdict.fewerDeaths === 'georgie',
        rWin: verdict.fewerDeaths === 'rene',
      },
      {
        label: 'CRYSTAL COLLECTED',
        gVal: g.crystalCollected ? 'YES' : 'NO',
        rVal: r.crystalCollected ? 'YES' : 'NO',
        gWin: g.crystalCollected && !r.crystalCollected,
        rWin: r.crystalCollected && !g.crystalCollected,
      },
      {
        label: 'DIMENSION DEATHS',
        gVal: String(g.deaths),
        rVal: String(r.deaths),
        gWin: false,
        rWin: false,
      },
    ];

    rows.forEach((row, i) => {
      const ry = ty - 44 + i * 44;
      this.add.text(colLabel, ry, row.label, {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#dff2f4',
      });
      this.add
        .text(colG, ry, row.gVal + (row.gWin ? '  ▲' : ''), {
          fontFamily: 'monospace',
          fontSize: '17px',
          color: row.gWin ? '#1ff0dc' : '#eef8fa',
          fontStyle: row.gWin ? 'bold' : 'normal',
        })
        .setOrigin(0.5, 0);
      this.add
        .text(colR, ry, row.rVal + (row.rWin ? '  ▲' : ''), {
          fontFamily: 'monospace',
          fontSize: '17px',
          color: row.rWin ? '#ffe66d' : '#eef8fa',
          fontStyle: row.rWin ? 'bold' : 'normal',
        })
        .setOrigin(0.5, 0);
    });

    // Action buttons
    const otherProfile: ProfileId = this.dataPayload.profileId === 'georgie' ? 'rene' : 'georgie';
    const goNext = () => {
      if (nextLvl) {
        this.scene.start('GameScene', { profileId: this.dataPayload.profileId, levelId: nextLvl.id });
      } else {
        this.scene.start('GameScene', { profileId: this.dataPayload.profileId, levelId: lvl.id });
      }
    };
    const goReplay = () =>
      this.scene.start('GameScene', { profileId: this.dataPayload.profileId, levelId: lvl.id });
    const goRival = () =>
      this.scene.start('GameScene', { profileId: otherProfile, levelId: lvl.id });
    const goLevels = () =>
      this.scene.start('LevelSelectScene', {
        profileId: this.dataPayload.profileId,
        selectedLevelId: lvl.id,
      });

    this.makeButton(
      GAME_WIDTH / 2 - 290,
      462,
      200,
      42,
      nextLvl ? '[N] NEXT LEVEL' : '[ENTER] REPLAY',
      PALETTE.PORTAL_B,
      goNext
    );
    this.makeButton(GAME_WIDTH / 2 - 80, 462, 170, 42, '[R] REPLAY', PALETTE.PORTAL_A, goReplay);
    this.makeButton(
      GAME_WIDTH / 2 + 120,
      462,
      195,
      42,
      `[P] ${PROFILE_DISPLAY_NAMES[otherProfile].toUpperCase()}’S TURN`,
      PALETTE.EXIT_GOLD,
      goRival
    );
    this.makeButton(GAME_WIDTH / 2 + 315, 462, 160, 42, '[L] LEVELS', PALETTE.PANEL_BORDER, goLevels);

    const kb = this.input.keyboard!;
    kb.on('keydown-M', () => sfx.toggleMute());
    kb.once('keydown-N', goNext);
    kb.once('keydown-ENTER', goNext);
    kb.once('keydown-R', goReplay);
    kb.once('keydown-P', goRival);
    kb.once('keydown-TAB', (e: KeyboardEvent) => {
      e.preventDefault();
      goRival();
    });
    kb.once('keydown-L', goLevels);
    kb.once('keydown-ESC', goLevels);

    if (import.meta.env.DEV) {
      (window as unknown as Record<string, unknown>).__GRANDPA_DEV__ = {
        sceneName: 'RecordsScene',
        profiles,
        verdict,
        campaign,
        lastRun: {
          profileId: this.dataPayload.profileId,
          levelId: lvl.id,
          clearTimeMs: this.dataPayload.clearTimeMs,
          runDeaths: this.dataPayload.runDeaths,
          gotCrystal: this.dataPayload.gotCrystal,
        },
      };
    }
  }

  update(): void {
    this.scrollAcc += 0.4;
    this.backdrop.updateScroll(this.scrollAcc, 0);
  }

  private makeButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    borderColor: number,
    onClick: () => void
  ): void {
    const g = this.add.graphics();
    g.fillStyle(PALETTE.UI_BG, 0.96);
    g.lineStyle(2, borderColor, 1);
    g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 5);
    g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 5);

    this.add
      .text(x, y, label, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#eef8fa',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add
      .zone(x, y, w, h)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', onClick);
  }
}
