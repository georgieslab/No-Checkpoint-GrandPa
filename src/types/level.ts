export type Orientation = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type RuleTwist = 'NONE' | 'ECHO_CLONE' | 'GRAVITY_FLIP' | 'MINI_SIZE' | 'CHAOS';

export interface PlatformRect {
  tx: number;
  ty: number;
  tw: number;
  th: number;
}

export interface PortalPanelDef {
  id: string;
  tx: number;
  ty: number;
  lengthTiles: number;
  orientation: Orientation;
}

export interface SpikeStripDef {
  type: 'spikes';
  tx: number;
  ty: number;
  count: number;
  orientation: Orientation;
}

export interface MovingSawDef {
  type: 'saw';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  periodTicks: number;
  phaseTicks?: number;
}

export interface TimedLaserDef {
  type: 'laser';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  periodTicks: number;
  onTicks: number;
  warnTicks: number;
  phaseTicks?: number;
}

export type HazardDef = SpikeStripDef | MovingSawDef | TimedLaserDef;

export interface EnemySpawnDef {
  id: string;
  x: number;
  y: number;
  minX: number;
  maxX: number;
  startDir: 1 | -1;
  inverted?: boolean;
}

export interface GravityZoneDef {
  id: string;
  tx: number;
  ty: number;
  tw: number;
  th: number;
  targetGravity: 1 | -1;
}

export type SizeMode = 'NORMAL' | 'MINI';

export interface SizeZoneDef {
  id: string;
  tx: number;
  ty: number;
  tw: number;
  th: number;
  targetSize: SizeMode;
}

export interface InWorldSignDef {
  x: number;
  y: number;
  text: string;
}

export interface LevelData {
  id: string;
  dimensionName: string;
  ruleTwist: RuleTwist;
  widthTiles: number;
  heightTiles: number;
  playerSpawn: { x: number; y: number };
  exit: { x: number; y: number };
  crystal: { x: number; y: number };
  platforms: PlatformRect[];
  portalPanels: PortalPanelDef[];
  hazards: HazardDef[];
  enemies: EnemySpawnDef[];
  gravityZones?: GravityZoneDef[];
  sizeZones?: SizeZoneDef[];
  startSize?: SizeMode;
  enableEcho?: boolean;
  quietHome?: boolean;
  signs: InWorldSignDef[];
}

export function isPanelHorizontal(orientation: Orientation): boolean {
  return orientation === 'UP' || orientation === 'DOWN';
}

export function getPanelTileSpan(panel: PortalPanelDef): { tw: number; th: number } {
  if (isPanelHorizontal(panel.orientation)) {
    return { tw: panel.lengthTiles, th: 1 };
  }
  return { tw: 1, th: panel.lengthTiles };
}
