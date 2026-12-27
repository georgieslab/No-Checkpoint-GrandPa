export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;
export const TILE_SIZE = 32;

export const FIXED_FPS = 60;
export const FIXED_DT = 1 / FIXED_FPS;
export const FIXED_DT_MS = 1000 / FIXED_FPS;

/**
 * Strict Palette Contract:
 * HOT_CORAL (#ff3b5c) is reserved strictly for hazards and the death flash.
 */
export const PALETTE = {
  // Deep dark-teal backgrounds
  BG_DEEP: 0x06171b,
  BG_MID: 0x0a2329,
  BG_ACCENT: 0x10333b,
  BG_CSS: '#06171b',

  // Solid bulkhead tiles
  TILE_FILL: 0x18454f,
  TILE_HIGHLIGHT: 0x2a6b78,
  TILE_SHADOW: 0x0d272d,

  // Unmistakably framed portal panels (ivory-steel + rivets + cyan strip)
  PANEL_FACE: 0xdff2f4,
  PANEL_EDGE: 0xffffff,
  PANEL_BORDER: 0x7ea6ae,
  PANEL_RIVET: 0x2d474e,
  PANEL_STRIP: 0x8be8ee,

  // Scientist
  WHITE: 0xffffff,
  COAT_SHADE: 0xcbe4ea,
  COAT_SPENT: 0x7c989f,
  TROUSERS: 0x1e3840,
  GUN_BRASS: 0xeab354,
  SKIN: 0xf4cfb0,

  // Portal A (turquoise)
  PORTAL_A: 0x1ff0dc,
  PORTAL_A_LIGHT: 0xa8fff6,
  PORTAL_A_CSS: '#1ff0dc',

  // Portal B (neon lime)
  PORTAL_B: 0xa8ff3e,
  PORTAL_B_LIGHT: 0xd9ff9e,
  PORTAL_B_CSS: '#a8ff3e',

  // Hot Coral (ONLY hazards and death flash)
  HOT_CORAL: 0xff3b5c,
  HOT_CORAL_LIGHT: 0xff96a8,
  HOT_CORAL_CSS: '#ff3b5c',

  // Optional Crystal (amethyst-gold, zero green/coral clash)
  CRYSTAL_AMETHYST: 0xc77dff,
  CRYSTAL_LIGHT: 0xeac4ff,
  CRYSTAL_GOLD: 0xffe66d,

  // Standing Exit Portal
  EXIT_GOLD: 0xffd166,
  EXIT_LIGHT: 0xfff6cc,
  EXIT_CSS: '#ffd166',

  // Enemy top bounce shell (safe to stomp)
  SHELL_LIGHT: 0xfff1a8,
  SHELL_MID: 0xdff2f4,

  // UI Neutrals
  UI_BG: 0x081e23,
  UI_BORDER: 0x2c6673,
  UI_TEXT: '#eef8fa',
  UI_MUTED: '#87b2bc',
} as const;

export const PHYSICS = {
  // Player body inside 32x32 sprite
  PLAYER_W: 16,
  PLAYER_H: 26,
  PLAYER_OFFSET_X: 8,
  PLAYER_OFFSET_Y: 6,

  // Horizontal movement
  MAX_RUN_SPEED: 235,
  GROUND_ACCEL: 2600,
  GROUND_DECEL: 3000,
  GROUND_TURN_ACCEL: 3800,
  AIR_ACCEL: 1900,
  AIR_DECEL: 1400,
  LAUNCH_AIR_DRAG: 320,
  AIR_BRAKE_ACCEL: 1500,
  MAX_TOTAL_SPEED: 900,

  // Vertical movement & jumping
  GRAVITY_RISE: 1450,
  GRAVITY_FALL: 2100,
  MAX_FALL_SPEED: 720,
  JUMP_SPEED: 468,
  JUMP_CUT_MULT: 0.45,

  // Fair-hard feel timers (at 60Hz ticks)
  COYOTE_TICKS: 6, // 100ms
  JUMP_BUFFER_TICKS: 7, // ~117ms

  // 8-direction air-dash
  DASH_SPEED: 520,
  DASH_TICKS: 9, // 150ms (~78px)
  DASH_EXIT_X: 235,
  DASH_EXIT_UP_Y: -210,

  // Portals
  PORTAL_SPAN: 44,
  PORTAL_ENTRY_HALF_SPAN: 18,
  MIN_PORTAL_EXIT_SPEED: 190,
  WALL_LAUNCH_LIFT_Y: -75,
  PORTAL_COOLDOWN_TICKS: 9, // 150ms
  MAX_PORTAL_RANGE: 920,

  // Enemy
  ENEMY_SPEED: 145,
  ENEMY_W: 22,
  ENEMY_H: 18,
  STOMP_BOUNCE_TAP: 365,
  STOMP_BOUNCE_HELD: 525,

  // Respawn (< 500ms)
  DEATH_FREEZE_TICKS: 19, // ~317ms

  // World 2 TIME (Echo Clone)
  ECHO_DELAY_TICKS: 216, // 3.60s behind Grandpa
  ECHO_HITBOX_W: 10, // forgiving lethal core inside 16x26 sprite
  ECHO_HITBOX_H: 16,

  // World 3 GRAVITY (Gravity Flip)
  GRAV_FLIP_DAMPING: 0.35,

  // World 4 SIZE (Mini Size)
  MINI_PLAYER_W: 10,
  MINI_PLAYER_H: 14,
  MINI_VISUAL_SCALE: 0.56,
  MINI_RUN_SPEED: 262,
  MINI_JUMP_SPEED: 500,
  MINI_DASH_SPEED: 555,
} as const;
