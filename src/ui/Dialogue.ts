import Phaser from 'phaser';
import { sfx } from '../audio/sfx.ts';
import { PALETTE } from '../constants.ts';

export interface DeathQuip {
  index: number;
  tier: 1 | 2 | 3;
  grandsonLine: string;
  grandpaMutter: string;
}

/**
 * 12 original grandson earpiece lines escalating by session death count:
 * Tier 1 (1-5): Panic
 * Tier 2 (6-14): Concern
 * Tier 3 (15+): Begging Grandpa to stop
 * Grandpa never panics; he always blames the equipment.
 */
const QUIPS: ReadonlyArray<Omit<DeathQuip, 'index'>> = [
  // Tier 1: Panic (indices 0-3)
  {
    tier: 1,
    grandsonLine: 'WHOA—YOUR BOOT TELEMETRY JUST WENT SIDEWAYS!',
    grandpaMutter: 'Cheap shoelaces.',
  },
  {
    tier: 1,
    grandsonLine: 'GRANDPA, DID YOU JUST SMELL BURNT OZONE TOO?!',
    grandpaMutter: 'Leaky seal on valve four.',
  },
  {
    tier: 1,
    grandsonLine: 'MY SCREEN FLASHED! STOP TESTING CORAL WITH YOUR RIBS!',
    grandpaMutter: 'Gravity is uncalibrated today.',
  },
  {
    tier: 1,
    grandsonLine: 'ARE YOU OKAY? YOUR GLASSES RETURNED A HALF-SECOND EARLY!',
    grandpaMutter: 'Defective hinges.',
  },

  // Tier 2: Concern (indices 4-7)
  {
    tier: 2,
    grandsonLine: 'That was clone rebuild number… okay, I lost count.',
    grandpaMutter: 'Counter is clearly broken.',
  },
  {
    tier: 2,
    grandsonLine: 'I checked the lab-coat warranty. Saws void it immediately.',
    grandpaMutter: 'Planned obsolescence.',
  },
  {
    tier: 2,
    grandsonLine: 'I am logging these as "mild equipment glitches" for Grandma.',
    grandpaMutter: 'Accurate bookkeeping.',
  },
  {
    tier: 2,
    grandsonLine: 'Your blood pressure is somehow LOWER than mine right now.',
    grandpaMutter: 'Faulty earpiece sensor.',
  },

  // Tier 3: Begging Grandpa to stop (indices 8-11)
  {
    tier: 3,
    grandsonLine: 'Please come home. I made soup. Zero lasers in the soup.',
    grandpaMutter: 'Cold broth won’t fix the nozzle.',
  },
  {
    tier: 3,
    grandsonLine: 'I’m twenty-two and you just gave me three white hairs!',
    grandpaMutter: 'Bad fluorescent lighting.',
  },
  {
    tier: 3,
    grandsonLine: 'I told Mom we’re doing a crossword. PLEASE quit this loop!',
    grandpaMutter: 'Crossword lacks momentum.',
  },
  {
    tier: 3,
    grandsonLine: 'Just sit on a safe teal tile and wait for me! Please!',
    grandpaMutter: 'One more shot. Gun’s warming up.',
  },
];

const PARADOX_QUIPS: ReadonlyArray<Omit<DeathQuip, 'index' | 'tier'>> = [
  {
    grandsonLine: 'YOU HIGH-FIVED YOURSELF FROM TWO SECONDS AGO! STOP BREAKING TUESDAY!',
    grandpaMutter: 'Cheap wristwatch.',
  },
  {
    grandsonLine: 'TEMPORAL PARADOX! TWO GRANDPAS CANNOT SHARE ONE LAB COAT!',
    grandpaMutter: 'Bad chronometer calibration.',
  },
  {
    grandsonLine: 'YOU JUST GOT TACKLED BY YOUR OWN PAST! KEEP MOVING!',
    grandpaMutter: 'Past me has terrible brakes.',
  },
  {
    grandsonLine: 'MY TIMELINE CHART JUST FOLDED INTO A PRETZEL! RUN FASTER!',
    grandpaMutter: 'Defective calendar module.',
  },
];

export function pickParadoxQuip(sessionDeaths: number, lastParadoxIndex: number): DeathQuip {
  let offset = (sessionDeaths - 1) % PARADOX_QUIPS.length;
  if (offset === lastParadoxIndex) {
    offset = (offset + 1) % PARADOX_QUIPS.length;
  }
  const tier: 1 | 2 | 3 = sessionDeaths <= 5 ? 1 : sessionDeaths <= 14 ? 2 : 3;
  return {
    index: offset,
    tier,
    ...PARADOX_QUIPS[offset],
  };
}

export function pickNextQuip(sessionDeaths: number, lastQuipIndex: number): DeathQuip {
  const tier: 1 | 2 | 3 = sessionDeaths <= 5 ? 1 : sessionDeaths <= 14 ? 2 : 3;
  const start = (tier - 1) * 4;
  const count = 4;

  let offset = (sessionDeaths - 1) % count;
  let index = start + offset;
  if (index === lastQuipIndex) {
    offset = (offset + 1) % count;
    index = start + offset;
  }

  return {
    index,
    ...QUIPS[index],
  };
}

export class InWorldDialogueBubble {
  private container: Phaser.GameObjects.Container | null = null;
  private fadeTween: Phaser.Tweens.Tween | null = null;

  show(scene: Phaser.Scene, worldX: number, worldY: number, quip: DeathQuip): void {
    this.clear();
    sfx.playRadioChirp();

    const tierLabel =
      quip.tier === 1
        ? '[|▪|] EARPIECE // PANIC'
        : quip.tier === 2
          ? '[||▪] EARPIECE // CONCERN'
          : '[|||] EARPIECE // PLEADING';

    const headerText = scene.add
      .text(0, 0, tierLabel, {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#1ff0dc',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0);

    const lineText = scene.add
      .text(0, 15, `"${quip.grandsonLine}"`, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#eef8fa',
        wordWrap: { width: 320 },
      })
      .setOrigin(0, 0);

    const mutterText = scene.add
      .text(0, 19 + lineText.height, `Grandpa: "${quip.grandpaMutter}"`, {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#ffe66d',
      })
      .setOrigin(0, 0);

    const padX = 11;
    const padY = 8;
    const boxW = Math.max(headerText.width, lineText.width, mutterText.width) + padX * 2;
    const boxH = 19 + lineText.height + mutterText.height + padY * 2;

    const bg = scene.add.graphics();
    bg.fillStyle(PALETTE.UI_BG, 0.94);
    bg.lineStyle(2, PALETTE.PORTAL_A, 0.92);
    bg.fillRoundedRect(-padX, -padY, boxW, boxH, 4);
    bg.strokeRoundedRect(-padX, -padY, boxW, boxH, 4);

    // Subtle hologram scanlines inside earpiece bubble
    bg.fillStyle(PALETTE.PORTAL_A, 0.06);
    for (let sy = -padY + 4; sy < boxH - padY; sy += 4) {
      bg.fillRect(-padX + 2, sy, boxW - 4, 1);
    }

    // Corner bracket accents
    bg.fillStyle(PALETTE.WHITE, 0.85);
    bg.fillRect(-padX, -padY, 6, 2);
    bg.fillRect(boxW - padX - 6, boxH - padY - 2, 6, 2);

    // Pointer tail toward spawn
    bg.fillStyle(PALETTE.UI_BG, 0.94);
    bg.fillTriangle(12, boxH - padY, 24, boxH - padY, 12, boxH - padY + 8);
    bg.lineStyle(2, PALETTE.PORTAL_A, 0.92);
    bg.lineBetween(12, boxH - padY, 12, boxH - padY + 8);
    bg.lineBetween(12, boxH - padY + 8, 24, boxH - padY);

    const container = scene.add.container(
      Math.max(24, worldX - 18),
      Math.max(54, worldY - boxH - 12),
      [bg, headerText, lineText, mutterText]
    );
    container.setDepth(45);
    container.setScale(0.88);
    this.container = container;

    // Snappy hologram pop-in (NEVER delays player respawn or control!)
    scene.tweens.add({
      targets: container,
      scaleX: 1,
      scaleY: 1,
      duration: 95,
      ease: 'Back.easeOut',
    });

    this.fadeTween = scene.tweens.add({
      targets: container,
      alpha: 0,
      y: container.y - 12,
      delay: 3400,
      duration: 550,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (this.container === container) {
          this.clear();
        }
      },
    });
  }

  clear(): void {
    if (this.fadeTween) {
      this.fadeTween.stop();
      this.fadeTween = null;
    }
    if (this.container) {
      this.container.destroy(true);
      this.container = null;
    }
  }
}
