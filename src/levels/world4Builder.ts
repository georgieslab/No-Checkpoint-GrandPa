import { TILE_SIZE } from '../constants.ts';
import type {
  EnemySpawnDef,
  HazardDef,
  InWorldSignDef,
  LevelData,
  PlatformRect,
  SizeZoneDef,
} from '../types/level.ts';

const T = TILE_SIZE;
const tc = (tx: number) => tx * T + T / 2;

export interface MicroLevelOptions {
  id: string;
  dimensionName: string;
  /** Proven later-section geometry (sections 2-5) reused verbatim from an earlier dimension. */
  template: LevelData;
  templatePanelPrefix: string;
  panelPrefix: string;
  templateEnemyPrefix: string;
  enemyPrefix: string;
  /** First template tile column kept; everything left of it is replaced by the Micro-Vent opener. */
  openerEndTx: number;
  /** Height (ty) of the hand-off step into the template, or null when no step is needed. */
  handoffTy: number | null;
  ventTiles: number;
  signs: InWorldSignDef[];
}

/**
 * World 4 (MINI_SIZE) builder: a fresh Micro-Vent opener (Shrinker gate -> spiked 1-tile
 * vent -> Mini gap -> low laser limbo -> Expander gate) grafted onto proven later sections.
 * Output is plain LevelData, validated and audited exactly like hand-written levels.
 */
export function buildMicroLevel(o: MicroLevelOptions): LevelData {
  const E = o.openerEndTx;
  const ventEnd = 14 + o.ventTiles; // exclusive

  const isFrame = (p: PlatformRect) =>
    p.tx === 0 || (p.ty === 0 && p.th <= 2) || p.tx + p.tw >= o.template.widthTiles || p.ty >= 28;

  const opener: PlatformRect[] = [
    { tx: 1, ty: 26, tw: ventEnd + 5 - 1, th: 10 }, // spawn runway + vent floor
    { tx: 14, ty: 16, tw: o.ventTiles, th: 9 }, // vent ceiling block (open row at ty 25)
    { tx: ventEnd + 8, ty: 24, tw: 8, th: 12 }, // limbo deck
  ];
  const limboStart = ventEnd + 8;
  if (o.handoffTy !== null) {
    opener.push({ tx: limboStart + 8, ty: o.handoffTy, tw: E - (limboStart + 8), th: 36 - o.handoffTy });
  }

  const openerHazards: HazardDef[] = [
    { type: 'spikes', tx: 14, ty: 25, count: o.ventTiles, orientation: 'DOWN' },
    { type: 'spikes', tx: ventEnd + 5, ty: 28, count: 3, orientation: 'UP' },
    {
      type: 'laser',
      x1: tc(limboStart + 1),
      y1: 24 * T - 21,
      x2: tc(limboStart + 5),
      y2: 24 * T - 21,
      periodTicks: 120,
      onTicks: 62,
      warnTicks: 28,
      phaseTicks: 0,
    },
  ];
  if (o.handoffTy === null) {
    // No step: the template platform starts right after the limbo deck.
  }

  const sizeZones: SizeZoneDef[] = [
    { id: `${o.panelPrefix}sz_shrink`, tx: 8, ty: 20, tw: 3, th: 6, targetSize: 'MINI' },
    { id: `${o.panelPrefix}sz_grow`, tx: limboStart + 6, ty: 19, tw: 2, th: 5, targetSize: 'NORMAL' },
  ];

  const keepPlatform = (p: PlatformRect) => isFrame(p) || p.tx >= E;
  const hazardMinX = (h: HazardDef): number =>
    h.type === 'spikes' ? h.tx * T : Math.min(h.x1, h.x2);
  const keepEnemy = (e: EnemySpawnDef) => e.minX >= E * T;

  return {
    id: o.id,
    dimensionName: o.dimensionName,
    ruleTwist: 'MINI_SIZE',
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
    hazards: [...openerHazards, ...o.template.hazards.filter((h) => hazardMinX(h) >= E * T)],
    enemies: o.template.enemies.filter(keepEnemy).map((e) => ({
      ...e,
      id: e.id.replace(o.templateEnemyPrefix, o.enemyPrefix),
    })),
    sizeZones,
    signs: o.signs,
  };
}
