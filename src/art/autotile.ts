import { isPanelHorizontal, type LevelData, type Orientation } from '../types/level.ts';

function panelBaseIndex(orientation: Orientation): number {
  switch (orientation) {
    case 'UP':
      return 17;
    case 'DOWN':
      return 20;
    case 'LEFT':
      return 23;
    case 'RIGHT':
      return 26;
  }
}

/**
 * Converts the logical solidGrid into a rich 32-tile auto-tiled Tilemap matrix.
 *
 * Tile index layout (0 = transparent spacer):
 *   1..16 : Solid bulkhead (4-bit exposure mask: top*1 + right*2 + bottom*4 + left*8)
 *  17..19 : UP    portal panel (Start, Mid, End)
 *  20..22 : DOWN  portal panel (Start, Mid, End)
 *  23..25 : LEFT  portal panel (Start, Mid, End)
 *  26..28 : RIGHT portal panel (Start, Mid, End)
 *  29..31 : Interior bulkhead detail variants (pipe joint, vent, cross-brace)
 *
 * Every non-air cell maps to an index >= 1, preserving 100% identical Arcade collision.
 */
export function buildAutoTileMapData(level: LevelData, solidGrid: Uint8Array): number[][] {
  const W = level.widthTiles;
  const H = level.heightTiles;

  const isSolid = (tx: number, ty: number): boolean => {
    if (tx < 0 || tx >= W || ty < 0 || ty >= H) return true;
    return solidGrid[ty * W + tx] !== 0;
  };

  const mapData: number[][] = [];
  for (let y = 0; y < H; y++) {
    const row: number[] = [];
    for (let x = 0; x < W; x++) {
      const val = solidGrid[y * W + x];
      if (val === 0) {
        row.push(-1);
        continue;
      }

      const topExp = !isSolid(x, y - 1) ? 1 : 0;
      const rightExp = !isSolid(x + 1, y) ? 2 : 0;
      const botExp = !isSolid(x, y + 1) ? 4 : 0;
      const leftExp = !isSolid(x - 1, y) ? 8 : 0;
      const mask = topExp | rightExp | botExp | leftExp;

      if (mask === 0) {
        const hash = ((x * 7 + y * 13) ^ (x * 3)) & 15;
        if (hash === 0) row.push(29); // vertical conduit pipe
        else if (hash === 5) row.push(30); // recessed louver vent
        else if (hash === 11) row.push(31); // structural cross-brace
        else row.push(1); // clean recessed lab plating
      } else {
        row.push(1 + mask);
      }
    }
    mapData.push(row);
  }

  // Stamp connected 3-part riveted portal panels (Start / Mid / End)
  for (const panel of level.portalPanels) {
    const base = panelBaseIndex(panel.orientation);
    const horizontal = isPanelHorizontal(panel.orientation);
    for (let i = 0; i < panel.lengthTiles; i++) {
      const tx = horizontal ? panel.tx + i : panel.tx;
      const ty = horizontal ? panel.ty : panel.ty + i;
      if (tx < 0 || tx >= W || ty < 0 || ty >= H) continue;
      const part = i === 0 ? 0 : i === panel.lengthTiles - 1 ? 2 : 1;
      mapData[ty][tx] = base + part;
    }
  }

  return mapData;
}
