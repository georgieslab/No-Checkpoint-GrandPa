import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, PALETTE, TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';

function createBgCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

/**
 * Generates deep dark-teal multi-layer parallax lab textures (`bg-far` & `bg-mid`).
 * Strictly zero hot-coral pixels so foreground hazards always pop instantly.
 */
export function ensureEnvironmentTextures(scene: Phaser.Scene): void {
  if (!scene.textures.exists('bg-far')) {
    const W = 512;
    const H = GAME_HEIGHT;
    const [canvas, ctx] = createBgCanvas(W, H);

    // Deep dimensional teal gradient
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#041013');
    grad.addColorStop(0.55, '#061a1f');
    grad.addColorStop(1, '#09242b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Distant dim cyan star / dimensional rift specks
    for (let i = 0; i < 42; i++) {
      const sx = (i * 97 + 23) % W;
      const sy = (i * 53 + 11) % (H - 120);
      ctx.fillStyle = i % 5 === 0 ? '#1d5664' : '#0f343d';
      ctx.fillRect(sx, sy, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
    }

    // Far silhouette reactor towers & catwalks
    const towers = [
      { x: 24, w: 68, y: 120 },
      { x: 148, w: 94, y: 80 },
      { x: 296, w: 58, y: 145 },
      { x: 392, w: 88, y: 95 },
    ];
    for (const t of towers) {
      ctx.fillStyle = '#071d23';
      ctx.fillRect(t.x, t.y, t.w, H - t.y);
      ctx.fillStyle = '#0c2c34';
      ctx.fillRect(t.x, t.y, 2, H - t.y);
      ctx.fillRect(t.x, t.y, t.w, 2);
      // Tiny distant lit lab slits (strictly teal/cyan)
      for (let wy = t.y + 20; wy < H - 40; wy += 28) {
        for (let wx = t.x + 12; wx < t.x + t.w - 14; wx += 22) {
          if (((wx + wy) % 3) === 0) {
            ctx.fillStyle = '#144854';
            ctx.fillRect(wx, wy, 10, 3);
            ctx.fillStyle = '#1d6473';
            ctx.fillRect(wx + 2, wy, 3, 2);
          }
        }
      }
    }

    // Faint diagonal truss bridge across background
    ctx.fillStyle = '#0b262d';
    ctx.fillRect(0, 290, W, 6);
    for (let tx = 0; tx < W; tx += 32) {
      ctx.fillRect(tx, 274, 2, 22);
      for (let d = 0; d < 16; d += 2) {
        ctx.fillRect(tx + d, 274 + d, 2, 2);
      }
    }

    scene.textures.addCanvas('bg-far', canvas);
  }

  if (!scene.textures.exists('bg-mid')) {
    const W = 512;
    const H = GAME_HEIGHT;
    const [canvas, ctx] = createBgCanvas(W, H);
    ctx.clearRect(0, 0, W, H);

    // Repeating industrial sub-basement support ribs & coolant pipes
    const columns = [48, 224, 384];
    for (const cx of columns) {
      ctx.fillStyle = '#0a252c';
      ctx.fillRect(cx, 0, 22, H);
      ctx.fillStyle = '#10353f';
      ctx.fillRect(cx + 2, 0, 4, H);
      ctx.fillStyle = '#071a1f';
      ctx.fillRect(cx + 18, 0, 4, H);
      // Cross braces
      for (let cy = 36; cy < H; cy += 72) {
        ctx.fillStyle = '#133d48';
        ctx.fillRect(cx - 2, cy, 26, 6);
        ctx.fillStyle = '#081e24';
        ctx.fillRect(cx - 2, cy + 5, 26, 2);
      }
    }

    // Vertical glass coolant conduits with soft cyan fluid ticks
    const pipes = [118, 312];
    for (const px of pipes) {
      ctx.fillStyle = '#092228';
      ctx.fillRect(px, 0, 12, H);
      ctx.fillStyle = '#144450';
      ctx.fillRect(px + 2, 0, 8, H);
      ctx.fillStyle = '#226b7a';
      ctx.fillRect(px + 3, 0, 2, H);
      for (let py = 18; py < H; py += 44) {
        ctx.fillStyle = '#33a0b2';
        ctx.fillRect(px + 4, py, 4, 14);
        ctx.fillStyle = '#0d2b33';
        ctx.fillRect(px - 2, py - 8, 16, 4);
      }
    }

    // Subtle arched bulkhead ceiling silhouettes
    ctx.fillStyle = '#0b2830';
    ctx.fillRect(0, 0, W, 18);
    ctx.fillStyle = '#113740';
    ctx.fillRect(0, 18, W, 2);

    scene.textures.addCanvas('bg-mid', canvas);
  }
}

export interface ParallaxBackdrop {
  far: Phaser.GameObjects.TileSprite;
  mid: Phaser.GameObjects.TileSprite;
  updateScroll: (camX: number, camY: number) => void;
}

export function createParallaxBackdrop(scene: Phaser.Scene): ParallaxBackdrop {
  ensureEnvironmentTextures(scene);

  const far = scene.add
    .tileSprite(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 'bg-far')
    .setScrollFactor(0)
    .setDepth(-10);

  const mid = scene.add
    .tileSprite(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 'bg-mid')
    .setScrollFactor(0)
    .setDepth(-9)
    .setAlpha(0.85);

  return {
    far,
    mid,
    updateScroll(camX: number, camY: number): void {
      far.tilePositionX = camX * 0.08;
      far.tilePositionY = camY * 0.04;
      mid.tilePositionX = camX * 0.22;
      mid.tilePositionY = camY * 0.1;
    },
  };
}

/**
 * Adds atmospheric chamber stencils, subtle additive lighting pools behind landmarks,
 * and slow drifting dimensional dust motes.
 */
export function buildEnvironmentProps(scene: Phaser.Scene, level: LevelData): void {
  const w = level.widthTiles;
  let stencils: Array<{ tx: number; ty: number; text: string }>;
  if (level.quietHome) {
    stencils = [
      { tx: Math.round(w * 0.06), ty: 22, text: 'PORCH // HOME' },
      { tx: Math.round(w * 0.25), ty: 21, text: 'WORKSHOP // SAFE' },
      { tx: Math.round(w * 0.45), ty: 19, text: 'LIVING ROOM // TEA' },
      { tx: Math.round(w * 0.65), ty: 19, text: 'BOOKSHELF' },
      { tx: Math.round(w * 0.82), ty: 21, text: 'FRONT HEARTH // HOME' },
    ];
  } else {
    const prefix =
      level.ruleTwist === 'ECHO_CLONE'
        ? 'CHRONO'
        : level.ruleTwist === 'GRAVITY_FLIP'
          ? 'GRAV'
          : level.ruleTwist === 'MINI_SIZE'
            ? 'MICRO'
            : level.ruleTwist === 'CHAOS'
              ? 'CHAOS'
              : 'SEC';
    stencils = [
      { tx: Math.round(w * 0.04), ty: 15, text: `${prefix}-01 // CALIBRATION` },
      { tx: Math.round(w * 0.23), ty: 12, text: `${prefix}-02 // APERTURE BAY` },
      { tx: Math.round(w * 0.44), ty: 14, text: `${prefix}-03 // CAPACITOR TEST` },
      { tx: Math.round(w * 0.64), ty: 11, text: `${prefix}-04 // FAUNA CONTAINMENT` },
      { tx: Math.round(w * 0.83), ty: 12, text: `${prefix}-05 // EXIT CONDUIT` },
    ];
  }

  for (const st of stencils) {
    scene.add
      .text(st.tx * TILE_SIZE, st.ty * TILE_SIZE, st.text, {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#133e48',
        fontStyle: 'bold',
      })
      .setDepth(2)
      .setAlpha(0.85);
  }

  // Soft additive light pool behind optional crystal (amethyst-gold, zero coral/lime clash)
  scene.add
    .image(level.crystal.x, level.crystal.y, 'glow-soft')
    .setScale(2.1)
    .setTint(PALETTE.CRYSTAL_AMETHYST)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setAlpha(0.26)
    .setDepth(3);

  // Soft additive light pool behind standing golden exit archway
  scene.add
    .image(level.exit.x, level.exit.y, 'glow-soft')
    .setScale(3.6)
    .setTint(PALETTE.EXIT_GOLD)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setAlpha(0.22)
    .setDepth(3);

  // Subtle slow-drifting dimensional dust particles across viewport
  const dust = scene.add.particles(0, 0, 'pixel-dot', {
    x: { min: 0, max: GAME_WIDTH },
    y: { min: 0, max: GAME_HEIGHT },
    lifespan: { min: 4500, max: 8000 },
    speedX: { min: -14, max: -4 },
    speedY: { min: -8, max: 8 },
    scale: { min: 0.4, max: 0.9 },
    alpha: { start: 0, end: 0.28 },
    tint: [PALETTE.TILE_HIGHLIGHT, PALETTE.PORTAL_A],
    frequency: 240,
    quantity: 1,
  });
  dust.setScrollFactor(0).setDepth(-8);
}
