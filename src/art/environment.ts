import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, PALETTE, TILE_SIZE } from '../constants.ts';
import type { LevelData } from '../types/level.ts';
import { getWorldTheme, type WorldTheme, type WorldThemeId } from './themes.ts';

function createBgCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

function fillSkyGradient(ctx: CanvasRenderingContext2D, w: number, h: number, stops: [string, string, string]): void {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, stops[0]);
  grad.addColorStop(0.55, stops[1]);
  grad.addColorStop(1, stops[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function drawClockSilhouette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rimColor: string,
  fillColor: string,
  tickColor: string
): void {
  ctx.fillStyle = fillColor;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 12, 0, Math.PI * 2);
  ctx.stroke();

  // Hour ticks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const x1 = Math.round(cx + Math.cos(a) * (r - 10));
    const y1 = Math.round(cy + Math.sin(a) * (r - 10));
    const x2 = Math.round(cx + Math.cos(a) * (r - 3));
    const y2 = Math.round(cy + Math.sin(a) * (r - 3));
    ctx.strokeStyle = i % 3 === 0 ? tickColor : rimColor;
    ctx.lineWidth = i % 3 === 0 ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Clock hands
  ctx.strokeStyle = tickColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - Math.round(r * 0.56));
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.round(r * 0.36), cy + Math.round(r * 0.14));
  ctx.stroke();

  ctx.fillStyle = tickColor;
  ctx.fillRect(cx - 3, cy - 3, 6, 6);
}

function drawBgFar(ctx: CanvasRenderingContext2D, W: number, H: number, theme: WorldTheme): void {
  fillSkyGradient(ctx, W, H, theme.skyStops);

  switch (theme.id) {
    case 'lab-teal': {
      for (let i = 0; i < 42; i++) {
        const sx = (i * 97 + 23) % W;
        const sy = (i * 53 + 11) % (H - 120);
        ctx.fillStyle = i % 5 === 0 ? '#1d5664' : '#0f343d';
        ctx.fillRect(sx, sy, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
      }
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
        for (let wy = t.y + 20; wy < H - 40; wy += 28) {
          for (let wx = t.x + 12; wx < t.x + t.w - 14; wx += 22) {
            if ((wx + wy) % 3 === 0) {
              ctx.fillStyle = '#144854';
              ctx.fillRect(wx, wy, 10, 3);
              ctx.fillStyle = '#1d6473';
              ctx.fillRect(wx + 2, wy, 3, 2);
            }
          }
        }
      }
      ctx.fillStyle = '#0b262d';
      ctx.fillRect(0, 290, W, 6);
      for (let tx = 0; tx < W; tx += 32) {
        ctx.fillRect(tx, 274, 2, 22);
        for (let d = 0; d < 16; d += 2) {
          ctx.fillRect(tx + d, 274 + d, 2, 2);
        }
      }
      break;
    }

    case 'foundry-bronze': {
      // Rising warm amber haze near bottom
      const glow = ctx.createLinearGradient(0, H * 0.45, 0, H);
      glow.addColorStop(0, 'rgba(217,145,43,0)');
      glow.addColorStop(1, 'rgba(217,145,43,0.18)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, H * 0.45, W, H * 0.55);

      // Tall industrial smelter smokestacks + cylindrical capacitor tanks
      const stacks = [
        { x: 18, w: 46, y: 40 },
        { x: 112, w: 86, y: 120 },
        { x: 256, w: 54, y: 55 },
        { x: 356, w: 102, y: 105 },
      ];
      for (const s of stacks) {
        ctx.fillStyle = '#1c150e';
        ctx.fillRect(s.x, s.y, s.w, H - s.y);
        ctx.fillStyle = '#332517';
        ctx.fillRect(s.x, s.y, 3, H - s.y);
        ctx.fillRect(s.x, s.y, s.w, 4);
        // Horizontal iron ribs
        for (let ry = s.y + 32; ry < H - 20; ry += 42) {
          ctx.fillStyle = '#2e2115';
          ctx.fillRect(s.x - 2, ry, s.w + 4, 4);
        }
        // Glowing warm amber furnace slits
        for (let fy = s.y + 44; fy < H - 60; fy += 54) {
          ctx.fillStyle = '#8f5d1a';
          ctx.fillRect(s.x + 10, fy, s.w - 20, 6);
          ctx.fillStyle = '#d9912b';
          ctx.fillRect(s.x + 14, fy + 1, s.w - 28, 4);
          ctx.fillStyle = '#ffca5c';
          ctx.fillRect(s.x + 18, fy + 2, Math.max(8, s.w - 36), 2);
        }
      }

      // Diagonal riveted iron bridge across background
      ctx.fillStyle = '#261b12';
      ctx.fillRect(0, 260, W, 10);
      ctx.fillStyle = '#523b24';
      ctx.fillRect(0, 260, W, 2);
      for (let bx = 0; bx < W; bx += 28) {
        ctx.fillRect(bx, 240, 3, 24);
        for (let d = 0; d < 20; d += 2) {
          ctx.fillRect(bx + d, 240 + d, 2, 2);
        }
      }
      break;
    }

    case 'abyssal-ocean': {
      // Descending underwater caustic light shafts
      const shafts = [
        { x: 48, w: 68 },
        { x: 204, w: 92 },
        { x: 376, w: 74 },
      ];
      for (const sh of shafts) {
        const sg = ctx.createLinearGradient(0, 0, 0, H);
        sg.addColorStop(0, 'rgba(45, 212, 191, 0.16)');
        sg.addColorStop(0.6, 'rgba(45, 212, 191, 0.04)');
        sg.addColorStop(1, 'rgba(3, 18, 30, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(sh.x, 0);
        ctx.lineTo(sh.x + sh.w, 0);
        ctx.lineTo(sh.x + sh.w + 46, H);
        ctx.lineTo(sh.x + 28, H);
        ctx.closePath();
        ctx.fill();
      }

      // Sweeping sonar-radar concentric arcs
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(256, 260, 110, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(256, 260, 175, 0, Math.PI * 2);
      ctx.stroke();

      // Deep ocean hull bulkheads with circular glowing submarine portholes
      const hulls = [
        { x: 22, w: 92, y: 110 },
        { x: 296, w: 116, y: 140 },
      ];
      for (const h of hulls) {
        ctx.fillStyle = '#061c2b';
        ctx.fillRect(h.x, h.y, h.w, H - h.y);
        ctx.fillStyle = '#12425e';
        ctx.fillRect(h.x, h.y, 3, H - h.y);
        ctx.fillRect(h.x, h.y, h.w, 3);
        for (let py = h.y + 44; py < H - 56; py += 76) {
          for (let px = h.x + 28; px < h.x + h.w - 18; px += 46) {
            ctx.fillStyle = '#144c69';
            ctx.beginPath();
            ctx.arc(px, py, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#14b8a6';
            ctx.beginPath();
            ctx.arc(px, py, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#99f6e4';
            ctx.fillRect(px - 4, py - 4, 3, 3);
          }
        }
      }

      // Distant hydrothermal rift spires
      for (const sp of [158, 194, 446]) {
        const sh = sp === 158 ? 140 : sp === 194 ? 95 : 165;
        ctx.fillStyle = '#072233';
        ctx.beginPath();
        ctx.moveTo(sp - 22, H);
        ctx.lineTo(sp, H - sh);
        ctx.lineTo(sp + 22, H);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'chrono-indigo': {
      // Deep starry midnight-indigo observatory sky
      for (let i = 0; i < 64; i++) {
        const sx = (i * 83 + 17) % W;
        const sy = (i * 47 + 9) % (H - 80);
        ctx.fillStyle = i % 9 === 0 ? '#ffe89e' : i % 4 === 0 ? '#5c78c4' : '#263870';
        ctx.fillRect(sx, sy, i % 11 === 0 ? 2 : 1, i % 11 === 0 ? 2 : 1);
      }

      // Subtle golden celestial meridian arc
      ctx.strokeStyle = 'rgba(223, 186, 90, 0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W / 2, H + 40, 360, Math.PI, Math.PI * 2);
      ctx.stroke();

      // Giant silhouette celestial clockface rings
      drawClockSilhouette(ctx, 132, 195, 86, '#2b3e78', '#0d1533', '#9e8138');
      drawClockSilhouette(ctx, 386, 260, 62, '#28396e', '#0c132e', '#856b2e');

      // Distant gothic-science observatory arches
      for (let ax = 0; ax < W; ax += 128) {
        ctx.fillStyle = '#0e1636';
        ctx.fillRect(ax, 340, 26, H - 340);
        ctx.fillStyle = '#1b295c';
        ctx.fillRect(ax + 2, 340, 4, H - 340);
        // Tiny golden lit window slits
        for (let wy = 364; wy < H - 32; wy += 32) {
          ctx.fillStyle = '#735c28';
          ctx.fillRect(ax + 10, wy, 6, 12);
          ctx.fillStyle = '#d9b555';
          ctx.fillRect(ax + 11, wy + 2, 4, 8);
        }
      }
      break;
    }

    case 'brass-steamworks': {
      // Rising soft steam mist plumes at bottom
      const mist = ctx.createLinearGradient(0, H * 0.45, 0, H);
      mist.addColorStop(0, 'rgba(153, 246, 228, 0)');
      mist.addColorStop(1, 'rgba(153, 246, 228, 0.12)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, H * 0.45, W, H * 0.55);

      // Massive rounded riveted boiler domes
      const domes = [
        { x: 96, y: 210, r: 62 },
        { x: 378, y: 190, r: 74 },
      ];
      for (const d of domes) {
        ctx.fillStyle = '#122926';
        ctx.fillRect(d.x - d.r, d.y, d.r * 2, H - d.y);
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3d7569';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r - 2, Math.PI, Math.PI * 2);
        ctx.stroke();
        // Horizontal brass bands
        for (let by = d.y + 38; by < H - 20; by += 64) {
          ctx.fillStyle = '#8a6826';
          ctx.fillRect(d.x - d.r, by, d.r * 2, 5);
        }
      }

      // Circular brass pressure-gauge dials with tick marks & needles
      const gauges = [
        { x: 244, y: 164, r: 44 },
        { x: 96, y: 280, r: 30 },
        { x: 378, y: 268, r: 34 },
      ];
      for (const g of gauges) {
        ctx.fillStyle = '#0d1f1c';
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b88933';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r - 2, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = Math.PI * 0.75 + (i / 7) * Math.PI * 1.5;
          ctx.strokeStyle = '#f0cc78';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(g.x + Math.cos(a) * (g.r - 12), g.y + Math.sin(a) * (g.r - 12));
          ctx.lineTo(g.x + Math.cos(a) * (g.r - 6), g.y + Math.sin(a) * (g.r - 6));
          ctx.stroke();
        }
        // Needle
        ctx.strokeStyle = '#99f6e4';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(g.x, g.y);
        ctx.lineTo(g.x + g.r * 0.45, g.y - g.r * 0.42);
        ctx.stroke();
      }

      // Diagonal steam-bridge truss
      ctx.fillStyle = '#1d3d37';
      ctx.fillRect(0, 324, W, 8);
      for (let tx = 0; tx < W; tx += 32) {
        ctx.fillRect(tx, 304, 2, 24);
        for (let d = 0; d < 20; d += 2) {
          ctx.fillRect(tx + d, 304 + d, 2, 2);
        }
      }
      break;
    }

    case 'twilight-orchid': {
      // Starlit dusk sky
      for (let i = 0; i < 62; i++) {
        const sx = (i * 71 + 23) % W;
        const sy = (i * 49 + 11) % (H - 90);
        ctx.fillStyle = i % 9 === 0 ? '#f7e396' : i % 4 === 0 ? '#818cf8' : '#432d6b';
        ctx.fillRect(sx, sy, i % 10 === 0 ? 2 : 1, i % 10 === 0 ? 2 : 1);
      }

      // Giant fractured clockface split down the middle by a glowing golden temporal fissure!
      const cx = W / 2;
      const cy = 205;
      const r = 92;
      // Left half slightly shifted up-left
      ctx.save();
      ctx.translate(-10, -6);
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 0.5, Math.PI * 1.5);
      ctx.closePath();
      ctx.fillStyle = '#1b102e';
      ctx.fill();
      ctx.strokeStyle = '#6b4ba3';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();

      // Right half slightly shifted down-right
      ctx.save();
      ctx.translate(10, 6);
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.closePath();
      ctx.fillStyle = '#1b102e';
      ctx.fill();
      ctx.strokeStyle = '#818cf8';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();

      // Glowing golden temporal lightning fissure slicing vertically through the clock
      ctx.strokeStyle = 'rgba(247, 227, 150, 0.72)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + 4, 48);
      ctx.lineTo(cx - 8, 128);
      ctx.lineTo(cx + 10, 184);
      ctx.lineTo(cx - 12, 236);
      ctx.lineTo(cx + 6, 312);
      ctx.lineTo(cx - 4, 388);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.25)';
      ctx.lineWidth = 10;
      ctx.stroke();

      // Tilted broken clock-tower silhouettes
      for (const t of [
        { x: 54, w: 60, y: 170, tilt: -10 },
        { x: 400, w: 64, y: 150, tilt: 12 },
      ]) {
        ctx.fillStyle = '#1a0f2c';
        ctx.beginPath();
        ctx.moveTo(t.x + t.tilt, t.y);
        ctx.lineTo(t.x + t.w + t.tilt, t.y + 16);
        ctx.lineTo(t.x + t.w, H);
        ctx.lineTo(t.x, H);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(t.x + t.tilt, t.y);
        ctx.lineTo(t.x, H);
        ctx.stroke();
      }
      break;
    }

    case 'grav-violet': {
      // Cosmic starfield & nebula bands
      const neb = ctx.createRadialGradient(256, 200, 10, 256, 200, 280);
      neb.addColorStop(0, 'rgba(167, 139, 250, 0.18)');
      neb.addColorStop(0.55, 'rgba(126, 87, 194, 0.08)');
      neb.addColorStop(1, 'rgba(16, 8, 32, 0)');
      ctx.fillStyle = neb;
      ctx.fillRect(0, 0, W, H);

      for (let i = 0; i < 60; i++) {
        const sx = (i * 79 + 31) % W;
        const sy = (i * 61 + 19) % H;
        ctx.fillStyle = i % 7 === 0 ? '#e0d7ff' : i % 3 === 0 ? '#8b5cf6' : '#3d286e';
        ctx.fillRect(sx, sy, i % 10 === 0 ? 2 : 1, i % 10 === 0 ? 2 : 1);
      }

      // Floating upside-down crystal monoliths & orbital halo rings
      const monoliths = [
        { x: 96, y: 120, w: 36, h: 120 },
        { x: 268, y: 76, w: 48, h: 150 },
        { x: 430, y: 150, w: 32, h: 110 },
      ];
      for (const m of monoliths) {
        ctx.fillStyle = '#1f123d';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x + m.w, m.y);
        ctx.lineTo(m.x + m.w / 2, m.y + m.h);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#6d4db8';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Orbital halo ring
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(m.x + m.w / 2, m.y + m.h * 0.4, m.w * 0.95, 10, -0.18, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'polar-glacier': {
      // Crisp arctic aurora curtains (ice-cyan & pale mint — zero coral!)
      const auroras = [
        { y: 95, color: 'rgba(56, 189, 248, 0.14)', amp: 20, phase: 0.4 },
        { y: 150, color: 'rgba(125, 211, 252, 0.11)', amp: 24, phase: 2.1 },
        { y: 205, color: 'rgba(94, 234, 212, 0.08)', amp: 16, phase: 3.7 },
      ];
      for (const a of auroras) {
        ctx.fillStyle = a.color;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 16) {
          const y = a.y + Math.sin((x / W) * Math.PI * 2 + a.phase) * a.amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        for (let x = W; x >= 0; x -= 16) {
          const y = a.y + 34 + Math.sin((x / W) * Math.PI * 2 + a.phase + 0.5) * a.amp;
          ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
      }

      // Sparkling ice-stars
      for (let i = 0; i < 58; i++) {
        const sx = (i * 73 + 29) % W;
        const sy = (i * 43 + 13) % (H - 120);
        ctx.fillStyle = i % 8 === 0 ? '#bae6fd' : i % 3 === 0 ? '#38bdf8' : '#1b4f78';
        ctx.fillRect(sx, sy, i % 9 === 0 ? 2 : 1, i % 9 === 0 ? 2 : 1);
      }

      // Jagged frozen glacier & cryo-crystal spires
      const spires = [
        { x: 14, w: 66, peak: 210 },
        { x: 96, w: 92, peak: 145 },
        { x: 204, w: 72, peak: 225 },
        { x: 298, w: 104, peak: 120 },
        { x: 420, w: 78, peak: 185 },
      ];
      for (const s of spires) {
        ctx.fillStyle = '#0d2b45';
        ctx.beginPath();
        ctx.moveTo(s.x, H);
        ctx.lineTo(s.x + s.w * 0.45, s.peak);
        ctx.lineTo(s.x + s.w, H);
        ctx.closePath();
        ctx.fill();

        // Lit glacial facet
        ctx.fillStyle = '#184b73';
        ctx.beginPath();
        ctx.moveTo(s.x + s.w * 0.45, s.peak);
        ctx.lineTo(s.x + s.w * 0.22, H);
        ctx.lineTo(s.x, H);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(s.x, H);
        ctx.lineTo(s.x + s.w * 0.45, s.peak);
        ctx.lineTo(s.x + s.w, H);
        ctx.stroke();
      }
      break;
    }

    case 'micro-emerald': {
      // Subtle grid of deep emerald PCB
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // Giant silicon microchip dies
      const chips = [
        { x: 44, y: 96, w: 92, h: 92 },
        { x: 210, y: 168, w: 120, h: 100 },
        { x: 384, y: 74, w: 88, h: 112 },
      ];
      for (const c of chips) {
        ctx.fillStyle = '#082418';
        ctx.fillRect(c.x, c.y, c.w, c.h);
        ctx.strokeStyle = '#1f6e4d';
        ctx.lineWidth = 2;
        ctx.strokeRect(c.x, c.y, c.w, c.h);
        // Gold pins along left & right edges
        ctx.fillStyle = '#9c8332';
        for (let py = c.y + 10; py < c.y + c.h - 8; py += 12) {
          ctx.fillRect(c.x - 8, py, 8, 4);
          ctx.fillRect(c.x + c.w, py, 8, 4);
        }
        ctx.fillStyle = '#124a34';
        ctx.fillRect(c.x + 14, c.y + 14, c.w - 28, c.h - 28);
      }

      // 45-degree golden PCB bus traces
      ctx.strokeStyle = 'rgba(217, 184, 74, 0.24)';
      ctx.lineWidth = 2;
      const drawTrace = (pts: Array<[number, number]>) => {
        ctx.beginPath();
        pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.stroke();
        const [ex, ey] = pts[pts.length - 1];
        ctx.fillStyle = '#d9b84a';
        ctx.fillRect(ex - 3, ey - 3, 6, 6);
      };
      drawTrace([[0, 140], [36, 140]]);
      drawTrace([[144, 140], [180, 140], [210, 170]]);
      drawTrace([[338, 220], [364, 220], [384, 200]]);
      drawTrace([[0, 320], [160, 320], [210, 270]]);
      drawTrace([[260, 276], [260, 370], [420, 370], [460, 330]]);
      break;
    }

    case 'solar-vault': {
      // Giant sunlit circular sun-dial archway with subtle golden radial rays
      const sx = W / 2;
      const sy = 240;
      const sunGrad = ctx.createRadialGradient(sx, sy, 12, sx, sy, 230);
      sunGrad.addColorStop(0, 'rgba(245, 208, 97, 0.22)');
      sunGrad.addColorStop(0.5, 'rgba(212, 162, 56, 0.08)');
      sunGrad.addColorStop(1, 'rgba(24, 19, 8, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle sun-dial radial rays
      ctx.strokeStyle = 'rgba(245, 208, 97, 0.09)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(a) * 64, sy + Math.sin(a) * 64);
        ctx.lineTo(sx + Math.cos(a) * 210, sy + Math.sin(a) * 210);
        ctx.stroke();
      }

      // Stepped golden sun-dial concentric rings
      ctx.strokeStyle = 'rgba(212, 162, 56, 0.30)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sx, sy, 96, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, 74, 0, Math.PI * 2);
      ctx.stroke();

      // Stepped desert-sandstone pyramid-vault silhouettes
      const drawPyramid = (px: number, baseW: number, h: number, color: string, rim: string) => {
        const steps = 6;
        for (let st = 0; st < steps; st++) {
          const frac = (st + 1) / steps;
          const sw = Math.round(baseW * frac);
          const sh = Math.round(h / steps);
          const y = H - 60 - (steps - st) * sh;
          ctx.fillStyle = color;
          ctx.fillRect(Math.round(px - sw / 2), y, sw, sh + 1);
          ctx.fillStyle = rim;
          ctx.fillRect(Math.round(px - sw / 2), y, sw, 2);
        }
      };
      drawPyramid(96, 170, 170, '#241b0c', '#523e1a');
      drawPyramid(416, 190, 200, '#21190b', '#4d3a18');

      // Slender sandstone obelisks with tiny turquoise rune dots
      for (const ox of [188, 324]) {
        ctx.fillStyle = '#291f0e';
        ctx.fillRect(ox - 10, 168, 20, H - 168);
        ctx.beginPath();
        ctx.moveTo(ox - 10, 168);
        ctx.lineTo(ox, 146);
        ctx.lineTo(ox + 10, 168);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#2dd4bf';
        for (let ry = 196; ry < H - 80; ry += 38) {
          ctx.fillRect(ox - 2, ry, 4, 8);
        }
      }
      break;
    }

    case 'chaos-void': {
      // Dimensional aurora ribbons (cyan, violet, soft gold — zero coral!)
      const ribbons = [
        { y: 120, color: 'rgba(94, 234, 212, 0.14)', amp: 24, phase: 0 },
        { y: 190, color: 'rgba(196, 181, 253, 0.13)', amp: 30, phase: 1.8 },
        { y: 265, color: 'rgba(253, 230, 138, 0.08)', amp: 18, phase: 3.4 },
      ];
      for (const r of ribbons) {
        ctx.fillStyle = r.color;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 16) {
          const y = r.y + Math.sin((x / W) * Math.PI * 2 + r.phase) * r.amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        for (let x = W; x >= 0; x -= 16) {
          const y = r.y + 40 + Math.sin((x / W) * Math.PI * 2 + r.phase + 0.4) * r.amp;
          ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
      }

      // Tilted fractured dimensional spire silhouettes
      const spires = [
        { x: 60, y: 130, w: 54, tilt: 14 },
        { x: 220, y: 90, w: 68, tilt: -18 },
        { x: 390, y: 115, w: 58, tilt: 12 },
      ];
      for (const s of spires) {
        ctx.fillStyle = '#120d24';
        ctx.beginPath();
        ctx.moveTo(s.x + s.tilt, s.y);
        ctx.lineTo(s.x + s.w + s.tilt, s.y + 20);
        ctx.lineTo(s.x + s.w, H);
        ctx.lineTo(s.x, H);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(94, 234, 212, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x + s.tilt, s.y);
        ctx.lineTo(s.x, H);
        ctx.stroke();
      }
      break;
    }

    case 'astral-eclipse': {
      // Dense deep-space starfield
      for (let i = 0; i < 84; i++) {
        const sx = (i * 67 + 19) % W;
        const sy = (i * 53 + 7) % H;
        ctx.fillStyle = i % 11 === 0 ? '#fde047' : i % 5 === 0 ? '#e2e8f0' : '#475569';
        ctx.fillRect(sx, sy, i % 13 === 0 ? 2 : 1, i % 13 === 0 ? 2 : 1);
      }

      // Massive glowing solar eclipse core & golden-white corona
      const ex = W / 2;
      const ey = 196;
      const corona = ctx.createRadialGradient(ex, ey, 46, ex, ey, 168);
      corona.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
      corona.addColorStop(0.22, 'rgba(254, 249, 195, 0.28)');
      corona.addColorStop(0.55, 'rgba(148, 163, 184, 0.12)');
      corona.addColorStop(1, 'rgba(5, 7, 13, 0)');
      ctx.fillStyle = corona;
      ctx.fillRect(0, 0, W, H);

      // Lensing orbital arcs
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 140, 26, -0.14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.26)';
      ctx.beginPath();
      ctx.arc(ex, ey, 60, 0, Math.PI * 2);
      ctx.stroke();

      // Pitch-black singularity disc
      ctx.fillStyle = '#030408';
      ctx.beginPath();
      ctx.arc(ex, ey, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ex, ey, 55, 0, Math.PI * 2);
      ctx.stroke();

      // Distant monolithic titanium star-gates
      for (const gx of [68, 444]) {
        ctx.fillStyle = '#121826';
        ctx.fillRect(gx - 22, 132, 44, H - 132);
        ctx.fillStyle = '#24304a';
        ctx.fillRect(gx - 22, 132, 4, H - 132);
        ctx.fillRect(gx - 22, 132, 44, 4);
        ctx.fillStyle = '#64748b';
        for (let gy = 172; gy < H - 40; gy += 48) {
          ctx.fillRect(gx - 10, gy, 20, 3);
        }
      }
      break;
    }

    case 'home-hearth': {
      // Twinkling twilight stars
      for (let i = 0; i < 48; i++) {
        const sx = (i * 89 + 13) % W;
        const sy = (i * 37 + 17) % 210;
        ctx.fillStyle = i % 6 === 0 ? '#fff6cc' : '#a8c3eb';
        ctx.fillRect(sx, sy, i % 10 === 0 ? 2 : 1, i % 10 === 0 ? 2 : 1);
      }

      // Warm distant dusk horizon glow
      const hGlow = ctx.createLinearGradient(0, 290, 0, H);
      hGlow.addColorStop(0, 'rgba(255, 209, 102, 0.14)');
      hGlow.addColorStop(1, 'rgba(40, 28, 22, 0.35)');
      ctx.fillStyle = hGlow;
      ctx.fillRect(0, 290, W, H - 290);

      // Distant pine tree ridge
      ctx.fillStyle = '#192a2e';
      ctx.fillRect(0, 390, W, H - 390);
      for (let px = 8; px < W; px += 28) {
        const th = 50 + ((px * 13) % 36);
        ctx.beginPath();
        ctx.moveTo(px, 390 - th);
        ctx.lineTo(px - 18, 395);
        ctx.lineTo(px + 18, 395);
        ctx.closePath();
        ctx.fill();
      }

      // Cozy lit cottage silhouette
      ctx.fillStyle = '#241a14';
      ctx.fillRect(190, 332, 120, 90);
      ctx.beginPath();
      ctx.moveTo(176, 336);
      ctx.lineTo(250, 286);
      ctx.lineTo(324, 336);
      ctx.closePath();
      ctx.fill();
      // Warm amber window panes
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(212, 356, 24, 22);
      ctx.fillRect(264, 356, 24, 22);
      ctx.fillStyle = '#241a14';
      ctx.fillRect(223, 356, 2, 22);
      ctx.fillRect(212, 366, 24, 2);
      ctx.fillRect(275, 356, 2, 22);
      ctx.fillRect(264, 366, 24, 2);
      break;
    }
  }
}

function drawBgMid(ctx: CanvasRenderingContext2D, W: number, H: number, theme: WorldTheme): void {
  ctx.clearRect(0, 0, W, H);

  switch (theme.id) {
    case 'lab-teal': {
      for (const cx of [48, 224, 384]) {
        ctx.fillStyle = '#0a252c';
        ctx.fillRect(cx, 0, 22, H);
        ctx.fillStyle = '#10353f';
        ctx.fillRect(cx + 2, 0, 4, H);
        ctx.fillStyle = '#071a1f';
        ctx.fillRect(cx + 18, 0, 4, H);
        for (let cy = 36; cy < H; cy += 72) {
          ctx.fillStyle = '#133d48';
          ctx.fillRect(cx - 2, cy, 26, 6);
          ctx.fillStyle = '#081e24';
          ctx.fillRect(cx - 2, cy + 5, 26, 2);
        }
      }
      for (const px of [118, 312]) {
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
      ctx.fillStyle = '#0b2830';
      ctx.fillRect(0, 0, W, 18);
      ctx.fillStyle = '#113740';
      ctx.fillRect(0, 18, W, 2);
      break;
    }

    case 'foundry-bronze': {
      // Heavy riveted bronze-iron pillars
      for (const cx of [52, 232, 412]) {
        ctx.fillStyle = '#211810';
        ctx.fillRect(cx, 0, 28, H);
        ctx.fillStyle = '#402f1e';
        ctx.fillRect(cx + 2, 0, 5, H);
        ctx.fillStyle = '#140f0a';
        ctx.fillRect(cx + 24, 0, 4, H);
        for (let cy = 40; cy < H; cy += 68) {
          ctx.fillStyle = '#523b24';
          ctx.fillRect(cx - 3, cy, 34, 6);
          ctx.fillStyle = '#a67432';
          ctx.fillRect(cx, cy + 1, 3, 3);
          ctx.fillRect(cx + 25, cy + 1, 3, 3);
        }
      }
      // Hanging brass chains with warm amber filament bulbs
      for (const bx of [144, 326]) {
        for (let y = 0; y < 120; y += 8) {
          ctx.fillStyle = y % 16 === 0 ? '#78542c' : '#4a351e';
          ctx.fillRect(bx - 1, y, 3, 6);
        }
        ctx.fillStyle = '#52391f';
        ctx.fillRect(bx - 6, 118, 13, 6);
        ctx.fillStyle = '#f5b041';
        ctx.fillRect(bx - 4, 124, 9, 8);
        ctx.fillStyle = '#fff0b3';
        ctx.fillRect(bx - 2, 126, 5, 4);
      }
      ctx.fillStyle = '#241a12';
      ctx.fillRect(0, 0, W, 20);
      ctx.fillStyle = '#6e4e2a';
      ctx.fillRect(0, 20, W, 2);
      break;
    }

    case 'abyssal-ocean': {
      // Heavy riveted submarine pressure-hull ribs
      for (const cx of [52, 236, 420]) {
        ctx.fillStyle = '#072233';
        ctx.fillRect(cx - 12, 0, 24, H);
        ctx.fillStyle = '#154b69';
        ctx.fillRect(cx - 10, 0, 4, H);
        ctx.fillStyle = '#04141f';
        ctx.fillRect(cx + 8, 0, 4, H);
        for (let cy = 48; cy < H; cy += 74) {
          ctx.fillStyle = '#1b5a7a';
          ctx.fillRect(cx - 14, cy, 28, 6);
          ctx.fillStyle = '#2dd4bf';
          ctx.fillRect(cx - 6, cy + 2, 12, 2);
        }
      }
      // Vertical seafoam viewing tubes with rising bubble dots
      for (const tx of [144, 328]) {
        ctx.fillStyle = '#051a29';
        ctx.fillRect(tx - 6, 0, 12, H);
        ctx.fillStyle = '#0f766e';
        ctx.fillRect(tx - 4, 0, 8, H);
        ctx.fillStyle = '#2dd4bf';
        ctx.fillRect(tx - 2, 0, 2, H);
        for (let by = 24; by < H; by += 42) {
          ctx.fillStyle = '#99f6e4';
          ctx.beginPath();
          ctx.arc(tx + ((by % 84 === 0) ? 2 : -1), by, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Recessed deck floodlight header
      ctx.fillStyle = '#072030';
      ctx.fillRect(0, 0, W, 18);
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(0, 18, W, 2);
      break;
    }

    case 'chrono-indigo': {
      // Gilded brass observatory columns
      for (const cx of [44, 228, 412]) {
        ctx.fillStyle = '#121b40';
        ctx.fillRect(cx, 0, 22, H);
        ctx.fillStyle = '#253773';
        ctx.fillRect(cx + 2, 0, 4, H);
        ctx.fillStyle = '#8a7234';
        ctx.fillRect(cx + 18, 0, 2, H);
        for (let cy = 48; cy < H; cy += 84) {
          ctx.fillStyle = '#997c36';
          ctx.fillRect(cx - 2, cy, 26, 4);
          ctx.fillStyle = '#182452';
          ctx.fillRect(cx - 1, cy + 4, 24, 4);
        }
      }
      // Hanging brass pendulum rods & glowing golden hourglass chambers
      for (const px of [136, 320]) {
        ctx.fillStyle = '#8a7234';
        ctx.fillRect(px - 1, 0, 2, 185);
        // Pendulum bob
        ctx.fillStyle = '#b59643';
        ctx.beginPath();
        ctx.arc(px, 194, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff0b3';
        ctx.beginPath();
        ctx.arc(px - 3, 191, 4, 0, Math.PI * 2);
        ctx.fill();

        // Subtle glowing hourglass further down
        const hx = px;
        const hy = 340;
        ctx.fillStyle = 'rgba(242, 201, 76, 0.35)';
        ctx.beginPath();
        ctx.moveTo(hx - 10, hy - 18);
        ctx.lineTo(hx + 10, hy - 18);
        ctx.lineTo(hx, hy);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx + 10, hy + 18);
        ctx.lineTo(hx - 10, hy + 18);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#997c36';
        ctx.fillRect(hx - 12, hy - 21, 24, 3);
        ctx.fillRect(hx - 12, hy + 18, 24, 3);
      }
      ctx.fillStyle = '#131d42';
      ctx.fillRect(0, 0, W, 18);
      ctx.fillStyle = '#8a7234';
      ctx.fillRect(0, 18, W, 2);
      break;
    }

    case 'brass-steamworks': {
      // Heavy verdigris-patina steam ducts with brass valve wheels & sight-glasses
      for (const cx of [54, 240, 426]) {
        ctx.fillStyle = '#132b28';
        ctx.fillRect(cx - 14, 0, 28, H);
        ctx.fillStyle = '#29574f';
        ctx.fillRect(cx - 12, 0, 5, H);
        ctx.fillStyle = '#0c1c1a';
        ctx.fillRect(cx + 10, 0, 4, H);
        for (let cy = 54; cy < H; cy += 82) {
          ctx.fillStyle = '#8a6826';
          ctx.fillRect(cx - 16, cy, 32, 6);
          ctx.fillStyle = '#f0cc78';
          ctx.fillRect(cx - 12, cy + 2, 24, 2);
        }
        // Brass valve wheel at mid height
        ctx.strokeStyle = '#d4a64a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, 210, 14, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Vertical pale-gold boiler sight-glasses
      for (const px of [146, 334]) {
        ctx.fillStyle = '#0e211f';
        ctx.fillRect(px - 6, 0, 12, H);
        ctx.fillStyle = '#8a6826';
        ctx.fillRect(px - 6, 0, 2, H);
        ctx.fillRect(px + 4, 0, 2, H);
        for (let sy = 28; sy < H; sy += 60) {
          ctx.fillStyle = '#d4a64a';
          ctx.fillRect(px - 3, sy, 6, 20);
          ctx.fillStyle = '#f0cc78';
          ctx.fillRect(px - 2, sy + 2, 2, 16);
        }
      }
      ctx.fillStyle = '#152e2a';
      ctx.fillRect(0, 0, W, 18);
      ctx.fillStyle = '#d4a64a';
      ctx.fillRect(0, 18, W, 2);
      break;
    }

    case 'twilight-orchid': {
      // Cracked dusk-orchid temporal arches with glowing golden-periwinkle fissure veins
      for (const cx of [62, 256, 450]) {
        ctx.fillStyle = '#1c1030';
        ctx.fillRect(cx - 12, 0, 24, H);
        ctx.fillStyle = '#38225c';
        ctx.fillRect(cx - 10, 0, 4, H);
        ctx.fillStyle = '#120a21';
        ctx.fillRect(cx + 8, 0, 4, H);
        // Glowing golden-periwinkle fissure vein running down column
        ctx.strokeStyle = cx === 256 ? 'rgba(247, 227, 150, 0.55)' : 'rgba(129, 140, 248, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx - 4, 96);
        ctx.lineTo(cx + 4, 180);
        ctx.lineTo(cx - 3, 270);
        ctx.lineTo(cx + 3, 360);
        ctx.lineTo(cx, H);
        ctx.stroke();
      }
      ctx.fillStyle = '#1b102e';
      ctx.fillRect(0, 0, W, 18);
      ctx.fillStyle = '#e8c55a';
      ctx.fillRect(0, 18, W, 2);
      break;
    }

    case 'grav-violet': {
      // Hovering anti-grav magnetic pylons with glowing lavender polarity chevrons
      for (const cx of [72, 256, 440]) {
        ctx.fillStyle = '#1b1136';
        ctx.fillRect(cx - 10, 48, 20, H - 96);
        ctx.fillStyle = '#3c2970';
        ctx.fillRect(cx - 8, 48, 3, H - 96);
        for (let cy = 84; cy < H - 72; cy += 52) {
          ctx.strokeStyle = cy % 104 === 0 ? '#c084fc' : '#56cfe1';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx - 6, cy + 6);
          ctx.lineTo(cx, cy - 2);
          ctx.lineTo(cx + 6, cy + 6);
          ctx.stroke();
        }
      }
      break;
    }

    case 'polar-glacier': {
      // Heavy frosted cryo-columns with icy blue coolant frost bands
      for (const cx of [56, 240, 424]) {
        ctx.fillStyle = '#0e283e';
        ctx.fillRect(cx - 12, 0, 24, H);
        ctx.fillStyle = '#1e4e73';
        ctx.fillRect(cx - 10, 0, 5, H);
        ctx.fillStyle = '#091b2b';
        ctx.fillRect(cx + 8, 0, 4, H);
        for (let cy = 44; cy < H; cy += 76) {
          ctx.fillStyle = '#2a6c9c';
          ctx.fillRect(cx - 14, cy, 28, 6);
          ctx.fillStyle = '#7dd3fc';
          ctx.fillRect(cx - 11, cy + 2, 22, 2);
        }
      }

      // Ceiling cryo-arch & hanging crystalline icicle clusters
      ctx.fillStyle = '#0d263b';
      ctx.fillRect(0, 0, W, 18);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(0, 18, W, 2);
      const clusters = [112, 168, 304, 360, 480];
      for (const ix of clusters) {
        const icicles = [
          { dx: -10, h: 34 },
          { dx: 0, h: 52 },
          { dx: 10, h: 28 },
        ];
        for (const ic of icicles) {
          ctx.fillStyle = 'rgba(125, 211, 252, 0.34)';
          ctx.beginPath();
          ctx.moveTo(ix + ic.dx - 4, 20);
          ctx.lineTo(ix + ic.dx + 4, 20);
          ctx.lineTo(ix + ic.dx, 20 + ic.h);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
          ctx.beginPath();
          ctx.moveTo(ix + ic.dx - 3, 20);
          ctx.lineTo(ix + ic.dx, 20);
          ctx.lineTo(ix + ic.dx, 20 + ic.h);
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }

    case 'micro-emerald': {
      // Vertical gold-rimmed circuit ribbons & glowing emerald/gold solder-via nodes
      for (const cx of [64, 192, 320, 448]) {
        ctx.fillStyle = '#092419';
        ctx.fillRect(cx - 6, 0, 12, H);
        ctx.fillStyle = '#9c8332';
        ctx.fillRect(cx - 6, 0, 1, H);
        ctx.fillRect(cx + 5, 0, 1, H);
        for (let cy = 32; cy < H; cy += 64) {
          ctx.fillStyle = '#1f5e45';
          ctx.fillRect(cx - 4, cy, 8, 2);
          ctx.fillStyle = cy % 128 === 0 ? '#34d399' : '#f8e48e';
          ctx.beginPath();
          ctx.arc(cx, cy + 28, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#051912';
          ctx.beginPath();
          ctx.arc(cx, cy + 28, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'solar-vault': {
      // Carved ochre temple-tech columns inlaid with glowing turquoise rune-circuit strips
      for (const cx of [52, 236, 420]) {
        ctx.fillStyle = '#291f0e';
        ctx.fillRect(cx - 14, 0, 28, H);
        ctx.fillStyle = '#473619';
        ctx.fillRect(cx - 12, 0, 5, H);
        ctx.fillStyle = '#1f170a';
        ctx.fillRect(cx + 10, 0, 4, H);
        // Turquoise rune inlay
        ctx.fillStyle = 'rgba(45, 212, 191, 0.48)';
        ctx.fillRect(cx - 1, 24, 3, H - 48);
        for (let cy = 48; cy < H; cy += 72) {
          ctx.fillStyle = '#8c6921';
          ctx.fillRect(cx - 16, cy, 32, 6);
          ctx.fillStyle = '#f5d061';
          ctx.fillRect(cx - 6, cy + 2, 12, 2);
        }
      }
      // Suspended brass astrolabe hoops
      for (const ax of [144, 328]) {
        ctx.fillStyle = '#8c6921';
        ctx.fillRect(ax - 1, 0, 2, 118);
        ctx.strokeStyle = 'rgba(245, 208, 97, 0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ax, 146, 28, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(45, 212, 191, 0.42)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(ax, 146, 20, 10, 0.35, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#261d0d';
      ctx.fillRect(0, 0, W, 18);
      ctx.fillStyle = '#d4a238';
      ctx.fillRect(0, 18, W, 2);
      break;
    }

    case 'chaos-void': {
      // Shattered crystalline columns with prismatic cyan-violet energy veins
      for (const cx of [68, 240, 412]) {
        ctx.fillStyle = '#18132b';
        ctx.fillRect(cx - 12, 0, 24, 210);
        ctx.fillRect(cx - 10, 252, 22, H - 252);
        // Energy vein crack linking shattered halves
        ctx.strokeStyle = cx === 240 ? '#c4b5fd' : '#5eead4';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, 200);
        ctx.lineTo(cx - 8, 220);
        ctx.lineTo(cx + 6, 238);
        ctx.lineTo(cx - 2, 258);
        ctx.stroke();
      }
      break;
    }

    case 'astral-eclipse': {
      // Sleek dark-titanium singularity struts with silver-blue & pale-gold calibration nodes
      for (const cx of [64, 256, 448]) {
        ctx.fillStyle = '#121826';
        ctx.fillRect(cx - 10, 0, 20, H);
        ctx.fillStyle = '#2a354d';
        ctx.fillRect(cx - 8, 0, 3, H);
        ctx.fillStyle = '#090c14';
        ctx.fillRect(cx + 7, 0, 3, H);
        for (let cy = 54; cy < H; cy += 82) {
          ctx.fillStyle = '#475569';
          ctx.fillRect(cx - 13, cy, 26, 4);
          ctx.fillStyle = cy % 164 === 0 ? '#fde047' : '#94a3b8';
          ctx.fillRect(cx - 3, cy + 1, 6, 2);
        }
      }
      // Subtle orbital arc brackets linking struts
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 2;
      for (const bx of [160, 352]) {
        ctx.beginPath();
        ctx.arc(bx, 180, 62, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(bx, 340, 62, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
      }
      ctx.fillStyle = '#0f1524';
      ctx.fillRect(0, 0, W, 16);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, 16, W, 2);
      break;
    }

    case 'home-hearth': {
      // Warm timber porch beams & hanging lanterns
      for (const cx of [64, 256, 448]) {
        ctx.fillStyle = '#2e1f14';
        ctx.fillRect(cx - 8, 0, 16, H);
        ctx.fillStyle = '#4f3624';
        ctx.fillRect(cx - 6, 0, 3, H);
      }
      ctx.fillStyle = '#2e1f14';
      ctx.fillRect(0, 0, W, 24);
      for (const lx of [160, 352]) {
        ctx.fillStyle = '#4f3624';
        ctx.fillRect(lx - 1, 24, 2, 48);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(lx - 6, 72, 12, 14);
        ctx.fillStyle = '#fff6cc';
        ctx.fillRect(lx - 3, 75, 6, 8);
      }
      break;
    }
  }
}

/**
 * Generates bespoke multi-layer parallax textures (`bg-far-${id}` & `bg-mid-${id}`).
 * Strictly zero hot-coral pixels so foreground hazards always pop instantly.
 */
export function ensureEnvironmentTextures(
  scene: Phaser.Scene,
  themeId: WorldThemeId = 'lab-teal'
): void {
  const theme = getWorldTheme(themeId);
  const W = 512;
  const H = GAME_HEIGHT;

  if (!scene.textures.exists(theme.bgFarKey)) {
    const [canvas, ctx] = createBgCanvas(W, H);
    drawBgFar(ctx, W, H, theme);
    scene.textures.addCanvas(theme.bgFarKey, canvas);
  }

  if (!scene.textures.exists(theme.bgMidKey)) {
    const [canvas, ctx] = createBgCanvas(W, H);
    drawBgMid(ctx, W, H, theme);
    scene.textures.addCanvas(theme.bgMidKey, canvas);
  }
}

export interface ParallaxBackdrop {
  far: Phaser.GameObjects.TileSprite;
  mid: Phaser.GameObjects.TileSprite;
  updateScroll: (camX: number, camY: number) => void;
}

export function createParallaxBackdrop(
  scene: Phaser.Scene,
  themeId: WorldThemeId = 'lab-teal'
): ParallaxBackdrop {
  ensureEnvironmentTextures(scene, themeId);
  const theme = getWorldTheme(themeId);

  const far = scene.add
    .tileSprite(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, theme.bgFarKey)
    .setScrollFactor(0)
    .setDepth(-10);

  const mid = scene.add
    .tileSprite(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, theme.bgMidKey)
    .setScrollFactor(0)
    .setDepth(-9)
    .setAlpha(0.88);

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
 * Adds atmospheric chamber stencils, world-specific animated architectural set-pieces,
 * subtle additive lighting pools behind landmarks, and themed drifting dust motes.
 */
export function buildEnvironmentProps(
  scene: Phaser.Scene,
  level: LevelData,
  theme: WorldTheme = getWorldTheme('lab-teal')
): void {
  const w = level.widthTiles;
  const worldW = w * TILE_SIZE;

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
    const prefix = theme.stencilPrefix;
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
        color: theme.stencilCss,
        fontStyle: 'bold',
      })
      .setDepth(2)
      .setAlpha(0.88);
  }

  // World-specific architectural set-pieces (depth -2..3, zero collision impact)
  if (theme.id === 'abyssal-ocean') {
    const count = 7;
    for (let i = 0; i < count; i++) {
      const ax = ((i + 0.5) / count) * worldW;
      const ay = i % 2 === 0 ? 11 * TILE_SIZE : 15 * TILE_SIZE;
      const ring = scene.add.graphics().setDepth(-2);
      ring.lineStyle(2, 0x5eead4, 0.22);
      ring.strokeCircle(0, 0, 28);
      ring.lineStyle(1, 0x2dd4bf, 0.16);
      ring.strokeCircle(0, 0, 44);
      ring.setPosition(ax, ay);
      scene.tweens.add({
        targets: ring,
        scaleX: 1.18,
        scaleY: 1.18,
        alpha: 0.42,
        duration: 2800 + (i % 3) * 450,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      scene.add
        .image(ax, 10 * TILE_SIZE, 'glow-soft')
        .setScale(4.0)
        .setTint(0x2dd4bf)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.13)
        .setDepth(-3);
    }
  } else if (theme.id === 'brass-steamworks') {
    const count = 7;
    for (let i = 0; i < count; i++) {
      const bx = ((i + 0.5) / count) * worldW;
      const by = i % 2 === 0 ? 11 * TILE_SIZE : 15 * TILE_SIZE;
      const wheel = scene.add.graphics().setDepth(-2);
      wheel.lineStyle(3, 0xd4a64a, 0.28);
      wheel.strokeCircle(0, 0, 36);
      wheel.lineStyle(2, 0x5eead4, 0.22);
      wheel.strokeCircle(0, 0, 24);
      for (let s = 0; s < 6; s++) {
        const a = (s / 6) * Math.PI * 2;
        wheel.lineBetween(0, 0, Math.cos(a) * 36, Math.sin(a) * 36);
      }
      wheel.setPosition(bx, by);
      scene.tweens.add({
        targets: wheel,
        angle: i % 2 === 0 ? 360 : -360,
        duration: 18000 + (i % 3) * 4000,
        repeat: -1,
        ease: 'Linear',
      });
      scene.add
        .image(bx, by, 'glow-soft')
        .setScale(3.6)
        .setTint(i % 2 === 0 ? 0xf0cc78 : 0x99f6e4)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.11)
        .setDepth(-3);
    }
  } else if (theme.id === 'twilight-orchid') {
    const count = 7;
    for (let i = 0; i < count; i++) {
      const tx = ((i + 0.5) / count) * worldW;
      const ty = i % 2 === 0 ? 12 * TILE_SIZE : 15 * TILE_SIZE;
      const shard = scene.add.graphics().setDepth(-2);
      const col = i % 2 === 0 ? 0xf7e396 : 0x818cf8;
      shard.fillStyle(col, 0.14);
      shard.lineStyle(2, col, 0.34);
      shard.beginPath();
      shard.moveTo(0, -34);
      shard.lineTo(14, -4);
      shard.lineTo(4, 34);
      shard.lineTo(-16, 8);
      shard.closePath();
      shard.fillPath();
      shard.strokePath();
      shard.setPosition(tx, ty);
      scene.tweens.add({
        targets: shard,
        y: ty - 16,
        angle: i % 2 === 0 ? 22 : -22,
        duration: 3000 + (i % 3) * 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      scene.add
        .image(tx, ty, 'glow-soft')
        .setScale(3.4)
        .setTint(0xe8c55a)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.11)
        .setDepth(-3);
    }
  } else if (theme.id === 'chrono-indigo' && scene.textures.exists('world-gear')) {
    const count = 8;
    for (let i = 0; i < count; i++) {
      const gx = ((i + 0.5) / count) * worldW;
      const gy = i % 2 === 0 ? 11 * TILE_SIZE : 16 * TILE_SIZE;
      const scale = i % 2 === 0 ? 2.1 : 1.5;
      const gear = scene.add
        .image(gx, gy, 'world-gear')
        .setScale(scale)
        .setAlpha(0.28)
        .setDepth(-2);
      scene.tweens.add({
        targets: gear,
        angle: i % 2 === 0 ? 360 : -360,
        duration: 18000 + (i % 3) * 4000,
        repeat: -1,
        ease: 'Linear',
      });
      scene.add
        .image(gx, gy, 'glow-soft')
        .setScale(scale * 1.4)
        .setTint(0xf2c94c)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.08)
        .setDepth(-3);
    }
  } else if (theme.id === 'foundry-bronze') {
    const count = 7;
    for (let i = 0; i < count; i++) {
      const lx = ((i + 0.4) / count) * worldW;
      const ly = 11 * TILE_SIZE;
      scene.add
        .image(lx, ly, 'glow-soft')
        .setScale(4.2)
        .setTint(0xffb74d)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.16)
        .setDepth(-2);
    }
  } else if (theme.id === 'grav-violet') {
    const count = 7;
    for (let i = 0; i < count; i++) {
      const rx = ((i + 0.5) / count) * worldW;
      const ry = i % 2 === 0 ? 12 * TILE_SIZE : 15 * TILE_SIZE;
      const ring = scene.add.graphics().setDepth(-2);
      ring.lineStyle(2, i % 2 === 0 ? 0xc084fc : 0x56cfe1, 0.28);
      ring.strokePoints(
        [
          new Phaser.Geom.Point(0, -34),
          new Phaser.Geom.Point(34, 0),
          new Phaser.Geom.Point(0, 34),
          new Phaser.Geom.Point(-34, 0),
        ],
        true
      );
      ring.setPosition(rx, ry);
      scene.tweens.add({
        targets: ring,
        y: ry - 18,
        angle: i % 2 === 0 ? 18 : -18,
        duration: 2800 + (i % 3) * 400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  } else if (theme.id === 'polar-glacier') {
    const count = 7;
    for (let i = 0; i < count; i++) {
      const rx = ((i + 0.5) / count) * worldW;
      const ry = i % 2 === 0 ? 11 * TILE_SIZE : 15 * TILE_SIZE;
      const turbine = scene.add.graphics().setDepth(-2);
      turbine.lineStyle(2, 0x7dd3fc, 0.24);
      turbine.strokeCircle(0, 0, 34);
      turbine.strokeCircle(0, 0, 20);
      for (let b = 0; b < 6; b++) {
        const a = (b / 6) * Math.PI * 2;
        turbine.lineBetween(Math.cos(a) * 20, Math.sin(a) * 20, Math.cos(a) * 42, Math.sin(a) * 42);
      }
      turbine.setPosition(rx, ry);
      scene.tweens.add({
        targets: turbine,
        angle: i % 2 === 0 ? 360 : -360,
        duration: 16000 + (i % 3) * 3500,
        repeat: -1,
        ease: 'Linear',
      });
      scene.add
        .image(rx, ry, 'glow-soft')
        .setScale(3.2)
        .setTint(0x38bdf8)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.12)
        .setDepth(-3);
    }
  } else if (theme.id === 'solar-vault') {
    const count = 7;
    for (let i = 0; i < count; i++) {
      const ax = ((i + 0.5) / count) * worldW;
      const ay = i % 2 === 0 ? 11 * TILE_SIZE : 14 * TILE_SIZE;
      const astro = scene.add.graphics().setDepth(-2);
      astro.lineStyle(2, 0xf5d061, 0.26);
      astro.strokeCircle(0, 0, 30);
      astro.lineStyle(2, 0x2dd4bf, 0.26);
      astro.strokePoints(
        [
          new Phaser.Geom.Point(0, -40),
          new Phaser.Geom.Point(40, 0),
          new Phaser.Geom.Point(0, 40),
          new Phaser.Geom.Point(-40, 0),
        ],
        true
      );
      astro.setPosition(ax, ay);
      scene.tweens.add({
        targets: astro,
        angle: i % 2 === 0 ? 360 : -360,
        duration: 20000 + (i % 3) * 4000,
        repeat: -1,
        ease: 'Linear',
      });
      scene.add
        .image(ax, ay, 'glow-soft')
        .setScale(3.4)
        .setTint(0xf5d061)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.13)
        .setDepth(-3);
    }
  } else if (theme.id === 'astral-eclipse') {
    const count = 7;
    for (let i = 0; i < count; i++) {
      const ex = ((i + 0.5) / count) * worldW;
      const ey = i % 2 === 0 ? 11 * TILE_SIZE : 15 * TILE_SIZE;
      const halo = scene.add.graphics().setDepth(-2);
      halo.lineStyle(2, 0xfde047, 0.24);
      halo.strokeCircle(0, 0, 26);
      halo.lineStyle(1, 0x94a3b8, 0.24);
      halo.strokeCircle(0, 0, 42);
      halo.setPosition(ex, ey);
      scene.tweens.add({
        targets: halo,
        scaleX: 1.14,
        scaleY: 1.14,
        alpha: 0.45,
        duration: 3200 + (i % 3) * 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      scene.add
        .image(ex, ey, 'glow-soft')
        .setScale(3.2)
        .setTint(0xfde047)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.09)
        .setDepth(-3);
    }
  } else if (theme.id === 'micro-emerald') {
    const count = 8;
    for (let i = 0; i < count; i++) {
      const bx = ((i + 0.5) / count) * worldW;
      const by = i % 2 === 0 ? 11 * TILE_SIZE : 14 * TILE_SIZE;
      scene.add
        .image(bx, by, 'glow-soft')
        .setScale(2.6)
        .setTint(i % 2 === 0 ? 0x34d399 : 0xf8e48e)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.14)
        .setDepth(-2);
    }
  } else if (theme.id === 'chaos-void') {
    const count = 7;
    for (let i = 0; i < count; i++) {
      const sx = ((i + 0.5) / count) * worldW;
      const sy = i % 2 === 0 ? 12 * TILE_SIZE : 15 * TILE_SIZE;
      const shard = scene.add.graphics().setDepth(-2);
      const col = i % 2 === 0 ? 0x5eead4 : 0xc4b5fd;
      shard.fillStyle(col, 0.14);
      shard.lineStyle(2, col, 0.34);
      shard.beginPath();
      shard.moveTo(0, -38);
      shard.lineTo(18, 0);
      shard.lineTo(0, 38);
      shard.lineTo(-18, 0);
      shard.closePath();
      shard.fillPath();
      shard.strokePath();
      shard.setPosition(sx, sy);
      scene.tweens.add({
        targets: shard,
        angle: i % 2 === 0 ? 360 : -360,
        duration: 14000 + (i % 3) * 3500,
        repeat: -1,
        ease: 'Linear',
      });
    }
  } else if (theme.id === 'home-hearth') {
    const count = 5;
    for (let i = 0; i < count; i++) {
      const hx = ((i + 0.5) / count) * worldW;
      scene.add
        .image(hx, 18 * TILE_SIZE, 'glow-soft')
        .setScale(3.8)
        .setTint(0xffd166)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.16)
        .setDepth(-2);
    }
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

  // World-themed drifting ambient particles across viewport
  const dust = scene.add.particles(0, 0, 'pixel-dot', {
    x: { min: 0, max: GAME_WIDTH },
    y: { min: 0, max: GAME_HEIGHT },
    lifespan: { min: 4500, max: 8000 },
    speedX: theme.particles.speedX,
    speedY: theme.particles.speedY,
    scale: { min: 0.45, max: 0.95 },
    alpha: { start: 0, end: theme.particles.alphaEnd },
    tint: theme.particles.tint,
    frequency: 220,
    quantity: 1,
  });
  dust.setScrollFactor(0).setDepth(-8);
}
