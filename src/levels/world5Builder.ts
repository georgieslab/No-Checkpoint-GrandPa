import { TILE_SIZE } from '../constants.ts';
import type {
  EnemySpawnDef,
  GravityZoneDef,
  HazardDef,
  InWorldSignDef,
  LevelData,
  PlatformRect,
  SizeZoneDef,
} from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

export interface ChaosLevelOptions {
  id: string;
  dimensionName: string;
  template: LevelData;
  templatePanelPrefix: string;
  panelPrefix: string;
  templateEnemyPrefix: string;
  enemyPrefix: string;
  openerEndTx: number;
  handoffTy: number;
  ventTiles?: number;
  enableEcho: boolean;
  limboOnTicks?: number;
  signs: InWorldSignDef[];
}

/**
 * World 5 (CHAOS) builder: grafts a Micro-Vent SIZE opener onto a proven GRAVITY template
 * (preserving gravityZones >= openerEndTx) and optionally enables the 3.6s Paradox Echo
 * (automatically clamping all laser onTicks <= 42 for the Echo anti-trap safety law).
 */
export function buildChaosLevel(o: ChaosLevelOptions): LevelData {
  const ventTiles = o.ventTiles ?? 12;
  const E = o.openerEndTx;
  const ventEnd = 14 + ventTiles;
  const limboStart = ventEnd + 8;

  const isFrame = (p: PlatformRect) =>
    p.tx === 0 || (p.ty === 0 && p.th <= 2) || p.tx + p.tw >= o.template.widthTiles || p.ty >= 28;

  const opener: PlatformRect[] = [
    { tx: 1, ty: 26, tw: ventEnd + 5 - 1, th: 10 },
    { tx: 14, ty: 16, tw: ventTiles, th: 9 },
    { tx: limboStart, ty: 24, tw: 8, th: 12 },
    { tx: limboStart + 8, ty: o.handoffTy, tw: Math.max(1, E - (limboStart + 8)), th: 36 - o.handoffTy },
  ];

  const openerHazards: HazardDef[] = [
    { type: 'spikes', tx: 14, ty: 25, count: ventTiles, orientation: 'DOWN' },
    { type: 'spikes', tx: ventEnd + 5, ty: 28, count: 3, orientation: 'UP' },
    {
      type: 'laser',
      x1: tc(limboStart + 1),
      y1: 24 * T - 21,
      x2: tc(limboStart + 5),
      y2: 24 * T - 21,
      periodTicks: 120,
      onTicks: o.limboOnTicks ?? (o.enableEcho ? 42 : 60),
      warnTicks: 28,
      phaseTicks: 0,
    },
  ];

  const sizeZones: SizeZoneDef[] = [
    { id: `${o.panelPrefix}sz_shrink`, tx: 8, ty: 20, tw: 3, th: 6, targetSize: 'MINI' },
    { id: `${o.panelPrefix}sz_grow`, tx: limboStart + 6, ty: 19, tw: 2, th: 5, targetSize: 'NORMAL' },
  ];

  const gravityZones: GravityZoneDef[] = (o.template.gravityZones ?? [])
    .filter((z) => z.tx >= E)
    .map((z) => ({ ...z, id: `${o.panelPrefix}${z.id}` }));

  const keepPlatform = (p: PlatformRect) => isFrame(p) || p.tx >= E;
  const hazardMinX = (h: HazardDef): number =>
    h.type === 'spikes' ? h.tx * T : Math.min(h.x1, h.x2);
  const clampLaser = (h: HazardDef): HazardDef =>
    o.enableEcho && h.type === 'laser' && h.onTicks > 42 ? { ...h, onTicks: 42 } : h;
  const keepEnemy = (e: EnemySpawnDef) => e.minX >= E * T;

  return {
    id: o.id,
    dimensionName: o.dimensionName,
    ruleTwist: 'CHAOS',
    enableEcho: o.enableEcho,
    widthTiles: o.template.widthTiles,
    heightTiles: o.template.heightTiles,
    playerSpawn: { ...o.template.playerSpawn },
    exit: { ...o.template.exit },
    crystal: { ...o.template.crystal },
    platforms: [...o.template.platforms.filter(keepPlatform), ...opener],
    portalPanels: o.template.portalPanels.map((p) => ({
      ...p,
      id: p.id.replace(o.templatePanelPrefix, o.panelPrefix),
    })),
    hazards: [
      ...openerHazards,
      ...o.template.hazards.filter((h) => hazardMinX(h) >= E * T).map(clampLaser),
    ],
    enemies: o.template.enemies.filter(keepEnemy).map((e) => ({
      ...e,
      id: e.id.replace(o.templateEnemyPrefix, o.enemyPrefix),
    })),
    gravityZones,
    sizeZones,
    signs: o.signs,
  };
}
