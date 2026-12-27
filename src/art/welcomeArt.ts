import type Phaser from 'phaser';

function createPixelCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function ditherEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  stride = 2
): void {
  ctx.fillStyle = color;
  const minX = Math.floor(cx - rx);
  const maxX = Math.ceil(cx + rx);
  const minY = Math.floor(cy - ry);
  const maxY = Math.ceil(cy + ry);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if ((x + y) % stride !== 0) continue;
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

function ellipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
): void {
  ctx.fillStyle = color;
  const minX = Math.floor(cx - rx);
  const maxX = Math.ceil(cx + rx);
  const minY = Math.floor(cy - ry);
  const maxY = Math.ceil(cy + ry);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

function ring(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  thickness: number,
  color: string,
  dotted = false
): void {
  ctx.fillStyle = color;
  const minX = Math.floor(cx - rx - 1);
  const maxX = Math.ceil(cx + rx + 1);
  const minY = Math.floor(cy - ry - 1);
  const maxY = Math.ceil(cy + ry + 1);
  const irx = Math.max(0.5, rx - thickness);
  const iry = Math.max(0.5, ry - thickness);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (dotted && (x + y) % 3 !== 0) continue;
      const dxO = (x + 0.5 - cx) / rx;
      const dyO = (y + 0.5 - cy) / ry;
      const dxI = (x + 0.5 - cx) / irx;
      const dyI = (y + 0.5 - cy) / iry;
      if (dxO * dxO + dyO * dyO <= 1 && dxI * dxI + dyI * dyI >= 1) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

function line(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  thickness: number,
  color: string
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
  ctx.fillStyle = color;
  const r = Math.floor(thickness / 2);
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(x0 + (dx * i) / steps);
    const y = Math.round(y0 + (dy * i) / steps);
    ctx.fillRect(x - r, y - r, thickness, thickness);
  }
}

function poly(ctx: CanvasRenderingContext2D, pts: Array<[number, number]>, color: string): void {
  if (pts.length < 3) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

/**
 * 128x128 native 1:1 ultra-high-fidelity Dr. Grandpa Lab Bust Portrait.
 * Dual-portal rim lighting (turquoise left, neon-lime right), strictly ZERO hot coral.
 */
function generateGrandpaPortrait(scene: Phaser.Scene): void {
  const [canvas, ctx] = createPixelCanvas(128, 128);

  // 1. Rich deep-teal bulkhead backdrop with subtle vertical gradient & dithering
  px(ctx, 0, 0, 128, 128, '#051519');
  px(ctx, 0, 42, 128, 86, '#071c22');
  ditherEllipse(ctx, 64, 62, 62, 58, '#0b2830', 2);
  ditherEllipse(ctx, 62, 58, 44, 42, '#0f3640', 2);

  // Recessed steel bulkhead seams & subtle rivets
  for (let y = 16; y < 128; y += 32) {
    px(ctx, 0, y, 128, 1, '#0c272f');
    px(ctx, 0, y + 1, 128, 1, '#123943');
  }
  for (let x = 22; x < 128; x += 42) {
    px(ctx, x, 0, 1, 128, '#0b242c');
  }
  // Tiny ambient lab telemetry bars in background corners
  px(ctx, 6, 10, 12, 2, '#1a5a68');
  px(ctx, 6, 14, 7, 2, '#1ff0dc');
  px(ctx, 6, 18, 10, 2, '#1a5a68');
  px(ctx, 108, 10, 14, 2, '#1a5a68');
  px(ctx, 114, 14, 8, 2, '#a8ff3e');
  px(ctx, 110, 18, 12, 2, '#2d7a4f');

  // Backlit concentric turquoise & neon-lime portal rings behind Grandpa
  ring(ctx, 62, 56, 52, 52, 2, '#124c57');
  ring(ctx, 62, 56, 46, 46, 1.5, '#197580', true);
  ring(ctx, 62, 56, 40, 40, 1.5, '#1f9aa0');
  // Neon lime arc highlight on upper-right ring
  ctx.fillStyle = '#a8ff3e';
  for (let a = -0.8; a < 0.7; a += 0.08) {
    const rx = Math.round(62 + Math.cos(a) * 46);
    const ry = Math.round(56 + Math.sin(a) * 46);
    px(ctx, rx, ry, 2, 2, '#8ed936');
  }
  // Subtle ambient rim glow pools
  ditherEllipse(ctx, 20, 62, 24, 34, '#0f4c54', 3);
  ditherEllipse(ctx, 108, 70, 22, 32, '#2a4d21', 3);

  // 2. Layered White Lab Coat, Vest, Pocket-Watch Chain & Dash-Pack Strap
  // Outer shoulders silhouette
  ellipse(ctx, 60, 124, 48, 38, '#7fa7b5');
  ellipse(ctx, 60, 122, 46, 36, '#b8dce6');
  ellipse(ctx, 60, 120, 43, 34, '#dff2f4');
  // Left & right coat body panels with realistic cloth folds
  poly(
    ctx,
    [
      [22, 128],
      [26, 94],
      [44, 86],
      [78, 86],
      [96, 94],
      [100, 128],
    ],
    '#eef8fa'
  );
  // Deep crisp cloth shading folds
  poly(ctx, [[22, 128], [26, 94], [36, 90], [32, 128]], '#cbe4ea');
  poly(ctx, [[22, 128], [25, 100], [29, 100], [26, 128]], '#9ac2cf');
  poly(ctx, [[86, 90], [96, 94], [100, 128], [88, 128]], '#d6ecf2');
  // Dual-portal rim light: turquoise on left shoulder, neon-lime on right shoulder
  line(ctx, 24, 96, 20, 127, 2, '#1ff0dc');
  line(ctx, 27, 92, 42, 86, 1, '#a8fff6');
  line(ctx, 97, 96, 100, 126, 2, '#a8ff3e');

  // Glowing turquoise dash-pack harness strap on left shoulder
  poly(ctx, [[30, 89], [38, 87], [42, 128], [33, 128]], '#163c46');
  poly(ctx, [[32, 89], [36, 88], [40, 128], [35, 128]], '#1ff0dc');
  px(ctx, 33, 98, 4, 2, '#a8fff6');
  px(ctx, 34, 110, 4, 3, '#a8fff6');

  // Dark-teal knitted science vest & brass collar tie
  poly(ctx, [[47, 86], [73, 86], [68, 128], [52, 128]], '#13343d');
  poly(ctx, [[50, 88], [70, 88], [66, 128], [54, 128]], '#1a4954');
  // Crisp white shirt triangle & brass tie
  poly(ctx, [[55, 86], [65, 86], [60, 100]], '#ffffff');
  px(ctx, 59, 88, 3, 2, '#c89036');
  poly(ctx, [[59, 90], [62, 90], [63, 114], [60.5, 118], [58, 114]], '#eab354');
  px(ctx, 60, 91, 1, 22, '#ffe66d');
  // Tiny vest buttons & golden pocket-watch chain!
  px(ctx, 58, 121, 2, 2, '#ffd166');
  px(ctx, 62, 121, 2, 2, '#ffd166');
  for (let i = 0; i <= 14; i++) {
    const cx = 64 + i;
    const cy = Math.round(115 + Math.sin((i / 14) * Math.PI) * 5);
    px(ctx, cx, cy, 1, 1, i % 2 === 0 ? '#ffd166' : '#c89036');
  }

  // Folded stitched white coat lapels
  poly(ctx, [[44, 86], [54, 86], [58, 109], [46, 102]], '#ffffff');
  poly(ctx, [[44, 86], [48, 86], [46, 102], [41, 96]], '#e2f2f6');
  line(ctx, 46, 102, 57, 109, 1, '#7fa7b5');
  poly(ctx, [[76, 86], [66, 86], [62, 109], [74, 102]], '#ffffff');
  poly(ctx, [[76, 86], [72, 86], [74, 102], [79, 96]], '#d5eaf0');
  line(ctx, 74, 102, 63, 109, 1, '#7fa7b5');

  // Coat breast pocket holding tiny glowing cyan & neon-lime pens
  px(ctx, 74, 108, 12, 12, '#cbe4ea');
  px(ctx, 74, 108, 12, 2, '#ffffff');
  px(ctx, 74, 110, 12, 1, '#7fa7b5');
  px(ctx, 77, 102, 2, 6, '#1ff0dc');
  px(ctx, 77, 101, 2, 1, '#a8fff6');
  px(ctx, 81, 100, 2, 8, '#a8ff3e');
  px(ctx, 81, 99, 2, 1, '#f2ffe0');

  // 3. Neck & Deep Back Collar Shadow
  px(ctx, 51, 78, 18, 12, '#b87c5a');
  px(ctx, 53, 78, 14, 11, '#dca682');
  px(ctx, 55, 80, 10, 8, '#f4cfb0');

  // 4. Wild Multi-Tone Spiky White Hair Halo
  const backTufts: Array<[number, number, number, number]> = [
    [22, 34, 14, 18],
    [16, 44, 12, 12],
    [24, 22, 18, 16],
    [38, 12, 22, 18],
    [58, 9, 22, 18],
    [76, 14, 20, 18],
    [88, 28, 16, 16],
    [94, 42, 10, 14],
    [20, 52, 12, 14],
    [88, 52, 12, 12],
  ];
  for (const [tx, ty, tw, th] of backTufts) {
    ellipse(ctx, tx + tw / 2, ty + th / 2, tw * 0.62, th * 0.62, '#7fa7b5');
  }
  for (const [tx, ty, tw, th] of backTufts) {
    ellipse(ctx, tx + tw / 2, ty + th / 2 - 1, tw * 0.54, th * 0.54, '#b8dce6');
  }
  // Sharp wild outer hair spikes
  poly(ctx, [[12, 46], [28, 36], [30, 50]], '#e6f5f9');
  poly(ctx, [[18, 24], [36, 20], [34, 34]], '#e6f5f9');
  poly(ctx, [[34, 8], [50, 18], [40, 26]], '#ffffff');
  poly(ctx, [[56, 4], [68, 16], [56, 22]], '#ffffff');
  poly(ctx, [[78, 8], [86, 24], [74, 26]], '#ffffff');
  poly(ctx, [[98, 22], [96, 38], [86, 34]], '#e6f5f9');
  poly(ctx, [[108, 42], [96, 52], [90, 42]], '#d5f0d5');
  // Mid/bright layered hair crown
  ellipse(ctx, 60, 32, 30, 20, '#e6f5f9');
  ellipse(ctx, 56, 26, 22, 13, '#ffffff');
  // Crisp cyan & lime rim pixels on outermost hair spikes
  px(ctx, 13, 45, 2, 2, '#1ff0dc');
  px(ctx, 19, 25, 2, 2, '#a8fff6');
  px(ctx, 106, 42, 2, 2, '#a8ff3e');
  px(ctx, 97, 23, 2, 2, '#d9ff9e');

  // Ears
  ellipse(ctx, 34, 58, 6, 8, '#b87c5a');
  ellipse(ctx, 35, 58, 4.5, 6.5, '#dca682');
  px(ctx, 35, 55, 3, 5, '#f4cfb0');
  ellipse(ctx, 86, 58, 6, 8, '#b87c5a');
  ellipse(ctx, 85, 58, 4.5, 6.5, '#dca682');
  px(ctx, 83, 55, 3, 5, '#f4cfb0');

  // 5. High-Detail Expressive Scientist Face
  ellipse(ctx, 60, 58, 24, 26, '#b87c5a');
  ellipse(ctx, 60, 57, 22.5, 24.5, '#dca682');
  ellipse(ctx, 60, 56, 21, 23, '#f4cfb0');
  // Forehead, nose & cheek studio highlights
  ellipse(ctx, 58, 39, 14, 5, '#fae0c8');
  ellipse(ctx, 43, 62, 7, 5, '#ebb196');
  ellipse(ctx, 77, 62, 7, 5, '#ebb196');
  // Subtle brow creases & crow's feet for charming grandpa character
  px(ctx, 52, 36, 16, 1, '#dca682');
  px(ctx, 55, 39, 10, 1, '#dca682');
  px(ctx, 38, 54, 3, 1, '#c99070');
  px(ctx, 38, 57, 3, 1, '#c99070');
  px(ctx, 79, 54, 3, 1, '#c99070');
  px(ctx, 79, 57, 3, 1, '#c99070');

  // Wild forehead bangs curling onto brow
  poly(ctx, [[34, 34], [48, 28], [46, 38], [36, 40]], '#ffffff');
  poly(ctx, [[48, 28], [64, 28], [58, 36]], '#e6f5f9');
  poly(ctx, [[64, 29], [82, 33], [76, 40], [66, 36]], '#ffffff');

  // Thick furrowed expressive white eyebrows
  poly(ctx, [[40, 41], [54, 42], [53, 46], [39, 45]], '#ffffff');
  px(ctx, 40, 45, 13, 1, '#7fa7b5');
  poly(ctx, [[67, 40], [81, 39], [82, 43], [67, 44]], '#ffffff');
  px(ctx, 68, 43, 13, 1, '#7fa7b5');

  // 6. Intricate Brass-Rimmed Science Goggles with Turquoise Vortex Reflection!
  // Leather goggle strap & brass side buckles
  px(ctx, 32, 51, 56, 4, '#4d3315');
  px(ctx, 34, 52, 6, 3, '#c89036');
  px(ctx, 80, 52, 6, 3, '#c89036');
  px(ctx, 56, 51, 8, 4, '#eab354');
  px(ctx, 57, 52, 6, 2, '#ffe66d');

  const drawGoggleLens = (lx: number, ly: number) => {
    ellipse(ctx, lx, ly, 11.5, 11.5, '#7a5219');
    ellipse(ctx, lx, ly, 10.2, 10.2, '#c89036');
    ellipse(ctx, lx, ly, 9.0, 9.0, '#eab354');
    // Top metallic rim glint
    ring(ctx, lx, ly, 9.0, 9.0, 1.2, '#ffe66d', true);
    // Deep lens cavity & glowing turquoise vortex glass
    ellipse(ctx, lx, ly, 7.2, 7.2, '#0a252c');
    ellipse(ctx, lx, ly, 6.2, 6.2, '#135762');
    ellipse(ctx, lx, ly, 5.2, 5.2, '#1ff0dc');
    ring(ctx, lx, ly, 4.4, 4.4, 1, '#a8fff6', true);
    // Crisp dark pupil & excited twinkle
    ellipse(ctx, lx + 0.5, ly + 0.5, 2.2, 2.2, '#061a1f');
    px(ctx, lx - 3, ly - 3, 3, 2, '#ffffff');
    px(ctx, lx - 4, ly - 1, 2, 1, '#a8fff6');
    px(ctx, lx + 2, ly + 2, 1, 1, '#a8ff3e');
  };
  drawGoggleLens(48, 53);
  drawGoggleLens(72, 53);

  // Expressive sculpted nose
  ellipse(ctx, 60, 62, 5, 4, '#c99070');
  ellipse(ctx, 60, 61, 4, 3.2, '#f4cfb0');
  px(ctx, 58, 59, 4, 2, '#fae0c8');

  // Lush multi-shade bristly white mustache
  ellipse(ctx, 52, 69, 10, 5.5, '#7fa7b5');
  ellipse(ctx, 68, 69, 10, 5.5, '#7fa7b5');
  ellipse(ctx, 52, 68, 9.5, 4.8, '#b8dce6');
  ellipse(ctx, 68, 68, 9.5, 4.8, '#b8dce6');
  ellipse(ctx, 51, 67, 8.5, 3.8, '#ffffff');
  ellipse(ctx, 69, 67, 8.5, 3.8, '#ffffff');
  // Bristle texture streaks
  px(ctx, 43, 68, 2, 4, '#e6f5f9');
  px(ctx, 47, 67, 1, 5, '#cbe4ea');
  px(ctx, 56, 66, 1, 4, '#cbe4ea');
  px(ctx, 64, 66, 1, 4, '#cbe4ea');
  px(ctx, 73, 67, 1, 5, '#cbe4ea');
  px(ctx, 76, 68, 2, 4, '#e6f5f9');

  // Confident crooked scientist grin below mustache
  poly(ctx, [[51, 74], [69, 73], [67, 78], [53, 78]], '#3d2218');
  px(ctx, 53, 74, 14, 2, '#ffffff');
  px(ctx, 56, 76, 9, 1, '#dbeaf0');
  px(ctx, 55, 79, 10, 2, '#dca682');

  // 7. Foreground Detailed Leaking Brass-and-Glass Portal Gun!
  // Scientist glove/hand gripping barrel
  ellipse(ctx, 84, 106, 8, 7, '#b87c5a');
  ellipse(ctx, 83, 105, 7, 6, '#f4cfb0');
  px(ctx, 78, 102, 4, 2, '#fae0c8');

  // Brass gun chassis & induction coils
  poly(ctx, [[72, 92], [106, 92], [106, 106], [72, 106]], '#6b4717');
  poly(ctx, [[74, 94], [104, 94], [104, 104], [74, 104]], '#c89036');
  px(ctx, 75, 95, 28, 4, '#eab354');
  px(ctx, 76, 95, 26, 1, '#ffe66d');
  // Copper coil rings
  for (let cx = 82; cx <= 90; cx += 4) {
    px(ctx, cx, 93, 2, 12, '#9c6e24');
    px(ctx, cx, 94, 1, 10, '#f4a261');
  }
  // Tiny circular brass pressure gauge
  ellipse(ctx, 78, 99, 3.5, 3.5, '#0b242c');
  ellipse(ctx, 78, 99, 2.5, 2.5, '#eef8fa');
  line(ctx, 78, 99, 80, 97, 1, '#1ff0dc');

  // Glowing turquoise glass plasma chamber on top of barrel
  px(ctx, 82, 82, 22, 11, '#0c3138');
  px(ctx, 84, 84, 18, 7, '#135762');
  px(ctx, 85, 85, 16, 5, '#1ff0dc');
  px(ctx, 86, 85, 10, 2, '#a8fff6');
  px(ctx, 87, 85, 5, 1, '#ffffff');
  // Steel chamber end caps
  px(ctx, 81, 82, 2, 11, '#7ea6ae');
  px(ctx, 103, 82, 2, 11, '#7ea6ae');

  // Emitter prongs & blazing neon-lime nozzle core
  poly(ctx, [[104, 81], [113, 79], [113, 83], [104, 85]], '#7ea6ae');
  px(ctx, 105, 81, 8, 1, '#dff2f4');
  poly(ctx, [[104, 93], [113, 95], [113, 99], [104, 97]], '#7ea6ae');
  px(ctx, 105, 97, 8, 1, '#dff2f4');
  ellipse(ctx, 110, 89, 5.5, 5.5, '#8ed936');
  ellipse(ctx, 111, 89, 3.5, 3.5, '#a8ff3e');
  px(ctx, 111, 88, 2, 2, '#f2ffe0');

  // Leaking energy droplets falling from broken nozzle
  px(ctx, 114, 98, 2, 4, '#1ff0dc');
  px(ctx, 114, 104, 2, 2, '#a8fff6');
  px(ctx, 115, 109, 1, 2, '#a8ff3e');

  scene.textures.addCanvas('portrait-grandpa', canvas);
}

/**
 * 128x128 native 1:1 Dynamic Full-Body Grandpa Portal Launch Action Diorama!
 * Shows riveted white portal panels, blazing Portal A & B, and Mach-speed leaping Grandpa.
 */
function generateGrandpaLeapDiorama(scene: Phaser.Scene): void {
  const [canvas, ctx] = createPixelCanvas(128, 128);

  // 1. Dynamic dimensional test chamber backdrop with depth ribs
  px(ctx, 0, 0, 128, 128, '#051519');
  px(ctx, 0, 26, 128, 102, '#071d23');
  // Distant glowing reactor column slits
  for (const col of [36, 74, 106]) {
    px(ctx, col, 0, 12, 128, '#0a262e');
    px(ctx, col + 2, 0, 2, 128, '#103842');
    for (let ry = 10; ry < 110; ry += 22) {
      px(ctx, col + 5, ry, 3, 10, '#165261');
      px(ctx, col + 6, ry, 1, 6, '#1ff0dc');
    }
  }
  // Dramatic diagonal speed lines racing across background
  for (let i = 0; i < 14; i++) {
    const sy = 12 + i * 8;
    const len = 18 + (i % 3) * 14;
    const sx = (i * 27) % 90;
    line(ctx, sx, sy, sx + len, sy - Math.floor(len * 0.25), 1, i % 3 === 0 ? '#185461' : '#0f3640');
  }

  // Soft glow pools behind Portal B (left wall) & Portal A (bottom floor)
  ditherEllipse(ctx, 18, 48, 30, 34, '#244a1c', 2);
  ditherEllipse(ctx, 20, 48, 18, 22, '#3d7c22', 2);
  ditherEllipse(ctx, 42, 114, 34, 16, '#0d4e59', 2);

  // 2. Bulkhead Floor + Riveted White Portal A Panel (bottom-left)
  px(ctx, 0, 108, 128, 20, '#11323a');
  px(ctx, 0, 108, 128, 2, '#276472');
  px(ctx, 0, 108, 128, 1, '#3f8c9e');
  // Riveted white floor panel holding Turquoise Portal A
  px(ctx, 14, 108, 56, 10, '#7ea6ae');
  px(ctx, 16, 109, 52, 8, '#dff2f4');
  px(ctx, 16, 109, 52, 1, '#ffffff');
  px(ctx, 18, 112, 2, 2, '#2d474e');
  px(ctx, 64, 112, 2, 2, '#2d474e');
  // Blazing Turquoise Portal A vortex on floor
  ellipse(ctx, 42, 108, 22, 5, '#0b7068');
  ellipse(ctx, 42, 108, 18, 3.5, '#1ff0dc');
  ellipse(ctx, 42, 108, 12, 2, '#a8fff6');
  px(ctx, 36, 107, 12, 1, '#ffffff');

  // 3. Left Wall Column + Riveted White Portal B Panel (blasting Neon Lime!)
  px(ctx, 0, 0, 16, 108, '#11323a');
  px(ctx, 14, 0, 2, 108, '#276472');
  px(ctx, 15, 0, 1, 108, '#3f8c9e');
  // Riveted white wall panel
  px(ctx, 6, 18, 10, 60, '#7ea6ae');
  px(ctx, 7, 20, 8, 56, '#dff2f4');
  px(ctx, 14, 20, 1, 56, '#ffffff');
  px(ctx, 9, 23, 2, 2, '#2d474e');
  px(ctx, 9, 71, 2, 2, '#2d474e');
  // Blazing Neon-Lime Portal B vortex on wall
  ellipse(ctx, 16, 48, 6, 26, '#508c1b');
  ellipse(ctx, 16, 48, 4, 22, '#a8ff3e');
  ellipse(ctx, 17, 48, 2.5, 16, '#d9ff9e');
  px(ctx, 17, 38, 1, 20, '#f2ffe0');

  // 4. Sweeping Mach Launch Ribbons curving out of Portal B!
  line(ctx, 18, 36, 56, 34, 2, '#a8ff3e');
  line(ctx, 20, 44, 62, 44, 3, '#1ff0dc');
  line(ctx, 18, 54, 58, 58, 2, '#a8ff3e');
  line(ctx, 22, 62, 48, 68, 1, '#a8fff6');
  // Floating energy sparks around exit burst
  px(ctx, 26, 26, 2, 2, '#d9ff9e');
  px(ctx, 32, 66, 2, 2, '#1ff0dc');
  px(ctx, 28, 76, 1, 1, '#a8ff3e');
  px(ctx, 42, 28, 2, 1, '#a8fff6');

  // 5. High-Detail Full-Body Dr. Grandpa Launching Mid-Air at Mach Speed!
  // Kicked-back boots & dark trousers
  poly(ctx, [[32, 62], [46, 56], [52, 62], [38, 70]], '#163038'); // back leg
  poly(ctx, [[36, 68], [50, 62], [58, 68], [44, 76]], '#1e3840'); // front leg
  // Chunky science boots with cyan magnetic soles
  poly(ctx, [[26, 62], [35, 58], [38, 66], [30, 71]], '#0d2228');
  line(ctx, 27, 63, 30, 70, 2, '#1ff0dc');
  poly(ctx, [[32, 70], [41, 66], [44, 74], [36, 79]], '#0d2228');
  line(ctx, 33, 71, 36, 78, 2, '#1ff0dc');

  // Billowing wild white Lab Coat tails streaming back!
  poly(
    ctx,
    [
      [34, 48],
      [66, 40],
      [82, 52],
      [54, 68],
      [30, 60],
    ],
    '#b8dce6'
  );
  poly(
    ctx,
    [
      [38, 44],
      [70, 38],
      [84, 48],
      [60, 62],
      [42, 54],
    ],
    '#eef8fa'
  );
  // Crisp billowing cloth highlight folds & lime edge rim
  line(ctx, 36, 48, 62, 42, 2, '#ffffff');
  line(ctx, 32, 58, 52, 64, 1, '#a8ff3e');
  line(ctx, 40, 44, 68, 39, 1, '#a8fff6');

  // Glowing turquoise jet/dash backpack on Grandpa's back
  poly(ctx, [[52, 34], [64, 30], [70, 42], [58, 46]], '#163c46');
  px(ctx, 56, 34, 6, 8, '#1ff0dc');
  px(ctx, 57, 35, 3, 4, '#a8fff6');

  // Torso leaning eagerly forward into the jump
  poly(ctx, [[64, 40], [84, 38], [88, 56], [68, 58]], '#ffffff');
  poly(ctx, [[68, 46], [84, 44], [86, 56], [68, 58]], '#cbe4ea');
  // Small vest peek & brass tie streaming back
  px(ctx, 78, 40, 6, 10, '#1a4954');
  line(ctx, 78, 42, 70, 47, 2, '#eab354');

  // Reaching front arm gripping glowing Portal Gun aimed forward-right!
  poly(ctx, [[80, 42], [98, 40], [100, 47], [82, 49]], '#eef8fa');
  ellipse(ctx, 99, 44, 4.5, 4, '#f4cfb0');
  // Detailed mini brass Portal Gun aiming forward
  px(ctx, 98, 39, 16, 7, '#9c6e24');
  px(ctx, 99, 40, 14, 5, '#eab354');
  px(ctx, 100, 40, 12, 1, '#ffe66d');
  // Turquoise glowing tube
  px(ctx, 103, 35, 10, 5, '#0c3138');
  px(ctx, 104, 36, 8, 3, '#1ff0dc');
  px(ctx, 105, 36, 4, 1, '#ffffff');
  // Prongs & neon-lime nozzle flare
  px(ctx, 113, 36, 3, 2, '#dff2f4');
  px(ctx, 113, 43, 3, 2, '#dff2f4');
  ellipse(ctx, 115, 40, 3, 3, '#a8ff3e');
  px(ctx, 115, 39, 2, 2, '#f2ffe0');

  // Grandpa's head angled forward with wind-swept hair!
  // Windswept wild white hair spikes trailing left
  poly(ctx, [[64, 24], [80, 18], [86, 26], [68, 32]], '#b8dce6');
  poly(ctx, [[56, 22], [74, 16], [76, 24]], '#e6f5f9');
  poly(ctx, [[64, 16], [84, 13], [88, 22], [68, 24]], '#ffffff');
  poly(ctx, [[52, 28], [68, 24], [66, 32]], '#ffffff');
  poly(ctx, [[60, 14], [74, 11], [72, 18]], '#ffffff');

  // Face profile facing right
  ellipse(ctx, 84, 29, 9.5, 9.5, '#dca682');
  ellipse(ctx, 84, 28, 8.5, 8.5, '#f4cfb0');
  // Bright glowing turquoise science goggle
  ellipse(ctx, 87, 26, 4.5, 4.5, '#eab354');
  ellipse(ctx, 87, 26, 3.2, 3.2, '#1ff0dc');
  px(ctx, 88, 26, 2, 2, '#061a1f');
  px(ctx, 85, 24, 2, 1, '#ffffff');
  // White mustache & joyful fearless grin
  ellipse(ctx, 89, 32, 4.5, 2, '#ffffff');
  px(ctx, 85, 34, 6, 2, '#3d2218');
  px(ctx, 86, 34, 4, 1, '#ffffff');

  // High-speed motion sparkles ahead of Grandpa
  px(ctx, 118, 28, 3, 1, '#1ff0dc');
  px(ctx, 120, 48, 4, 1, '#a8ff3e');
  px(ctx, 108, 22, 2, 1, '#ffffff');
  px(ctx, 96, 62, 6, 1, '#1ff0dc');
  px(ctx, 86, 72, 8, 1, '#a8ff3e');

  scene.textures.addCanvas('portrait-grandpa-leap', canvas);
}

/**
 * Generates crisp 128x128 native 1:1 procedural pixel-art portraits of Dr. Grandpa
 * for the Welcome Screen. Idempotent, zero external assets, strictly zero hot coral.
 */
export function ensureWelcomeArtTextures(scene: Phaser.Scene): void {
  if (!scene.textures.exists('portrait-grandpa')) {
    generateGrandpaPortrait(scene);
  }
  if (!scene.textures.exists('portrait-grandpa-leap')) {
    generateGrandpaLeapDiorama(scene);
  }
}
