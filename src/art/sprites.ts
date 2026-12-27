import type Phaser from 'phaser';
import { PALETTE, TILE_SIZE } from '../constants.ts';
import { ALL_WORLD_THEMES, type WorldTheme, type WorldTilePalette } from './themes.ts';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

function drawPixelMap(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  rows: string[],
  colors: Record<string, string>,
  scale = 1
): void {
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const color = colors[row[x]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(ox + x * scale, oy + y * scale, scale, scale);
    }
  }
}

function drawBulkheadBase(ctx: CanvasRenderingContext2D, ox: number, p: WorldTilePalette): void {
  // Deep recessed lab bulkhead plating
  ctx.fillStyle = p.base;
  ctx.fillRect(ox, 0, TILE_SIZE, TILE_SIZE);

  // Outer panel seam
  ctx.fillStyle = p.seam;
  ctx.fillRect(ox, 0, TILE_SIZE, 1);
  ctx.fillRect(ox, 0, 1, TILE_SIZE);

  // Subtle recessed inner bevel plate
  ctx.fillStyle = p.bevelOuter;
  ctx.fillRect(ox + 2, 2, TILE_SIZE - 4, TILE_SIZE - 4);
  ctx.fillStyle = p.bevelInner;
  ctx.fillRect(ox + 3, 3, TILE_SIZE - 6, TILE_SIZE - 6);
  ctx.fillStyle = p.innerFill;
  ctx.fillRect(ox + 4, 4, TILE_SIZE - 8, TILE_SIZE - 8);

  // Corner micro-rivets
  ctx.fillStyle = p.rivetHi;
  ctx.fillRect(ox + 5, 5, 2, 2);
  ctx.fillRect(ox + TILE_SIZE - 7, 5, 2, 2);
  ctx.fillRect(ox + 5, TILE_SIZE - 7, 2, 2);
  ctx.fillRect(ox + TILE_SIZE - 7, TILE_SIZE - 7, 2, 2);
  ctx.fillStyle = p.rivetLo;
  ctx.fillRect(ox + 6, 6, 1, 1);
  ctx.fillRect(ox + TILE_SIZE - 6, 6, 1, 1);
  ctx.fillRect(ox + 6, TILE_SIZE - 6, 1, 1);
  ctx.fillRect(ox + TILE_SIZE - 6, TILE_SIZE - 6, 1, 1);

  // Subtle horizontal brushed-steel micro sheen
  ctx.fillStyle = p.sheen;
  ctx.fillRect(ox + 9, 10, 14, 1);
  ctx.fillRect(ox + 7, 21, 16, 1);
}

function generateTilesetTexture(scene: Phaser.Scene, theme: WorldTheme): void {
  if (scene.textures.exists(theme.tilesetKey)) return;
  const p = theme.tile;
  // 32 tiles wide (0 spacer, 1..16 auto-tile masks, 17..28 3-part panels, 29..31 interior variants)
  const [canvas, ctx] = createCanvas(TILE_SIZE * 32, TILE_SIZE);

  // Tiles 1..16: exposed-edge auto-tiled bulkheads
  for (let mask = 0; mask < 16; mask++) {
    const ox = (1 + mask) * TILE_SIZE;
    drawBulkheadBase(ctx, ox, p);

    const topExp = (mask & 1) !== 0;
    const rightExp = (mask & 2) !== 0;
    const botExp = (mask & 4) !== 0;
    const leftExp = (mask & 8) !== 0;

    if (leftExp) {
      ctx.fillStyle = p.edgeShadow;
      ctx.fillRect(ox + 3, 0, 1, TILE_SIZE);
      ctx.fillStyle = p.leftMid;
      ctx.fillRect(ox, 0, 3, TILE_SIZE);
      ctx.fillStyle = p.leftHi;
      ctx.fillRect(ox, 0, 1, TILE_SIZE);
      // Tiny recessed fasteners
      ctx.fillStyle = p.base;
      ctx.fillRect(ox + 1, 7, 1, 2);
      ctx.fillRect(ox + 1, 23, 1, 2);
    }

    if (rightExp) {
      ctx.fillStyle = p.edgeShadow;
      ctx.fillRect(ox + TILE_SIZE - 4, 0, 1, TILE_SIZE);
      ctx.fillStyle = p.rightMid;
      ctx.fillRect(ox + TILE_SIZE - 3, 0, 3, TILE_SIZE);
      ctx.fillStyle = p.rightHi;
      ctx.fillRect(ox + TILE_SIZE - 1, 0, 1, TILE_SIZE);
    }

    if (botExp) {
      ctx.fillStyle = p.botLine;
      ctx.fillRect(ox, TILE_SIZE - 4, TILE_SIZE, 1);
      ctx.fillStyle = p.botFill;
      ctx.fillRect(ox, TILE_SIZE - 3, TILE_SIZE, 3);
      // Under-girder bracket ticks
      ctx.fillStyle = p.botBracket;
      for (let gx = 4; gx < TILE_SIZE; gx += 8) {
        ctx.fillRect(ox + gx, TILE_SIZE - 3, 3, 2);
      }
    }

    if (topExp) {
      // Crisp brushed treadplate floor edge
      ctx.fillStyle = p.edgeShadow;
      ctx.fillRect(ox, 4, TILE_SIZE, 2);
      ctx.fillStyle = p.topMid;
      ctx.fillRect(ox, 2, TILE_SIZE, 2);
      ctx.fillStyle = p.topHi;
      ctx.fillRect(ox, 1, TILE_SIZE, 1);
      ctx.fillStyle = p.topBright;
      ctx.fillRect(ox, 0, TILE_SIZE, 1);
      // Tread grip notches every 8px
      ctx.fillStyle = p.treadNotch;
      for (let gx = 2; gx < TILE_SIZE; gx += 8) {
        ctx.fillRect(ox + gx, 2, 4, 1);
      }
      ctx.fillStyle = p.treadGlint;
      for (let gx = 0; gx < TILE_SIZE; gx += 8) {
        ctx.fillRect(ox + gx, 0, 2, 1);
      }
    }

    // Mitered bright top corners
    if (topExp && leftExp) {
      ctx.fillStyle = p.cornerL;
      ctx.fillRect(ox, 0, 2, 2);
    }
    if (topExp && rightExp) {
      ctx.fillStyle = p.cornerR;
      ctx.fillRect(ox + TILE_SIZE - 2, 0, 2, 2);
    }
  }

  // Tiles 29..31: subtle interior bulkhead detail variants
  {
    // 29: Vertical recessed conduit pipe
    const ox = 29 * TILE_SIZE;
    drawBulkheadBase(ctx, ox, p);
    ctx.fillStyle = p.seam;
    ctx.fillRect(ox + 12, 0, 8, TILE_SIZE);
    ctx.fillStyle = p.pipeMid;
    ctx.fillRect(ox + 13, 0, 6, TILE_SIZE);
    ctx.fillStyle = p.pipeHi;
    ctx.fillRect(ox + 14, 0, 2, TILE_SIZE);
    // Clamps
    ctx.fillStyle = p.pipeClamp;
    ctx.fillRect(ox + 11, 8, 10, 3);
    ctx.fillRect(ox + 11, 21, 10, 3);
    ctx.fillStyle = p.leftHi;
    ctx.fillRect(ox + 12, 9, 8, 1);
    ctx.fillRect(ox + 12, 22, 8, 1);
  }
  {
    // 30: Recessed louver air vent
    const ox = 30 * TILE_SIZE;
    drawBulkheadBase(ctx, ox, p);
    ctx.fillStyle = p.ventFill;
    ctx.fillRect(ox + 6, 7, 20, 18);
    for (let vy = 9; vy <= 21; vy += 4) {
      ctx.fillStyle = p.ventSlat;
      ctx.fillRect(ox + 8, vy, 16, 1);
      ctx.fillStyle = p.rivetLo;
      ctx.fillRect(ox + 8, vy + 1, 16, 2);
    }
  }
  {
    // 31: Structural X cross-brace
    const ox = 31 * TILE_SIZE;
    drawBulkheadBase(ctx, ox, p);
    ctx.fillStyle = p.braceLo;
    for (let i = 6; i < 26; i++) {
      ctx.fillRect(ox + i, i, 2, 2);
      ctx.fillRect(ox + (30 - i), i, 2, 2);
    }
    ctx.fillStyle = p.braceHi;
    for (let i = 7; i < 25; i++) {
      ctx.fillRect(ox + i, i - 1, 1, 1);
      ctx.fillRect(ox + (30 - i), i - 1, 1, 1);
    }
  }

  // Tiles 17..28: Connected 3-part riveted portal panels (Start=0, Mid=1, End=2)
  const orientations: Array<'UP' | 'DOWN' | 'LEFT' | 'RIGHT'> = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
  orientations.forEach((dir, oIdx) => {
    for (let part = 0; part < 3; part++) {
      const tileIdx = 17 + oIdx * 3 + part;
      const ox = tileIdx * TILE_SIZE;

      ctx.save();
      ctx.translate(ox + TILE_SIZE / 2, TILE_SIZE / 2);
      // Draw canonical UP orientation, rotate into DOWN / LEFT / RIGHT
      if (dir === 'DOWN') ctx.rotate(Math.PI);
      else if (dir === 'LEFT') ctx.rotate(-Math.PI / 2);
      else if (dir === 'RIGHT') ctx.rotate(Math.PI / 2);
      ctx.translate(-TILE_SIZE / 2, -TILE_SIZE / 2);

      // Flip part index when rotated 180deg so start/end stay flush with world coords
      const p = dir === 'DOWN' || dir === 'LEFT' ? 2 - part : part;
      const leftEdge = p === 0;
      const rightEdge = p === 2;

      // Outer steel frame
      ctx.fillStyle = '#6f98a2';
      ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);

      // Moon-ivory conductive portal plate
      const x0 = leftEdge ? 2 : 0;
      const x1 = rightEdge ? TILE_SIZE - 2 : TILE_SIZE;
      ctx.fillStyle = '#e4f5f7';
      ctx.fillRect(x0, 5, x1 - x0, TILE_SIZE - 8);

      // Subtle diagonal sheen bands
      ctx.fillStyle = '#cbe7ec';
      for (let sx = x0 + 4; sx < x1; sx += 12) {
        for (let k = 0; k < 14; k++) {
          const px = sx + k;
          if (px >= x0 && px < x1) ctx.fillRect(px, 7 + k, 2, 1);
        }
      }

      // Inner recessed technical groove
      ctx.fillStyle = '#9dc3ca';
      ctx.fillRect(x0, 18, x1 - x0, 1);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x0, 19, x1 - x0, 1);

      // Vertical plate seam & side specular trim
      if (leftEdge) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(2, 5, 2, TILE_SIZE - 8);
        ctx.fillStyle = '#334d55';
        ctx.fillRect(0, 0, 1, TILE_SIZE);
      } else {
        ctx.fillStyle = '#9dc3ca';
        ctx.fillRect(0, 5, 1, TILE_SIZE - 8);
      }
      if (rightEdge) {
        ctx.fillStyle = '#9dc3ca';
        ctx.fillRect(TILE_SIZE - 4, 5, 2, TILE_SIZE - 8);
        ctx.fillStyle = '#334d55';
        ctx.fillRect(TILE_SIZE - 1, 0, 1, TILE_SIZE);
      }

      // Heavy bottom frame lip
      ctx.fillStyle = '#4e737c';
      ctx.fillRect(0, TILE_SIZE - 3, TILE_SIZE, 3);
      ctx.fillStyle = '#263e45';
      ctx.fillRect(0, TILE_SIZE - 1, TILE_SIZE, 1);

      // Heavy dark gunmetal rivets with white top glint
      const drawRivet = (rx: number, ry: number): void => {
        ctx.fillStyle = '#263e45';
        ctx.fillRect(rx, ry, 4, 4);
        ctx.fillStyle = '#537680';
        ctx.fillRect(rx + 1, ry + 1, 2, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(rx, ry, 2, 1);
      };
      if (leftEdge) {
        drawRivet(5, 8);
        drawRivet(5, 22);
      }
      if (rightEdge) {
        drawRivet(TILE_SIZE - 9, 8);
        drawRivet(TILE_SIZE - 9, 22);
      }
      if (!leftEdge && !rightEdge) {
        drawRivet(14, 8);
        drawRivet(14, 22);
      }

      // Luminous active receptor strip flush along portal-accepting face!
      ctx.fillStyle = '#3d636c';
      ctx.fillRect(0, 4, TILE_SIZE, 1);
      ctx.fillStyle = '#6ef2fa';
      ctx.fillRect(0, 0, TILE_SIZE, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x0, 0, x1 - x0, 2);
      // Tiny glowing tick marks
      ctx.fillStyle = '#c8fdff';
      for (let tx = 4; tx < TILE_SIZE; tx += 8) {
        ctx.fillRect(tx, 2, 4, 1);
      }

      ctx.restore();
    }
  });

  scene.textures.addCanvas(theme.tilesetKey, canvas);
  if (theme.id === 'lab-teal' && !scene.textures.exists('tileset')) {
    scene.textures.addCanvas('tileset', canvas);
  }
}

function generateWorldGearTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('world-gear')) return;
  const S = 96;
  const cx = S / 2;
  const cy = S / 2;
  const [canvas, ctx] = createCanvas(S, S);
  const teeth = 12;

  // Outer toothed rim
  ctx.fillStyle = '#384c82';
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.fillRect(-5, -46, 10, 14);
    ctx.fillStyle = '#8b7438';
    ctx.fillRect(-4, -46, 8, 3);
    ctx.fillStyle = '#384c82';
    ctx.restore();
  }

  // Concentric brass-rimmed wheel
  ctx.fillStyle = '#202d59';
  ctx.beginPath();
  ctx.arc(cx, cy, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#997c36';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.stroke();

  // Inner ring cutout
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  // Spokes
  ctx.fillStyle = '#384c82';
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((i / 6) * Math.PI * 2);
    ctx.fillRect(-3, -26, 6, 52);
    ctx.fillStyle = '#8b7438';
    ctx.fillRect(-1, -24, 2, 48);
    ctx.fillStyle = '#384c82';
    ctx.restore();
  }

  // Hub
  ctx.fillStyle = '#997c36';
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#18234a';
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();

  scene.textures.addCanvas('world-gear', canvas);
}

/** Draws a single native 32x32 frame of Grandpa with shaded hair, spectacles, lab coat, boots & dash pack. */
function drawGrandpaPose(
  ctx: CanvasRenderingContext2D,
  ox: number,
  pose: 'idle0' | 'idle1' | 'run0' | 'run1' | 'run2' | 'run3' | 'jump' | 'fall0' | 'fall1' | 'dash0' | 'dash1' | 'death0' | 'death1'
): void {
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(ox + x, y, w, h);
  };

  if (pose === 'death0') {
    // Hot-coral electrocuted X-ray silhouette
    r(10, 4, 12, 6, '#ff3b5c');
    r(8, 2, 3, 4, '#ffffff');
    r(14, 1, 3, 4, '#ffffff');
    r(20, 3, 3, 4, '#ffffff');
    r(10, 7, 12, 9, '#ff96a8');
    // Ribcage / X-ray core
    r(11, 16, 10, 9, '#0d272d');
    r(12, 17, 8, 1, '#ff3b5c');
    r(12, 19, 8, 1, '#ffffff');
    r(12, 21, 8, 1, '#ff3b5c');
    r(12, 23, 8, 1, '#ffffff');
    r(15, 16, 2, 9, '#ffd6de');
    // Electric arcs
    r(4, 10, 4, 2, '#ff3b5c');
    r(24, 12, 4, 2, '#ffd6de');
    r(6, 20, 3, 2, '#ff96a8');
    r(23, 21, 4, 2, '#ff3b5c');
    r(12, 25, 3, 5, '#0d272d');
    r(18, 25, 3, 5, '#0d272d');
    return;
  }
  if (pose === 'death1') {
    // Bursting coral plasma ring
    r(7, 7, 18, 18, '#ff3b5c');
    r(10, 10, 12, 12, '#ff96a8');
    r(13, 13, 6, 6, '#ffffff');
    r(4, 4, 3, 3, '#ff3b5c');
    r(25, 5, 3, 3, '#ff96a8');
    r(5, 25, 3, 3, '#ff96a8');
    r(24, 24, 3, 3, '#ff3b5c');
    r(15, 1, 2, 4, '#ffffff');
    r(15, 27, 2, 4, '#ffffff');
    r(1, 15, 4, 2, '#ff96a8');
    r(27, 15, 4, 2, '#ff96a8');
    return;
  }

  if (pose === 'dash0' || pose === 'dash1') {
    const shift = pose === 'dash1' ? 1 : 0;
    // Cyan slipstream trails
    r(1, 12, 9, 2, '#1ff0dc');
    r(3 + shift, 15, 10, 2, '#a8fff6');
    r(0, 19, 11, 2, '#1ff0dc');
    r(4, 22, 8, 2, '#ffffff');
    // Horizontal billowing lab coat
    r(7, 14, 15, 7, '#d2eaef');
    r(9, 13, 13, 5, '#ffffff');
    r(6, 19, 10, 3, '#9ec2cb');
    // Dark trousers & stretched boots
    r(11, 21, 10, 3, '#152c33');
    r(7, 22, 5, 3, '#0b1a1f');
    r(17, 23, 5, 2, '#0b1a1f');
    // Head lunging forward
    r(19, 9, 9, 8, '#f5cfb0');
    r(20, 13, 7, 3, '#e0af8b');
    // Spectacles
    r(22, 11, 6, 4, '#0c2228');
    r(23, 12, 4, 2, '#1ff0dc');
    r(25, 12, 1, 1, '#ffffff');
    // Swept Einstein hair
    r(14, 7, 11, 3, '#d4eef4');
    r(12, 8, 12, 3, '#ffffff');
    r(16, 6, 7, 2, '#ffffff');
    // Mustache
    r(22, 15, 6, 2, '#ffffff');
    // Backpack capacitor
    r(15, 13, 4, 6, '#263e45');
    r(16, 14, 2, 4, pose === 'dash0' ? '#a8fff6' : '#1ff0dc');
    return;
  }

  // Standard vertical poses with articulated bob, coat billow, hair flare, and legs
  const bob = pose === 'idle1' ? 1 : pose === 'run1' || pose === 'run3' ? -1 : 0;
  const lean = pose.startsWith('run') ? 1 : pose === 'jump' ? 0 : 0;
  const hx = 10 + lean;
  const hy = 3 + bob;

  // Back wild hair tufts (flaring upward during fall)
  const hairFlare = pose === 'fall0' ? -2 : pose === 'fall1' ? -1 : 0;
  r(hx - 2, hy + 2 + hairFlare, 4, 5, '#d4eef4');
  r(hx - 3, hy + 1 + hairFlare, 3, 3, '#ffffff');
  r(hx + 1, hy - 1 + hairFlare, 3, 4, '#ffffff');
  r(hx + 5, hy - 2 + hairFlare, 4, 4, '#ffffff');
  r(hx + 9, hy - 1 + hairFlare, 3, 4, '#d4eef4');
  r(hx + 11, hy + 1 + hairFlare, 3, 3, '#ffffff');
  // Main hair crown
  r(hx - 1, hy + 2, 13, 4, '#ffffff');
  r(hx - 1, hy + 5, 3, 4, '#d4eef4');

  // Face (skin + warm cheek/nose shade)
  r(hx + 2, hy + 4, 9, 8, '#f5cfb0');
  r(hx + 9, hy + 7, 3, 2, '#e8bc99'); // nose
  r(hx + 2, hy + 9, 8, 3, '#e0af8b'); // lower jaw shade

  // Bushy eyebrows & round spectacles with cyan lens glint
  r(hx + 4, hy + 5, 3, 1, '#ffffff');
  r(hx + 8, hy + 5, 4, 1, '#ffffff');
  r(hx + 4, hy + 6, 4, 4, '#0c2228'); // left rim
  r(hx + 9, hy + 6, 4, 4, '#0c2228'); // right rim
  r(hx + 8, hy + 7, 1, 1, '#0c2228'); // bridge
  r(hx + 5, hy + 7, 2, 2, '#1ff0dc'); // left lens
  r(hx + 10, hy + 7, 2, 2, '#1ff0dc'); // right lens
  r(hx + 5, hy + 7, 1, 1, '#ffffff'); // glint
  r(hx + 10, hy + 7, 1, 1, '#ffffff'); // glint

  // Magnificent white mustache
  r(hx + 5, hy + 10, 7, 2, '#ffffff');
  r(hx + 4, hy + 11, 2, 1, '#d4eef4');
  r(hx + 11, hy + 11, 2, 1, '#d4eef4');

  // Backpack dash capacitor (left shoulder)
  r(hx - 3, hy + 12, 4, 9, '#263e45');
  r(hx - 2, hy + 13, 2, 7, '#1ff0dc');
  r(hx - 2, hy + 13, 1, 3, '#a8fff6');

  // Dark collar / undershirt / tiny tie
  r(hx + 3, hy + 12, 6, 6, '#152c33');
  r(hx + 6, hy + 12, 2, 5, '#2b6c7a');

  // Crisp shaded white lab coat torso
  r(hx + 1, hy + 12, 10, 10, '#ffffff');
  r(hx + 1, hy + 12, 3, 10, '#d2eaef'); // back shade
  r(hx + 4, hy + 12, 2, 5, '#152c33'); // open collar V
  r(hx + 5, hy + 12, 1, 4, '#368a9b'); // teal tie
  r(hx + 9, hy + 14, 2, 6, '#d2eaef'); // right fold

  // Billowing coat tails per pose
  if (pose === 'run0' || pose === 'run2') {
    r(hx - 4, hy + 18, 6, 4, '#d2eaef');
    r(hx - 5, hy + 19, 3, 3, '#9ec2cb');
    r(hx - 1, hy + 21, 12, 3, '#ffffff');
    r(hx + 8, hy + 20, 4, 3, '#d2eaef');
  } else if (pose === 'fall0' || pose === 'fall1') {
    const fl = pose === 'fall1' ? 1 : 0;
    r(hx - 3, hy + 15 - fl, 5, 5, '#ffffff');
    r(hx - 4, hy + 13 - fl, 3, 4, '#d2eaef');
    r(hx + 10, hy + 15 + fl, 4, 5, '#ffffff');
    r(hx + 12, hy + 13 + fl, 3, 4, '#d2eaef');
    r(hx + 1, hy + 20, 10, 3, '#d2eaef');
  } else if (pose === 'jump') {
    r(hx - 2, hy + 18, 5, 5, '#d2eaef');
    r(hx + 1, hy + 21, 9, 3, '#ffffff');
  } else {
    r(hx + 0, hy + 21, 12, 4, '#ffffff');
    r(hx + 0, hy + 21, 3, 4, '#d2eaef');
    r(hx + 5, hy + 22, 1, 3, '#9ec2cb'); // coat split
  }

  // Trousers & boots (anchored flush at y=31!)
  if (pose === 'idle0' || pose === 'idle1') {
    r(12, 26, 3, 4, '#152c33');
    r(17, 26, 3, 4, '#152c33');
    r(11, 29, 5, 3, '#0b1a1f');
    r(16, 29, 5, 3, '#0b1a1f');
    r(12, 31, 4, 1, '#2f6b78');
    r(17, 31, 4, 1, '#2f6b78');
  } else if (pose === 'run0') {
    r(8, 25, 4, 4, '#152c33');
    r(19, 25, 4, 4, '#152c33');
    r(6, 28, 5, 3, '#0b1a1f');
    r(19, 29, 6, 3, '#0b1a1f');
    r(20, 31, 5, 1, '#2f6b78');
  } else if (pose === 'run1') {
    r(12, 25, 4, 5, '#152c33');
    r(15, 26, 4, 4, '#1e3e47');
    r(12, 29, 5, 3, '#0b1a1f');
    r(15, 28, 5, 3, '#0b1a1f');
    r(12, 31, 5, 1, '#2f6b78');
  } else if (pose === 'run2') {
    r(18, 25, 4, 4, '#152c33');
    r(9, 25, 4, 4, '#1e3e47');
    r(18, 28, 5, 3, '#0b1a1f');
    r(7, 29, 5, 3, '#0b1a1f');
    r(8, 31, 4, 1, '#2f6b78');
  } else if (pose === 'run3') {
    r(13, 26, 3, 4, '#152c33');
    r(16, 25, 3, 5, '#152c33');
    r(12, 29, 5, 3, '#0b1a1f');
    r(16, 29, 5, 3, '#0b1a1f');
  } else if (pose === 'jump') {
    r(11, 24, 4, 4, '#152c33');
    r(17, 25, 4, 4, '#152c33');
    r(9, 27, 5, 3, '#0b1a1f');
    r(18, 28, 5, 3, '#0b1a1f');
  } else {
    // fall0 / fall1
    r(11, 24, 4, 5, '#152c33');
    r(17, 24, 4, 5, '#152c33');
    r(10, 28, 5, 3, '#0b1a1f');
    r(17, 28, 5, 3, '#0b1a1f');
  }
}

function generateGrandpaSheet(scene: Phaser.Scene): void {
  const poses = [
    'idle0',
    'idle1',
    'run0',
    'run1',
    'run2',
    'run3',
    'jump',
    'fall0',
    'fall1',
    'dash0',
    'dash1',
    'death0',
    'death1',
  ] as const;

  const [canvas, ctx] = createCanvas(poses.length * 32, 32);
  poses.forEach((p, idx) => drawGrandpaPose(ctx, idx * 32, p));

  const tex = scene.textures.addCanvas('grandpa', canvas)!;
  for (let i = 0; i < poses.length; i++) {
    tex.add(i, 0, i * 32, 0, 32, 32);
  }

  scene.anims.create({
    key: 'grandpa-idle',
    frames: [
      { key: 'grandpa', frame: 0 },
      { key: 'grandpa', frame: 1 },
    ],
    frameRate: 4,
    repeat: -1,
  });
  scene.anims.create({
    key: 'grandpa-run',
    frames: [2, 3, 4, 5].map((frame) => ({ key: 'grandpa', frame })),
    frameRate: 13,
    repeat: -1,
  });
  scene.anims.create({
    key: 'grandpa-jump',
    frames: [{ key: 'grandpa', frame: 6 }],
    frameRate: 1,
    repeat: 0,
  });
  scene.anims.create({
    key: 'grandpa-fall',
    frames: [
      { key: 'grandpa', frame: 7 },
      { key: 'grandpa', frame: 8 },
    ],
    frameRate: 10,
    repeat: -1,
  });
  scene.anims.create({
    key: 'grandpa-dash',
    frames: [
      { key: 'grandpa', frame: 9 },
      { key: 'grandpa', frame: 10 },
    ],
    frameRate: 18,
    repeat: -1,
  });
  scene.anims.create({
    key: 'grandpa-death',
    frames: [
      { key: 'grandpa', frame: 11 },
      { key: 'grandpa', frame: 12 },
    ],
    frameRate: 16,
    repeat: -1,
  });
}

function generatePortalGunTexture(scene: Phaser.Scene): void {
  const [canvas, ctx] = createCanvas(24, 12);
  const map = [
    '.........BB..B....TT....',
    '...DDDDDTTTTTTBBBBBTT...',
    '..DWWLLLTTTTTTBBGGGBTTT.',
    '..DWWLLLAAATTTBBGGGBTTTT',
    '..DDDDDDTTTTTTBBBBBTT...',
    '...DDD...DDDD.....TT....',
    '...DD....DDD............',
    '...DD...................',
  ];
  drawPixelMap(ctx, 0, 2, map, {
    D: '#223840',
    W: '#e4f5f7',
    L: '#9ec2cb',
    B: '#eab354',
    G: '#b87e28',
    T: '#1ff0dc',
    A: '#a8fff6',
  });
  scene.textures.addCanvas('grandpa-gun', canvas);
}

function generatePortalTextures(scene: Phaser.Scene): void {
  const buildPortal = (key: string, outer: string, mid: string, core: string): void => {
    const fw = 48;
    const fh = 18;
    const frames = 6;
    const [canvas, ctx] = createCanvas(fw * frames, fh);

    for (let f = 0; f < frames; f++) {
      const ox = f * fw;
      const pulse = Math.sin((f / frames) * Math.PI * 2);
      const rx = 21 + pulse * 1.4;
      const ry = 5.5 + pulse * 0.6;

      // Outer plasma halo
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.ellipse(ox + fw / 2, fh / 2, rx + 1.5, ry + 1.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Swirling mid band
      ctx.fillStyle = mid;
      ctx.beginPath();
      ctx.ellipse(ox + fw / 2, fh / 2, rx - 3, ry - 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // White-hot inner event horizon
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.ellipse(ox + fw / 2, fh / 2, rx - 7, Math.max(1.5, ry - 2.3), 0, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting plasma tendrils & sparks
      for (let s = 0; s < 4; s++) {
        const ang = (f / frames) * Math.PI * 2 + (s * Math.PI) / 2;
        const sx = Math.round(ox + fw / 2 + Math.cos(ang) * (rx - 2));
        const sy = Math.round(fh / 2 + Math.sin(ang) * (ry + 1.8));
        ctx.fillStyle = s % 2 === 0 ? core : outer;
        ctx.fillRect(sx - 1, sy - 1, 3, 2);
      }
    }

    const tex = scene.textures.addCanvas(key, canvas)!;
    for (let f = 0; f < frames; f++) {
      tex.add(f, 0, f * fw, 0, fw, fh);
    }
    scene.anims.create({
      key: `${key}-anim`,
      frames: [0, 1, 2, 3, 4, 5].map((frame) => ({ key, frame })),
      frameRate: 14,
      repeat: -1,
    });
  };

  buildPortal('portal-a', '#1ff0dc', '#72fff0', '#e0fffc');
  buildPortal('portal-b', '#a8ff3e', '#caff7d', '#f2ffe0');
}

function generateHazardTextures(scene: Phaser.Scene): void {
  // Spikes in all 4 orientations (strictly hot coral + light coral + razor glint)
  const buildSpike = (key: string, rot: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'): void => {
    const [canvas, ctx] = createCanvas(TILE_SIZE, TILE_SIZE);
    ctx.save();
    ctx.translate(TILE_SIZE / 2, TILE_SIZE / 2);
    if (rot === 'DOWN') ctx.rotate(Math.PI);
    else if (rot === 'LEFT') ctx.rotate(-Math.PI / 2);
    else if (rot === 'RIGHT') ctx.rotate(Math.PI / 2);
    ctx.translate(-TILE_SIZE / 2, -TILE_SIZE / 2);

    // Industrial riveted mounting rail
    ctx.fillStyle = '#0d262d';
    ctx.fillRect(0, 27, TILE_SIZE, 5);
    ctx.fillStyle = '#245865';
    ctx.fillRect(0, 27, TILE_SIZE, 2);
    ctx.fillStyle = '#0a1c21';
    for (let rx = 4; rx < TILE_SIZE; rx += 8) {
      ctx.fillRect(rx, 29, 2, 2);
    }

    // 4 needle-sharp hot-coral plasma spikes
    const centers = [4, 12, 20, 28];
    for (const cx of centers) {
      ctx.fillStyle = '#ff3b5c';
      ctx.beginPath();
      ctx.moveTo(cx - 4, 28);
      ctx.lineTo(cx, 13);
      ctx.lineTo(cx + 4, 28);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ff96a8';
      ctx.beginPath();
      ctx.moveTo(cx - 1, 28);
      ctx.lineTo(cx, 13);
      ctx.lineTo(cx + 2, 28);
      ctx.closePath();
      ctx.fill();

      // Razor white-coral tip glint
      ctx.fillStyle = '#ffd6de';
      ctx.fillRect(cx, 13, 1, 3);
    }
    ctx.restore();
    scene.textures.addCanvas(key, canvas);
  };

  buildSpike('spikes-up', 'UP');
  buildSpike('spikes-down', 'DOWN');
  buildSpike('spikes-left', 'LEFT');
  buildSpike('spikes-right', 'RIGHT');

  // Saw (36x36, 4 smooth spinning frames with 12 curved coral teeth)
  const sw = 36;
  const frames = 4;
  const [sawCanvas, sawCtx] = createCanvas(sw * frames, sw);
  for (let f = 0; f < frames; f++) {
    const cx = f * sw + sw / 2;
    const cy = sw / 2;
    const baseAng = (f / frames) * (Math.PI / 6);

    sawCtx.fillStyle = '#ff3b5c';
    for (let i = 0; i < 12; i++) {
      const a = baseAng + (i * Math.PI * 2) / 12;
      const tipX = cx + Math.cos(a + 0.14) * 17;
      const tipY = cy + Math.sin(a + 0.14) * 17;
      const b1X = cx + Math.cos(a - 0.18) * 10;
      const b1Y = cy + Math.sin(a - 0.18) * 10;
      const b2X = cx + Math.cos(a + 0.25) * 11;
      const b2Y = cy + Math.sin(a + 0.25) * 11;
      sawCtx.beginPath();
      sawCtx.moveTo(b1X, b1Y);
      sawCtx.lineTo(tipX, tipY);
      sawCtx.lineTo(b2X, b2Y);
      sawCtx.closePath();
      sawCtx.fill();
    }

    sawCtx.fillStyle = '#ff3b5c';
    sawCtx.beginPath();
    sawCtx.arc(cx, cy, 12, 0, Math.PI * 2);
    sawCtx.fill();

    sawCtx.fillStyle = '#ff96a8';
    sawCtx.beginPath();
    sawCtx.arc(cx, cy, 9, 0, Math.PI * 2);
    sawCtx.fill();

    // Inner dark armored hub with 4 spinning bolts
    sawCtx.fillStyle = '#153841';
    sawCtx.beginPath();
    sawCtx.arc(cx, cy, 6, 0, Math.PI * 2);
    sawCtx.fill();
    sawCtx.fillStyle = '#091b20';
    sawCtx.beginPath();
    sawCtx.arc(cx, cy, 3, 0, Math.PI * 2);
    sawCtx.fill();
    for (let b = 0; b < 4; b++) {
      const ba = baseAng * 2 + (b * Math.PI) / 2;
      sawCtx.fillStyle = '#63a1af';
      sawCtx.fillRect(Math.round(cx + Math.cos(ba) * 4) - 1, Math.round(cy + Math.sin(ba) * 4) - 1, 2, 2);
    }
  }
  const sawTex = scene.textures.addCanvas('saw', sawCanvas)!;
  for (let f = 0; f < frames; f++) sawTex.add(f, 0, f * sw, 0, sw, sw);
  scene.anims.create({
    key: 'saw-spin',
    frames: [0, 1, 2, 3].map((frame) => ({ key: 'saw', frame })),
    frameRate: 24,
    repeat: -1,
  });

  // Armored laser emitter turret (20x20)
  const [lasCanvas, lasCtx] = createCanvas(20, 20);
  lasCtx.fillStyle = '#0e282f';
  lasCtx.fillRect(1, 1, 18, 18);
  lasCtx.fillStyle = '#2d5b66';
  lasCtx.fillRect(2, 2, 16, 16);
  lasCtx.fillStyle = '#7ea6ae';
  lasCtx.fillRect(4, 4, 12, 12);
  lasCtx.fillStyle = '#0c2228';
  lasCtx.fillRect(6, 6, 8, 8);
  lasCtx.fillStyle = '#ff3b5c';
  lasCtx.fillRect(7, 7, 6, 6);
  lasCtx.fillStyle = '#ffd6de';
  lasCtx.fillRect(8, 8, 3, 3);
  scene.textures.addCanvas('laser-emitter', lasCanvas);
}

function generateEnemyTexture(scene: Phaser.Scene): void {
  // Rift Crawler (32x24, 4-frame smooth mechanical scuttle)
  const frames = 4;
  const [canvas, ctx] = createCanvas(32 * frames, 24);

  for (let f = 0; f < frames; f++) {
    const ox = f * 32;
    const bounce = f === 1 || f === 3 ? -1 : 0;
    const jawOut = f % 2 === 0 ? 0 : 1;

    // Gleaming golden-ivory safe-to-stomp bounce dome on top
    ctx.fillStyle = '#e6c347';
    ctx.fillRect(ox + 6, 3 + bounce, 20, 8);
    ctx.fillStyle = '#fff4b8';
    ctx.fillRect(ox + 8, 1 + bounce, 16, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ox + 10, 1 + bounce, 10, 3);
    // Upward chevron hint on shell
    ctx.fillStyle = '#153841';
    ctx.fillRect(ox + 15, 3 + bounce, 2, 1);
    ctx.fillRect(ox + 14, 4 + bounce, 1, 1);
    ctx.fillRect(ox + 17, 4 + bounce, 1, 1);

    // Dark segmented chassis
    ctx.fillStyle = '#122c33';
    ctx.fillRect(ox + 5, 10 + bounce, 22, 8);
    ctx.fillStyle = '#255561';
    ctx.fillRect(ox + 6, 10 + bounce, 20, 2);

    // Glowing cyan optic eyes
    ctx.fillStyle = '#07171b';
    ctx.fillRect(ox + 9, 12 + bounce, 5, 3);
    ctx.fillRect(ox + 18, 12 + bounce, 5, 3);
    ctx.fillStyle = '#1ff0dc';
    ctx.fillRect(ox + 10, 12 + bounce, 3, 2);
    ctx.fillRect(ox + 19, 12 + bounce, 3, 2);

    // Lethal snapping hot-coral side mandibles!
    ctx.fillStyle = '#ff3b5c';
    ctx.fillRect(ox + 1 - jawOut, 11 + bounce, 5, 6);
    ctx.fillRect(ox + 26 + jawOut, 11 + bounce, 5, 6);
    ctx.fillStyle = '#ff96a8';
    ctx.fillRect(ox + 1 - jawOut, 11 + bounce, 2, 4);
    ctx.fillRect(ox + 29 + jawOut, 11 + bounce, 2, 4);
    ctx.fillStyle = '#ffd6de';
    ctx.fillRect(ox + 0, 12 + bounce, 2, 2);
    ctx.fillRect(ox + 30, 12 + bounce, 2, 2);

    // Scuttling mechanical legs
    const l1 = f === 0 || f === 1 ? 0 : 2;
    const l2 = 2 - l1;
    ctx.fillStyle = '#183d46';
    ctx.fillRect(ox + 7, 18 + bounce, 3, 4 + (l1 > 0 ? 1 : 0));
    ctx.fillRect(ox + 12, 18 + bounce, 3, 4 + (l2 > 0 ? 1 : 0));
    ctx.fillRect(ox + 17, 18 + bounce, 3, 4 + (l1 > 0 ? 1 : 0));
    ctx.fillRect(ox + 22, 18 + bounce, 3, 4 + (l2 > 0 ? 1 : 0));
    ctx.fillStyle = '#ff3b5c';
    ctx.fillRect(ox + 6, 22, 4, 2);
    ctx.fillRect(ox + 22, 22, 4, 2);
  }

  const tex = scene.textures.addCanvas('enemy', canvas)!;
  for (let f = 0; f < frames; f++) tex.add(f, 0, f * 32, 0, 32, 24);
  scene.anims.create({
    key: 'enemy-crawl',
    frames: [0, 1, 2, 3].map((frame) => ({ key: 'enemy', frame })),
    frameRate: 14,
    repeat: -1,
  });
}

function generateCrystalAndExitTextures(scene: Phaser.Scene): void {
  // Optional Crystal (28x28, 6-frame rotating faceted prism — zero coral)
  const cf = 6;
  const [cCanvas, cCtx] = createCanvas(28 * cf, 28);
  for (let f = 0; f < cf; f++) {
    const cx = f * 28 + 14;
    const bob = Math.round(Math.sin((f / cf) * Math.PI * 2) * 1.6);
    const cy = 14 + bob;
    const w = 7 + Math.round(Math.abs(Math.cos((f / cf) * Math.PI)) * 2.5);

    cCtx.fillStyle = '#c77dff';
    cCtx.beginPath();
    cCtx.moveTo(cx, cy - 11);
    cCtx.lineTo(cx + w, cy);
    cCtx.lineTo(cx, cy + 11);
    cCtx.lineTo(cx - w, cy);
    cCtx.closePath();
    cCtx.fill();

    cCtx.fillStyle = '#ffe66d';
    cCtx.beginPath();
    cCtx.moveTo(cx, cy - 8);
    cCtx.lineTo(cx + Math.max(2, w - 3), cy);
    cCtx.lineTo(cx, cy + 8);
    cCtx.lineTo(cx - Math.max(2, w - 3), cy);
    cCtx.closePath();
    cCtx.fill();

    cCtx.fillStyle = '#ffffff';
    cCtx.fillRect(cx - 2, cy - 6, 2, 6);
    cCtx.fillRect(cx - 1, cy - 1, 2, 2);
  }
  const cTex = scene.textures.addCanvas('crystal', cCanvas)!;
  for (let f = 0; f < cf; f++) cTex.add(f, 0, f * 28, 0, 28, 28);
  scene.anims.create({
    key: 'crystal-spin',
    frames: [0, 1, 2, 3, 4, 5].map((frame) => ({ key: 'crystal', frame })),
    frameRate: 9,
    repeat: -1,
  });

  // Standing Exit Portal (56x72, 6-frame riveted golden homeward archway)
  const ef = 6;
  const ew = 56;
  const eh = 72;
  const [eCanvas, eCtx] = createCanvas(ew * ef, eh);
  for (let f = 0; f < ef; f++) {
    const ox = f * ew;
    // Heavy stone-steel threshold plinth
    eCtx.fillStyle = '#0e282f';
    eCtx.fillRect(ox + 2, 62, 52, 10);
    eCtx.fillStyle = '#316f7e';
    eCtx.fillRect(ox + 4, 62, 48, 3);

    // Side pillars with cyan conduit trim
    eCtx.fillStyle = '#cbe7ec';
    eCtx.fillRect(ox + 4, 12, 8, 52);
    eCtx.fillRect(ox + 44, 12, 8, 52);
    eCtx.fillStyle = '#ffffff';
    eCtx.fillRect(ox + 4, 12, 2, 50);
    eCtx.fillRect(ox + 44, 12, 2, 50);
    eCtx.fillStyle = '#263e45';
    eCtx.fillRect(ox + 7, 18, 2, 4);
    eCtx.fillRect(ox + 7, 36, 2, 4);
    eCtx.fillRect(ox + 47, 18, 2, 4);
    eCtx.fillRect(ox + 47, 36, 2, 4);

    // Arch crown & beacon lights
    eCtx.fillStyle = '#e4f5f7';
    eCtx.fillRect(ox + 6, 4, 44, 10);
    eCtx.fillStyle = '#357482';
    eCtx.fillRect(ox + 10, 12, 36, 2);
    eCtx.fillStyle = f % 2 === 0 ? '#1ff0dc' : '#ffe66d';
    eCtx.fillRect(ox + 12, 7, 6, 4);
    eCtx.fillRect(ox + 38, 7, 6, 4);
    eCtx.fillStyle = '#ffe66d';
    eCtx.fillRect(ox + 24, 6, 8, 5);

    // Layered swirling golden homeward core
    eCtx.fillStyle = '#f5b841';
    eCtx.fillRect(ox + 12, 14, 32, 48);
    eCtx.fillStyle = '#ffd166';
    const w1 = 2 + (f % 3);
    eCtx.fillRect(ox + 12 + w1, 16, 32 - w1 * 2, 44);
    eCtx.fillStyle = '#fff3b8';
    const w2 = 5 + ((f + 1) % 3);
    eCtx.fillRect(ox + 12 + w2, 20, 32 - w2 * 2, 36);
    eCtx.fillStyle = '#ffffff';
    eCtx.fillRect(ox + 24, 24 + (f % 3) * 2, 8, 24);

    // Floating warm motes
    eCtx.fillStyle = '#fff6cc';
    eCtx.fillRect(ox + 14 + ((f * 9) % 28), 2 + (f % 2) * 2, 2, 2);
    eCtx.fillRect(ox + 18 + ((f * 13) % 22), 20 + ((f * 7) % 30), 2, 2);
  }
  const eTex = scene.textures.addCanvas('exit-portal', eCanvas)!;
  for (let f = 0; f < ef; f++) eTex.add(f, 0, f * ew, 0, ew, eh);
  scene.anims.create({
    key: 'exit-swirl',
    frames: [0, 1, 2, 3, 4, 5].map((frame) => ({ key: 'exit-portal', frame })),
    frameRate: 10,
    repeat: -1,
  });

  // Soft pixel-stepped additive glow disc (64x64)
  const [gCanvas, gCtx] = createCanvas(64, 64);
  const grad = gCtx.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  grad.addColorStop(0.7, 'rgba(255,255,255,0.12)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  gCtx.fillStyle = grad;
  gCtx.fillRect(0, 0, 64, 64);
  scene.textures.addCanvas('glow-soft', gCanvas);

  // 4x4 white pixel dot for particle bursts
  const [pCanvas, pCtx] = createCanvas(4, 4);
  pCtx.fillStyle = '#ffffff';
  pCtx.fillRect(0, 0, 4, 4);
  scene.textures.addCanvas('pixel-dot', pCanvas);

  // Crisp subtle fallback tile
  const [bgCanvas, bgCtx] = createCanvas(64, 64);
  bgCtx.fillStyle = '#06171b';
  bgCtx.fillRect(0, 0, 64, 64);
  bgCtx.fillStyle = '#0a2329';
  bgCtx.fillRect(2, 2, 60, 60);
  scene.textures.addCanvas('bg-tile', bgCanvas);
}

export function generateAllSprites(scene: Phaser.Scene): void {
  for (const theme of ALL_WORLD_THEMES) {
    generateTilesetTexture(scene, theme);
  }
  generateWorldGearTexture(scene);
  if (scene.textures.exists('grandpa')) return;
  generateGrandpaSheet(scene);
  generatePortalGunTexture(scene);
  generatePortalTextures(scene);
  generateHazardTextures(scene);
  generateEnemyTexture(scene);
  generateCrystalAndExitTextures(scene);
}

export { PALETTE };
