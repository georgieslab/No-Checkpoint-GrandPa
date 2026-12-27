import { TILE_SIZE } from '../constants.ts';
import { getPanelTileSpan, type LevelData, type Orientation } from '../types/level.ts';

export interface LevelValidationResult {
  valid: boolean;
  errors: string[];
}

export function buildSolidGrid(level: LevelData): Uint8Array {
  const grid = new Uint8Array(level.widthTiles * level.heightTiles);

  const setTile = (tx: number, ty: number, val: number): void => {
    if (tx >= 0 && tx < level.widthTiles && ty >= 0 && ty < level.heightTiles) {
      grid[ty * level.widthTiles + tx] = val;
    }
  };

  for (const p of level.platforms) {
    for (let y = p.ty; y < p.ty + p.th; y++) {
      for (let x = p.tx; x < p.tx + p.tw; x++) {
        setTile(x, y, 1);
      }
    }
  }

  for (const panel of level.portalPanels) {
    const { tw, th } = getPanelTileSpan(panel);
    const tileIdx = orientationToTileIndex(panel.orientation);
    for (let y = panel.ty; y < panel.ty + th; y++) {
      for (let x = panel.tx; x < panel.tx + tw; x++) {
        setTile(x, y, tileIdx);
      }
    }
  }

  return grid;
}

export function orientationToTileIndex(orientation: Orientation): number {
  switch (orientation) {
    case 'UP':
      return 2;
    case 'DOWN':
      return 3;
    case 'LEFT':
      return 4;
    case 'RIGHT':
      return 5;
  }
}

export function validateLevel(level: LevelData): LevelValidationResult {
  const errors: string[] = [];

  if (!level.dimensionName || level.dimensionName.trim().length === 0) {
    errors.push('dimensionName must be non-empty.');
  }
  if (level.widthTiles <= 20 || level.heightTiles <= 12) {
    errors.push('Level dimensions must be larger than 20x12 tiles.');
  }

  const worldW = level.widthTiles * TILE_SIZE;
  const worldH = level.heightTiles * TILE_SIZE;
  const grid = buildSolidGrid(level);

  const isSolidAtPixel = (x: number, y: number): boolean => {
    const tx = Math.floor(x / TILE_SIZE);
    const ty = Math.floor(y / TILE_SIZE);
    if (tx < 0 || tx >= level.widthTiles || ty < 0 || ty >= level.heightTiles) return true;
    return grid[ty * level.widthTiles + tx] !== 0;
  };

  if (!level.playerSpawn) {
    errors.push('playerSpawn is missing.');
  } else if (
    level.playerSpawn.x < 0 ||
    level.playerSpawn.x >= worldW ||
    level.playerSpawn.y < 0 ||
    level.playerSpawn.y >= worldH
  ) {
    errors.push('playerSpawn is outside level bounds.');
  } else if (isSolidAtPixel(level.playerSpawn.x, level.playerSpawn.y)) {
    errors.push('playerSpawn overlaps a solid tile.');
  }

  if (!level.exit) {
    errors.push('exit is missing.');
  } else if (
    level.exit.x < 0 ||
    level.exit.x >= worldW ||
    level.exit.y < 0 ||
    level.exit.y >= worldH
  ) {
    errors.push('exit is outside level bounds.');
  } else if (isSolidAtPixel(level.exit.x, level.exit.y)) {
    errors.push('exit overlaps a solid tile.');
  }

  if (!level.crystal) {
    errors.push('crystal is missing.');
  } else if (
    level.crystal.x < 0 ||
    level.crystal.x >= worldW ||
    level.crystal.y < 0 ||
    level.crystal.y >= worldH
  ) {
    errors.push('crystal is outside level bounds.');
  } else if (isSolidAtPixel(level.crystal.x, level.crystal.y)) {
    errors.push('crystal overlaps a solid tile.');
  }

  if (level.portalPanels.length < 2) {
    errors.push('Level must define at least 2 portal panels.');
  }

  const seenIds = new Set<string>();
  for (const panel of level.portalPanels) {
    if (seenIds.has(panel.id)) {
      errors.push(`Duplicate portal panel id: ${panel.id}`);
    }
    seenIds.add(panel.id);

    if (panel.lengthTiles < 2) {
      errors.push(`Panel ${panel.id} must have lengthTiles >= 2 to hold a 44px portal.`);
    }

    const { tw, th } = getPanelTileSpan(panel);
    if (
      panel.tx < 0 ||
      panel.ty < 0 ||
      panel.tx + tw > level.widthTiles ||
      panel.ty + th > level.heightTiles
    ) {
      errors.push(`Panel ${panel.id} extends outside level bounds.`);
      continue;
    }

    const dx = panel.orientation === 'RIGHT' ? 1 : panel.orientation === 'LEFT' ? -1 : 0;
    const dy = panel.orientation === 'DOWN' ? 1 : panel.orientation === 'UP' ? -1 : 0;

    for (let y = panel.ty; y < panel.ty + th; y++) {
      for (let x = panel.tx; x < panel.tx + tw; x++) {
        const fx = x + dx;
        const fy = y + dy;
        if (fx >= 0 && fx < level.widthTiles && fy >= 0 && fy < level.heightTiles) {
          if (grid[fy * level.widthTiles + fx] !== 0) {
            errors.push(
              `Panel ${panel.id} front face (${fx},${fy}) facing ${panel.orientation} is blocked by a solid tile.`
            );
          }
        }
      }
    }
  }

  if (level.gravityZones) {
    const seenZoneIds = new Set<string>();
    for (const z of level.gravityZones) {
      if (seenZoneIds.has(z.id)) {
        errors.push(`Duplicate gravity zone id: ${z.id}`);
      }
      seenZoneIds.add(z.id);

      if (z.tw < 1 || z.th < 1) {
        errors.push(`Gravity zone ${z.id} must have tw >= 1 and th >= 1.`);
      }
      if (
        z.tx < 0 ||
        z.ty < 0 ||
        z.tx + z.tw > level.widthTiles ||
        z.ty + z.th > level.heightTiles
      ) {
        errors.push(`Gravity zone ${z.id} extends outside level bounds.`);
      }
      if (z.targetGravity !== 1 && z.targetGravity !== -1) {
        errors.push(`Gravity zone ${z.id} targetGravity must be 1 or -1.`);
      }
    }
  }

  if (level.sizeZones) {
    const seenSizeIds = new Set<string>();
    for (const z of level.sizeZones) {
      if (seenSizeIds.has(z.id)) errors.push(`Duplicate size zone id: ${z.id}`);
      seenSizeIds.add(z.id);
      if (z.tw < 1 || z.th < 1) errors.push(`Size zone ${z.id} must have tw >= 1 and th >= 1.`);
      if (z.tx < 0 || z.ty < 0 || z.tx + z.tw > level.widthTiles || z.ty + z.th > level.heightTiles) {
        errors.push(`Size zone ${z.id} extends outside level bounds.`);
        continue;
      }
      if (z.targetSize !== 'NORMAL' && z.targetSize !== 'MINI') {
        errors.push(`Size zone ${z.id} targetSize must be NORMAL or MINI.`);
      }
      if (z.targetSize === 'NORMAL') {
        let hasRoom = false;
        if (z.th >= 2) {
          for (let x = z.tx; x < z.tx + z.tw && !hasRoom; x++) {
            for (let y = z.ty; y < z.ty + z.th - 1; y++) {
              if (grid[y * level.widthTiles + x] === 0 && grid[(y + 1) * level.widthTiles + x] === 0) {
                hasRoom = true;
                break;
              }
            }
          }
        }
        if (!hasRoom) errors.push(`Expander zone ${z.id} lacks 2-tile headroom to restore NORMAL size.`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
