import type { LevelData } from '../types/level.ts';

export type WorldThemeId =
  | 'lab-teal'
  | 'foundry-bronze'
  | 'chrono-indigo'
  | 'grav-violet'
  | 'polar-glacier'
  | 'micro-emerald'
  | 'solar-vault'
  | 'chaos-void'
  | 'astral-eclipse'
  | 'home-hearth';

export interface WorldTilePalette {
  base: string;
  seam: string;
  bevelOuter: string;
  bevelInner: string;
  innerFill: string;
  rivetHi: string;
  rivetLo: string;
  sheen: string;
  edgeShadow: string;
  leftMid: string;
  leftHi: string;
  rightMid: string;
  rightHi: string;
  botLine: string;
  botFill: string;
  botBracket: string;
  topMid: string;
  topHi: string;
  topBright: string;
  treadNotch: string;
  treadGlint: string;
  cornerL: string;
  cornerR: string;
  pipeMid: string;
  pipeHi: string;
  pipeClamp: string;
  ventFill: string;
  ventSlat: string;
  braceLo: string;
  braceHi: string;
}

export interface WorldParticleConfig {
  tint: number[];
  speedX: { min: number; max: number };
  speedY: { min: number; max: number };
  alphaEnd: number;
}

export interface WorldTheme {
  id: WorldThemeId;
  tilesetKey: string;
  bgFarKey: string;
  bgMidKey: string;
  bgDeepHex: number;
  accentHex: number;
  accentCss: string;
  stencilCss: string;
  stencilPrefix: string;
  signBg: number;
  signBorder: number;
  skyStops: [string, string, string];
  tile: WorldTilePalette;
  particles: WorldParticleConfig;
}

/**
 * 7 distinct, high-contrast world themes.
 * Strict palette contract: ZERO hot-coral (#ff3b5c) or bright red hues anywhere in
 * skies, tiles, props, or ambient particles so hazards & Paradox Echo always pop.
 */
const THEMES: Record<WorldThemeId, WorldTheme> = {
  'lab-teal': {
    id: 'lab-teal',
    tilesetKey: 'tileset-lab-teal',
    bgFarKey: 'bg-far-lab-teal',
    bgMidKey: 'bg-mid-lab-teal',
    bgDeepHex: 0x06171b,
    accentHex: 0x1ff0dc,
    accentCss: '#1ff0dc',
    stencilCss: '#133e48',
    stencilPrefix: 'SEC',
    signBg: 0x081e23,
    signBorder: 0x2a6b78,
    skyStops: ['#041013', '#061a1f', '#09242b'],
    tile: {
      base: '#11323a',
      seam: '#0b2228',
      bevelOuter: '#153d47',
      bevelInner: '#0f2c33',
      innerFill: '#133740',
      rivetHi: '#20515d',
      rivetLo: '#0a1e23',
      sheen: '#17434e',
      edgeShadow: '#0b2026',
      leftMid: '#276472',
      leftHi: '#3f8c9e',
      rightMid: '#1f5360',
      rightHi: '#347786',
      botLine: '#1f515c',
      botFill: '#0a1d22',
      botBracket: '#153b44',
      topMid: '#286472',
      topHi: '#3e8e9f',
      topBright: '#63c3d6',
      treadNotch: '#1b4d58',
      treadGlint: '#9fe7f5',
      cornerL: '#b4eff9',
      cornerR: '#8ad6e6',
      pipeMid: '#194955',
      pipeHi: '#276878',
      pipeClamp: '#0e2a31',
      ventFill: '#0a1f25',
      ventSlat: '#1f505c',
      braceLo: '#0e2b33',
      braceHi: '#1f515e',
    },
    particles: {
      tint: [0x2a6b78, 0x1ff0dc],
      speedX: { min: -14, max: -4 },
      speedY: { min: -8, max: 8 },
      alphaEnd: 0.28,
    },
  },

  'foundry-bronze': {
    id: 'foundry-bronze',
    tilesetKey: 'tileset-foundry-bronze',
    bgFarKey: 'bg-far-foundry-bronze',
    bgMidKey: 'bg-mid-foundry-bronze',
    bgDeepHex: 0x16110c,
    accentHex: 0xf5b041,
    accentCss: '#f5b041',
    stencilCss: '#4a351e',
    stencilPrefix: 'FNDRY',
    signBg: 0x1f1710,
    signBorder: 0xa67432,
    skyStops: ['#14100b', '#221911', '#302216'],
    tile: {
      base: '#29211a',
      seam: '#1a140f',
      bevelOuter: '#362a20',
      bevelInner: '#211913',
      innerFill: '#2f241b',
      rivetHi: '#59422e',
      rivetLo: '#17110d',
      sheen: '#3d2f22',
      edgeShadow: '#17120d',
      leftMid: '#634626',
      leftHi: '#8f6535',
      rightMid: '#52391f',
      rightHi: '#78542c',
      botLine: '#4a351e',
      botFill: '#17110c',
      botBracket: '#2e2217',
      topMid: '#8a5c24',
      topHi: '#b57a2e',
      topBright: '#d69238',
      treadNotch: '#5e3d16',
      treadGlint: '#ffcf73',
      cornerL: '#ffe2a6',
      cornerR: '#f2bd63',
      pipeMid: '#4f3a25',
      pipeHi: '#7d5b34',
      pipeClamp: '#211810',
      ventFill: '#17110c',
      ventSlat: '#5c4329',
      braceLo: '#211912',
      braceHi: '#543e27',
    },
    particles: {
      tint: [0xf5b041, 0xffd27a, 0xc7882c],
      speedX: { min: -10, max: 10 },
      speedY: { min: -24, max: -8 },
      alphaEnd: 0.36,
    },
  },

  'chrono-indigo': {
    id: 'chrono-indigo',
    tilesetKey: 'tileset-chrono-indigo',
    bgFarKey: 'bg-far-chrono-indigo',
    bgMidKey: 'bg-mid-chrono-indigo',
    bgDeepHex: 0x0a1029,
    accentHex: 0xf2c94c,
    accentCss: '#f2c94c',
    stencilCss: '#2c3d75',
    stencilPrefix: 'CHRONO',
    signBg: 0x0e1533,
    signBorder: 0x997c36,
    skyStops: ['#080d22', '#10193c', '#1a2757'],
    tile: {
      base: '#18234a',
      seam: '#0f1633',
      bevelOuter: '#213063',
      bevelInner: '#131d3d',
      innerFill: '#1c2954',
      rivetHi: '#42599c',
      rivetLo: '#0c1229',
      sheen: '#283973',
      edgeShadow: '#0d142e',
      leftMid: '#37528c',
      leftHi: '#5678bd',
      rightMid: '#2e4575',
      rightHi: '#4768b0',
      botLine: '#32487a',
      botFill: '#0c1229',
      botBracket: '#1d2b57',
      topMid: '#8a7234',
      topHi: '#b59643',
      topBright: '#dfba5a',
      treadNotch: '#5e4c21',
      treadGlint: '#fff0b3',
      cornerL: '#fff6cc',
      cornerR: '#f2d98d',
      pipeMid: '#2b3e73',
      pipeHi: '#5e7ab8',
      pipeClamp: '#121a38',
      ventFill: '#0d132b',
      ventSlat: '#3d538a',
      braceLo: '#141e40',
      braceHi: '#4d6199',
    },
    particles: {
      tint: [0xf2c94c, 0xffe89e, 0x6f92e0],
      speedX: { min: -6, max: 6 },
      speedY: { min: 8, max: 20 },
      alphaEnd: 0.34,
    },
  },

  'grav-violet': {
    id: 'grav-violet',
    tilesetKey: 'tileset-grav-violet',
    bgFarKey: 'bg-far-grav-violet',
    bgMidKey: 'bg-mid-grav-violet',
    bgDeepHex: 0x120924,
    accentHex: 0xc084fc,
    accentCss: '#c084fc',
    stencilCss: '#432d73',
    stencilPrefix: 'GRAV',
    signBg: 0x1a0e33,
    signBorder: 0x7e57c2,
    skyStops: ['#100820', '#1c0f38', '#2b1752'],
    tile: {
      base: '#231740',
      seam: '#160d2b',
      bevelOuter: '#2f2054',
      bevelInner: '#1c1236',
      innerFill: '#291c4a',
      rivetHi: '#563e91',
      rivetLo: '#120a24',
      sheen: '#362561',
      edgeShadow: '#120b24',
      leftMid: '#4f3885',
      leftHi: '#7454ba',
      rightMid: '#422e70',
      rightHi: '#62479e',
      botLine: '#4a357d',
      botFill: '#120a24',
      botBracket: '#291b4a',
      topMid: '#6850ad',
      topHi: '#8a6fd6',
      topBright: '#a78bfa',
      treadNotch: '#433178',
      treadGlint: '#e0d7ff',
      cornerL: '#ede8ff',
      cornerR: '#c8b6ff',
      pipeMid: '#3a2966',
      pipeHi: '#6f55b3',
      pipeClamp: '#191030',
      ventFill: '#130b26',
      ventSlat: '#503b87',
      braceLo: '#1c1236',
      braceHi: '#6248a3',
    },
    particles: {
      tint: [0xc084fc, 0xe0d7ff, 0x56cfe1],
      speedX: { min: -8, max: 8 },
      speedY: { min: -18, max: -5 },
      alphaEnd: 0.34,
    },
  },

  'polar-glacier': {
    id: 'polar-glacier',
    tilesetKey: 'tileset-polar-glacier',
    bgFarKey: 'bg-far-polar-glacier',
    bgMidKey: 'bg-mid-polar-glacier',
    bgDeepHex: 0x061626,
    accentHex: 0x38bdf8,
    accentCss: '#38bdf8',
    stencilCss: '#235982',
    stencilPrefix: 'CRYO',
    signBg: 0x0a2136,
    signBorder: 0x38bdf8,
    skyStops: ['#051321', '#0a253d', '#133d5e'],
    tile: {
      base: '#132f47',
      seam: '#0b1e2e',
      bevelOuter: '#1b3f5e',
      bevelInner: '#0f273b',
      innerFill: '#173752',
      rivetHi: '#3d729e',
      rivetLo: '#091826',
      sheen: '#224f73',
      edgeShadow: '#091926',
      leftMid: '#245880',
      leftHi: '#3f84b8',
      rightMid: '#1e4a6b',
      rightHi: '#336f9c',
      botLine: '#235478',
      botFill: '#081624',
      botBracket: '#163854',
      topMid: '#1e719c',
      topHi: '#2c9bd1',
      topBright: '#38bdf8',
      treadNotch: '#144c6b',
      treadGlint: '#7dd3fc',
      cornerL: '#bae6fd',
      cornerR: '#7dd3fc',
      pipeMid: '#1b4a6e',
      pipeHi: '#38bdf8',
      pipeClamp: '#0c2236',
      ventFill: '#091a29',
      ventSlat: '#2a628f',
      braceLo: '#0f273d',
      braceHi: '#397bad',
    },
    particles: {
      tint: [0x7dd3fc, 0xbae6fd, 0x38bdf8],
      speedX: { min: -12, max: 4 },
      speedY: { min: 6, max: 18 },
      alphaEnd: 0.36,
    },
  },

  'micro-emerald': {
    id: 'micro-emerald',
    tilesetKey: 'tileset-micro-emerald',
    bgFarKey: 'bg-far-micro-emerald',
    bgMidKey: 'bg-mid-micro-emerald',
    bgDeepHex: 0x061c13,
    accentHex: 0x34d399,
    accentCss: '#34d399',
    stencilCss: '#1b573e',
    stencilPrefix: 'MICRO',
    signBg: 0x082419,
    signBorder: 0x2ea877,
    skyStops: ['#051912', '#0a291d', '#123d2b'],
    tile: {
      base: '#123627',
      seam: '#0a2118',
      bevelOuter: '#194734',
      bevelInner: '#0d291d',
      innerFill: '#153d2c',
      rivetHi: '#2f7356',
      rivetLo: '#081a13',
      sheen: '#1e523c',
      edgeShadow: '#081c14',
      leftMid: '#24664b',
      leftHi: '#398f6c',
      rightMid: '#1d543e',
      rightHi: '#2e7558',
      botLine: '#235e46',
      botFill: '#081a13',
      botBracket: '#133829',
      topMid: '#8a732a',
      topHi: '#b59738',
      topBright: '#d9b84a',
      treadNotch: '#5c4b1a',
      treadGlint: '#f8e48e',
      cornerL: '#fff2b8',
      cornerR: '#ebd06e',
      pipeMid: '#1b4f3a',
      pipeHi: '#348563',
      pipeClamp: '#0c241a',
      ventFill: '#081c14',
      ventSlat: '#276b4f',
      braceLo: '#0e2b1f',
      braceHi: '#2f7d5d',
    },
    particles: {
      tint: [0x34d399, 0xf8e48e, 0x6ee7b7],
      speedX: { min: -36, max: -16 },
      speedY: { min: -4, max: 4 },
      alphaEnd: 0.34,
    },
  },

  'solar-vault': {
    id: 'solar-vault',
    tilesetKey: 'tileset-solar-vault',
    bgFarKey: 'bg-far-solar-vault',
    bgMidKey: 'bg-mid-solar-vault',
    bgDeepHex: 0x1a1409,
    accentHex: 0xf5d061,
    accentCss: '#f5d061',
    stencilCss: '#634d21',
    stencilPrefix: 'VAULT',
    signBg: 0x261d0c,
    signBorder: 0xd4a238,
    skyStops: ['#181308', '#29200d', '#3c2e13'],
    tile: {
      base: '#362a14',
      seam: '#21190b',
      bevelOuter: '#47371b',
      bevelInner: '#2b2110',
      innerFill: '#3d2f17',
      rivetHi: '#785e2a',
      rivetLo: '#1c150a',
      sheen: '#52401f',
      edgeShadow: '#1c1509',
      leftMid: '#6b5222',
      leftHi: '#967432',
      rightMid: '#59441c',
      rightHi: '#7d6029',
      botLine: '#5c461e',
      botFill: '#1a1409',
      botBracket: '#3b2d13',
      topMid: '#8c6921',
      topHi: '#b5882c',
      topBright: '#d4a238',
      treadNotch: '#5e4615',
      treadGlint: '#f5d061',
      cornerL: '#fff0b3',
      cornerR: '#f5d061',
      pipeMid: '#5c471e',
      pipeHi: '#2dd4bf',
      pipeClamp: '#241b0c',
      ventFill: '#1a1409',
      ventSlat: '#6e5423',
      braceLo: '#261d0e',
      braceHi: '#8a692b',
    },
    particles: {
      tint: [0xf5d061, 0xfff0b3, 0x2dd4bf],
      speedX: { min: -16, max: -4 },
      speedY: { min: -6, max: 6 },
      alphaEnd: 0.34,
    },
  },

  'chaos-void': {
    id: 'chaos-void',
    tilesetKey: 'tileset-chaos-void',
    bgFarKey: 'bg-far-chaos-void',
    bgMidKey: 'bg-mid-chaos-void',
    bgDeepHex: 0x0d091c,
    accentHex: 0x5eead4,
    accentCss: '#5eead4',
    stencilCss: '#32305e',
    stencilPrefix: 'CHAOS',
    signBg: 0x130e26,
    signBorder: 0x5eead4,
    skyStops: ['#0d081a', '#18102e', '#0e2236'],
    tile: {
      base: '#1c182c',
      seam: '#110e1c',
      bevelOuter: '#26213b',
      bevelInner: '#151224',
      innerFill: '#211c33',
      rivetHi: '#484070',
      rivetLo: '#0d0b17',
      sheen: '#2e2847',
      edgeShadow: '#0d0b17',
      leftMid: '#375e78',
      leftHi: '#5697ad',
      rightMid: '#493678',
      rightHi: '#7456ba',
      botLine: '#38305e',
      botFill: '#0d0b17',
      botBracket: '#1f1a36',
      topMid: '#368780',
      topHi: '#4cb5aa',
      topBright: '#5eead4',
      treadNotch: '#245955',
      treadGlint: '#c4b5fd',
      cornerL: '#ccfbf1',
      cornerR: '#ddd6fe',
      pipeMid: '#2d2852',
      pipeHi: '#548fa8',
      pipeClamp: '#131024',
      ventFill: '#0e0c1a',
      ventSlat: '#443d6e',
      braceLo: '#161326',
      braceHi: '#5a5094',
    },
    particles: {
      tint: [0x5eead4, 0xc4b5fd, 0xfde68a],
      speedX: { min: -16, max: 16 },
      speedY: { min: -14, max: 14 },
      alphaEnd: 0.36,
    },
  },

  'astral-eclipse': {
    id: 'astral-eclipse',
    tilesetKey: 'tileset-astral-eclipse',
    bgFarKey: 'bg-far-astral-eclipse',
    bgMidKey: 'bg-mid-astral-eclipse',
    bgDeepHex: 0x060810,
    accentHex: 0xe2e8f0,
    accentCss: '#e2e8f0',
    stencilCss: '#38435e',
    stencilPrefix: 'ECLIPSE',
    signBg: 0x0e1320,
    signBorder: 0x94a3b8,
    skyStops: ['#05070d', '#0b101d', '#141d30'],
    tile: {
      base: '#1e2433',
      seam: '#111521',
      bevelOuter: '#283044',
      bevelInner: '#171c29',
      innerFill: '#22293b',
      rivetHi: '#526080',
      rivetLo: '#0c0f17',
      sheen: '#2f384f',
      edgeShadow: '#0d101a',
      leftMid: '#3a4661',
      leftHi: '#64748b',
      rightMid: '#303b52',
      rightHi: '#53627a',
      botLine: '#38435e',
      botFill: '#0b0e17',
      botBracket: '#1e2536',
      topMid: '#526073',
      topHi: '#748499',
      topBright: '#94a3b8',
      treadNotch: '#334155',
      treadGlint: '#cbd5e1',
      cornerL: '#fde047',
      cornerR: '#cbd5e1',
      pipeMid: '#303b52',
      pipeHi: '#94a3b8',
      pipeClamp: '#121724',
      ventFill: '#0d111c',
      ventSlat: '#475569',
      braceLo: '#161b29',
      braceHi: '#64748b',
    },
    particles: {
      tint: [0xfde047, 0xe2e8f0, 0x94a3b8],
      speedX: { min: -10, max: 10 },
      speedY: { min: -12, max: 12 },
      alphaEnd: 0.36,
    },
  },

  'home-hearth': {
    id: 'home-hearth',
    tilesetKey: 'tileset-home-hearth',
    bgFarKey: 'bg-far-home-hearth',
    bgMidKey: 'bg-mid-home-hearth',
    bgDeepHex: 0x18233a,
    accentHex: 0xffd166,
    accentCss: '#ffd166',
    stencilCss: '#5e4b3a',
    stencilPrefix: 'HOME',
    signBg: 0x2b1e14,
    signBorder: 0xc8945c,
    skyStops: ['#152038', '#283552', '#473d3d'],
    tile: {
      base: '#3d291c',
      seam: '#261810',
      bevelOuter: '#4f3624',
      bevelInner: '#302015',
      innerFill: '#452e1f',
      rivetHi: '#785438',
      rivetLo: '#21150d',
      sheen: '#593d29',
      edgeShadow: '#21150e',
      leftMid: '#6e4b31',
      leftHi: '#966844',
      rightMid: '#5c3e28',
      rightHi: '#805739',
      botLine: '#593b25',
      botFill: '#21150d',
      botBracket: '#3b2618',
      topMid: '#8a6239',
      topHi: '#ad7d4c',
      topBright: '#c8945c',
      treadNotch: '#614223',
      treadGlint: '#f0d2a8',
      cornerL: '#faebd4',
      cornerR: '#e8c492',
      pipeMid: '#573b26',
      pipeHi: '#875f3e',
      pipeClamp: '#291a10',
      ventFill: '#21150d',
      ventSlat: '#6b492e',
      braceLo: '#2b1c12',
      braceHi: '#734f33',
    },
    particles: {
      tint: [0xffd166, 0xfff0b3],
      speedX: { min: -8, max: 8 },
      speedY: { min: -10, max: -2 },
      alphaEnd: 0.42,
    },
  },
};

export const ALL_WORLD_THEMES: readonly WorldTheme[] = Object.values(THEMES);

export function getWorldTheme(id: WorldThemeId): WorldTheme {
  return THEMES[id];
}

export function getWorldThemeForLevel(level: LevelData): WorldTheme {
  if (level.quietHome) return THEMES['home-hearth'];
  if (level.id === 'dim-05-capacitor-foundry' || level.id === 'dim-06-rift-terminus') {
    return THEMES['foundry-bronze'];
  }
  if (
    level.id === 'dim-16-polarity-turbine' ||
    level.id === 'dim-17-mag-boot-foundry' ||
    level.id === 'dim-18-event-horizon'
  ) {
    return THEMES['polar-glacier'];
  }
  if (
    level.id === 'dim-21-needle-eye-gallery' ||
    level.id === 'dim-22-piston-crusher-duct' ||
    level.id === 'dim-23-quantum-pocket-foundry' ||
    level.id === 'dim-24-sub-atomic-horizon'
  ) {
    return THEMES['solar-vault'];
  }
  if (
    level.id === 'dim-26-micro-paradox' ||
    level.id === 'dim-27-weightless-micro-vent' ||
    level.id === 'dim-28-quantum-convergence' ||
    level.id === 'dim-29-singularity-gauntlet'
  ) {
    return THEMES['astral-eclipse'];
  }
  switch (level.ruleTwist) {
    case 'ECHO_CLONE':
      return THEMES['chrono-indigo'];
    case 'GRAVITY_FLIP':
      return THEMES['grav-violet'];
    case 'MINI_SIZE':
      return THEMES['micro-emerald'];
    case 'CHAOS':
      return THEMES['chaos-void'];
    default:
      return THEMES['lab-teal'];
  }
}

export function getWorldThemeForWorldIndex(worldIdx: number): WorldTheme {
  switch (worldIdx) {
    case 1:
      return THEMES['chrono-indigo'];
    case 2:
      return THEMES['grav-violet'];
    case 3:
      return THEMES['micro-emerald'];
    case 4:
      return THEMES['chaos-void'];
    default:
      return THEMES['lab-teal'];
  }
}
