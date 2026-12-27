import Phaser from 'phaser';
import { FIXED_DT_MS, GAME_WIDTH, PALETTE } from '../constants.ts';
import { formatTimeMs, PROFILE_DISPLAY_NAMES, type ProfileId } from '../state/profiles.ts';

export class Hud {
  private readonly scene: Phaser.Scene;
  private readonly profileText: Phaser.GameObjects.Text;
  private readonly timerText: Phaser.GameObjects.Text;
  private readonly deathsText: Phaser.GameObjects.Text;
  private readonly machBadge: Phaser.GameObjects.Text;
  private readonly echoBadge: Phaser.GameObjects.Text;
  private readonly dashBg: Phaser.GameObjects.Graphics;
  private readonly dashText: Phaser.GameObjects.Text;
  private readonly portalARing: Phaser.GameObjects.Arc;
  private readonly portalBRing: Phaser.GameObjects.Arc;
  private readonly crystalIcon: Phaser.GameObjects.Image;
  private readonly crystalText: Phaser.GameObjects.Text;
  private lastDashState: boolean | null = null;

  constructor(scene: Phaser.Scene, profileId: ProfileId, dimensionName: string) {
    this.scene = scene;

    // Top-left beveled HUD panel
    const leftBg = scene.add.graphics().setScrollFactor(0).setDepth(60);
    leftBg.fillStyle(PALETTE.UI_BG, 0.88);
    leftBg.lineStyle(2, PALETTE.UI_BORDER, 0.95);
    leftBg.fillRoundedRect(12, 10, 304, 58, 4);
    leftBg.strokeRoundedRect(12, 10, 304, 58, 4);
    // Corner accent ticks
    leftBg.fillStyle(PALETTE.PORTAL_A, 0.9);
    leftBg.fillRect(12, 10, 8, 2);
    leftBg.fillRect(12, 10, 2, 8);
    leftBg.fillRect(308, 66, 8, 2);
    leftBg.fillRect(314, 60, 2, 8);

    this.profileText = scene.add
      .text(22, 16, `${PROFILE_DISPLAY_NAMES[profileId].toUpperCase()}  •  ${dimensionName}`, {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#87b2bc',
      })
      .setScrollFactor(0)
      .setDepth(61);

    this.timerText = scene.add
      .text(22, 34, '00:00.00', {
        fontFamily: 'monospace',
        fontSize: '21px',
        color: '#eef8fa',
        fontStyle: 'bold',
      })
      .setScrollFactor(0)
      .setDepth(61);

    this.deathsText = scene.add
      .text(154, 38, 'DEATHS: 0', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: PALETTE.HOT_CORAL_CSS,
        fontStyle: 'bold',
      })
      .setScrollFactor(0)
      .setDepth(61);

    this.machBadge = scene.add
      .text(254, 38, 'MACH!', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#1ff0dc',
        fontStyle: 'bold',
      })
      .setScrollFactor(0)
      .setDepth(61)
      .setVisible(false);

    this.echoBadge = scene.add
      .text(12, 74, '', {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#87b2bc',
        fontStyle: 'bold',
        backgroundColor: '#081e23',
        padding: { x: 6, y: 3 },
      })
      .setScrollFactor(0)
      .setDepth(61)
      .setVisible(false);

    // Top-right beveled HUD panel
    const rx = GAME_WIDTH - 282;
    const rightBg = scene.add.graphics().setScrollFactor(0).setDepth(60);
    rightBg.fillStyle(PALETTE.UI_BG, 0.88);
    rightBg.lineStyle(2, PALETTE.UI_BORDER, 0.95);
    rightBg.fillRoundedRect(rx, 10, 270, 58, 4);
    rightBg.strokeRoundedRect(rx, 10, 270, 58, 4);
    rightBg.fillStyle(PALETTE.PORTAL_A, 0.9);
    rightBg.fillRect(rx + 262, 10, 8, 2);
    rightBg.fillRect(rx + 268, 10, 2, 8);
    rightBg.fillRect(rx, 66, 8, 2);
    rightBg.fillRect(rx, 60, 2, 8);

    this.dashBg = scene.add.graphics().setScrollFactor(0).setDepth(61);
    this.dashText = scene.add
      .text(rx + 20, 22, '» DASH: READY', {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#06171b',
        fontStyle: 'bold',
      })
      .setScrollFactor(0)
      .setDepth(62);

    scene.add
      .text(GAME_WIDTH - 142, 20, 'PORTALS:', {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#87b2bc',
      })
      .setScrollFactor(0)
      .setDepth(61);

    this.portalARing = scene.add
      .circle(GAME_WIDTH - 76, 26, 7, PALETTE.PORTAL_A, 1)
      .setStrokeStyle(2, PALETTE.WHITE)
      .setScrollFactor(0)
      .setDepth(61);
    this.portalBRing = scene.add
      .circle(GAME_WIDTH - 54, 26, 7, PALETTE.PORTAL_B, 1)
      .setStrokeStyle(2, PALETTE.WHITE)
      .setScrollFactor(0)
      .setDepth(61);

    this.crystalIcon = scene.add
      .image(rx + 24, 50, 'crystal', 0)
      .setScale(0.75)
      .setAlpha(0.25)
      .setScrollFactor(0)
      .setDepth(61);

    this.crystalText = scene.add
      .text(rx + 42, 43, 'OPTIONAL CRYSTAL: —', {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#87b2bc',
      })
      .setScrollFactor(0)
      .setDepth(61);

    // Bottom-right key hint pill (high contrast over tiles)
    const hintBg = scene.add.graphics().setScrollFactor(0).setDepth(60);
    hintBg.fillStyle(PALETTE.UI_BG, 0.88);
    hintBg.lineStyle(1, PALETTE.UI_BORDER, 0.9);
    hintBg.fillRoundedRect(GAME_WIDTH - 310, 512, 298, 20, 3);
    hintBg.strokeRoundedRect(GAME_WIDTH - 310, 512, 298, 20, 3);
    scene.add
      .text(GAME_WIDTH - 161, 522, 'M: AUDIO   R: RESTART   ESC: LEVELS', {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#b8d7df',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(61);
  }

  update(
    attemptTick: number,
    sessionDeaths: number,
    hasDash: boolean,
    portalAPlaced: boolean,
    portalBPlaced: boolean,
    crystalCollected: boolean,
    speed = 0,
    echoStatus: string | null = null
  ): void {
    this.timerText.setText(formatTimeMs(attemptTick * FIXED_DT_MS));
    this.deathsText.setText(`DEATHS: ${sessionDeaths}`);
    this.machBadge.setVisible(speed > 450);

    if (echoStatus) {
      this.echoBadge.setVisible(true);
      this.echoBadge.setText(echoStatus);
      const badgeColor =
        echoStatus.includes('HOME') || echoStatus.includes('MINI')
          ? '#ffd166'
          : echoStatus.includes('LIVE')
            ? PALETTE.HOT_CORAL_CSS
            : echoStatus.includes('INVERTED')
              ? '#c77dff'
              : echoStatus.includes('MED')
                ? PALETTE.PORTAL_B_CSS
                : '#8be8ee';
      this.echoBadge.setColor(badgeColor);
    } else {
      this.echoBadge.setVisible(false);
    }

    if (this.lastDashState !== hasDash) {
      const recharged = this.lastDashState === false && hasDash;
      this.lastDashState = hasDash;
      const rx = GAME_WIDTH - 282;
      this.dashBg.clear();
      if (hasDash) {
        this.dashBg.fillStyle(PALETTE.PORTAL_A, 1);
        this.dashBg.fillRoundedRect(rx + 10, 17, 122, 21, 3);
        this.dashText.setText('» DASH: READY').setColor('#06171b');
        if (recharged) {
          this.scene.tweens.add({
            targets: this.dashText,
            scale: { from: 1.15, to: 1 },
            duration: 140,
            ease: 'Quad.easeOut',
          });
        }
      } else {
        this.dashBg.fillStyle(PALETTE.PANEL_RIVET, 1);
        this.dashBg.lineStyle(1, PALETTE.PANEL_BORDER, 0.8);
        this.dashBg.fillRoundedRect(rx + 10, 17, 122, 21, 3);
        this.dashBg.strokeRoundedRect(rx + 10, 17, 122, 21, 3);
        this.dashText.setText('— DASH: SPENT').setColor('#a7c4cb');
      }
    }

    this.portalARing.setAlpha(portalAPlaced ? 1 : 0.22);
    this.portalBRing.setAlpha(portalBPlaced ? 1 : 0.22);

    if (crystalCollected) {
      this.crystalIcon.setAlpha(1);
      this.crystalText.setText('OPTIONAL CRYSTAL: GOT!').setColor('#ffe66d');
    } else {
      this.crystalIcon.setAlpha(0.25);
      this.crystalText.setText('OPTIONAL CRYSTAL: —').setColor('#87b2bc');
    }
  }

  setProfileLabel(profileId: ProfileId, dimensionName: string): void {
    this.profileText.setText(`${PROFILE_DISPLAY_NAMES[profileId].toUpperCase()}  •  ${dimensionName}`);
  }
}
